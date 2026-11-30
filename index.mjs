import { readFile } from 'node:fs/promises'
import { catalogs, coverError, coverImage, createCoverHandler, templateById } from './cover.mjs'
import { openHistory } from './history.mjs'

export const name = 'xhs-cover-local'
export const inject = ['apiiImage', 'connection', 'profileContext']

function readTemplate(id) {
  return readFile(new URL('./templates/' + id + '.webp', import.meta.url))
}

export function apply(ctx) {
  const platforms = new Map()
  const lifetime = new AbortController()
  const pending = new Set()
  ctx.effect(() => async () => {
    lifetime.abort()
    await Promise.allSettled([...pending])
    for (const { history } of platforms.values()) history.close()
  })
  for (const [platform, catalog] of Object.entries(catalogs)) {
    const history = openHistory(ctx.profileContext.dir, platform)
    const generate = createCoverHandler(ctx.apiiImage, history, lifetime.signal, platform)
    platforms.set(platform, { platform, catalog, generate, history })
  }
  const routes = [
    {
      path: '/api/xhs-covers/catalog', methods: ['GET'], requestBody: 'buffered',
      async fetch(request, { catalog }) {
        return Response.json(catalog.map(({ id, name, composition, exampleTitle }) => ({ id, name, prompt: composition, exampleTitle })), {
          headers: { 'cache-control': 'no-store' },
        })
      },
    },
    {
      path: '/api/xhs-covers/template', methods: ['GET'], requestBody: 'buffered',
      async fetch(request, { platform }, params) {
        const template = templateById(params.get('id'), platform)
        if (!template) return coverError(404, '找不到这套封面。')
        try {
          return new Response(await readTemplate(template.id), {
            headers: {
              'content-type': 'image/webp',
              'x-content-type-options': 'nosniff',
              'cache-control': 'private, max-age=3600',
            },
          })
        } catch {
          return coverError(404, '封面示例文件不可用。')
        }
      },
    },
    {
      path: '/api/xhs-covers/generate', methods: ['POST'], requestBody: 'streaming',
      async fetch(request, { generate }) {
        const call = generate(request)
        pending.add(call)
        try { return await call } finally { pending.delete(call) }
      },
    },
    {
      path: '/api/xhs-covers/history', methods: ['GET'], requestBody: 'buffered',
      async fetch(request, { history }, params) {
        const cursor = params.get('before')
        if (cursor !== null && (!/^[1-9]\d*$/.test(cursor) || !Number.isSafeInteger(Number(cursor)))) {
          return coverError(400, '历史记录页码无效。')
        }
        return Response.json(history.list(cursor === null ? undefined : Number(cursor)), {
          headers: { 'cache-control': 'no-store' },
        })
      },
    },
    {
      path: '/api/xhs-covers/history-image', methods: ['GET'], requestBody: 'buffered',
      async fetch(request, { history }, params) {
        const id = params.get('id')
        const kind = params.get('kind')
        if (!id || !/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id)) || !['result', 'reference'].includes(kind)) {
          return coverError(404, '历史图片不存在。')
        }
        const image = history.image(Number(id), kind)
        return image ? coverImage(image.type, image.bytes) : coverError(404, '历史图片不存在。')
      },
    },
  ]
  for (const { fetch, ...route } of routes) {
    ctx.effect(() => ctx.connection.fetch.register({
      ...route,
      fetch(request) {
        const params = new URL(request.url).searchParams
        const selected = platforms.get(params.get('platform') ?? 'xhs')
        return selected ? fetch(request, selected, params) : coverError(400, '不支持的封面平台。')
      },
    }))
  }
}

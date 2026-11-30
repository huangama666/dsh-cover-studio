window.__ModuleLoader__.load({
  id: 'dsh-xhs-cover-local',
  factory(require) {
    const { createElement: h, useEffect, useRef, useState } = require('react')
    const panelId = 'xhs-cover-local'
    const title = '封面系统'
    const languages = {
      zh: {
        platforms: '平台',
        xhs: '小红书',
        wechat: '公众号',
        historyTitle: '生成历史',
        back: '返回生成',
        refresh: '刷新',
        loadingHistory: '正在读取历史…',
        emptyHistory: '还没有生成记录。',
        readHistoryError: '无法读取历史记录。',
        more: '加载更多',
        running: '生成中',
        succeeded: '已完成',
        failed: '生成失败',
        interrupted: '已中断',
        cover: '封面',
        layouts: '选择封面版式',
        wechatLayouts: '选择参考版式',
        catalogError: '模板暂时无法加载。',
        retry: '重试',
        loadingLayouts: '正在加载模板…',
        generate: '生成封面',
        materials: '封面素材',
        currentLayout: '当前版式',
        uploadPreview: '参考图预览',
        uploadHint: 'JPEG、PNG 或 WebP，最多 10 MB',
        invalidUpload: '请选择不超过 10 MB 的 JPEG、PNG 或 WebP 图片。',
        copy: '封面标题与文案（留空使用示例标题）',
        prompt: '版式提示词', optionalReference: '参考图（选填）', removeReference: '移除参考图',
        generating: '正在生成…',
        wait: '图片正在生成，请稍候。',
        result: '生成结果',
        generatedCover: '生成的封面',
        openCover: '打开生成的封面',
        failedGeneration: '生成封面失败，请重试。',
        invalidResult: '网关返回的内容无法预览。',
        title,
        historyResult: '生成效果',
        historyReference: '参考图',
        openHistoryResult: '查看生成效果大图',
        openHistoryReference: '查看参考图大图',
        noHistoryResult: '暂无成品',
      },
      en: {
        platforms: 'Platform',
        xhs: 'Xiaohongshu',
        wechat: 'WeChat Official Account',
        historyTitle: 'Generation history',
        back: 'Back to generator',
        refresh: 'Refresh',
        loadingHistory: 'Loading history…',
        emptyHistory: 'No generations yet.',
        readHistoryError: 'Could not load history.',
        more: 'Load more',
        running: 'Generating',
        succeeded: 'Completed',
        failed: 'Failed',
        interrupted: 'Interrupted',
        cover: 'Cover',
        layouts: 'Choose a layout',
        wechatLayouts: 'Choose an example layout',
        catalogError: 'Could not load the layouts.',
        retry: 'Retry',
        loadingLayouts: 'Loading layouts…',
        generate: 'Generate cover',
        materials: 'Cover materials',
        currentLayout: 'Selected layout',
        uploadPreview: 'Reference image preview',
        uploadHint: 'JPEG, PNG or WebP, up to 10 MB',
        invalidUpload: 'Choose a JPEG, PNG or WebP image up to 10 MB.',
        copy: 'Cover text (defaults to example title)',
        prompt: 'Layout prompt', optionalReference: 'Reference image (optional)', removeReference: 'Remove reference image',
        generating: 'Generating…',
        wait: 'Your cover is being generated.',
        result: 'Result',
        generatedCover: 'Generated cover',
        openCover: 'Open the generated cover',
        failedGeneration: 'Could not generate the cover. Try again.',
        invalidResult: 'The returned file could not be previewed.',
        title: 'Cover Studio',
        historyResult: 'Generated cover',
        historyReference: 'Reference image',
        openHistoryResult: 'Open generated cover',
        openHistoryReference: 'Open reference image',
        noHistoryResult: 'No cover yet',
      },
    }
    const platforms = ['xhs', 'wechat']
    const ratios = { xhs: '3:4', wechat: '2.35:1' }
    function api(path, platform) {
      const url = new URL('api/xhs-covers/' + path, document.baseURI)
      url.searchParams.set('platform', platform)
      return url
    }
    const imageTypes = ['image/jpeg', 'image/png', 'image/webp']

    const css = [
      '.xhs-studio{--ink:var(--dsw-alias-label-primary,#252225);--muted:var(--dsw-alias-label-secondary,#666064);--line:var(--dsw-alias-border-l3,#e5dedf);--paper:var(--dsw-alias-bg-base,#fff);--wash:var(--dsw-alias-bg-page,#f8f6f4);--red:#d9364f;height:100%;min-height:0;min-width:0;overflow:auto;background:var(--wash);color:var(--ink);font-family:inherit;container:xhs-studio / inline-size}',
      '.xhs-header{background:var(--paper);border-bottom:0}',
      '.xhs-header-inner,.xhs-layout,.xhs-history{box-sizing:border-box;max-width:1500px;margin:auto;padding-inline:clamp(16px,3vw,32px)}',
      '.xhs-header-inner{padding-top:32px}.xhs-header h1{font-size:18px;letter-spacing:-.035em;margin:0 0 24px;font-weight:690}',
      '.xhs-tab{background:none;border:0;border-bottom:2px solid transparent;padding:9px 8px 11px;color:var(--muted);font:inherit;font-size:13px;font-weight:650;cursor:pointer}.xhs-tab[aria-selected=true]{border-color:var(--red);color:var(--ink)}',
      '.xhs-header-actions{display:flex;justify-content:space-between;align-items:center;gap:12px}.xhs-history-toggle{border:1px solid var(--line);background:var(--paper);color:var(--ink);border-radius:8px;padding:6px 10px;font:inherit;font-size:13px;cursor:pointer}.xhs-history-toggle[aria-pressed=true]{border-color:var(--red);color:var(--red)}',
      '.xhs-layout{display:grid;grid-template-columns:minmax(0,1fr) minmax(300px,365px);gap:32px;align-items:start;padding-block:32px 48px}',
      '.xhs-gallery{min-width:0}.xhs-gallery h2,.xhs-form h2{font-size:18px;margin:0 0 24px;letter-spacing:-.02em}',
      '.xhs-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}.xhs-card{display:block;min-width:0;width:100%;box-sizing:border-box;text-align:left;padding:8px;background:var(--paper);color:var(--ink);border:1px solid var(--line);border-radius:10px;cursor:pointer;font:inherit}',
      '.xhs-card[aria-pressed=true]{border-color:var(--red);box-shadow:inset 0 0 0 1px var(--red)}.xhs-card:hover:not(:disabled){border-color:var(--red)}.xhs-card:disabled{cursor:default}',
      '.xhs-card-visual{display:block;position:relative;width:100%;aspect-ratio:var(--cover-ratio,3/4);border-radius:5px;overflow:hidden;background:var(--wash)}',
      '.xhs-card-visual img{position:absolute;inset:0;display:block;width:100%;height:100%;max-width:100%;max-height:100%;object-fit:contain}',
      '.xhs-platform[data-platform=wechat]{--cover-ratio:2.35/1}.xhs-platform[data-platform=wechat] .xhs-grid{grid-template-columns:repeat(auto-fill,minmax(min(100%,235px),1fr))}.xhs-platform[data-platform=wechat] .xhs-result img{max-width:100%}.xhs-platform[data-platform=wechat] .xhs-upload-preview{width:100px;object-fit:contain;background:var(--wash)}',
      '.xhs-platform[hidden],.xhs-layout[hidden]{display:none}.xhs-tabs{display:flex;align-self:stretch}.xhs-history-toggle{flex-shrink:0}',
      '.xhs-card-label{display:block;padding:7px 4px 3px;overflow-wrap:anywhere;font-size:12px;line-height:1.4;font-weight:550}',
      '.xhs-form{align-self:start;position:sticky;top:16px;background:var(--paper);border:0;border-radius:16px;padding:24px}',
      '.xhs-fieldset{display:grid;gap:24px;margin:0;padding:0;border:0;min-width:0}.xhs-field{display:grid;gap:8px;min-width:0}',
      '.xhs-field label{font-size:13px;font-weight:620}.xhs-field small,.xhs-note{font-size:12px;color:var(--muted);margin:0}.xhs-field input,.xhs-field textarea{color:var(--ink);font:inherit;font-size:13px;box-sizing:border-box;width:100%;min-width:0}',
      '.xhs-field input{border:1px dashed var(--line);border-radius:8px;padding:7px;background:var(--wash)}.xhs-field input::file-selector-button{color:var(--ink);background:var(--paper);border:1px solid var(--line);border-radius:4px;padding:5px 8px;margin-right:7px;font:inherit}',
      '.xhs-field textarea{min-height:105px;resize:vertical;background:var(--wash);border:1px solid var(--line);border-radius:8px;padding:9px 10px}',
      '.xhs-upload-preview{display:block;width:62px;height:62px;object-fit:cover;border-radius:6px;border:1px solid var(--line)}',
      '.xhs-form-actions{display:flex;gap:8px;align-items:center;margin-top:13px}.xhs-generate,.xhs-retry{font:inherit;font-weight:600;font-size:13px;padding:10px 14px;border-radius:8px;cursor:pointer}',
      '.xhs-generate{flex:1;color:white;background:#c82640;border:1px solid #c82640}.xhs-generate:hover:not(:disabled){background:#ae1b34}.xhs-generate:disabled{opacity:.5;cursor:default}',
      '.xhs-retry{border:1px solid var(--line);background:var(--paper);color:var(--ink)}',
      '.xhs-status,.xhs-error{font-size:12px;margin:9px 0 0;line-height:1.5}.xhs-error{color:#c82640}.xhs-result{display:grid;gap:7px;margin-top:16px}',
      '.xhs-result p{font-size:13px;font-weight:620;margin:0}.xhs-result img{display:block;width:100%;max-width:260px;aspect-ratio:var(--cover-ratio,3/4);object-fit:contain;border:1px solid var(--line);border-radius:8px}',
      '.xhs-history{padding-block:32px 48px}.xhs-history-bar{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:15px}.xhs-history-bar h2{font-size:18px;margin:0}',
      '.xhs-history-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,290px),1fr));gap:12px}.xhs-history-record{min-width:0;padding:12px;display:grid;align-content:start;gap:8px;background:var(--paper);border:1px solid var(--line);border-radius:10px}',
      '.xhs-history-record header{display:flex;align-items:baseline;justify-content:space-between;gap:6px;font-size:13px}.xhs-history-record header span,.xhs-history-record time{color:var(--muted);font-size:12px}.xhs-history-record p{margin:0;white-space:pre-wrap;overflow-wrap:anywhere;font-size:13px}.xhs-history-more{margin-top:14px}',
      '.xhs-history-previews{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.xhs-history-preview{min-width:0;margin:0;display:grid;gap:4px;align-content:start}.xhs-history-preview figcaption{color:var(--muted);font-size:12px;overflow-wrap:anywhere}.xhs-history-preview .xhs-card-visual{box-shadow:inset 0 0 0 1px var(--line)}.xhs-history-preview .xhs-card-visual:focus-visible{outline-offset:2px}.xhs-history-preview .xhs-history-empty{display:grid;place-items:center;padding:6px;box-sizing:border-box;text-align:center;color:var(--muted);font-size:12px}',
      '.xhs-studio :is(button,a,input,textarea):focus-visible{outline:2px solid var(--red);outline-offset:2px}',
      '@media(max-width:780px){.xhs-layout{grid-template-columns:minmax(0,1fr)}.xhs-form{position:static;grid-row:1}.xhs-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}',
      '@container xhs-studio (max-width:1120px){.xhs-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}',
      '@container xhs-studio (max-width:820px){.xhs-layout{grid-template-columns:minmax(0,1fr)}.xhs-form{position:static;grid-row:1}.xhs-header-inner{padding-top:24px}}',
      '@container xhs-studio (max-width:520px){.xhs-header-actions,.xhs-tabs{flex-wrap:wrap}.xhs-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.xhs-layout,.xhs-header-inner,.xhs-history{padding-inline:14px}}',
    ].join('')

    function SidebarIcon({ size }) {
      return h('span', { 'aria-hidden': true, style: { fontSize: size, lineHeight: 1 } }, '▧')
    }

    function usePreview(file) {
      const [url, setUrl] = useState(undefined)
      useEffect(() => {
        if (!file) { setUrl(undefined); return }
        const next = URL.createObjectURL(file)
        setUrl(next)
        return () => URL.revokeObjectURL(next)
      }, [file])
      return url
    }

    function historyImage(platform, id, kind) {
      const url = api('history-image', platform)
      url.searchParams.set('id', id)
      url.searchParams.set('kind', kind)
      return url.href
    }

    function HistoryPreview({ label, openLabel, url, emptyLabel }) {
      return h('figure', { className: 'xhs-history-preview' },
        h('figcaption', null, label),
        url
          ? h('a', {
            className: 'xhs-card-visual', href: url, target: '_blank',
            rel: 'noopener noreferrer', 'aria-label': openLabel,
          }, h('img', { src: url, alt: label, loading: 'lazy', decoding: 'async' }))
          : h('span', { className: 'xhs-card-visual xhs-history-empty' }, emptyLabel))
    }

    function HistoryPanel({ platform, templates, t }) {
      const [before, setBefore] = useState(undefined)
      const [refresh, setRefresh] = useState(0)
      const [page, setPage] = useState({ items: [], nextBefore: null })
      const [loading, setLoading] = useState(true)
      const [error, setError] = useState('')


      useEffect(() => {
        const controller = new AbortController()
        const url = api('history', platform)
        if (before !== undefined) url.searchParams.set('before', before)
        setLoading(true)
        setError('')
        fetch(url, { credentials: 'same-origin', signal: controller.signal })
          .then(response => {
            if (!response.ok) throw new Error(t('readHistoryError'))
            return response.json()
          })
          .then(next => {
            if (!controller.signal.aborted) {
              setPage(previous => ({
                items: before === undefined ? next.items : [...previous.items, ...next.items],
                nextBefore: next.nextBefore,
              }))
              setLoading(false)
            }
          }, () => {
            if (!controller.signal.aborted) { setError(t('readHistoryError')); setLoading(false) }
          })
        return () => controller.abort()
      }, [platform, before, refresh, t])

      return h('section', { className: 'xhs-history', 'aria-labelledby': platform + '-history-label' },
        h('div', { className: 'xhs-history-bar' },
          h('h2', { id: platform + '-history-label' }, t('historyTitle')),
          h('button', { type: 'button', className: 'xhs-retry', disabled: loading, onClick: () => {
            setBefore(undefined); setRefresh(i => i + 1)
          } }, t('refresh'))),
        error && h('p', { role: 'alert', className: 'xhs-error' }, error),
        loading && h('p', { role: 'status', className: 'xhs-note' }, t('loadingHistory')),
        !loading && !error && !page.items.length && h('p', { className: 'xhs-note' }, t('emptyHistory')),
        h('div', { className: 'xhs-history-grid' }, page.items.map(item => {
          return h('article', { key: item.id, className: 'xhs-history-record' },
            h('header', null, h('strong', null, templates.find(row => row.id === item.template)?.name ?? t('cover')),
              h('span', null, t(item.state))),
            h('time', { dateTime: new Date(item.createdAt).toISOString() }, new Date(item.createdAt).toLocaleString()),
            h('div', { className: 'xhs-history-previews' },
              h(HistoryPreview, {
                label: t('historyResult'), openLabel: t('openHistoryResult'),
                url: item.hasImage ? historyImage(platform, item.id, 'result') : undefined,
                emptyLabel: t('noHistoryResult'),
              }),
              item.hasReference && h(HistoryPreview, {
                label: t('historyReference'), openLabel: t('openHistoryReference'),
                url: historyImage(platform, item.id, 'reference'),
              })),
            h('p', null, item.copy),
            item.layout && h('details', null, h('summary', null, t('prompt')), h('p', null, item.layout)),
            item.error && h('p', { className: 'xhs-error' }, item.error))
        })),
        page.nextBefore !== null && !loading && h('button', {
          type: 'button', className: 'xhs-retry xhs-history-more', onClick: () => setBefore(page.nextBefore),
        }, t('more')))
    }

    function PlatformPanel({ platform, visible, showHistory, t }) {
      const [items, setItems] = useState([])
      const [catalogError, setCatalogError] = useState('')
      const [catalogAttempt, setCatalogAttempt] = useState(0)
      const [template, setTemplate] = useState('')
      const [file, setFile] = useState(undefined)
      const [editedPrompt, setEditedPrompt] = useState(undefined)
      const fileInput = useRef(null)
      const [copy, setCopy] = useState('')
      const [busy, setBusy] = useState(false)
      const [error, setError] = useState('')
      const [result, setResult] = useState(undefined)
      const submitted = useRef(undefined)
      const inFlight = useRef(undefined)
      const uploadUrl = usePreview(file)
      const resultUrl = usePreview(result)

      useEffect(() => {
        const controller = new AbortController()
        setCatalogError('')
        fetch(api('catalog', platform), { signal: controller.signal, credentials: 'same-origin' })
          .then(response => {
            if (!response.ok) throw new Error(t('catalogError'))
            return response.json()
          })
          .then(data => {
            if (controller.signal.aborted) return
            setItems(data)
            setTemplate(previous => data.some(item => item.id === previous) ? previous : data[0]?.id ?? '')
          }, () => {
            if (!controller.signal.aborted) setCatalogError(t('catalogError'))
          })
        return () => controller.abort()
      }, [platform, catalogAttempt, t])

      useEffect(() => () => inFlight.current?.abort(), [])

      function changed() {
        submitted.current = undefined
        setError('')
      }

      function chooseFile(event) {
        changed()
        const chosen = event.target.files?.[0]
        if (chosen && (!imageTypes.includes(chosen.type) || chosen.size > 10 * 1024 * 1024)) {
          event.target.value = ''
          setFile(undefined)
          setError(t('invalidUpload'))
          return
        }
        setFile(chosen)
      }

      async function generate(event) {
        event.preventDefault()
        if (inFlight.current || !active || !prompt.trim() || !coverText) return
        const controller = new AbortController()
        inFlight.current = controller
        submitted.current ??= crypto.randomUUID()
        setBusy(true)
        setError('')
        const form = new FormData()
        form.set('template', template)
        form.set('copy', coverText)
        form.set('prompt', prompt)
        form.set('requestId', submitted.current)
        if (file) form.set('reference', file)
        try {
          const response = await fetch(api('generate', platform), {
            method: 'POST', body: form, signal: controller.signal, credentials: 'same-origin',
          })
          if (!response.ok) {
            const value = await response.json().catch(() => ({}))
            const problem = typeof value.error === 'string' ? value.error : t('failedGeneration')
            if (value.settled === true || ([400, 413, 415].includes(response.status))) submitted.current = undefined
            throw new Error(problem)
          }
          const generated = await response.blob()
          if (!imageTypes.includes(generated.type)) throw new Error(t('invalidResult'))
          if (!controller.signal.aborted) {
            setResult(generated)
            submitted.current = undefined
          }
        } catch (reason) {
          if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : t('failedGeneration'))
        } finally {
          if (inFlight.current === controller) {
            inFlight.current = undefined
            setBusy(false)
          }
        }
      }

      const active = items.find(item => item.id === template)
      const prompt = editedPrompt ?? active?.prompt ?? ''
      const coverText = copy.trim() || active?.exampleTitle
      return h('div', {
        role: 'tabpanel', id: platform + '-panel', 'aria-labelledby': platform + '-tab',
        className: 'xhs-platform', 'data-platform': platform, hidden: !visible,
      },
        visible && showHistory && h(HistoryPanel, { platform, templates: items, t }),
        h('div', { className: 'xhs-layout', hidden: showHistory },
          h('section', { className: 'xhs-gallery', 'aria-labelledby': platform + '-template-label' },
            h('h2', { id: platform + '-template-label' }, t(platform === 'wechat' ? 'wechatLayouts' : 'layouts')),
            catalogError
              ? h('p', { role: 'alert', className: 'xhs-error' }, catalogError, ' ',
                h('button', { type: 'button', className: 'xhs-retry', onClick: () => setCatalogAttempt(i => i + 1) }, t('retry')))
              : items.length === 0 ? h('p', { role: 'status', className: 'xhs-note' }, t('loadingLayouts'))
                : h('div', { className: 'xhs-grid' },
                  items.map(item => {
                    const src = api('template', platform)
                    src.searchParams.set('id', item.id)
                    return h('button', {
                      key: item.id, type: 'button', className: 'xhs-card', disabled: busy,
                      'aria-pressed': item.id === template,
                      onClick: () => { setTemplate(item.id); setEditedPrompt(undefined); changed() },
                    }, h('span', { className: 'xhs-card-visual' },
                      h('img', { src: src.href, alt: '', loading: 'lazy', decoding: 'async' })),
                    h('span', { className: 'xhs-card-label' }, item.name))
                  }))),
          h('form', { className: 'xhs-form', onSubmit: generate },
            h('h2', null, t('generate')),
            h('fieldset', { className: 'xhs-fieldset', disabled: busy, 'aria-label': t('materials') },
              active && h('p', { className: 'xhs-note' }, t('currentLayout') + ' · ' + active.name + ' · ' + ratios[platform]),
              h('div', { className: 'xhs-field' },
                h('label', { htmlFor: platform + '-upload' }, t('optionalReference')),
                h('input', { id: platform + '-upload', name: 'reference', ref: fileInput, type: 'file', accept: imageTypes.join(','), onChange: chooseFile }),
                uploadUrl ? h('img', { src: uploadUrl, className: 'xhs-upload-preview', alt: t('uploadPreview') })
                  : h('small', null, t('uploadHint')),
                file && h('button', { className: 'xhs-retry', type: 'button', onClick: () => {
                  fileInput.current.value = ''
                  setFile(undefined)
                  changed()
                } }, t('removeReference'))),
              h('div', { className: 'xhs-field' },
                h('label', { htmlFor: platform + '-copy' }, t('copy')),
                h('textarea', {
                  id: platform + '-copy', name: 'copy', value: copy, maxLength: 1600,
                  placeholder: active?.exampleTitle,
                  onChange: event => { setCopy(event.target.value); changed() },
                })),
              h('div', { className: 'xhs-field' },
                h('label', { htmlFor: platform + '-prompt' }, t('prompt')),
                h('textarea', { id: platform + '-prompt', name: 'prompt', value: prompt, maxLength: 1600,
                  onChange: event => { setEditedPrompt(event.target.value); changed() },
                }))),
            h('div', { className: 'xhs-form-actions' }, h('button', {
              type: 'submit', className: 'xhs-generate', disabled: busy || !active || !prompt.trim() || !coverText,
            }, busy ? t('generating') : t('generate'))),
            error && h('p', { className: 'xhs-error', role: 'alert' }, error),
            busy && h('p', { className: 'xhs-status', role: 'status' }, t('wait')),
            resultUrl && h('div', { className: 'xhs-result' },
              h('p', null, t('result')),
              h('a', { href: resultUrl, target: '_blank', rel: 'noopener noreferrer', 'aria-label': t('openCover') },
                h('img', { src: resultUrl, alt: t('generatedCover') }))))),
      )
    }

    function CoverPanel({ t }) {
      const [platform, setPlatform] = useState('xhs')
      const [visitedWechat, setVisitedWechat] = useState(false)
      const [showHistory, setShowHistory] = useState(false)

      function select(next) {
        setPlatform(next)
        if (next === 'wechat') setVisitedWechat(true)
      }

      function navigateTabs(event) {
        const keys = {
          ArrowLeft: platform === 'xhs' ? 'wechat' : 'xhs',
          ArrowRight: platform === 'xhs' ? 'wechat' : 'xhs',
          Home: platforms[0], End: platforms[platforms.length - 1],
        }
        const next = keys[event.key]
        if (!next) return
        event.preventDefault()
        select(next)
        event.currentTarget.querySelector('#' + next + '-tab')?.focus()
      }

      return h('section', { className: 'xhs-studio', 'aria-label': t('title') },
        h('style', null, css),
        h('header', { className: 'xhs-header' },
          h('div', { className: 'xhs-header-inner' },
            h('h1', null, t('title')),
            h('div', { className: 'xhs-header-actions' },
              h('div', { role: 'tablist', className: 'xhs-tabs', 'aria-label': t('platforms'), onKeyDown: navigateTabs },
                platforms.map(id => h('button', {
                  key: id, role: 'tab', type: 'button', className: 'xhs-tab', id: id + '-tab',
                  'aria-controls': id + '-panel', 'aria-selected': platform === id,
                  tabIndex: platform === id ? 0 : -1, onClick: () => select(id),
                }, t(id)))),
              h('button', {
                type: 'button', className: 'xhs-history-toggle', 'aria-pressed': showHistory,
                onClick: () => setShowHistory(open => !open),
              }, t(showHistory ? 'back' : 'historyTitle'))))),
        platforms.map(id => (id === 'xhs' || visitedWechat)
          ? h(PlatformPanel, { key: id, platform: id, visible: platform === id, showHistory, t })
          : h('div', { key: id, role: 'tabpanel', id: id + '-panel', 'aria-labelledby': id + '-tab', hidden: true })),
      )
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(panelId, languages))
        const t = ctx.locale.bind(panelId)
        ctx.effect(() => ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main', key: panelId, locale: panelId,
        }, CoverPanel)))
        ctx.effect(() => ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist', id: panelId, order: 31, label: () => t('title'),
        }, SidebarIcon)))
      },
    }
  },
})

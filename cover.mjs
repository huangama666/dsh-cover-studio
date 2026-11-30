import sharp from 'sharp'
import { wechatCatalog } from './wechat-catalog.mjs'

const blueprints = [
  ["信息增量型", "3步用 AI 写会议纪要", "把数字放大到占标题区近一半高度，标题紧贴数字右侧分两行。下半部沿同一左轴排步骤，每行一个线性小图标和短动词，以细横线分隔。"],
  ["大字报观点型", "会提问的人，更会用 AI", "将观点按语义断成上下两行，整组靠左置于竖版中央。第二行关键词背后铺一块紧贴字宽的实色矩形，上下留出开阔空白。"],
  ["产品首发型", "会议助手正式上线", "顶端排两行发布标题，中段让单个产品以略倾斜的三分之四视角悬在圆形展台上。底部投下柔和接触阴影，四周保持干净。"],
  ["UGC评论截图型", "大家用 AI 做什么", "顶部写一句提问，下面垂直排列三条简短回答。每行左侧是圆形头像色块，右侧是圆角文字气泡；仅展示提供的回答，无原话时用用途短语。"],
  ["对比型", "手写笔记 vs AI 纪要", "顶端标题分两行，下面并排放两张等高的内容卡。同一主题用纸质线圈本和数字文档两种外观表达，两栏顶边、标签与底边对齐。"],
  ["教程型", "3步搭建个人知识库", "把步骤数反白嵌入标题首行的方块，标题分两层。下方沿一条垂直轴排列三个动作，每行用实心图标配大字动词，行距均匀。"],
  ["纯文本型", "AI 能替你做决定吗？", "让问题本身成为整张海报。两行粗黑无衬线字紧凑左对齐，放在画幅中线略偏上的位置，用单一纯色铺满背景，四周留白。"],
  ["测评型", "AI 笔记助手好用吗？", "顶端居中放圆角产品图标，中部排两行测评标题。下部横排对齐的指标名与刻度条；只有文案给出评分时才绘制具体数值或位置。"],
  ["数据驱动型", "一周省下12小时", "上方把时间或结论排成两行，关键数字吃满第二行。中下部放带细网格的柱状图，底部留一排指标位；只按给定数据画定量图，无数据时用概念示意。"],
  ["排行榜型", "我常用的5个 AI 工具", "标题区放大数量，在关键词下画一条手绘短线。下半部竖排等宽圆角条，每条由序号、小图标、短名称组成，条数和顺序跟随文案。"],
  ["口播型", "你真的需要更多 AI 工具吗？", "铺满一张访谈近景，人物面孔在上半部，麦克风、手势或道具交代话题。在下沿较安静区域叠两行字幕式粗标题，避免遮住眼睛与手势。"],
  ["素人感备忘录型", "我的 AI 工作备忘录", "做成一页轻量备忘录，顶部留细线和页边距。主标题靠左分两行，各条待办用空方框起头，像同一个人随手整理的清单。"],
  ["时间线型", "30天学会用 AI 做项目", "超大天数和主标题并排占据顶部，下半部用一条细竖线贯穿圆形节点。日期与短事件靠节点右侧对齐，节点只使用文案提供的里程碑。"],
  ["VS对决型", "两种 AI 工作流", "顶部居中放比较主题，横线在中央为 VS 留白。下方两张等大圆角卡并排，分别用简化流程图呈现路径或分支的差别。"],
  ["标签墙身份标签型", "我想练会的 AI 技能", "把大标题固定在左上，下面用不同角度的胶囊贴纸组成松散标签墙。每张贴纸只容一个小图标和短词，用细弧线和少量小符号填补空隙。"],
  ["工具合集型", "这周发现了6个好工具", "标题占上三分之一，数量与主题并排。下部做规则的多列图标网格，每格上图标下短标签，所有图标的视觉重量与基线相近。"],
  ["上文下图手绘型", "提示词怎么写？", "上端用手写大标题和短笔划点题，标题下用一行小字写要点。下半幅画一个人物把卡片放进工具的手绘场景，动作与标题含义相扣。"],
  ["极简大字提问型", "AI 说得很肯定，就一定对吗？", "主问题用疏朗的衬线字在上半部左对齐，仅强调一个词。下半部靠右画一只拿着放大镜的手或对应主题的小物件，其他区域保留空白。"],
  ["现代插画清单型", "AI 省时间的4种用法", "顶部大字中凸显条目数。中下部错落编排同一画风的人物动作小场景，每个动作旁配一个短标签，主场景稍大，边缘用动线串联。"],
  ["照片插画双拼型", "图生图怎么控？", "上下各占半幅，上半部是真实场景的摄影，下半部把同一构图转成插画。固定人物姿态、道具、镜头和背景轮廓，在角落用短标签区分表现方式。"],
  ["大字与主体穿插型", "检索增强", "超粗关键词拆成上下两组，几乎占满画宽。中段插入承载主题的立体物件，让物件和笔画前后遮挡，保住每个字的关键轮廓；页脚留一句解释。"],
  ["立体科技流程型", "AI 怎样调用工具？", "上方用两行粗字提出问题，中下部用一个带入口和出口的哑光立体装置表示工具。输入从左上进入、结果从下方送出，用两条箭头和短标签标出方向。"],
]

export const catalog = Object.freeze(blueprints.map(([name, exampleTitle, composition], index) => Object.freeze({
  id: String(index + 1).padStart(2, '0'), name, exampleTitle, composition,
})))

const sourceLimit = 10 * 1024 * 1024
const resultLimit = 25 * 1024 * 1024
const copyLimit = 1600
export const catalogs = Object.freeze({ xhs: catalog, wechat: wechatCatalog })
const noStore = { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' }

export function templateById(id, platform = 'xhs') {
  return catalogs[platform].find(template => template.id === id)
}

export function coverError(status, message, settled = false) {
  return Response.json({ error: message, ...(settled && { settled }) }, { status, headers: noStore })
}

export function coverImage(type, bytes) {
  return new Response(bytes, { headers: { ...noStore, 'content-type': type } })
}

function imageType(bytes) {
  if (bytes.subarray(0, 3).equals(Buffer.from([255, 216, 255]))) return 'image/jpeg'
  if (bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return 'image/png'
  if (bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP') return 'image/webp'
  return undefined
}

async function readSubmission(request) {
  const limit = sourceLimit + 65536
  const length = Number(request.headers.get('content-length'))
  if (length > limit) return undefined
  const reader = request.body?.getReader()
  if (!reader) return undefined
  const chunks = []
  let size = 0
  try {
    for (;;) {
      request.signal.throwIfAborted()
      const { done, value } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > limit) return undefined
      chunks.push(value)
    }
  } finally {
    reader.releaseLock()
  }
  return new Response(Buffer.concat(chunks, size), {
    headers: { 'content-type': request.headers.get('content-type') },
  }).formData()
}

function promptFor(layout, copy, platform, hasReference) {
  return [
    platform === 'wechat' ? '生成微信公众号文章头图，横幅比例 2.35:1。' : '生成中文小红书封面，竖幅比例 3:4。',
    ...(hasReference ? ['使用上传的参考图保留与主题相关的人物、产品或场景特征。'] : []),
    '版式与视觉要求：' + layout,
    '根据本次主题和要求选择配色。只将封面标题与文案中的文字排进画面，确保缩略图可读。不要虚构数据、品牌或评价。',
    '封面标题与文案：' + copy,
  ].join('\n')
}

export function createCoverHandler(image, history, lifetime, platform = 'xhs') {
  return async request => {
    const site = request.headers.get('sec-fetch-site')
    const originalOrigin = request.headers.get('origin')
    const target = new URL(request.url)
    // The authenticated Node carrier deliberately uses dsh.internal for the
    // Fetch URL. Its already-validated Host header carries the real authority.
    const carrierHost = target.hostname === 'dsh.internal' ? request.headers.get('host') : target.host
    let matches = false
    try {
      const origin = new URL(originalOrigin)
      matches = originalOrigin === origin.origin && ['http:', 'https:'].includes(origin.protocol)
        && origin.host === carrierHost && (target.hostname === 'dsh.internal' || origin.protocol === target.protocol)
    } catch { /* Missing or malformed browser Origin. */ }
    if (!matches || !['same-origin', null].includes(site)) {
      return coverError(403, '请从 Harness 封面系统发起生成。')
    }
    if (!request.headers.get('content-type')?.startsWith('multipart/form-data;')) {
      return coverError(415, '请使用封面表单提交。')
    }
    let attempt
    const failure = (status, message, state = 'failed') => {
      if (attempt !== undefined) history.fail(attempt, state, status, message)
      return coverError(status, message, attempt !== undefined)
    }
    try {
      const form = await readSubmission(request)
      if (!form) return coverError(413, '参考图不能超过 10 MB。')
      const template = templateById(form.get('template'), platform)
      const copy = form.get('copy')
      const source = form.get('reference')
      const requestId = form.get('requestId')
      if (!template || typeof requestId !== 'string' || !/^[a-zA-Z0-9-]{1,80}$/.test(requestId)) {
        return coverError(400, '请选择有效的模板。')
      }
      if (typeof copy !== 'string' || !copy.trim() || copy.trim().length > copyLimit) {
        return coverError(400, '请输入 1–1600 字的封面文案或要求。')
      }
      const suppliedLayout = form.get('prompt')
      const layout = suppliedLayout ?? template.composition
      if (typeof layout !== 'string' || !layout.trim() || layout.trim().length > copyLimit) {
        return coverError(400, '请输入 1–1600 字的版式提示词。')
      }
      let reference
      let type
      if (source !== null) {
        if (typeof source === 'string' || !source.size) return coverError(400, '参考图文件无效。')
        if (source.size > sourceLimit) return coverError(413, '参考图不能超过 10 MB。')
        reference = Buffer.from(await source.arrayBuffer())
        type = imageType(reference)
        if (!type || type !== source.type) return coverError(400, '参考图须为 JPEG、PNG 或 WebP 静态图片。')
      }
      request.signal.throwIfAborted()
      lifetime?.throwIfAborted()
      const claim = history.begin(requestId, {
        template: template.id, copy: copy.trim(), layout: layout.trim(), legacyRequest: suppliedLayout === null, mediaType: type, reference, model: image.defaultModel,
      })
      if (claim.kind === 'conflict') return coverError(409, '该提交编号对应其他内容，请重新生成。', true)
      if (claim.kind === 'existing') {
        if (claim.state === 'running') return coverError(409, '这次生成正在处理，请在生成历史中查看。')
        if (claim.state === 'succeeded') {
          const previous = history.image(claim.id, 'result')
          return previous ? coverImage(previous.type, previous.bytes) : coverError(503, '暂时无法读取已保存的封面。')
        }
        return coverError(claim.status ?? 502, claim.error ?? '上次生成未成功，请重新生成。', true)
      }
      attempt = claim.id
      const model = image.models.find(row => row.id === image.defaultModel)
      const banana = model?.family === 'banana'
      const dimensions = platform === 'xhs' ? { aspect_ratio: '3:4' }
        : banana ? { aspect_ratio: '21:9' } : { size: '2256x960' }
      const input = {
        model: image.defaultModel,
        prompt: promptFor(layout.trim(), copy.trim(), platform, Boolean(reference)),
        ...dimensions,
        response_format: 'b64_json',
        ...(banana ? { image_size: '2K' } : { output_format: 'webp', quality: 'medium' }),
      }
      const options = { signal: lifetime, idempotencyKey: platform === 'wechat' ? 'wechat:' + requestId : requestId }
      const result = reference
        ? await image.edit({ ...input, images: ['data:' + type + ';base64,' + reference.toString('base64')] }, options)
        : await image.generate(input, options)
      const encoded = result?.data?.[0]?.b64_json
      if (typeof encoded !== 'string' || encoded.length > Math.ceil(resultLimit / 3) * 4) {
        return failure(502, '图片网关没有返回可预览的封面。')
      }
      let bytes = Buffer.from(encoded, 'base64')
      let actualType = imageType(bytes)
      if (!actualType || bytes.length > resultLimit) return failure(502, '图片网关返回的封面格式无法预览。')
      if (platform === 'wechat') {
        try {
          bytes = await sharp(bytes).autoOrient().resize(1880, 800, { fit: 'cover', position: 'centre' })
            .webp({ quality: 90 }).toBuffer()
        } catch (error) {
          return failure(502, '无法将网关图片转换为公众号横版封面，请重新生成。')
        }
        lifetime?.throwIfAborted()
        actualType = 'image/webp'
      }
      history.succeed(attempt, actualType, bytes)
      return coverImage(actualType, bytes)
    } catch (error) {
      if (lifetime?.aborted) return failure(503, '封面插件重载，生成已中断。', 'interrupted')
      if (request.signal.aborted && attempt === undefined) return coverError(499, '已取消本次上传。')
      if (['not_configured', 'timeout', 'provider_error', 'unreachable'].includes(error?.code)) {
        const status = error.status >= 400 && error.status < 600 ? error.status : 502
        return failure(status, error.message)
      }
      if (error instanceof TypeError && attempt === undefined) return coverError(400, '无法读取参考图或提交内容。')
      return failure(502, '生成封面失败，请重试。')
    }
  }
}

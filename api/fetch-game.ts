const ALLOWED_HOST_SUFFIXES = ['taptap.cn', 'taptap.io', 'itch.io']

interface FetchGameResponse {
  ok: boolean
  source?: 'taptap' | 'itch'
  url?: string
  title?: string
  description?: string
  coverImage?: string
  screenshots?: string[]
  warning?: string
  error?: string
}

function isAllowedHost(hostname: string): 'taptap' | 'itch' | null {
  const host = hostname.toLowerCase()
  for (const suffix of ALLOWED_HOST_SUFFIXES) {
    if (host === suffix || host.endsWith(`.${suffix}`)) {
      return suffix.startsWith('taptap') ? 'taptap' : 'itch'
    }
  }
  return null
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#x2F;/gi, '/')
    .replace(/\s+/g, ' ')
    .trim()
}

function extractMeta(html: string, keys: string[]): string {
  for (const key of keys) {
    const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const patterns = [
      new RegExp(`<meta[^>]+(?:property|name)=["']${escaped}["'][^>]+content=["']([^"']+)["']`, 'i'),
      new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${escaped}["']`, 'i'),
    ]
    for (const re of patterns) {
      const m = html.match(re)
      if (m?.[1]) {
        const val = decodeHtmlEntities(m[1])
        if (val) return val
      }
    }
  }
  return ''
}

function extractTitleTag(html: string): string {
  const m = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)
  return m?.[1] ? decodeHtmlEntities(m[1]) : ''
}

function normalizeImageUrl(raw: string): string {
  const cleaned = decodeHtmlEntities(raw)
    .replace(/\\u002F/gi, '/')
    .replace(/\\\//g, '/')
    .trim()
  if (!cleaned) return ''
  if (cleaned.startsWith('//')) return `https:${cleaned}`
  if (!/^https?:\/\//i.test(cleaned)) return ''
  return cleaned
}

function isLikelyGameVisual(url: string, source: 'taptap' | 'itch'): boolean {
  const lower = url.toLowerCase()
  if (
    lower.includes('favicon') ||
    lower.includes('avatar') ||
    lower.includes('badge') ||
    lower.includes('logo') ||
    lower.includes('emoji') ||
    lower.includes('1x1') ||
    lower.includes('pixel') ||
    lower.endsWith('.svg') ||
    lower.endsWith('.ico')
  ) {
    return false
  }
  if (source === 'taptap') {
    return (
      (lower.includes('img.tapimg.com') ||
        lower.includes('img.taptap.cn') ||
        lower.includes('img2.tapimg.com') ||
        lower.includes('img3.tapimg.com')) &&
      (/\.(png|jpe?g|webp)/i.test(lower) || lower.includes('imageView2') || lower.includes('images'))
    )
  }
  return (
    lower.includes('img.itch.zone') &&
    !lower.includes('/32x32') &&
    !lower.includes('/48x48') &&
    !lower.includes('/64x64')
  )
}

function extractScreenshots(html: string, source: 'taptap' | 'itch', coverImage: string): string[] {
  const found = new Set<string>()
  const add = (raw: string) => {
    const url = normalizeImageUrl(raw)
    if (!url) return
    if (isLikelyGameVisual(url, source)) {
      found.add(url)
    }
  }

  if (coverImage) {
    const normalizedCover = normalizeImageUrl(coverImage)
    if (normalizedCover) found.add(normalizedCover)
  }

  // 1. TapTap CDN images embedded in HTML / JSON hydration payloads
  if (source === 'taptap') {
    const tapMatches = html.match(/https?:\\?\/\\?\/img\d*\.(?:tapimg\.com|taptap\.cn)[^"'\\\s<>)]+/gi) ?? []
    for (const raw of tapMatches) {
      add(raw)
    }
  } else {
    // 2. itch.io screenshot links & img.itch.zone assets
    const itchMatches = html.match(/https?:\\?\/\\?\/img\.itch\.zone[^"'\\\s<>)]+/gi) ?? []
    for (const raw of itchMatches) {
      add(raw)
    }
  }

  // 3. Fallback: standard <img> src / data-src attributes
  const imgTagRegex = /<img[^>]+(?:src|data-src|data-original)=["']([^"']+)["']/gi
  let match: RegExpExecArray | null
  while ((match = imgTagRegex.exec(html)) !== null) {
    if (match[1]) add(match[1])
  }

  return Array.from(found).slice(0, 12)
}

function sendJson(res: any, status: number, payload: FetchGameResponse) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600')
  res.status(status).json(payload)
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST')
    return sendJson(res, 405, { ok: false, error: '仅支持 GET 或 POST 请求' })
  }

  const rawUrl =
    req.method === 'GET'
      ? String(req.query?.url ?? '').trim()
      : String(req.body?.url ?? '').trim()

  if (!rawUrl) {
    return sendJson(res, 400, { ok: false, error: '请提供 TapTap 或 itch.io 游戏页面链接' })
  }

  let parsed: URL
  try {
    parsed = new URL(rawUrl)
  } catch {
    return sendJson(res, 400, { ok: false, error: '链接格式不正确，请输入完整的 https:// 链接' })
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return sendJson(res, 400, { ok: false, error: '仅支持 http/https 协议链接' })
  }

  const source = isAllowedHost(parsed.hostname)
  if (!source) {
    return sendJson(res, 400, {
      ok: false,
      error: '当前仅支持抓取 taptap.cn / taptap.io / itch.io 游戏页面链接',
    })
  }

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 9000)

  try {
    const upstream = await fetch(parsed.toString(), {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
        Referer: source === 'taptap' ? 'https://www.taptap.cn/' : 'https://itch.io/',
      },
    })

    if (!upstream.ok) {
      return sendJson(res, 200, {
        ok: false,
        source,
        url: parsed.toString(),
        error:
          upstream.status === 403 || upstream.status === 429
            ? `目标站点返回 ${upstream.status}（触发风控或限流），请改用「手动贴图链接」或「本地上传截图」。`
            : `页面请求失败（HTTP ${upstream.status}），请检查链接是否可公开访问。`,
      })
    }

    const html = await upstream.text()

    // Detect anti-bot / login challenge pages
    const lowerHtml = html.toLowerCase()
    const looksBlocked =
      html.length < 1500 &&
      (lowerHtml.includes('captcha') ||
        lowerHtml.includes('verify') ||
        lowerHtml.includes('waf') ||
        lowerHtml.includes('access denied'))

    const rawTitle =
      extractMeta(html, ['og:title', 'twitter:title']) || extractTitleTag(html)
    const title = rawTitle
      .replace(/\s*[-–_|·]\s*(TapTap.*|itch\.io.*)$/i, '')
      .trim()

    const description = extractMeta(html, [
      'og:description',
      'twitter:description',
      'description',
    ])

    const coverImage = normalizeImageUrl(
      extractMeta(html, ['og:image', 'twitter:image', 'twitter:image:src'])
    )

    const screenshots = extractScreenshots(html, source, coverImage)

    if (looksBlocked || (!title && !coverImage && screenshots.length === 0)) {
      return sendJson(res, 200, {
        ok: false,
        source,
        url: parsed.toString(),
        error:
          '目标页面返回了防爬验证或需要登录，未能提取公开画面。你可以直接在下方粘贴图片链接或上传本地截图。',
      })
    }

    const warning =
      screenshots.length === 0
        ? '已抓取基础文案，但目标页面通过前端脚本动态加载截图；你可以继续手动补充画面或本地上传截图。'
        : undefined

    return sendJson(res, 200, {
      ok: true,
      source,
      url: parsed.toString(),
      title: title || undefined,
      description: description || undefined,
      coverImage: coverImage || screenshots[0] || undefined,
      screenshots,
      warning,
    })
  } catch (err: any) {
    const isAbort = err?.name === 'AbortError'
    return sendJson(res, 200, {
      ok: false,
      source,
      url: parsed.toString(),
      error: isAbort
        ? '抓取超时（>9s），目标站点响应过慢。请稍后重试或改用本地上传截图。'
        : '抓取请求异常，请检查网络或在 Vercel 生产环境调用。',
    })
  } finally {
    clearTimeout(timeout)
  }
}

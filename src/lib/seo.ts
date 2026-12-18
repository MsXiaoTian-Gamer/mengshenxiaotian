// SEO：路由变化时同步 title / description / canonical / Open Graph / Twitter Card / JSON-LD
const SITE_URL = 'https://msxiaotian.top'
const SITE_NAME = '萌神小天'
const DEFAULT_DESC = '萌神小天独立游戏工作室与 Unity 客户端技术博客：自研游戏作品、交互式技能地图与开发手记'
const OG_IMAGE = SITE_URL + '/og-banner.png'

function ensureMeta(attr: 'name' | 'property', key: string): HTMLElement {
  const sel = attr === 'name' ? 'meta[name="' + key + '"]' : 'meta[property="' + key + '"]'
  let meta = document.querySelector<HTMLElement>(sel)
  if (!meta) {
    meta = document.createElement('meta')
    meta.setAttribute(attr, key)
    document.head.appendChild(meta)
  }
  return meta
}

function ensureCanonical(): HTMLLinkElement {
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!link) {
    link = document.createElement('link')
    link.setAttribute('rel', 'canonical')
    document.head.appendChild(link)
  }
  return link
}

export interface PageMetaOptions {
  path?: string // 相对路径，如 /post/slug
  image?: string // og:image 绝对 URL 或站内路径
  type?: 'website' | 'article' | 'game' | 'profile'
}

function toAbsoluteUrl(raw?: string): string {
  if (!raw) return OG_IMAGE
  if (/^https?:\/\//i.test(raw)) return raw
  return SITE_URL + (raw.startsWith('/') ? raw : '/' + raw)
}

export function setPageMeta(title: string, description?: string, opts?: PageMetaOptions): void {
  document.title = title
  const pathname = opts?.path || (typeof location !== 'undefined' ? location.pathname : '/')
  const url = SITE_URL + pathname
  const desc = description?.trim() || DEFAULT_DESC
  const image = toAbsoluteUrl(opts?.image)
  const inferredType =
    opts?.type ||
    (pathname.startsWith('/post/')
      ? 'article'
      : pathname.startsWith('/projects/')
        ? 'game'
        : pathname === '/about'
          ? 'profile'
          : 'website')

  ensureCanonical().setAttribute('href', url)
  ensureMeta('name', 'description').setAttribute('content', desc)

  ensureMeta('property', 'og:title').setAttribute('content', title)
  ensureMeta('property', 'og:description').setAttribute('content', desc)
  ensureMeta('property', 'og:site_name').setAttribute('content', SITE_NAME)
  ensureMeta('property', 'og:url').setAttribute('content', url)
  ensureMeta('property', 'og:type').setAttribute(
    'content',
    inferredType === 'article' ? 'article' : inferredType === 'profile' ? 'profile' : 'website',
  )
  ensureMeta('property', 'og:image').setAttribute('content', image)
  ensureMeta('property', 'og:locale').setAttribute('content', 'zh_CN')

  ensureMeta('name', 'twitter:card').setAttribute('content', 'summary_large_image')
  ensureMeta('name', 'twitter:title').setAttribute('content', title)
  ensureMeta('name', 'twitter:description').setAttribute('content', desc)
  ensureMeta('name', 'twitter:image').setAttribute('content', image)

  let schema = document.querySelector<HTMLScriptElement>('script[data-page-schema="active"]')
  if (!schema) {
    // 清理旧版 script 节点避免重复
    document.querySelector('script[data-page-schema="article"]')?.remove()
    schema = document.createElement('script')
    schema.type = 'application/ld+json'
    schema.dataset.pageSchema = 'active'
    document.head.appendChild(schema)
  }

  const schemaType =
    inferredType === 'article'
      ? 'TechArticle'
      : inferredType === 'game'
        ? 'VideoGame'
        : inferredType === 'profile'
          ? 'ProfilePage'
          : 'WebSite'

  schema.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': schemaType,
    name: title,
    headline: title,
    description: desc,
    url,
    image,
    inLanguage: 'zh-CN',
    author: { '@type': 'Person', name: SITE_NAME, url: SITE_URL + '/about' },
    publisher: { '@type': 'Person', name: SITE_NAME },
  })
}

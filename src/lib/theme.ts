// 主题管理：默认深色游戏工作室主题（dark），支持一键切换浅色（light）
export function getTheme(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem('blog_theme')
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    /* ignore */
  }
  return 'dark'
}

export function applyTheme(theme: 'light' | 'dark') {
  const root = document.documentElement
  if (theme === 'dark') root.setAttribute('data-theme', 'dark')
  else root.removeAttribute('data-theme')
}

const HLJS_THEMES: Record<'light' | 'dark', string> = {
  light: '/vendor/hljs/github.min.css',
  dark: '/vendor/hljs/github-dark.min.css',
}
const hljsCssLoading: Partial<Record<'light' | 'dark', Promise<void>>> = {}

export function ensureHljsCss(theme: 'light' | 'dark'): Promise<void> {
  const link = document.querySelector<HTMLLinkElement>('link[data-hljs-theme]')
  if (link) {
    if (link.dataset.hljsTheme === theme) return Promise.resolve()
    link.href = HLJS_THEMES[theme]
    link.dataset.hljsTheme = theme
    return Promise.resolve()
  }
  if (!hljsCssLoading[theme]) {
    hljsCssLoading[theme] = new Promise((resolve, reject) => {
      const el = document.createElement('link')
      el.rel = 'stylesheet'
      el.href = HLJS_THEMES[theme]
      el.dataset.hljsTheme = theme
      el.onload = () => resolve()
      el.onerror = () => {
        delete hljsCssLoading[theme]
        reject(new Error('hljs 主题 CSS 加载失败: ' + HLJS_THEMES[theme]))
      }
      document.head.appendChild(el)
    })
  }
  return hljsCssLoading[theme]!
}

export function toggleTheme(): 'light' | 'dark' {
  const next = getTheme() === 'dark' ? 'light' : 'dark'
  try {
    localStorage.setItem('blog_theme', next)
  } catch {
    /* ignore */
  }
  applyTheme(next)
  const hl = document.querySelector<HTMLLinkElement>('link[data-hljs-theme]')
  if (hl) {
    hl.href = HLJS_THEMES[next]
    hl.dataset.hljsTheme = next
  }
  return next
}

export function initTheme() {
  document.documentElement.removeAttribute('data-crt')
  applyTheme(getTheme())
}

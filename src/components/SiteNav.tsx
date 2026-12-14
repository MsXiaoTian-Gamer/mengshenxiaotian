import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { ThemeToggleButton } from './widgets'
import { primaryNavRoutes } from '../app/routes'
import { getCrt, setCrt, type CrtPalette } from '../lib/theme'

const PALETTES: { id: CrtPalette; label: string }[] = [
  { id: 'green', label: '磷光绿' },
  { id: 'amber', label: '琥珀暖光' },
  { id: 'blue', label: '蓝磷冷光' },
]

export default function SiteNav() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [palette, setPalette] = useState<CrtPalette>(() => getCrt())
  const { pathname } = useLocation()

  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  useEffect(() => {
    const onCrt = (e: Event) => {
      const detail = (e as CustomEvent<CrtPalette>).detail
      if (detail) setPalette(detail)
    }
    window.addEventListener('crt:change', onCrt)
    return () => window.removeEventListener('crt:change', onCrt)
  }, [])

  const openCommandPalette = () => {
    const event = new KeyboardEvent('keydown', {
      key: 'k',
      metaKey: true,
      ctrlKey: true,
      bubbles: true,
    })
    window.dispatchEvent(event)
  }

  return (
    <header className="site-nav v4-nav" role="banner">
      <div className="site-nav-inner v4-nav-inner">
        <NavLink to="/" className="site-nav-brand v4-brand">
          <span className="v4-brand-dot" aria-hidden="true" />
          <span>萌神小天</span>
          <span className="v4-brand-pill">STUDIO</span>
        </NavLink>

        <nav className="site-nav-links v4-nav-links" aria-label="主导航">
          {primaryNavRoutes.map(({ path, navLabel }) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) => (isActive ? 'is-active' : '')}
            >
              {navLabel}
            </NavLink>
          ))}
        </nav>

        <div className="v4-nav-actions">
          <button
            type="button"
            className="v4-cmd-trigger"
            onClick={openCommandPalette}
            aria-label="打开全站快速搜索"
            title="全站搜索 (⌘K / Ctrl+K)"
          >
            <span className="v4-cmd-icon" aria-hidden="true">
              ⌕
            </span>
            <span className="v4-cmd-text">搜索</span>
            <kbd>⌘K</kbd>
          </button>

          <div className="v5-palette-pills" role="group" aria-label="切换站点配色">
            {PALETTES.map((p) => (
              <button
                key={p.id}
                type="button"
                data-palette={p.id}
                className={`v5-palette-dot ${palette === p.id ? 'is-active' : ''}`}
                title={`配色：${p.label}`}
                aria-label={`切换到${p.label}配色`}
                aria-pressed={palette === p.id}
                onClick={() => {
                  setCrt(p.id)
                  setPalette(p.id)
                }}
              />
            ))}
          </div>

          <ThemeToggleButton className="site-nav-theme v4-theme-btn" />

          <button
            type="button"
            className={'v4-mobile-toggle' + (mobileOpen ? ' is-open' : '')}
            aria-label={mobileOpen ? '关闭导航菜单' : '打开导航菜单'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="v4-mobile-drawer" aria-label="移动端导航">
          {primaryNavRoutes.map(({ path, navLabel }) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) => (isActive ? 'is-active' : '')}
            >
              {navLabel}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  )
}

import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { ThemeToggleButton } from './widgets'
import { primaryNavRoutes } from '../app/routes'

export default function SiteNav() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!mobileOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [mobileOpen])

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

          <ThemeToggleButton className="site-nav-theme v4-theme-btn" />

          <button
            type="button"
            className={'v4-mobile-toggle' + (mobileOpen ? ' is-open' : '')}
            aria-label={mobileOpen ? '关闭导航菜单' : '打开导航菜单'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMobileOpen((v) => !v)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav id="mobile-nav-drawer" className="v4-mobile-drawer" aria-label="移动端导航">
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

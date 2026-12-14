import { Component, Suspense, useEffect, type ErrorInfo, type ReactNode } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { appRoutes } from './app/routes'
import { initTheme } from './lib/theme'
import { ProgressAndBackTop } from './components/widgets'
import CommandPalette from './components/CommandPalette'
import SiteNav from './components/SiteNav'
import SiteFooter from './components/SiteFooter'
import { Mascot } from './components/Mascot'

function RouteFallback() {
  return (
    <div className="route-fallback v4-fallback" role="status">
      <span className="v4-spinner" aria-hidden="true" />
      <span>正在加载页面…</span>
    </div>
  )
}

class AppErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('App render error', error, info)
  }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <main className="app-error" role="alert">
        <p className="app-error-code">SYSTEM ERROR</p>
        <h1>页面暂时无法显示</h1>
        <p>可以刷新页面重试；如果问题持续，请到 GitHub 讨论区反馈。</p>
        <button type="button" onClick={() => window.location.reload()}>
          重新加载
        </button>
      </main>
    )
  }
}

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname])
  return null
}

export default function App() {
  const { pathname } = useLocation()

  useEffect(() => {
    initTheme()
  }, [])

  return (
    <div className="v4-app-shell">
      <a className="skip-link" href="#mainContent">
        跳到主要内容
      </a>
      <ScrollToTop />
      <SiteNav />
      <ProgressAndBackTop />
      <CommandPalette />
      <Mascot />
      <div className="v4-app-main">
        <AppErrorBoundary key={pathname}>
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              {appRoutes.map((route) => (
                <Route key={route.path} path={route.path} element={route.element} />
              ))}
            </Routes>
          </Suspense>
        </AppErrorBoundary>
      </div>
      <SiteFooter />
    </div>
  )
}

import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { setPageMeta } from '../lib/seo'

export default function NotFoundPage() {
  useEffect(() => {
    setPageMeta('404 - 页面未找到 - 萌神小天')
  }, [])

  return (
    <main className="v4-detail-page" id="mainContent">
      <div className="v4-404-card">
        <span className="v4-kicker">ERROR 404 · NOT FOUND</span>
        <h1>404</h1>
        <p>这个页面可能已经迁移或不存在了，你可以从下方继续浏览：</p>
        <div className="v4-404-actions">
          <Link to="/" className="v4-btn v4-btn-primary">
            回到首页
          </Link>
          <Link to="/projects" className="v4-btn v4-btn-secondary">
            游戏作品集
          </Link>
          <Link to="/workbench" className="v4-btn v4-btn-secondary">
            数据工作台
          </Link>
          <Link to="/archive" className="v4-btn v4-btn-ghost">
            文章归档
          </Link>
        </div>
      </div>
    </main>
  )
}

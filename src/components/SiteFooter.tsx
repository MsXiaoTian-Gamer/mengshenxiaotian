import { Link, useLocation } from 'react-router-dom'
import { ARTICLES } from '../data/articles'
import { TAPTAP_PROFILE_URL } from '../data/links'
import { DEFAULT_WORKBENCH_GAMES } from '../data/workbenchGames'

export default function SiteFooter() {
  const { pathname } = useLocation()
  if (pathname.startsWith('/workbench')) return null

  return (
    <footer className="v4-footer" role="contentinfo">
      <div className="v4-footer-inner">
        <div className="v4-footer-brand">
          <Link to="/" className="v4-footer-logo">
            <span className="v4-brand-dot" aria-hidden="true" />
            萌神小天
            <span className="v4-brand-pill">STUDIO</span>
          </Link>
          <p className="v4-footer-desc">
            独立游戏工作室与 Unity 客户端技术博客。记录玩法原型、数值架构、性能优化与 TapTap 商业化上线实战。
          </p>
          <div className="v4-footer-badges">
            <span>🎮 {DEFAULT_WORKBENCH_GAMES.length} 款自研作品</span>
            <span>✍️ {ARTICLES.length} 篇实战文章</span>
          </div>
        </div>

        <div className="v4-footer-cols">
          <div className="v4-footer-col">
            <h3>核心板块</h3>
            <Link to="/projects">游戏作品集</Link>
            <Link to="/archive">全部文章</Link>
            <Link to="/workbench">游戏数据工作台</Link>
            <Link to="/about">关于工作室</Link>
          </div>
          <div className="v4-footer-col">
            <h3>Unity 专栏</h3>
            <Link to="/unity-roadmap">Unity 技能路线地图</Link>
            <Link to="/learn">阶段自检清单</Link>
            <Link to="/quiz">Unity 面试题库</Link>
            <Link to="/unity-daily">Unity 每日资讯</Link>
          </div>
          <div className="v4-footer-col">
            <h3>关注与订阅</h3>
            <a href="https://github.com/MsXiaoTian-Gamer" target="_blank" rel="noopener noreferrer">
              GitHub ↗
            </a>
            <a href={TAPTAP_PROFILE_URL} target="_blank" rel="noopener noreferrer">
              TapTap 主页 ↗
            </a>
            <a
              href="https://msxiaotian.itch.io/tiny-pet-sand-wars"
              target="_blank"
              rel="noopener noreferrer"
            >
              itch.io ↗
            </a>
            <a href="/feed.xml" target="_blank" rel="noopener noreferrer">
              RSS 订阅 ↗
            </a>
          </div>
        </div>
      </div>

      <div className="v4-footer-bottom">
        <span>© {new Date().getFullYear()} 萌神小天 · Indie Game Studio</span>
        <span>Built with React + TypeScript + Vite</span>
      </div>
    </footer>
  )
}

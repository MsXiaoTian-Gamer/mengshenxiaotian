import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { setPageMeta } from '../lib/seo'
import { TAPTAP_PROFILE_URL } from '../data/links'

// Tiny Pet Sand Wars —— Unity WebGL 导出版（独立 Vercel 项目 tiny-sand-war）
const GAME_URL = 'https://tiny-sand-war.vercel.app/'

export default function PlayPage() {
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  const frameRef = useRef<HTMLIFrameElement>(null)

  useEffect(() => {
    setPageMeta(
      '试玩：Tiny Pet Sand Wars - 萌神小天',
      'Unity WebGL 即时试玩《Tiny Pet Sand Wars》，浏览器直接开玩',
    )
  }, [])

  return (
    <main className="tsw-page" id="mainContent">
      <div className="tsw-head">
        <div>
          <span className="v4-kicker">UNITY 6 WEBGL · PLAYABLE DEMO</span>
          <span className="tsw-brand">Tiny Pet Sand Wars</span>
        </div>
        <div className="tsw-links">
          <Link className="tsw-ext" to="/projects/the-pet-sand-war">
            作品详情 →
          </Link>
          <a className="tsw-ext" href={TAPTAP_PROFILE_URL} target="_blank" rel="noreferrer">
            TapTap 主页 ↗
          </a>
          <a
            className="tsw-ext"
            href="https://msxiaotian.itch.io/tiny-pet-sand-wars"
            target="_blank"
            rel="noreferrer"
          >
            itch.io ↗
          </a>
          <Link className="tsw-ext" to="/play/pong" title="休闲彩蛋小游戏">
            彩蛋 Pong ▸
          </Link>
        </div>
      </div>

      <div className={'tsw-frame-wrap' + (loaded ? ' loaded' : '')}>
        {!loaded && !failed && (
          <div className="tsw-loading">
            <div className="v4-spinner" aria-hidden="true" />
            <div className="tsw-loading-text" style={{ marginTop: 10 }}>
              正在加载 Unity WebGL 试玩环境…
            </div>
            <p>首次加载需下载约 84MB 资源，建议使用桌面端 Chrome / Edge 浏览器游玩</p>
          </div>
        )}
        {failed && (
          <div className="tsw-failed">
            游戏加载失败（目标地址暂不可达），请检查网络或前往 itch.io 页面试玩。
          </div>
        )}
        <iframe
          ref={frameRef}
          title="Tiny Pet Sand Wars WebGL"
          src={GAME_URL}
          className="tsw-frame"
          allow="fullscreen; autoplay"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      </div>

      <p className="tsw-foot">
        Unity 6 WebGL 构建 · 键盘 WASD / 方向键移动 · 独立游戏练习作品
      </p>
    </main>
  )
}

import { useEffect, useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { TAPTAP_PROFILE_URL } from '../data/links'
import {
  getPublicPreviewUrl,
  isGameUnreleased,
  loadWorkbenchGames,
  STATUS_META,
  type GameStatus,
} from '../data/workbenchGames'
import { setPageMeta } from '../lib/seo'

const UNRELEASED_COPY: Record<
  Exclude<GameStatus, 'published'>,
  { kicker: string; headline: string; desc: string; tip: string }
> = {
  polishing: {
    kicker: 'COMING SOON · 打磨中',
    headline: '作品正在上线前打磨，尚未正式发布',
    desc: '这款游戏的核心玩法与画面已基本成型，目前正处于体验细节打磨、真机验证与上线筹备阶段，暂未开放公开试玩链接。',
    tip: '上线后将第一时间同步公开试玩入口，欢迎先在项目档案中查看实机截图、数值架构与迭代日志。',
  },
  active: {
    kicker: 'IN DEVELOPMENT · 开发中',
    headline: '作品仍在积极开发中，尚未正式发布',
    desc: '这款游戏目前处于研发迭代阶段，玩法内容与系统仍在持续完善，暂未对外开放公开试玩页面。',
    tip: '你可以先浏览项目研发档案了解设计思路与最新进展，或体验下方已经正式上线的作品。',
  },
  archived: {
    kicker: 'ARCHIVED · 暂未公开发布',
    headline: '该作品当前处于归档状态，暂未公开发布',
    desc: '该项目目前作为阶段性研发存档保留在工作室作品集中，暂未提供对外公开试玩地址。',
    tip: '你可以查看该项目的研发档案与记录，或浏览其他已正式发布的独立游戏。',
  },
}

export default function GameUnreleasedPage() {
  const { id } = useParams<{ id: string }>()
  const games = useMemo(() => loadWorkbenchGames(), [])
  const game = useMemo(() => games.find((g) => g.id === id) ?? null, [games, id])
  const publishedGames = useMemo(
    () => games.filter((g) => g.status === 'published'),
    [games],
  )

  useEffect(() => {
    if (!game) {
      setPageMeta('暂未找到该作品 - 萌神小天', '未找到对应的游戏作品记录')
      return
    }
    if (isGameUnreleased(game)) {
      setPageMeta(
        `${game.name} 暂未发布 - 萌神小天`,
        `${game.name} 当前处于「${STATUS_META[game.status].label}」阶段，尚未正式发布，敬请期待。`,
        { image: game.coverImage },
      )
    } else {
      setPageMeta(
        `${game.name} 已正式发布 - 萌神小天`,
        `${game.name} 已正式上线，前往体验或查看完整项目档案。`,
        { image: game.coverImage },
      )
    }
  }, [game])

  if (!game) {
    return (
      <main className="unrel-page" id="mainContent">
        <section className="unrel-card unrel-card-empty">
          <span className="v4-kicker">GAME STATUS</span>
          <h1>未找到对应的游戏作品</h1>
          <p className="unrel-desc">该链接对应的游戏项目不存在或已被移除。</p>
          <div className="unrel-actions">
            <Link to="/projects" className="v4-btn v4-btn-primary">
              返回全部作品 →
            </Link>
            <Link to="/" className="v4-btn v4-btn-secondary">
              回到首页
            </Link>
          </div>
        </section>
      </main>
    )
  }

  const st = STATUS_META[game.status]
  const publicPlayUrl = getPublicPreviewUrl(game)

  if (!isGameUnreleased(game)) {
    return (
      <main className="unrel-page" id="mainContent">
        <nav className="v4-breadcrumb" aria-label="面包屑">
          <Link to="/projects">← 返回全部作品</Link>
          <span>/</span>
          <Link to={`/projects/${game.id}`}>{game.name}</Link>
          <span>/</span>
          <span>发布状态</span>
        </nav>

        <section className="unrel-card">
          <div className="unrel-status-row">
            <span className={`wb-badge ${st.className}`}>
              <span className="wb-dot" />
              {st.label}
            </span>
            <span className="wb-ver-chip">{game.version}</span>
            <span className="wb-badge wb-badge-engine">{game.engine}</span>
          </div>
          <h1>{game.name} 已正式发布</h1>
          <p className="unrel-desc">{game.pitch}</p>
          <div className="unrel-actions">
            {publicPlayUrl && (
              <a
                href={publicPlayUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="v4-btn v4-btn-primary"
              >
                立即前往试玩 ↗
              </a>
            )}
            <Link to={`/projects/${game.id}`} className="v4-btn v4-btn-secondary">
              查看作品详情 →
            </Link>
          </div>
        </section>
      </main>
    )
  }

  const copy = UNRELEASED_COPY[game.status as Exclude<GameStatus, 'published'>]
  const latestLog = game.changelog[0]
  const openTodos = game.todos.filter((t) => !t.done).slice(0, 3)

  return (
    <main className="unrel-page" id="mainContent">
      <nav className="v4-breadcrumb" aria-label="面包屑">
        <Link to="/projects">← 返回全部作品</Link>
        <span>/</span>
        <Link to={`/projects/${game.id}`}>{game.name}</Link>
        <span>/</span>
        <span>暂未发布</span>
      </nav>

      <section className="unrel-card" aria-labelledby="unrel-title">
        <div className="unrel-hero-grid">
          <div className="unrel-cover-box">
            {game.coverImage ? (
              <img src={game.coverImage} alt={`${game.name} 开发中封面`} />
            ) : (
              <div className="unrel-cover-fallback">{game.engine}</div>
            )}
            <div className="unrel-cover-overlay">
              <span className="unrel-lock-pill">暂未发布 · COMING SOON</span>
            </div>
          </div>

          <div className="unrel-copy">
            <span className="v4-kicker">{copy.kicker}</span>
            <div className="unrel-status-row">
              <span className={`wb-badge ${st.className}`}>
                <span className="wb-dot" />
                {st.label}
              </span>
              <span className="wb-ver-chip">{game.version}</span>
              <span className="wb-badge wb-badge-engine">{game.engine}</span>
            </div>

            <h1 id="unrel-title">{game.name}</h1>
            <p className="unrel-headline">{copy.headline}</p>
            <p className="unrel-desc">{copy.desc}</p>
            <p className="unrel-tip">{copy.tip}</p>

            <div className="unrel-actions">
              <Link to={`/projects/${game.id}`} className="v4-btn v4-btn-primary">
                查看项目研发档案 →
              </Link>
              <Link to="/projects" className="v4-btn v4-btn-secondary">
                ← 返回全部作品
              </Link>
              <a
                href={TAPTAP_PROFILE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="v4-btn v4-btn-ghost"
              >
                关注 TapTap 主页 ↗
              </a>
            </div>
          </div>
        </div>

        <div className="unrel-info-grid">
          <div className="unrel-info-box">
            <h2>当前研发进度</h2>
            <dl className="unrel-meta-list">
              <div>
                <dt>当前阶段</dt>
                <dd>{st.label}（尚未公开上线）</dd>
              </div>
              <div>
                <dt>内部版本</dt>
                <dd>{game.version}</dd>
              </div>
              <div>
                <dt>最近更新</dt>
                <dd>{game.updatedAt}</dd>
              </div>
              <div>
                <dt>开发引擎</dt>
                <dd>{game.engine}</dd>
              </div>
            </dl>
          </div>

          <div className="unrel-info-box">
            <h2>{latestLog ? `最新动态 · ${latestLog.version}` : '作品简介'}</h2>
            <p className="unrel-log-text">{latestLog ? latestLog.note : game.pitch}</p>
            {openTodos.length > 0 && (
              <div className="unrel-todos">
                <h3>上线前待完成事项</h3>
                <ul>
                  {openTodos.map((todo, idx) => (
                    <li key={idx}>{todo.text}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </section>

      {publishedGames.length > 0 && (
        <section className="unrel-alt-section" aria-labelledby="unrel-published-title">
          <div className="unrel-alt-head">
            <div>
              <span className="v4-kicker">PLAY NOW · 已上线作品</span>
              <h2 id="unrel-published-title">等待期间，先体验这些已发布的游戏</h2>
            </div>
            <Link to="/projects" className="st-sec-more">
              查看全部作品 →
            </Link>
          </div>

          <div className="unrel-alt-grid">
            {publishedGames.map((item) => {
              const playUrl = getPublicPreviewUrl(item)
              return (
                <article key={item.id} className="unrel-alt-card">
                  <div className="unrel-alt-top">
                    <span className="wb-badge wb-status-published">
                      <span className="wb-dot" />
                      已上线
                    </span>
                    <span className="wb-ver-chip">{item.version}</span>
                  </div>
                  <h3>{item.name}</h3>
                  <p>{item.pitch}</p>
                  <div className="unrel-alt-links">
                    <Link to={`/projects/${item.id}`}>作品详情 →</Link>
                    {playUrl && (
                      <a href={playUrl} target="_blank" rel="noopener noreferrer">
                        立即试玩 ↗
                      </a>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        </section>
      )}
    </main>
  )
}

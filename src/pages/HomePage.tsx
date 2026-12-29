import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import AmbientCanvas from '../components/AmbientCanvas'
import { ARTICLES_SORTED } from '../data/articles'
import { POST_MINUTES } from '../data/generated-meta'
import {
  getPublicPreviewUrl,
  getUnreleasedPath,
  isGameUnreleased,
  loadWorkbenchGames,
  STATUS_META,
} from '../data/workbenchGames'
import {
  handleSpotlightLeave,
  handleSpotlightMove,
  useCountUp,
  useScrollReveal,
} from '../hooks/useStudioMotion'
import { KIND_LABELS } from '../lib/blog'
import { setPageMeta } from '../lib/seo'
import { reportSiteVisit } from '../lib/stats'

interface DailyQuestion {
  question: string
  category: string
  points: string[]
}

const LAUNCH_TS = new Date('2025-10-11T00:00:00').getTime()

function computeOnlineDays(): number {
  return Math.max(1, Math.floor((Date.now() - LAUNCH_TS) / 86_400_000) + 1)
}

const ROADMAP_ZONES = [
  '启蒙群岛',
  '引擎核心大陆',
  '架构要塞',
  '渲染与 TA 峰峦',
  '工程与性能工坊',
  '联机与前沿星域',
]

export default function HomePage() {
  const games = useMemo(() => loadWorkbenchGames(), [])
  const [question, setQuestion] = useState<DailyQuestion | null>(null)
  const [dayNo, setDayNo] = useState(1)
  const [answerOpen, setAnswerOpen] = useState(false)

  const flagship = games[0]
  const showcaseGames = useMemo(() => games.slice(1, 4), [games])
  const latestArticles = useMemo(() => ARTICLES_SORTED.slice(0, 6), [])
  const publishedCount = useMemo(
    () => games.filter((g) => g.status === 'published').length,
    [games],
  )
  const onlineDays = useMemo(() => computeOnlineDays(), [])

  const animGames = useCountUp(games.length, 700)
  const animPublished = useCountUp(publishedCount, 800)
  const animArticles = useCountUp(ARTICLES_SORTED.length, 850)
  const animDays = useCountUp(onlineDays, 900)

  useScrollReveal([games.length, latestArticles.length])

  useEffect(() => {
    setPageMeta(
      '萌神小天 · Indie Game Studio',
      '独立游戏工作室与 Unity 客户端技术博客：展示自研游戏作品、交互式 Unity 技能地图与开发手记',
    )
    reportSiteVisit()
  }, [])

  useEffect(() => {
    let active = true
    import('../data/unityQuestions')
      .then((m) => {
        if (!active) return
        setQuestion(m.getDailyQuestion())
        setDayNo(Math.max(1, m.dayIndex() + 1))
      })
      .catch(() => undefined)
    return () => {
      active = false
    }
  }, [])

  return (
    <main className="st-home" id="mainContent">
      <div className="st-ambient-wrap" aria-hidden="true">
        <AmbientCanvas />
      </div>

      <div className="st-container">
        {/* ====== 编辑部非对称 Hero + 首屏旗舰展台（单一视觉焦点） ====== */}
        <section className="st-hero st-hero-split" aria-labelledby="hero-title">
          <div className="st-hero-copy">
            <p className="st-hero-eyebrow">独立游戏工作室 · Unity 6 &amp; TapTap Maker</p>
            <h1 id="hero-title" className="st-hero-title">
              把好玩的点子，做成
              <span className="st-hero-accent">真正能上手玩的游戏</span>。
            </h1>
            <p className="st-hero-desc">
              你好，我是萌神小天——独立游戏创作者与 Unity 客户端开发者。这里陈列我亲手打磨的商业化小游戏与 Unity 6 工程作品，并持续沉淀面向游戏开发者的实战手记与交互式技能地图。
            </p>
            <div className="st-hero-actions">
              <Link to="/projects" className="v4-btn v4-btn-primary">
                探索全部作品 →
              </Link>
              <Link to="/unity-roadmap" className="v4-btn v4-btn-secondary">
                Unity 技能地图
              </Link>
              <Link to="/workbench" className="v4-btn v4-btn-ghost">
                研发工作台
              </Link>
            </div>

            <div className="st-telemetry" aria-label="工作室核心数据">
              <div className="st-tele-item">
                <span className="st-tele-val">{String(animGames).padStart(2, '0')}</span>
                <span className="st-tele-label">自研游戏作品</span>
              </div>
              <div className="st-tele-item">
                <span className="st-tele-val">{String(animPublished).padStart(2, '0')}</span>
                <span className="st-tele-label">已上线平台</span>
              </div>
              <div className="st-tele-item">
                <span className="st-tele-val">{animArticles}</span>
                <span className="st-tele-label">开发与技术文章</span>
              </div>
              <div className="st-tele-item">
                <span className="st-tele-val">{animDays}d</span>
                <span className="st-tele-label">持续迭代天数</span>
              </div>
            </div>
          </div>

          {flagship && (
            <article
              className="st-hero-stage st-fx-card"
              aria-label={`当前旗舰项目：${flagship.name}`}
              onMouseMove={(e) => handleSpotlightMove(e, true)}
              onMouseLeave={handleSpotlightLeave}
            >
              <Link to={`/projects/${flagship.id}`} className="st-stage-media">
                {flagship.coverImage ? (
                  <img src={flagship.coverImage} alt={`${flagship.name} 封面`} />
                ) : (
                  <div className="st-game-cover-fallback">{flagship.engine}</div>
                )}
                <span className="st-spotlight-badge">最新主力 · {flagship.version}</span>
              </Link>
              <div className="st-stage-body">
                <div className="project-card-toprow">
                  <span className={`wb-badge ${STATUS_META[flagship.status].className}`}>
                    <span className="wb-dot" />
                    {STATUS_META[flagship.status].label}
                  </span>
                  <span className="wb-ver-chip">{flagship.engine}</span>
                </div>
                <h2 className="st-stage-title">{flagship.name}</h2>
                <p className="st-stage-pitch">{flagship.pitch}</p>
                {flagship.metrics.length > 0 && (
                  <div className="st-metrics-row">
                    {flagship.metrics.slice(0, 3).map((m) => (
                      <div key={m.key} className="st-metric-box">
                        <span>{m.key}</span>
                        <strong>{m.value}</strong>
                      </div>
                    ))}
                  </div>
                )}
                <div className="st-bento-actions">
                  <Link to={`/projects/${flagship.id}`} className="v4-btn v4-btn-primary">
                    查看项目档案 →
                  </Link>
                  {getPublicPreviewUrl(flagship) ? (
                    <a
                      href={getPublicPreviewUrl(flagship)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="v4-btn v4-btn-secondary"
                    >
                      在线试玩 ↗
                    </a>
                  ) : isGameUnreleased(flagship) ? (
                    <Link to={getUnreleasedPath(flagship.id)} className="v4-btn v4-btn-secondary">
                      暂未发布 · 查看说明 →
                    </Link>
                  ) : (
                    <Link to="/workbench" className="v4-btn v4-btn-secondary">
                      进入工作台
                    </Link>
                  )}
                </div>
              </div>
            </article>
          )}
        </section>

        {/* ====== 精选作品展柜 ====== */}
        <section className="st-section" id="featured-games" aria-labelledby="home-games-title">
          <div className="st-sec-head">
            <div>
              <h2 id="home-games-title" className="st-sec-title">
                精选游戏作品
              </h2>
              <p className="st-sec-sub">覆盖城市建造、蒸汽朋克放置、3D 肉鸽与休闲策略原型</p>
            </div>
            <Link to="/projects" className="st-sec-more">
              全部 {games.length + 1} 个项目 →
            </Link>
          </div>

          <div className="st-game-grid">
            {showcaseGames.map((game, i) => {
              const st = STATUS_META[game.status]
              return (
                <article
                  key={game.id}
                  className="st-game-card st-fx-card st-reveal"
                  style={{ '--reveal-delay': `${i * 60}ms` } as CSSProperties}
                  onMouseMove={(e) => handleSpotlightMove(e, true)}
                  onMouseLeave={handleSpotlightLeave}
                >
                  <Link to={`/projects/${game.id}`} className="st-game-cover">
                    {game.coverImage ? (
                      <img src={game.coverImage} alt={`${game.name} 封面`} loading="lazy" />
                    ) : (
                      <div className="st-game-cover-fallback">{game.engine}</div>
                    )}
                  </Link>
                  <div className="st-game-card-body">
                    <div className="project-card-toprow">
                      <span className={`wb-badge ${st.className}`}>
                        <span className="wb-dot" />
                        {st.label}
                      </span>
                      <span className="wb-ver-chip">{game.version}</span>
                    </div>
                    <h3>{game.name}</h3>
                    <p>{game.pitch}</p>
                    <div className="st-tags">
                      <span>{game.engine}</span>
                      {game.tags.slice(0, 2).map((t) => (
                        <span key={t}>{t}</span>
                      ))}
                    </div>
                    <div className="st-card-links">
                      <Link to={`/projects/${game.id}`}>作品详情 →</Link>
                      {getPublicPreviewUrl(game) ? (
                        <a href={getPublicPreviewUrl(game)} target="_blank" rel="noopener noreferrer">
                          试玩 ↗
                        </a>
                      ) : isGameUnreleased(game) ? (
                        <Link to={getUnreleasedPath(game.id)}>暂未发布 →</Link>
                      ) : (
                        <Link to="/workbench">工作台</Link>
                      )}
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </section>

        {/* ====== Unity 开发者枢纽 ====== */}
        <section className="st-section" id="unity-hub" aria-labelledby="home-unity-title">
          <div className="st-sec-head">
            <div>
              <h2 id="home-unity-title" className="st-sec-title">
                Unity 技能地图与客户端沉淀
              </h2>
              <p className="st-sec-sub">交互式 20 节点成长路线与每日客户端面试自测</p>
            </div>
            <Link to="/learn" className="st-sec-more">
              阶段自检清单 →
            </Link>
          </div>

          <div className="st-bento-2">
            <div className="st-bento-card st-bento-roadmap">
              <div>
                <p className="st-card-meta">20 个核心节点 · 6 大主题域</p>
                <h3>Unity 学习路线交互式世界地图</h3>
                <p>
                  从 C# 底座、引擎核心机制到 URP/Shader、HybridCLR 热更新、性能优化与 DOTS/Unity 6。支持小地图漫游、前置路径耗时估算，直连 Bilibili 与 Unity 中文课堂精选课程。
                </p>
                <div className="st-zone-pills">
                  {ROADMAP_ZONES.map((zone) => (
                    <span key={zone}>{zone}</span>
                  ))}
                </div>
              </div>
              <div className="st-bento-actions">
                <Link to="/unity-roadmap" className="v4-btn v4-btn-primary">
                  进入交互式技能地图 →
                </Link>
                <Link to="/unity-daily" className="v4-btn v4-btn-ghost">
                  Unity 日报
                </Link>
              </div>
            </div>

            <div className="st-bento-card">
              <div>
                <p className="st-card-meta">
                  每日一题 · 第 {String(dayNo).padStart(3, '0')} 期
                </p>
                <h3>客户端面试要点自测</h3>
                {question ? (
                  <>
                    <p className="st-quiz-q">{question.question}</p>
                    {answerOpen && (
                      <div className="st-quiz-answer">
                        <ul>
                          {question.points.slice(0, 3).map((pt, i) => (
                            <li key={i}>{pt}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </>
                ) : (
                  <p>正在加载今日客户端题目…</p>
                )}
              </div>
              <div className="st-bento-actions">
                <button
                  type="button"
                  className="v4-btn v4-btn-secondary"
                  aria-expanded={answerOpen}
                  onClick={() => setAnswerOpen((v) => !v)}
                >
                  {answerOpen ? '收起答题要点' : '展开答题要点'}
                </button>
                <Link to="/quiz" className="v4-btn v4-btn-ghost">
                  浏览全量题库 →
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ====== 最新开发手记（编辑部细线索引列表，避免盒子疲劳） ====== */}
        <section className="st-section" id="latest-articles" aria-labelledby="home-articles-title">
          <div className="st-sec-head">
            <div>
              <h2 id="home-articles-title" className="st-sec-title">
                最新开发手记
              </h2>
              <p className="st-sec-sub">独立游戏迭代复盘、Unity 架构实践与大厂客户端面经</p>
            </div>
            <Link to="/archive" className="st-sec-more">
              全部 {ARTICLES_SORTED.length} 篇文章 →
            </Link>
          </div>

          <div className="st-article-list">
            {latestArticles.map((art) => (
              <Link key={art.slug} to={`/post/${art.slug}`} className="st-article-row">
                <time className="st-article-date" dateTime={art.date}>
                  {art.date}
                </time>
                <span className="st-article-kind">{KIND_LABELS[art.kind] || art.kind}</span>
                <span className="st-article-row-title">{art.title}</span>
                <span className="st-article-read">
                  {POST_MINUTES[art.slug] || 1} min
                  <span className="st-article-arrow" aria-hidden="true">
                    →
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  )
}

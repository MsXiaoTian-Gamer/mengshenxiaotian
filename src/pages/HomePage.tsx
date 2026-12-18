import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import AmbientCanvas from '../components/AmbientCanvas'
import { ARTICLES_SORTED } from '../data/articles'
import { POST_MINUTES } from '../data/generated-meta'
import { loadWorkbenchGames, STATUS_META } from '../data/workbenchGames'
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

function getOnlineDays(): number {
  const launchDate = new Date('2025-10-11T00:00:00')
  return Math.max(1, Math.floor((Date.now() - launchDate.getTime()) / 86_400_000) + 1)
}

export default function HomePage() {
  const games = useMemo(() => loadWorkbenchGames(), [])
  const [question, setQuestion] = useState<DailyQuestion | null>(null)
  const [dayNo, setDayNo] = useState(1)
  const [answerOpen, setAnswerOpen] = useState(false)

  const flagship = games[0]
  const showcaseGames = games.slice(1, 4)
  const latestArticles = useMemo(() => ARTICLES_SORTED.slice(0, 6), [])
  const publishedCount = games.filter((g) => g.status === 'published').length

  const animGames = useCountUp(games.length, 800)
  const animPublished = useCountUp(publishedCount, 900)
  const animArticles = useCountUp(ARTICLES_SORTED.length, 1000)
  const animDays = useCountUp(getOnlineDays(), 1100)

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
      {/* 交互式粒子星场画布 */}
      <div className="st-ambient-wrap">
        <AmbientCanvas />
      </div>

      <div className="st-container">
        {/* ====== HERO ====== */}
        <section className="st-hero">
          <div className="st-hero-pill st-reveal" style={{ '--reveal-delay': '0ms' } as CSSProperties}>
            <span className="st-hero-pill-dot" aria-hidden="true" />
            <span>INDIE GAME STUDIO · UNITY 6 &amp; TAPTAP MAKER</span>
          </div>
          <h1 className="st-hero-title st-reveal" style={{ '--reveal-delay': '70ms' } as CSSProperties}>
            把好玩的点子，做成
            <em>真正能上手玩的游戏</em>。
          </h1>
          <p className="st-hero-desc st-reveal" style={{ '--reveal-delay': '140ms' } as CSSProperties}>
            你好，我是萌神小天——独立游戏创作者与 Unity 客户端开发者。这里陈列我亲手打磨的商业化小游戏与 Unity 6 工程作品，并持续沉淀面向游戏开发者的实战文章与交互式学习地图。
          </p>
          <div className="st-hero-actions st-reveal" style={{ '--reveal-delay': '210ms' } as CSSProperties}>
            <Link to="/projects" className="v4-btn v4-btn-primary">
              🎮 探索游戏作品集 →
            </Link>
            <Link to="/unity-roadmap" className="v4-btn v4-btn-secondary">
              🗺️ Unity 技能路线地图
            </Link>
            <Link to="/workbench" className="v4-btn v4-btn-ghost">
              🧰 游戏数据工作台
            </Link>
          </div>

          <div
            className="st-telemetry st-reveal"
            style={{ '--reveal-delay': '280ms' } as CSSProperties}
            aria-label="工作室核心数据"
          >
            <div className="st-tele-item">
              <span className="st-tele-val">{String(animGames).padStart(2, '0')}</span>
              <span className="st-tele-label">收录自研游戏作品</span>
            </div>
            <div className="st-tele-item">
              <span className="st-tele-val">{String(animPublished).padStart(2, '0')}</span>
              <span className="st-tele-label">TapTap / itch.io 已上线</span>
            </div>
            <div className="st-tele-item">
              <span className="st-tele-val">{animArticles}</span>
              <span className="st-tele-label">技术与开发日志文章</span>
            </div>
            <div className="st-tele-item">
              <span className="st-tele-val">{animDays}d</span>
              <span className="st-tele-label">工作室持续迭代天数</span>
            </div>
          </div>
        </section>

        {/* ====== 旗舰与精选作品展柜 ====== */}
        <section className="st-section" aria-labelledby="home-games-title">
          <div className="st-sec-head st-reveal">
            <div>
              <span className="v4-kicker">FEATURED PORTFOLIO</span>
              <h2 id="home-games-title" className="st-sec-title">
                精选游戏作品
              </h2>
            </div>
            <Link to="/projects" className="st-sec-more">
              查看全部 {games.length + 1} 个项目 →
            </Link>
          </div>

          {flagship && (
            <article
              className="st-spotlight st-fx-card st-reveal"
              onMouseMove={(e) => handleSpotlightMove(e, false)}
              onMouseLeave={handleSpotlightLeave}
            >
              <Link to={`/projects/${flagship.id}`} className="st-spotlight-media">
                {flagship.coverImage ? (
                  <img src={flagship.coverImage} alt={`${flagship.name} 封面`} />
                ) : (
                  <div className="st-game-cover-fallback">{flagship.engine}</div>
                )}
                <span className="st-spotlight-badge">
                  ★ FLAGSHIP · {flagship.version}
                </span>
              </Link>
              <div className="st-spotlight-body">
                <div className="project-card-toprow">
                  <span className={`wb-badge ${STATUS_META[flagship.status].className}`}>
                    <span className="wb-dot" />
                    {STATUS_META[flagship.status].label}
                  </span>
                  <span className="wb-ver-chip">{flagship.engine}</span>
                </div>
                <h3>{flagship.name}</h3>
                <p className="st-spotlight-pitch">{flagship.pitch}</p>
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
                    查看作品档案 →
                  </Link>
                  {flagship.previewUrl ? (
                    <a
                      href={flagship.previewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="v4-btn v4-btn-secondary"
                    >
                      立即试玩 ↗
                    </a>
                  ) : (
                    <Link to="/workbench" className="v4-btn v4-btn-secondary">
                      打开数据工作台
                    </Link>
                  )}
                </div>
              </div>
            </article>
          )}

          <div className="st-game-grid">
            {showcaseGames.map((game, i) => {
              const st = STATUS_META[game.status]
              return (
                <article
                  key={game.id}
                  className="st-game-card st-fx-card st-reveal"
                  style={{ '--reveal-delay': `${i * 80}ms` } as CSSProperties}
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
                      {game.previewUrl ? (
                        <a href={game.previewUrl} target="_blank" rel="noopener noreferrer">
                          试玩 ↗
                        </a>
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

        {/* ====== UNITY 开发者枢纽（交互式技能地图 + 每日一题） ====== */}
        <section className="st-section" aria-labelledby="home-unity-title">
          <div className="st-sec-head st-reveal">
            <div>
              <span className="v4-kicker">UNITY DEVELOPER HUB</span>
              <h2 id="home-unity-title" className="st-sec-title">
                Unity 技能地图与客户端沉淀
              </h2>
            </div>
            <Link to="/learn" className="st-sec-more">
              阶段自检清单 →
            </Link>
          </div>

          <div className="st-bento-2">
            <div
              className="st-bento-card st-bento-roadmap st-fx-card st-reveal"
              onMouseMove={(e) => handleSpotlightMove(e, false)}
              onMouseLeave={handleSpotlightLeave}
            >
              <div>
                <span className="v4-kicker">INTERACTIVE SKILL MAP · 20 NODES</span>
                <h3>Unity 学习路线交互式世界地图</h3>
                <p>
                  从 C# 底座、引擎核心机制到 URP/Shader、HybridCLR 热更新、性能优化与 DOTS/Unity 6。支持小地图漫游、前置路径耗时估算，直连 Bilibili 与 Unity 中文课堂精选课程。
                </p>
                <div className="st-zone-pills">
                  <span>🏝️ 启蒙群岛</span>
                  <span>⚙️ 引擎核心大陆</span>
                  <span>🏛️ 架构要塞</span>
                  <span>🎨 渲染与 TA 峰峦</span>
                  <span>⚡ 工程与性能工坊</span>
                  <span>🚀 联机与前沿星域</span>
                </div>
              </div>
              <div className="st-bento-actions">
                <Link to="/unity-roadmap" className="v4-btn v4-btn-primary">
                  🗺️ 进入交互式技能地图 →
                </Link>
                <Link to="/unity-daily" className="v4-btn v4-btn-ghost">
                  📰 Unity 日报
                </Link>
              </div>
            </div>

            <div
              className="st-bento-card st-fx-card st-reveal"
              style={{ '--reveal-delay': '100ms' } as CSSProperties}
              onMouseMove={(e) => handleSpotlightMove(e, false)}
              onMouseLeave={handleSpotlightLeave}
            >
              <div>
                <span className="v4-kicker">
                  DAILY UNITY QUIZ · DAY {String(dayNo).padStart(3, '0')}
                </span>
                <h3>每日客户端面试一题</h3>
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
                  onClick={() => setAnswerOpen((v) => !v)}
                >
                  {answerOpen ? '收起要点 ▲' : '查看答题要点 ▼'}
                </button>
                <Link to="/quiz" className="v4-btn v4-btn-ghost">
                  刷全量题库 →
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ====== 最新开发手记 ====== */}
        <section className="st-section" aria-labelledby="home-articles-title">
          <div className="st-sec-head st-reveal">
            <div>
              <span className="v4-kicker">DEVLOGS &amp; ARTICLES</span>
              <h2 id="home-articles-title" className="st-sec-title">
                最新开发手记
              </h2>
            </div>
            <Link to="/archive" className="st-sec-more">
              浏览全部 {ARTICLES_SORTED.length} 篇文章 →
            </Link>
          </div>

          <div className="st-article-grid">
            {latestArticles.map((art, i) => (
              <Link
                key={art.slug}
                to={`/post/${art.slug}`}
                className="st-article-card st-fx-card st-reveal"
                style={{ '--reveal-delay': `${(i % 2) * 70}ms` } as CSSProperties}
                onMouseMove={(e) => handleSpotlightMove(e, false)}
                onMouseLeave={handleSpotlightLeave}
              >
                <div className="st-article-meta">
                  <span className="st-article-kind">{KIND_LABELS[art.kind] || art.kind}</span>
                  <span>{art.date}</span>
                  <span>约 {POST_MINUTES[art.slug] || 1} min</span>
                </div>
                <h3 className="st-article-title">{art.title}</h3>
                {art.tags?.length > 0 && (
                  <div className="st-tags" style={{ marginBottom: 0, marginTop: '0.25rem' }}>
                    {art.tags.slice(0, 3).map((t) => (
                      <span key={t}>#{t}</span>
                    ))}
                  </div>
                )}
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  )
}

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ARTICLES, ARTICLES_SORTED, type ArticleMeta } from '../../data/articles'
import { POST_MINUTES } from '../../data/generated-meta'
import { TAPTAP_PROFILE_URL } from '../../data/links'
import { DEFAULT_WORKBENCH_GAMES, loadWorkbenchGames, STATUS_META } from '../../data/workbenchGames'
import { getArticleExcerpt } from '../../lib/articleExcerpt'
import { getTagColors } from '../../lib/blog'
import type { RemoteStats } from '../../lib/stats'

export interface DailyQuestion {
  category: string
  question: string
  points: string[]
  talk: string
}

interface HomeDashboardProps {
  articles: ArticleMeta[]
  query: string
  onQueryChange: (q: string) => void
  selectedTag: string
  onTagSelect: (tag: string) => void
  tagCounts: { tag: string; count: number }[]
  quote: string
  question: DailyQuestion | null
  questionDay: number
  onlineDays: number
  remote: RemoteStats | null
}

function ArticleCard({ article }: { article: ArticleMeta }) {
  return (
    <Link to={`/post/${article.slug}`} className="v4-article-card">
      <div className="v4-card-meta">
        <time dateTime={article.date}>{article.date}</time>
        <span>{POST_MINUTES[article.slug] || 1} 分钟阅读</span>
      </div>
      <h3 className="v4-card-title">{article.title}</h3>
      <p className="v4-card-summary">{getArticleExcerpt(article)}</p>
      <div className="v4-card-footer">
        <div className="v4-card-tags">
          {article.tags.slice(0, 3).map((tag) => {
            const colors = getTagColors(tag)
            return (
              <span
                key={tag}
                className="v4-tag-chip"
                style={{ background: colors.bg, color: colors.color }}
              >
                {tag}
              </span>
            )
          })}
        </div>
        <span className="v4-card-arrow" aria-hidden="true">
          阅读 ↗
        </span>
      </div>
    </Link>
  )
}

function HomeHero({
  onlineDays,
  remote,
}: {
  onlineDays: number
  remote: RemoteStats | null
}) {
  const activeGames = DEFAULT_WORKBENCH_GAMES.filter(
    (g) => g.status === 'active' || g.status === 'polishing',
  ).slice(0, 3)

  return (
    <section className="v4-hero" id="heroSection">
      <div className="v4-hero-main">
        <div className="v4-status-pill">
          <span className="v4-pulse-dot" aria-hidden="true" />
          INDIE GAME STUDIO · CHONGQING · v4.0
        </div>
        <h1>
          把想法写成代码，
          <br />
          <span>把热爱做成游戏。</span>
        </h1>
        <p className="v4-hero-lead">
          你好，我是<strong>萌神小天</strong> —— Unity 客户端开发者与 TapTap Maker 独立创作者。
          这里记录玩法原型、数值架构、工程复盘与每一款游戏的真实进化轨迹。
        </p>

        <div className="v4-hero-actions">
          <Link className="v4-btn v4-btn-primary" to="/projects">
            浏览游戏作品集 ↗
          </Link>
          <Link className="v4-btn v4-btn-secondary" to="/workbench">
            进入数据工作台
          </Link>
          <a
            className="v4-btn v4-btn-ghost"
            href={TAPTAP_PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            TapTap 主页 ↗
          </a>
        </div>

        <dl className="v4-hero-stats" aria-label="站点数据">
          <div>
            <dt>游戏作品</dt>
            <dd>{DEFAULT_WORKBENCH_GAMES.length}</dd>
          </div>
          <div>
            <dt>技术手记</dt>
            <dd>{ARTICLES.length}</dd>
          </div>
          <div>
            <dt>运行天数</dt>
            <dd>{onlineDays}</dd>
          </div>
          <div>
            <dt>累计访问</dt>
            <dd>{remote ? remote.site.toLocaleString() : '—'}</dd>
          </div>
        </dl>
      </div>

      <aside className="v4-hero-bento" aria-label="近期构建状态">
        <div className="v4-bento-head">
          <span className="v4-bento-title">LIVE BUILDS · 近期构建</span>
          <Link to="/workbench" className="v4-bento-link">
            工作台 →
          </Link>
        </div>

        <div className="v4-build-list">
          {activeGames.map((g) => {
            const st = STATUS_META[g.status]
            return (
              <Link key={g.id} to={`/projects/${g.id}`} className="v4-build-item">
                <div className="v4-build-info">
                  <strong>{g.name}</strong>
                  <small>{g.engine}</small>
                </div>
                <div className="v4-build-right">
                  <span className={`wb-badge ${st.className}`}>
                    <span className="wb-dot" />
                    {st.label}
                  </span>
                  <span className="wb-ver-chip">{g.version}</span>
                </div>
              </Link>
            )
          })}
        </div>

        <div className="v4-bento-stack">
          <span>Unity 6</span>
          <span>C#</span>
          <span>TapTap Maker</span>
          <span>Lua 5.4</span>
          <span>Blender</span>
          <span>TypeScript</span>
        </div>
      </aside>
    </section>
  )
}

function ActiveGamesShowcase() {
  const allGames = loadWorkbenchGames()
  const highlights = allGames.slice(0, 3)

  return (
    <section className="v4-section" aria-labelledby="home-games-title">
      <div className="v4-section-head">
        <div>
          <span className="v4-kicker">GAMES PORTFOLIO</span>
          <h2 id="home-games-title">近期开发与代表作</h2>
        </div>
        <Link to="/projects" className="v4-section-more">
          查看全部 {allGames.length} 款作品 →
        </Link>
      </div>
      <div className="v4-games-grid">
        {highlights.map((game) => {
          const st = STATUS_META[game.status]
          return (
            <Link key={game.id} to={`/projects/${game.id}`} className="v4-game-card">
              {game.coverImage && (
                <div className="v4-game-cover">
                  <img src={game.coverImage} alt={`${game.name} 封面`} loading="lazy" />
                </div>
              )}
              <div className="v4-game-top">
                <span className={`wb-badge ${st.className}`}>
                  <span className="wb-dot" />
                  {st.label}
                </span>
                <span className="wb-ver-chip">{game.version}</span>
              </div>
              <h3>{game.name}</h3>
              <p>{game.pitch}</p>
              <div className="v4-game-foot">
                <span>{game.engine}</span>
                <span aria-hidden="true">查看详情 ↗</span>
              </div>
            </Link>
          )
        })}
      </div>
    </section>
  )
}

function FeaturedAndLanes({
  question,
  questionDay,
}: {
  question: DailyQuestion | null
  questionDay: number
}) {
  const latest = ARTICLES_SORTED[0]
  const [open, setOpen] = useState(false)

  const lanes = [
    { kind: 'learn', icon: '🧭', title: 'Unity 路线', desc: '从零基础到工程化实战', link: '/learn' },
    {
      kind: 'interview',
      icon: '💬',
      title: '面试复盘',
      desc: '客户端高频题与思路',
      link: '/archive?kind=interview',
    },
    {
      kind: 'release',
      icon: '🛠️',
      title: '开发进展',
      desc: '从原型到上线的复盘',
      link: '/archive?kind=release',
    },
  ]

  return (
    <section className="v4-section v4-bento-row" aria-label="精选内容与每日练习">
      <div className="v4-bento-col-left">
        {latest && (
          <Link to={`/post/${latest.slug}`} className="v4-featured-card">
            <div className="v4-featured-top">
              <span className="v4-kicker">LATEST POST · 最新发布</span>
              <time dateTime={latest.date}>{latest.date}</time>
            </div>
            <h2>{latest.title}</h2>
            <p>{getArticleExcerpt(latest)}</p>
            <div className="v4-featured-foot">
              <span>{POST_MINUTES[latest.slug] || 1} 分钟阅读</span>
              <span className="v4-featured-cta">阅读全文 ↗</span>
            </div>
          </Link>
        )}

        <div className="v4-lanes-grid">
          {lanes.map((lane) => {
            const count = ARTICLES_SORTED.filter((a) => a.kind === lane.kind).length
            return (
              <Link key={lane.kind} to={lane.link} className="v4-lane-card">
                <span className="v4-lane-icon" aria-hidden="true">
                  {lane.icon}
                </span>
                <div className="v4-lane-body">
                  <strong>{lane.title}</strong>
                  <small>{lane.desc}</small>
                </div>
                <span className="v4-lane-count">{count} 篇</span>
              </Link>
            )
          })}
        </div>
      </div>

      <div className="v4-quiz-card" id="quizHome" aria-labelledby="daily-question-title">
        <div className="v4-quiz-head">
          <div>
            <span className="v4-kicker">DAILY DRILL</span>
            <h3 id="daily-question-title">今日一题 · Unity 面试</h3>
          </div>
          <Link to="/quiz" className="v4-bento-link">
            题库 →
          </Link>
        </div>

        {!question ? (
          <div className="v4-quiz-loading" role="status">
            正在加载今日题目…
          </div>
        ) : (
          <div className="v4-quiz-body">
            <div className="v4-quiz-badges">
              <span className="v4-quiz-day">DAY {String(questionDay).padStart(3, '0')}</span>
              <span className="v4-quiz-cat">{question.category}</span>
            </div>
            <p className="v4-quiz-q">{question.question}</p>
            <button
              type="button"
              className="v4-quiz-toggle"
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? '收起解析 ▲' : '查看解析与面试表达 ▼'}
            </button>
            {open && (
              <div className="v4-quiz-answer">
                <ul>
                  {question.points.map((point, idx) => (
                    <li key={idx}>{point}</li>
                  ))}
                </ul>
                <div className="v4-quiz-talk">
                  <span>面试表达</span>
                  <p>{question.talk}</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  )
}

export default function HomeDashboard({
  articles,
  query,
  onQueryChange,
  selectedTag,
  onTagSelect,
  tagCounts,
  quote,
  question,
  questionDay,
  onlineDays,
  remote,
}: HomeDashboardProps) {
  const isFiltering = Boolean(query.trim()) || selectedTag !== 'all'
  const visibleArticles = isFiltering ? articles : articles.slice(0, 8)

  return (
    <main className="v4-main" id="mainContent">
      <HomeHero onlineDays={onlineDays} remote={remote} />

      {!isFiltering && <ActiveGamesShowcase />}

      {!isFiltering && <FeaturedAndLanes question={question} questionDay={questionDay} />}

      <section className="v4-section" aria-labelledby="journal-title">
        <div className="v4-section-head">
          <div>
            <span className="v4-kicker">THE JOURNAL · 开发手记</span>
            <h2 id="journal-title">{isFiltering ? '筛选结果' : '最近写下的故事'}</h2>
          </div>
          <span className="v4-journal-count">共 {articles.length} 篇</span>
        </div>

        <div className="v4-filter-bar">
          <div className="v4-search-box">
            <span aria-hidden="true">⌕</span>
            <input
              type="search"
              id="searchInput"
              placeholder="按标题、关键词搜索文章…"
              aria-label="搜索文章"
              autoComplete="off"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
            />
            {query && (
              <button
                type="button"
                className="v4-search-clear"
                onClick={() => onQueryChange('')}
                aria-label="清空搜索"
              >
                ×
              </button>
            )}
          </div>

          <div className="v4-tag-strip" role="group" aria-label="按主题筛选">
            <button
              type="button"
              className={'v4-filter-pill' + (selectedTag === 'all' ? ' is-active' : '')}
              aria-pressed={selectedTag === 'all'}
              onClick={() => onTagSelect('all')}
            >
              全部 ({ARTICLES_SORTED.length})
            </button>
            {tagCounts.slice(0, 12).map(({ tag, count }) => (
              <button
                key={tag}
                type="button"
                className={'v4-filter-pill' + (selectedTag === tag ? ' is-active' : '')}
                aria-pressed={selectedTag === tag}
                onClick={() => onTagSelect(tag)}
              >
                {tag} <span>{count}</span>
              </button>
            ))}
          </div>
        </div>

        {articles.length ? (
          <>
            <div className="v4-articles-grid" id="articleCardsGrid">
              {visibleArticles.map((article) => (
                <ArticleCard key={article.path} article={article} />
              ))}
            </div>
            {!isFiltering && articles.length > visibleArticles.length && (
              <div className="v4-journal-more-wrap">
                <Link className="v4-btn v4-btn-secondary" to="/archive">
                  浏览全部 {articles.length} 篇文章 ↗
                </Link>
              </div>
            )}
          </>
        ) : (
          <div className="v4-empty" id="noResults">
            <p>没有找到匹配的文章，试试更换关键词或重置主题筛选。</p>
            <button
              type="button"
              className="v4-btn v4-btn-secondary"
              onClick={() => {
                onQueryChange('')
                onTagSelect('all')
              }}
            >
              重置筛选
            </button>
          </div>
        )}
      </section>

      <blockquote className="v4-quote" id="dailyQuote">
        <p>“{quote}”</p>
        <footer>— 萌神小天</footer>
      </blockquote>
    </main>
  )
}

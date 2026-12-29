import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { setPageMeta } from '../lib/seo'
import {
  getPublicPreviewUrl,
  getUnreleasedPath,
  isGameUnreleased,
  loadWorkbenchGames,
  STATUS_META,
  type GameStatus,
} from '../data/workbenchGames'

export default function ProjectsPage() {
  const [filter, setFilter] = useState<'all' | GameStatus>('all')
  const [engineFilter, setEngineFilter] = useState<'all' | 'taptap' | 'unity'>('all')
  const [query, setQuery] = useState('')
  const allGames = useMemo(() => loadWorkbenchGames(), [])

  useEffect(() => {
    setPageMeta('项目作品 - 萌神小天', '独立游戏、TapTap Maker 作品与 Unity 6 客户端工程项目')
  }, [])

  const statusCounts = useMemo(() => {
    const map: Record<string, number> = { all: allGames.length, active: 0, polishing: 0, published: 0 }
    allGames.forEach((g) => {
      map[g.status] = (map[g.status] || 0) + 1
    })
    return map
  }, [allGames])

  const games = useMemo(() => {
    const q = query.trim().toLowerCase()
    return allGames.filter((g) => {
      if (filter !== 'all' && g.status !== filter) return false
      if (engineFilter === 'taptap' && !g.engine.toLowerCase().includes('taptap')) return false
      if (engineFilter === 'unity' && !g.engine.toLowerCase().includes('unity')) return false
      if (q) {
        const hay = `${g.name} ${g.pitch} ${g.engine} ${g.tags.join(' ')}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [allGames, filter, engineFilter, query])

  const publishedCount = statusCounts.published || 0
  const activeCount = (statusCounts.active || 0) + (statusCounts.polishing || 0)
  const hasFilter = filter !== 'all' || engineFilter !== 'all' || Boolean(query.trim())

  const resetFilters = () => {
    setFilter('all')
    setEngineFilter('all')
    setQuery('')
  }

  return (
    <main className="projects-page" id="mainContent">
      <div className="projects-hero-head">
        <div>
          <h1>从一个想法，到一款能玩的游戏。</h1>
          <p className="projects-intro">
            这里集中展示独立游戏作品、TapTap Maker 实时迭代项目与 Unity 6 客户端工程 Demo。详细数值表与版本迭代收录在研发工作台中。
          </p>
        </div>
        <Link to="/workbench" className="v4-btn v4-btn-primary">
          进入研发工作台 →
        </Link>
      </div>

      <div className="projects-overview" aria-label="项目概览">
        <span>
          <strong>{String(allGames.length + 1).padStart(2, '0')}</strong> 个收录项目
        </span>
        <span>
          <strong>{activeCount}</strong> 款开发 / 打磨中
        </span>
        <span>
          <strong>{publishedCount}</strong> 款已上线发布
        </span>
        <span>
          <strong>Unity 6 + TapTap Maker</strong> 双引擎创作
        </span>
      </div>

      <div className="v5-projects-toolbar">
        <div className="projects-filter-bar" role="group" aria-label="按状态与引擎筛选项目">
          {(['all', 'active', 'polishing', 'published'] as const).map((st) => (
            <button
              key={st}
              type="button"
              aria-pressed={filter === st}
              className={`wb-pill ${filter === st ? 'is-active' : ''}`}
              onClick={() => setFilter(st)}
            >
              {st === 'all' ? `全部 (${statusCounts.all})` : `${STATUS_META[st].label} (${statusCounts[st] || 0})`}
            </button>
          ))}
          <button
            type="button"
            aria-pressed={engineFilter === 'taptap'}
            className={`wb-pill ${engineFilter === 'taptap' ? 'is-active' : ''}`}
            onClick={() => setEngineFilter((e) => (e === 'taptap' ? 'all' : 'taptap'))}
          >
            TapTap Maker
          </button>
          <button
            type="button"
            aria-pressed={engineFilter === 'unity'}
            className={`wb-pill ${engineFilter === 'unity' ? 'is-active' : ''}`}
            onClick={() => setEngineFilter((e) => (e === 'unity' ? 'all' : 'unity'))}
          >
            Unity 6
          </button>
        </div>

        <label className="v5-projects-search">
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索作品名称、玩法或标签…"
            aria-label="搜索作品"
          />
        </label>
      </div>

      {games.length === 0 && hasFilter ? (
        <div className="archive-empty">
          <strong>没有符合筛选条件的游戏项目</strong>
          <p>试试切换状态或清空搜索关键词。</p>
          <button type="button" onClick={resetFilters}>
            重置全部筛选
          </button>
        </div>
      ) : (
        <div className="project-grid">
          {games.map((game, idx) => {
            const st = STATUS_META[game.status]
            const isFeatured = idx === 0 && !hasFilter
            return (
              <article
                key={game.id}
                className={`project-card st-fx-card ${isFeatured ? 'project-card-featured' : ''}`}
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect()
                  e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`)
                  e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`)
                }}
              >
                {game.coverImage && (
                  <Link to={`/projects/${game.id}`} className="v4-card-cover-wrap">
                    <img src={game.coverImage} alt={`${game.name} 封面`} loading="lazy" />
                  </Link>
                )}
                <div className="project-card-toprow">
                  <span className={`wb-badge ${st.className}`}>
                    <span className="wb-dot" />
                    {st.label}
                  </span>
                  <span className="wb-ver-chip">{game.version}</span>
                </div>
                <h2>{game.name}</h2>
                <p>{game.pitch}</p>
                <div className="project-tags">
                  <span>{game.engine}</span>
                  {game.tags.slice(0, 3).map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
                {game.metrics.length > 0 && (
                  <ol className="project-timeline">
                    {game.metrics.slice(0, 3).map((m) => (
                      <li key={m.key}>
                        <strong>{m.key}</strong>：{m.value}
                      </li>
                    ))}
                  </ol>
                )}
                <div className="project-card-actions">
                  <Link to={`/projects/${game.id}`}>作品详情 →</Link>
                  {getPublicPreviewUrl(game) ? (
                    <a href={getPublicPreviewUrl(game)} target="_blank" rel="noopener noreferrer">
                      立即试玩 ↗
                    </a>
                  ) : isGameUnreleased(game) ? (
                    <Link to={getUnreleasedPath(game.id)}>暂未发布 →</Link>
                  ) : (
                    <Link to="/workbench">工作台数据 →</Link>
                  )}
                </div>
              </article>
            )
          })}

          {!hasFilter && (
            <article className="project-card">
              <div className="project-card-toprow">
                <span className="wb-badge wb-status-published">
                  <span className="wb-dot" />
                  开源 Demo
                </span>
                <span className="wb-ver-chip">Unity 6</span>
              </div>
              <h2>PathFinding 可视化</h2>
              <p>在 Unity 网格中可视化 DFS、BFS、最短路径回溯和迷宫生成算法。</p>
              <div className="project-tags">
                <span>Unity 6</span>
                <span>C#</span>
                <span>算法可视化</span>
              </div>
              <ol className="project-timeline">
                <li>运行时网格与迷宫生成</li>
                <li>DFS / BFS 搜索动画</li>
                <li>开源并配套技术文章</li>
              </ol>
              <div className="project-card-actions">
                <a
                  href="https://github.com/MsXiaoTian-Gamer/PathFinding-A-Unity-Grid-Pathfinding-Algorithm-Visualizer"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub 源码 ↗
                </a>
                <Link to="/post/2026-09-11-PathFinding-Unity-网格寻路算法可视化">阅读项目文章 →</Link>
              </div>
            </article>
          )}
        </div>
      )}
    </main>
  )
}

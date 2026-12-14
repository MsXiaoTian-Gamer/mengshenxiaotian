import { useEffect, useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { setPageMeta } from '../lib/seo'
import {
  DEFAULT_WORKBENCH_GAMES,
  STATUS_META,
  WORKBENCH_STORAGE_KEY,
  type WorkbenchGame,
} from '../data/workbenchGames'

function loadAllGames(): WorkbenchGame[] {
  try {
    const raw = localStorage.getItem(WORKBENCH_STORAGE_KEY)
    if (!raw) return DEFAULT_WORKBENCH_GAMES
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed) && parsed.length > 0) return parsed as WorkbenchGame[]
  } catch {
    /* ignore storage errors */
  }
  return DEFAULT_WORKBENCH_GAMES
}

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>()
  const games = useMemo(() => loadAllGames(), [])
  const currentIndex = games.findIndex((g) => g.id === id)
  const game = currentIndex >= 0 ? games[currentIndex] : null
  const prevGame = currentIndex > 0 ? games[currentIndex - 1] : null
  const nextGame =
    currentIndex >= 0 && currentIndex < games.length - 1 ? games[currentIndex + 1] : null

  useEffect(() => {
    if (game) {
      setPageMeta(`${game.name} - 作品详情 - 萌神小天`, game.pitch)
    } else {
      setPageMeta('未找到作品 - 萌神小天')
    }
  }, [game])

  if (!game) {
    return (
      <main className="v4-detail-page" id="mainContent">
        <div className="v4-empty">
          <p>未找到对应的游戏作品记录。</p>
          <Link to="/projects" className="v4-btn v4-btn-primary">
            返回作品集
          </Link>
        </div>
      </main>
    )
  }

  const st = STATUS_META[game.status]

  return (
    <main className="v4-detail-page" id="mainContent">
      <nav className="v4-breadcrumb" aria-label="面包屑">
        <Link to="/projects">← 返回全部作品</Link>
        <span>/</span>
        <span>{game.name}</span>
      </nav>

      <header className="v4-detail-hero">
        <div className="v4-detail-badges">
          <span className={`wb-badge ${st.className}`}>
            <span className="wb-dot" />
            {st.label}
          </span>
          <span className="wb-ver-chip">{game.version}</span>
          <span className="v4-engine-pill">{game.engine}</span>
          <span className="v4-detail-date">最近更新：{game.updatedAt}</span>
        </div>

        <h1>{game.name}</h1>
        <p className="v4-detail-pitch">{game.pitch}</p>

        <div className="v4-detail-tags">
          {game.tags.map((tag) => (
            <span key={tag} className="v4-detail-tag">
              #{tag}
            </span>
          ))}
        </div>

        <div className="v4-detail-actions">
          {game.previewUrl && (
            <a
              href={game.previewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="v4-btn v4-btn-primary"
            >
              立即体验 / 试玩 ↗
            </a>
          )}
          <Link to="/workbench" className="v4-btn v4-btn-secondary">
            🧰 在数据工作台中查看
          </Link>
        </div>
      </header>

      {game.metrics.length > 0 && (
        <section className="v4-detail-section" aria-labelledby="detail-metrics-title">
          <span className="v4-kicker">KEY METRICS</span>
          <h2 id="detail-metrics-title">核心规模与指标</h2>
          <div className="v4-metrics-grid">
            {game.metrics.map((m) => (
              <div key={m.key} className="v4-metric-card">
                <span className="v4-metric-key">{m.key}</span>
                <strong className="v4-metric-val">{m.value}</strong>
                {m.note && <small className="v4-metric-note">{m.note}</small>}
              </div>
            ))}
          </div>
        </section>
      )}

      {game.tables.length > 0 && (
        <section className="v4-detail-section" aria-labelledby="detail-tables-title">
          <span className="v4-kicker">DESIGN DATA</span>
          <h2 id="detail-tables-title">系统与数值表</h2>
          <div className="v4-tables-stack">
            {game.tables.map((tbl) => (
              <div key={tbl.id} className="v4-table-card">
                <h3>{tbl.title}</h3>
                <div className="v4-table-scroll">
                  <table>
                    <thead>
                      <tr>
                        {tbl.columns.map((col, idx) => (
                          <th key={idx}>{col}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {tbl.rows.map((row, rIdx) => (
                        <tr key={rIdx}>
                          {row.map((cell, cIdx) => (
                            <td key={cIdx}>{cell}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {game.changelog.length > 0 && (
        <section className="v4-detail-section" aria-labelledby="detail-changelog-title">
          <span className="v4-kicker">CHANGELOG</span>
          <h2 id="detail-changelog-title">版本迭代记录</h2>
          <ol className="v4-changelog-list">
            {game.changelog.map((item, idx) => (
              <li key={idx} className="v4-changelog-item">
                <div className="v4-changelog-head">
                  <span className="wb-ver-chip">{item.version}</span>
                  <time dateTime={item.date}>{item.date}</time>
                  {item.commit && item.commit !== '-' && (
                    <code className="v4-commit-chip">{item.commit}</code>
                  )}
                </div>
                <p>{item.note}</p>
              </li>
            ))}
          </ol>
        </section>
      )}

      {game.notes && (
        <section className="v4-detail-section" aria-labelledby="detail-notes-title">
          <span className="v4-kicker">DEV NOTES</span>
          <h2 id="detail-notes-title">设计笔记与架构备忘</h2>
          <div className="v4-notes-box">{game.notes}</div>
        </section>
      )}

      <nav className="v4-detail-pager" aria-label="切换作品">
        {prevGame ? (
          <Link to={`/projects/${prevGame.id}`} className="v4-pager-card">
            <span>← 上一款作品</span>
            <strong>{prevGame.name}</strong>
          </Link>
        ) : (
          <span />
        )}
        {nextGame ? (
          <Link to={`/projects/${nextGame.id}`} className="v4-pager-card v4-pager-next">
            <span>下一款作品 →</span>
            <strong>{nextGame.name}</strong>
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </main>
  )
}

import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { setPageMeta } from '../lib/seo'
import { ARTICLES_SORTED } from '../data/articles'
import { fetchRemoteStats, type RemoteStats } from '../lib/stats'
import { getTagCounts } from '../lib/blog'
import { loadWorkbenchGames } from '../data/workbenchGames'

function downloadJson(data: unknown, filename: string) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

/** 站点与内容统计仪表盘 */
export default function StatsPage() {
  useEffect(() => {
    setPageMeta('站点统计 - 萌神小天', '萌神小天博客访问、文章阅读与游戏作品数据统计')
  }, [])

  const [remote, setRemote] = useState<RemoteStats | null>(null)
  const [remoteReady, setRemoteReady] = useState(false)
  const games = useMemo(() => loadWorkbenchGames(), [])

  useEffect(() => {
    let alive = true
    fetchRemoteStats().then((s) => {
      if (alive) {
        setRemote(s)
        setRemoteReady(true)
      }
    })
    return () => {
      alive = false
    }
  }, [])

  const data = useMemo(() => {
    const list = ARTICLES_SORTED.map((a) => ({ ...a, views: remote?.articles[a.slug] || 0 }))
    const sitePv = remote?.site || 0
    const totalPv = list.reduce((s, a) => s + a.views, 0)
    const hot = list
      .filter((a) => a.views > 0)
      .sort((x, y) => y.views - x.views || y.date.localeCompare(x.date))
      .slice(0, 10)
    const tagCounts = getTagCounts(ARTICLES_SORTED)
    const maxTagCount = Math.max(1, ...tagCounts.map((t) => t.count))
    const publishedGames = games.filter((g) => g.status === 'published').length
    const totalChangelogs = games.reduce((s, g) => s + g.changelog.length, 0)
    return {
      list,
      sitePv,
      totalPv,
      hot,
      tagCounts,
      maxTagCount,
      publishedGames,
      totalChangelogs,
    }
  }, [remote, games])

  const maxViews = Math.max(1, ...data.list.map((a) => a.views))

  return (
    <main className="v4-detail-page" id="mainContent">
      <header className="v4-stats-head">
        <div>
          <span className="v4-kicker">STUDIO ANALYTICS · 站点数据</span>
          <h1>内容与访问统计</h1>
          <p>实时聚合博客文章阅读量（Upstash Redis 服务端计数）与游戏作品研发规模。</p>
        </div>
        <button
          type="button"
          className="v4-btn v4-btn-secondary"
          onClick={() =>
            downloadJson(
              {
                exportedAt: new Date().toISOString(),
                sitePv: data.sitePv,
                totalPv: data.totalPv,
                gamesCount: games.length,
                articles: data.list.map((a) => ({
                  title: a.title,
                  slug: a.slug,
                  date: a.date,
                  views: a.views,
                })),
              },
              'msxt-blog-stats-' + new Date().toISOString().slice(0, 10) + '.json',
            )
          }
        >
          ⬇ 导出 JSON 报告
        </button>
      </header>

      <section className="v4-stats-kpis" aria-label="核心统计指标">
        <div className="v4-metric-card">
          <span className="v4-metric-key">全站累计访问</span>
          <strong className="v4-metric-val">{remoteReady ? data.sitePv.toLocaleString() : '—'}</strong>
          <small className="v4-metric-note">浏览器会话去重计数</small>
        </div>
        <div className="v4-metric-card">
          <span className="v4-metric-key">文章累计阅读</span>
          <strong className="v4-metric-val">{remoteReady ? data.totalPv.toLocaleString() : '—'}</strong>
          <small className="v4-metric-note">共 {data.list.length} 篇手记与复盘</small>
        </div>
        <div className="v4-metric-card">
          <span className="v4-metric-key">收录游戏作品</span>
          <strong className="v4-metric-val">{games.length} 款</strong>
          <small className="v4-metric-note">
            {data.publishedGames} 款已上线 · {data.totalChangelogs} 条版本日志
          </small>
        </div>
        <div className="v4-metric-card">
          <span className="v4-metric-key">内容主题标签</span>
          <strong className="v4-metric-val">{data.tagCounts.length} 个</strong>
          <small className="v4-metric-note">覆盖 Unity / TapTap / 客户端</small>
        </div>
      </section>

      {!remoteReady && <div className="v4-empty">正在从服务端读取最新访问统计…</div>}

      <div className="v4-stats-grid">
        <section className="v4-table-card">
          <span className="v4-kicker">TOP ARTICLES</span>
          <h3>热门文章 TOP 10</h3>
          {remoteReady && data.hot.length === 0 ? (
            <div className="v4-empty" style={{ padding: '24px 12px' }}>
              暂无阅读数据，打开任意文章后会自动上报计数。
            </div>
          ) : (
            <div className="v4-hot-list">
              {data.hot.map((a, i) => (
                <Link key={a.slug} className="v4-hot-row" to={'/post/' + a.slug}>
                  <span className="v4-hot-rank">{String(i + 1).padStart(2, '0')}</span>
                  <div className="v4-hot-main">
                    <span className="v4-hot-title">{a.title}</span>
                    <div className="v4-hot-track">
                      <span
                        className="v4-hot-fill"
                        style={{ width: `${Math.max(6, (a.views / maxViews) * 100)}%` }}
                      />
                    </div>
                  </div>
                  <span className="v4-hot-views">{a.views} 次</span>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="v4-table-card">
          <span className="v4-kicker">TOPIC DISTRIBUTION</span>
          <h3>主题标签分布</h3>
          <div className="v4-tag-dist">
            {data.tagCounts.slice(0, 12).map((tc) => (
              <Link
                key={tc.tag}
                to={`/archive?tag=${encodeURIComponent(tc.tag)}`}
                className="v4-tag-dist-row"
              >
                <span className="v4-tag-dist-name">{tc.tag}</span>
                <div className="v4-hot-track">
                  <span
                    className="v4-hot-fill"
                    style={{ width: `${Math.max(8, (tc.count / data.maxTagCount) * 100)}%` }}
                  />
                </div>
                <span className="v4-hot-views">{tc.count} 篇</span>
              </Link>
            ))}
          </div>
        </section>
      </div>

      <section className="v4-table-card" style={{ marginTop: 20 }}>
        <span className="v4-kicker">ALL POSTS</span>
        <h3>全部文章阅读明细</h3>
        <div className="v4-table-scroll">
          <table>
            <thead>
              <tr>
                <th>文章标题</th>
                <th>发布日期</th>
                <th>阅读量</th>
              </tr>
            </thead>
            <tbody>
              {data.list.map((a) => (
                <tr key={a.slug}>
                  <td>
                    <Link to={'/post/' + a.slug} className="v4-milestone-link">
                      {a.title}
                    </Link>
                  </td>
                  <td style={{ fontFamily: 'var(--v4-mono)', color: 'var(--v4-muted)' }}>
                    {a.date}
                  </td>
                  <td style={{ fontFamily: 'var(--v4-mono)', fontWeight: 600 }}>{a.views}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <p className="v4-stats-footnote">
        统计数据存储于 Upstash Redis 服务端（经 <code>/api/pv</code> 读写）；首页访问按浏览器会话去重，文章阅读同一浏览器同一天计一次。
      </p>
    </main>
  )
}

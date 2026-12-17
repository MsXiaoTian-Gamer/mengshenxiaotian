import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  MAP_HEIGHT,
  MAP_REGIONS,
  MAP_WIDTH,
  ROADMAP_EDGES,
  ROADMAP_NODES,
  TRACK_META,
  type NodeStatus,
  type RoadmapNode,
  type RoadmapTrack,
} from '../data/unityRoadmap'
import { setPageMeta } from '../lib/seo'

const PROGRESS_KEY = 'msxt-unity-roadmap-progress-v2'
const CHECKLIST_KEY = 'msxt-unity-roadmap-checks-v2'
const DIFF_STARS = ['', '★☆☆ 入门', '★★☆ 进阶', '★★★ 硬核']

function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function collectAncestors(startId: string): Set<string> {
  const visited = new Set<string>()
  const queue = [startId]
  while (queue.length > 0) {
    const cur = queue.shift()!
    for (const edge of ROADMAP_EDGES) {
      if (edge.to === cur && !visited.has(edge.from)) {
        visited.add(edge.from)
        queue.push(edge.from)
      }
    }
  }
  return visited
}

function collectDescendants(startId: string): Set<string> {
  const visited = new Set<string>()
  const queue = [startId]
  while (queue.length > 0) {
    const cur = queue.shift()!
    for (const edge of ROADMAP_EDGES) {
      if (edge.from === cur && !visited.has(edge.to)) {
        visited.add(edge.to)
        queue.push(edge.to)
      }
    }
  }
  return visited
}

export default function UnityRoadmapPage() {
  const [progress, setProgress] = useState<Record<string, NodeStatus>>(() => loadJSON(PROGRESS_KEY, {}))
  const [checks, setChecks] = useState<Record<string, boolean>>(() => loadJSON(CHECKLIST_KEY, {}))
  const [selectedId, setSelectedId] = useState<string | null>('csharp-basics')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [trackFilter, setTrackFilter] = useState<'all' | RoadmapTrack | 'next'>('all')
  const [search, setSearch] = useState('')
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map')

  // 地图相机状态 (translate + scale)
  const viewportRef = useRef<HTMLDivElement>(null)
  const [viewportSize, setViewportSize] = useState({ w: 1200, h: 720 })
  const [cam, setCam] = useState({ x: 24, y: 20, scale: 0.56 })
  const [dragging, setDragging] = useState(false)
  const dragRef = useRef({ sx: 0, sy: 0, ox: 0, oy: 0, moved: false })

  useEffect(() => {
    setPageMeta(
      'Unity 学习路线地图 - 萌神小天',
      '全新重构的交互式 Unity 技能地图：6 大疆域、20 个核心节点、前置路径寻路与 Bilibili / Unity 中文课堂精选视频',
    )
  }, [])

  const nodeMap = useMemo(() => {
    const m = new Map<string, RoadmapNode>()
    for (const n of ROADMAP_NODES) m.set(n.id, n)
    return m
  }, [])

  // 计算可解锁（前置全部已掌握、自身尚未掌握）的节点集合
  const unlockedSet = useMemo(() => {
    const set = new Set<string>()
    for (const n of ROADMAP_NODES) {
      if (progress[n.id] === 'done') continue
      const prereqs = ROADMAP_EDGES.filter((e) => e.to === n.id && e.kind === 'required').map((e) => e.from)
      const allReady = prereqs.length === 0 || prereqs.every((pid) => progress[pid] === 'done')
      if (allReady) set.add(n.id)
    }
    return set
  }, [progress])

  const nextRecommended = useMemo(() => {
    // 优先推荐「学习中」，其次第一个「可解锁」核心主线节点
    const learning = ROADMAP_NODES.find((n) => progress[n.id] === 'learning')
    if (learning) return learning
    return ROADMAP_NODES.find((n) => unlockedSet.has(n.id)) || ROADMAP_NODES[0]
  }, [progress, unlockedSet])

  const fitMap = useCallback(() => {
    const el = viewportRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    setViewportSize({ w: rect.width, h: rect.height })
    const s = Math.min((rect.width - 44) / MAP_WIDTH, (rect.height - 44) / MAP_HEIGHT, 0.92)
    const scale = Math.max(0.32, Math.min(1.0, Number(s.toFixed(3))))
    const x = Math.round((rect.width - MAP_WIDTH * scale) / 2)
    const y = Math.round((rect.height - MAP_HEIGHT * scale) / 2)
    setCam({ x, y, scale })
  }, [])

  useEffect(() => {
    if (viewMode !== 'map') return
    const id = requestAnimationFrame(fitMap)
    const onResize = () => fitMap()
    window.addEventListener('resize', onResize)
    return () => {
      cancelAnimationFrame(id)
      window.removeEventListener('resize', onResize)
    }
  }, [viewMode, fitMap])

  // 键盘快捷键：Esc 关闭抽屉，F 适应全图，+/- 缩放
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return
      if (e.key === 'Escape') setDrawerOpen(false)
      else if (e.key.toLowerCase() === 'f' && viewMode === 'map') fitMap()
      else if ((e.key === '+' || e.key === '=') && viewMode === 'map') {
        setCam((c) => ({ ...c, scale: Math.min(1.5, Number((c.scale + 0.12).toFixed(2))) }))
      } else if (e.key === '-' && viewMode === 'map') {
        setCam((c) => ({ ...c, scale: Math.max(0.3, Number((c.scale - 0.12).toFixed(2))) }))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [fitMap, viewMode])

  const focusNode = useCallback(
    (id: string, openDrawer = true) => {
      setSelectedId(id)
      if (openDrawer) setDrawerOpen(true)
      const node = nodeMap.get(id)
      const el = viewportRef.current
      if (!node || !el || viewMode !== 'map') return
      const rect = el.getBoundingClientRect()
      const targetScale = Math.max(cam.scale, 0.78)
      // 若右侧抽屉打开，稍微把聚焦点偏左以避开抽屉遮挡
      const drawerOffset = openDrawer && rect.width > 900 ? 180 : 0
      setCam({
        scale: targetScale,
        x: Math.round((rect.width - drawerOffset) / 2 - node.x * targetScale),
        y: Math.round(rect.height / 2 - node.y * targetScale),
      })
    },
    [nodeMap, cam.scale, viewMode],
  )

  const updateStatus = useCallback((id: string, status: NodeStatus) => {
    setProgress((prev) => {
      const next = { ...prev, [id]: status }
      try {
        localStorage.setItem(PROGRESS_KEY, JSON.stringify(next))
      } catch {
        /* ignore */
      }
      return next
    })
  }, [])

  const toggleCheck = useCallback((key: string) => {
    setChecks((prev) => {
      const next = { ...prev, [key]: !prev[key] }
      try {
        localStorage.setItem(CHECKLIST_KEY, JSON.stringify(next))
      } catch {
        /* ignore */
      }
      return next
    })
  }, [])

  const resetAll = useCallback(() => {
    if (!window.confirm('确定清空当前地图的所有掌握进度与自检勾选吗？')) return
    setProgress({})
    setChecks({})
    try {
      localStorage.removeItem(PROGRESS_KEY)
      localStorage.removeItem(CHECKLIST_KEY)
    } catch {
      /* ignore */
    }
  }, [])

  // 统计
  const stats = useMemo(() => {
    const total = ROADMAP_NODES.length
    let done = 0
    let learning = 0
    for (const n of ROADMAP_NODES) {
      const s = progress[n.id] || 'todo'
      if (s === 'done') done++
      else if (s === 'learning') learning++
    }
    return { total, done, learning, pct: Math.round((done / total) * 100) }
  }, [progress])

  // 悬停或选中高亮链
  const activeId = hoveredId || selectedId || 'csharp-basics'
  const upstreamSet = useMemo(() => collectAncestors(activeId), [activeId])
  const downstreamSet = useMemo(() => collectDescendants(activeId), [activeId])

  const selectedNode = (selectedId ? nodeMap.get(selectedId) : null) || ROADMAP_NODES[0]

  // Pathfinder：计算从当前进度抵达选中节点还需多少前置节点与预计学时
  const pathfinder = useMemo(() => {
    const ancestors = collectAncestors(selectedNode.id)
    const remainingPre = Array.from(ancestors).filter((id) => progress[id] !== 'done')
    const needSelf = progress[selectedNode.id] !== 'done'
    const totalHours =
      remainingPre.reduce((acc, id) => acc + (nodeMap.get(id)?.hoursAvg || 0), 0) +
      (needSelf ? selectedNode.hoursAvg : 0)
    return { remainingPreCount: remainingPre.length, totalHours, needSelf }
  }, [selectedNode, progress, nodeMap])

  const directPrereqs = useMemo(
    () =>
      ROADMAP_EDGES.filter((e) => e.to === selectedNode.id)
        .map((e) => nodeMap.get(e.from))
        .filter((n): n is RoadmapNode => Boolean(n)),
    [selectedNode.id, nodeMap],
  )

  const directUnlocks = useMemo(
    () =>
      ROADMAP_EDGES.filter((e) => e.from === selectedNode.id)
        .map((e) => nodeMap.get(e.to))
        .filter((n): n is RoadmapNode => Boolean(n)),
    [selectedNode.id, nodeMap],
  )

  const query = search.trim().toLowerCase()
  const visibleSet = useMemo(() => {
    const set = new Set<string>()
    for (const n of ROADMAP_NODES) {
      if (trackFilter === 'next') {
        if (!unlockedSet.has(n.id) && progress[n.id] !== 'learning') continue
      } else if (trackFilter !== 'all' && n.track !== trackFilter) {
        continue
      }
      if (query) {
        const hay = `${n.title} ${n.shortTitle} ${n.subtitle} ${n.summary} ${n.keyPoints.join(' ')}`.toLowerCase()
        if (!hay.includes(query)) continue
      }
      set.add(n.id)
    }
    return set
  }, [trackFilter, unlockedSet, progress, query])

  // 地图拖拽
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, input, a')) return
    setDragging(true)
    dragRef.current = { sx: e.clientX, sy: e.clientY, ox: cam.x, oy: cam.y, moved: false }
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return
    const dx = e.clientX - dragRef.current.sx
    const dy = e.clientY - dragRef.current.sy
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) dragRef.current.moved = true
    setCam((c) => ({ ...c, x: dragRef.current.ox + dx, y: dragRef.current.oy + dy }))
  }

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return
    setDragging(false)
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
    if (!dragRef.current.moved && !(e.target as HTMLElement).closest('button')) {
      setDrawerOpen(false)
    }
  }

  // 以鼠标光标为中心的平滑滚轮缩放
  const onWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault()
    const el = viewportRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const mx = e.clientX - rect.left
    const my = e.clientY - rect.top
    const factor = e.deltaY > 0 ? 0.9 : 1.11
    setCam((c) => {
      const nextScale = Math.max(0.3, Math.min(1.5, Number((c.scale * factor).toFixed(3))))
      const ratio = nextScale / c.scale
      return {
        scale: nextScale,
        x: Math.round(mx - (mx - c.x) * ratio),
        y: Math.round(my - (my - c.y) * ratio),
      }
    })
  }

  // 点击/拖拽小地图瞬间移动主视野
  const jumpFromMinimap = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const rx = (e.clientX - rect.left) / rect.width
    const ry = (e.clientY - rect.top) / rect.height
    const worldX = rx * MAP_WIDTH
    const worldY = ry * MAP_HEIGHT
    setCam((c) => ({
      ...c,
      x: Math.round(viewportSize.w / 2 - worldX * c.scale),
      y: Math.round(viewportSize.h / 2 - worldY * c.scale),
    }))
  }

  const ringCirc = 2 * Math.PI * 13
  const ringOffset = ringCirc * (1 - stats.pct / 100)

  // 计算小地图相机视口框
  const miniBox = {
    x: Math.max(0, -cam.x / cam.scale),
    y: Math.max(0, -cam.y / cam.scale),
    w: Math.min(MAP_WIDTH, viewportSize.w / cam.scale),
    h: Math.min(MAP_HEIGHT, viewportSize.h / cam.scale),
  }

  const renderInspectorBody = (node: RoadmapNode) => (
    <>
      <h2 className="rm-insp-title">
        {node.icon} {node.title}
      </h2>
      <div className="rm-insp-meta">
        <span>难度：{DIFF_STARS[node.difficulty]}</span>
        <span>预计耗时：{node.estHours}</span>
      </div>

      {/* 寻路路径耗时提示 */}
      <div className="rm-path-banner">
        <span>
          {pathfinder.needSelf
            ? pathfinder.remainingPreCount > 0
              ? `🧭 抵达此节点还需先修 ${pathfinder.remainingPreCount} 个前置`
              : '✨ 前置已全部就绪，可直接开荒此节点！'
            : '✅ 你已掌握此节点'}
        </span>
        {pathfinder.totalHours > 0 && <strong>约 {pathfinder.totalHours}h</strong>}
      </div>

      <p className="rm-insp-summary">{node.summary}</p>

      {/* 学习状态切换 */}
      <div className="rm-status-group" role="group" aria-label="切换节点掌握状态">
        {(
          [
            { v: 'todo', label: '○ 未开始' },
            { v: 'learning', label: '◐ 学习中' },
            { v: 'done', label: '● 已掌握' },
          ] as const
        ).map((opt) => {
          const active = (progress[node.id] || 'todo') === opt.v
          return (
            <button
              key={opt.v}
              type="button"
              className={`rm-status-btn is-${opt.v}${active ? ' is-active' : ''}`}
              onClick={() => updateStatus(node.id, opt.v)}
              aria-pressed={active}
            >
              {opt.label}
            </button>
          )
        })}
      </div>

      {/* 前置与解锁跳转 */}
      {(directPrereqs.length > 0 || directUnlocks.length > 0) && (
        <div className="rm-section">
          {directPrereqs.length > 0 && (
            <>
              <h3 className="rm-section-label">前置依赖（点击定位）</h3>
              <div className="rm-relation-chips" style={{ marginBottom: directUnlocks.length ? '0.7rem' : 0 }}>
                {directPrereqs.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className="rm-rel-chip is-pre"
                    onClick={() => focusNode(p.id, true)}
                  >
                    ← {p.shortTitle} {progress[p.id] === 'done' ? '✓' : ''}
                  </button>
                ))}
              </div>
            </>
          )}
          {directUnlocks.length > 0 && (
            <>
              <h3 className="rm-section-label">学完解锁（点击定位）</h3>
              <div className="rm-relation-chips">
                {directUnlocks.map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    className="rm-rel-chip is-next"
                    onClick={() => focusNode(u.id, true)}
                  >
                    {u.shortTitle} →
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* 核心要点可勾选清单 */}
      <div className="rm-section">
        <h3 className="rm-section-label">
          <span>核心知识点自检</span>
          <span>
            {node.keyPoints.filter((_, i) => checks[`${node.id}:${i}`]).length}/{node.keyPoints.length}
          </span>
        </h3>
        <ul className="rm-checklist">
          {node.keyPoints.map((pt, i) => {
            const key = `${node.id}:${i}`
            const checked = Boolean(checks[key])
            return (
              <li key={key}>
                <button
                  type="button"
                  className={'rm-check-btn' + (checked ? ' is-checked' : '')}
                  onClick={() => toggleCheck(key)}
                  aria-pressed={checked}
                >
                  <span className="rm-check-box">{checked ? '✓' : ''}</span>
                  <span>{pt}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>

      {/* Bilibili & Unity 中文课堂视频 */}
      <div className="rm-section">
        <h3 className="rm-section-label">
          <span>教学视频与官方课程</span>
          <span>Bilibili / Unity 中国</span>
        </h3>
        <div className="rm-video-list">
          {node.videos.map((v) => (
            <a
              key={v.url + v.title}
              href={v.url}
              target="_blank"
              rel="noopener noreferrer"
              className="rm-video-card"
            >
              <div className="rm-video-head">
                <span className={'rm-platform-badge is-' + v.platform}>
                  {v.platform === 'bilibili' ? 'Bilibili' : 'Unity 中文课堂'}
                </span>
                <span className="rm-video-author">{v.author} ↗</span>
              </div>
              <div className="rm-video-title">{v.title}</div>
              {v.note && <div className="rm-video-note">{v.note}</div>}
            </a>
          ))}
        </div>
      </div>

      {/* 站内配套文章 */}
      {node.blogLinks && node.blogLinks.length > 0 && (
        <div className="rm-section">
          <h3 className="rm-section-label">本站配套文章与练习</h3>
          <div className="rm-blog-links">
            {node.blogLinks.map((b) => (
              <Link key={b.to + b.title} to={b.to} className="rm-blog-link">
                <span>
                  {b.kind === 'quiz' ? '💡 ' : b.kind === 'learn' ? '🧭 ' : '📄 '}
                  {b.title}
                </span>
                <span>→</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </>
  )

  return (
    <main className="rm-map-page" id="mainContent">
      <div className="rm-top-bar">
        <div className="v4-unity-hub-nav" role="navigation" aria-label="Unity 专栏子导航">
          <Link to="/unity-roadmap" className="v4-hub-tab is-active">
            🗺️ 学习路线地图
          </Link>
          <Link to="/learn" className="v4-hub-tab">
            🧭 阶段自检清单
          </Link>
          <Link to="/unity-daily" className="v4-hub-tab">
            📰 Unity 日报
          </Link>
          <Link to="/quiz" className="v4-hub-tab">
            💡 Unity 面试题库
          </Link>
        </div>
      </div>

      {viewMode === 'map' ? (
        <section className="rm-map-frame" aria-label="Unity 学习路线交互式世界地图">
          {/* 左上角浮层 HUD：搜索 + 方向筛选 */}
          <div className="rm-hud-top-left">
            <div className="rm-hud-panel rm-hud-search-row">
              <span className="rm-hud-brand">🗺️ UNITY SKILL MAP</span>
              <input
                type="search"
                className="rm-hud-search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && visibleSet.size > 0) {
                    const first = ROADMAP_NODES.find((n) => visibleSet.has(n.id))
                    if (first) focusNode(first.id, true)
                  }
                }}
                placeholder="搜 Shader / 热更 / 寻路，回车直达..."
                aria-label="搜索地图技能节点"
              />
            </div>
            <div className="rm-hud-panel rm-hud-pills">
              <button
                type="button"
                className={'rm-pill' + (trackFilter === 'all' ? ' is-active' : '')}
                onClick={() => setTrackFilter('all')}
              >
                全图 ({ROADMAP_NODES.length})
              </button>
              <button
                type="button"
                className={'rm-pill' + (trackFilter === 'next' ? ' is-active' : '')}
                onClick={() => setTrackFilter('next')}
              >
                ✨ 可解锁 ({unlockedSet.size})
              </button>
              {(Object.keys(TRACK_META) as RoadmapTrack[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  className={'rm-pill' + (trackFilter === t ? ' is-active' : '')}
                  onClick={() => setTrackFilter(t)}
                >
                  <span className="rm-pill-dot" style={{ background: TRACK_META[t].colorVar }} />
                  {TRACK_META[t].shortLabel}
                </button>
              ))}
            </div>
          </div>

          {/* 右上角浮层 HUD：掌握度 + 清单视图切换 */}
          {!drawerOpen && (
            <div className="rm-hud-top-right">
              <div className="rm-hud-panel rm-hud-progress">
                <div className="rm-mini-ring">
                  <svg viewBox="0 0 34 34">
                    <circle className="rm-mini-ring-bg" cx="17" cy="17" r="13" />
                    <circle
                      className="rm-mini-ring-fill"
                      cx="17"
                      cy="17"
                      r="13"
                      strokeDasharray={ringCirc}
                      strokeDashoffset={ringOffset}
                    />
                  </svg>
                  <span className="rm-mini-ring-txt">{stats.pct}%</span>
                </div>
                <div className="rm-hud-prog-info">
                  <strong>
                    {stats.done}/{stats.total} 已掌握
                  </strong>
                  <span>学习中 {stats.learning}</span>
                </div>
              </div>
              <button
                type="button"
                className="rm-hud-panel rm-mode-btn"
                onClick={() => setViewMode('list')}
              >
                ☰ 疆域清单
              </button>
            </div>
          )}

          {/* 主地图视口 */}
          <div
            ref={viewportRef}
            className={'rm-map-viewport' + (dragging ? ' is-dragging' : '')}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onWheel={onWheel}
          >
            <div
              className="rm-map-world"
              style={{
                width: MAP_WIDTH,
                height: MAP_HEIGHT,
                transform: `translate(${cam.x}px, ${cam.y}px) scale(${cam.scale})`,
              }}
            >
              {/* 6 大疆域底图 */}
              {MAP_REGIONS.map((reg) => {
                const dimmed = trackFilter !== 'all' && trackFilter !== 'next' && reg.track !== trackFilter
                return (
                  <div
                    key={reg.id}
                    className={`rm-region is-${reg.track}${dimmed ? ' is-dim' : ''}`}
                    style={{ left: reg.x, top: reg.y, width: reg.w, height: reg.h }}
                  >
                    <div className="rm-region-label">
                      <span className="rm-region-code" style={{ color: TRACK_META[reg.track].colorVar }}>
                        {reg.code}
                      </span>
                      <span className="rm-region-name">{reg.name}</span>
                      <span className="rm-region-sub">{reg.subtitle}</span>
                    </div>
                  </div>
                )
              })}

              {/* SVG 路线与流动光束 */}
              <svg className="rm-svg-layer" width={MAP_WIDTH} height={MAP_HEIGHT} viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}>
                <defs>
                  <marker id="map-arrow-base" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="var(--divider-color)" />
                  </marker>
                  <marker id="map-arrow-up" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
                    <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="var(--accent)" />
                  </marker>
                  <marker id="map-arrow-down" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
                    <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="var(--brand)" />
                  </marker>
                </defs>

                {ROADMAP_EDGES.map((edge) => {
                  const from = nodeMap.get(edge.from)
                  const to = nodeMap.get(edge.to)
                  if (!from || !to) return null

                  // 水平向 S 曲线，像地铁线路图 / 技能树一样丝滑
                  const x1 = from.x + 86
                  const y1 = from.y
                  const x2 = to.x - 88
                  const y2 = to.y
                  const dx = Math.max(60, Math.abs(x2 - x1) * 0.48)
                  const d = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`

                  const bothVisible = visibleSet.has(edge.from) && visibleSet.has(edge.to)
                  const isCompleted = progress[edge.from] === 'done' && progress[edge.to] === 'done'
                  const isUp =
                    (edge.to === activeId || upstreamSet.has(edge.to)) &&
                    (edge.from === activeId || upstreamSet.has(edge.from))
                  const isDown =
                    (edge.from === activeId || downstreamSet.has(edge.from)) &&
                    (edge.to === activeId || downstreamSet.has(edge.to))

                  let cls = 'rm-route'
                  let marker = 'url(#map-arrow-base)'
                  if (edge.kind === 'branch') cls += ' is-branch'
                  if (!bothVisible) {
                    cls += ' is-dim'
                  } else if (isUp) {
                    cls += ' is-upstream'
                    marker = 'url(#map-arrow-up)'
                  } else if (isDown) {
                    cls += ' is-downstream'
                    marker = 'url(#map-arrow-down)'
                  } else if (isCompleted) {
                    cls += ' is-completed'
                    marker = 'url(#map-arrow-down)'
                  } else if (hoveredId || drawerOpen) {
                    cls += ' is-dim'
                  }

                  return (
                    <g key={`${edge.from}->${edge.to}`}>
                      <path d={d} className={cls} markerEnd={marker} />
                      {bothVisible && (isUp || isDown) && (
                        <path d={d} className={`rm-route-pulse ${isUp ? 'is-upstream' : 'is-downstream'}`} />
                      )}
                    </g>
                  )
                })}
              </svg>

              {/* 地图节点 */}
              {ROADMAP_NODES.map((node) => {
                const status = progress[node.id] || 'todo'
                const isUnlocked = status === 'todo' && unlockedSet.has(node.id)
                const isVisible = visibleSet.has(node.id)
                const isSelected = node.id === selectedId && drawerOpen
                const isUp = upstreamSet.has(node.id)
                const isDown = downstreamSet.has(node.id)
                const isMatch = Boolean(query && isVisible)
                const track = TRACK_META[node.track]

                let cls = 'rm-pin'
                if (status === 'done') cls += ' is-done'
                else if (status === 'learning') cls += ' is-learning'
                else if (isUnlocked) cls += ' is-unlocked'

                if (isSelected) cls += ' is-selected'
                else if ((hoveredId || drawerOpen) && isUp && isVisible) cls += ' is-upstream'
                else if ((hoveredId || drawerOpen) && isDown && isVisible) cls += ' is-downstream'

                if (!isVisible || ((hoveredId || drawerOpen) && !isSelected && !isUp && !isDown && hoveredId !== node.id && selectedId !== node.id)) {
                  cls += ' is-dim'
                }
                if (isMatch) cls += ' is-match'

                return (
                  <button
                    key={node.id}
                    type="button"
                    className={cls}
                    style={{ left: node.x, top: node.y }}
                    onClick={() => focusNode(node.id, true)}
                    onMouseEnter={() => setHoveredId(node.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    aria-pressed={isSelected}
                  >
                    <div className="rm-pin-head">
                      <span
                        className="rm-pin-badge"
                        style={{ color: track.colorVar, background: track.bgVar }}
                      >
                        {node.icon} {track.shortLabel}
                      </span>
                      <span
                        className={
                          'rm-pin-state ' +
                          (status === 'done'
                            ? 'is-done'
                            : status === 'learning'
                              ? 'is-learning'
                              : isUnlocked
                                ? 'is-unlocked'
                                : '')
                        }
                        title={
                          status === 'done'
                            ? '已掌握'
                            : status === 'learning'
                              ? '学习中'
                              : isUnlocked
                                ? '可解锁（前置已就绪）'
                                : '待解锁'
                        }
                      >
                        {status === 'done' ? '✓' : status === 'learning' ? '◐' : isUnlocked ? '!' : ''}
                      </span>
                    </div>
                    <h3 className="rm-pin-title">{node.shortTitle}</h3>
                    <div className="rm-pin-meta">
                      <span>🎬 {node.videos.length} 课</span>
                      <span>{node.estHours}</span>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* 左下角 HUD：图例 + 推荐下一站 */}
          <div className="rm-hud-bottom-left">
            <button
              type="button"
              className="rm-next-btn"
              onClick={() => focusNode(nextRecommended.id, true)}
            >
              🎯 推荐下一站：{nextRecommended.shortTitle}
            </button>
            <div className="rm-hud-panel rm-legend" aria-hidden="true">
              <span className="rm-legend-item">
                <i className="rm-legend-dot" style={{ background: 'var(--accent)' }} /> 前置必修链
              </span>
              <span className="rm-legend-item">
                <i className="rm-legend-dot" style={{ background: 'var(--brand)' }} /> 后续解锁 / 已掌握
              </span>
              <span className="rm-legend-item">滚轮缩放 · 拖拽漫游 · F 适应全图</span>
            </div>
          </div>

          {/* 右下角 HUD：交互式小地图 + 缩放控制 */}
          {!drawerOpen && (
            <div className="rm-hud-bottom-right">
              <div
                className="rm-hud-panel rm-minimap"
                onClick={jumpFromMinimap}
                title="点击小地图快速跳转视野"
              >
                <svg viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} preserveAspectRatio="xMidYMid meet">
                  {MAP_REGIONS.map((r) => (
                    <rect
                      key={r.id}
                      x={r.x}
                      y={r.y}
                      width={r.w}
                      height={r.h}
                      rx={36}
                      fill="var(--surface-alt)"
                      stroke="var(--border)"
                      strokeWidth={10}
                    />
                  ))}
                  {ROADMAP_NODES.map((n) => {
                    const s = progress[n.id] || 'todo'
                    const fill =
                      s === 'done'
                        ? 'var(--brand)'
                        : s === 'learning'
                          ? 'var(--accent)'
                          : unlockedSet.has(n.id)
                            ? 'var(--brand-light)'
                            : 'var(--text-faint)'
                    return <circle key={n.id} cx={n.x} cy={n.y} r={26} fill={fill} />
                  })}
                  <rect
                    className="rm-minimap-viewport"
                    x={miniBox.x}
                    y={miniBox.y}
                    width={miniBox.w}
                    height={miniBox.h}
                    rx={20}
                  />
                </svg>
              </div>
              <div className="rm-hud-panel rm-zoom-bar">
                <button
                  type="button"
                  className="rm-ctrl-btn"
                  onClick={() => setCam((c) => ({ ...c, scale: Math.max(0.3, Number((c.scale - 0.1).toFixed(2))) }))}
                  aria-label="缩小地图"
                >
                  −
                </button>
                <span className="rm-zoom-val">{Math.round(cam.scale * 100)}%</span>
                <button
                  type="button"
                  className="rm-ctrl-btn"
                  onClick={() => setCam((c) => ({ ...c, scale: Math.min(1.5, Number((c.scale + 0.1).toFixed(2))) }))}
                  aria-label="放大地图"
                >
                  +
                </button>
                <button type="button" className="rm-ctrl-btn" onClick={fitMap}>
                  全图
                </button>
                <button type="button" className="rm-ctrl-btn" onClick={resetAll} title="清空进度">
                  重置
                </button>
              </div>
            </div>
          )}

          {/* 右侧滑出式详情抽屉 */}
          {drawerOpen && (
            <aside className="rm-drawer" aria-label="节点学习详情与视频教程">
              <div className="rm-drawer-top">
                <span
                  className="rm-pin-badge"
                  style={{
                    color: TRACK_META[selectedNode.track].colorVar,
                    background: TRACK_META[selectedNode.track].bgVar,
                  }}
                >
                  {TRACK_META[selectedNode.track].label}
                </span>
                <button
                  type="button"
                  className="rm-drawer-close"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="关闭节点详情"
                >
                  ×
                </button>
              </div>
              <div className="rm-drawer-scroll">{renderInspectorBody(selectedNode)}</div>
            </aside>
          )}
        </section>
      ) : (
        /* 疆域清单视图 */
        <section className="rm-list-shell" aria-label="Unity 学习路线疆域清单">
          <div className="rm-list-regions">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <input
                type="search"
                className="rm-hud-search"
                style={{ maxWidth: 320 }}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="筛选知识点或课程..."
              />
              <button
                type="button"
                className="rm-hud-panel rm-mode-btn"
                onClick={() => setViewMode('map')}
              >
                🗺️ 返回交互地图
              </button>
            </div>
            {MAP_REGIONS.map((reg) => {
              const items = ROADMAP_NODES.filter((n) => n.regionId === reg.id && visibleSet.has(n.id))
              if (items.length === 0) return null
              return (
                <div key={reg.id} className="rm-list-region">
                  <div className="rm-list-region-head">
                    <h2>
                      {reg.code} · {reg.name}
                    </h2>
                    <span>{reg.subtitle}</span>
                  </div>
                  <div className="rm-list-grid">
                    {items.map((node) => {
                      const status = progress[node.id] || 'todo'
                      const track = TRACK_META[node.track]
                      return (
                        <button
                          key={node.id}
                          type="button"
                          className={'rm-list-card' + (selectedNode.id === node.id ? ' is-selected' : '')}
                          onClick={() => setSelectedId(node.id)}
                        >
                          <div className="rm-pin-head">
                            <span
                              className="rm-pin-badge"
                              style={{ color: track.colorVar, background: track.bgVar }}
                            >
                              {node.icon} {track.shortLabel}
                            </span>
                            <span className={'rm-pin-state ' + (status === 'done' ? 'is-done' : status === 'learning' ? 'is-learning' : '')}>
                              {status === 'done' ? '✓' : status === 'learning' ? '◐' : ''}
                            </span>
                          </div>
                          <h3 className="rm-pin-title">{node.title}</h3>
                          <div className="rm-pin-meta">
                            <span>🎬 {node.videos.length} 精选视频</span>
                            <span>{node.estHours}</span>
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
          <aside className="rm-list-inspector">{renderInspectorBody(selectedNode)}</aside>
        </section>
      )}
    </main>
  )
}

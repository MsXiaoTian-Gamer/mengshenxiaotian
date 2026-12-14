import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { setPageMeta } from '../lib/seo'
import {
  DEFAULT_WORKBENCH_GAMES,
  STATUS_META,
  WORKBENCH_STORAGE_KEY,
  type GameStatus,
  type WorkbenchGame,
} from '../data/workbenchGames'

type ActiveTab = 'overview' | 'tables' | 'changelog' | 'notes'

function todayStr() {
  return new Date().toISOString().slice(0, 10)
}

function loadInitialGames(): WorkbenchGame[] {
  try {
    const raw = localStorage.getItem(WORKBENCH_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) return parsed as WorkbenchGame[]
    }
  } catch {
    // Fallback to built-in projects
  }
  return structuredClone(DEFAULT_WORKBENCH_GAMES)
}

interface GameFormState {
  id: string
  name: string
  engine: string
  status: GameStatus
  version: string
  tags: string
  localPath: string
  previewUrl: string
  pitch: string
}

const EMPTY_GAME_FORM: GameFormState = {
  id: '',
  name: '',
  engine: 'TapTap Maker',
  status: 'active',
  version: 'v0.1',
  tags: '',
  localPath: '',
  previewUrl: '',
  pitch: '',
}

export default function WorkbenchPage() {
  const [games, setGames] = useState<WorkbenchGame[]>(loadInitialGames)
  const [selectedId, setSelectedId] = useState<string>(() => loadInitialGames()[0]?.id ?? '')
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview')
  const [filterStatus, setFilterStatus] = useState<'all' | GameStatus>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [toast, setToast] = useState<string | null>(null)

  const [gameModalOpen, setGameModalOpen] = useState(false)
  const [gameForm, setGameForm] = useState<GameFormState>(EMPTY_GAME_FORM)
  const [tableModalOpen, setTableModalOpen] = useState(false)
  const [tableTitle, setTableTitle] = useState('')
  const [tableCols, setTableCols] = useState('')

  const [metricKey, setMetricKey] = useState('')
  const [metricVal, setMetricVal] = useState('')
  const [metricNote, setMetricNote] = useState('')
  const [logVer, setLogVer] = useState('')
  const [logCommit, setLogCommit] = useState('')
  const [logDate, setLogDate] = useState(todayStr)
  const [logNote, setLogNote] = useState('')
  const [logSyncVer, setLogSyncVer] = useState(true)
  const [todoText, setTodoText] = useState('')
  const [rowDrafts, setRowDrafts] = useState<Record<string, string[]>>({})

  const importRef = useRef<HTMLInputElement>(null)
  const toastTimerRef = useRef<number | null>(null)

  useEffect(() => {
    setPageMeta('游戏开发数据工作台 - 萌神小天', '独立游戏项目档案、数值系统表、版本迭代日志与设计笔记')
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(WORKBENCH_STORAGE_KEY, JSON.stringify(games))
    } catch {
      // Ignore storage quota errors
    }
  }, [games])

  function notify(msg: string) {
    setToast(msg)
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2200)
  }

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return games.filter((g) => {
      if (filterStatus !== 'all' && g.status !== filterStatus) return false
      if (!q) return true
      const hay = [g.name, g.engine, g.version, g.pitch, ...g.tags].join(' ').toLowerCase()
      return hay.includes(q)
    })
  }, [games, filterStatus, searchQuery])

  const selectedGame = useMemo(
    () => games.find((g) => g.id === selectedId) ?? games[0] ?? null,
    [games, selectedId],
  )

  const kpi = useMemo(() => {
    const total = games.length
    const active = games.filter((g) => g.status === 'active' || g.status === 'polishing').length
    const published = games.filter((g) => g.status === 'published').length
    const logs = games.reduce((sum, g) => sum + g.changelog.length, 0)
    const openTodos = games.reduce((sum, g) => sum + g.todos.filter((t) => !t.done).length, 0)
    return { total, active, published, logs, openTodos }
  }, [games])

  function updateSelectedGame(updater: (g: WorkbenchGame) => WorkbenchGame) {
    if (!selectedGame) return
    setGames((prev) =>
      prev.map((g) =>
        g.id === selectedGame.id ? { ...updater(g), updatedAt: todayStr() } : g,
      ),
    )
  }

  function openNewGameModal() {
    setGameForm(EMPTY_GAME_FORM)
    setGameModalOpen(true)
  }

  function openEditGameModal(g: WorkbenchGame) {
    setGameForm({
      id: g.id,
      name: g.name,
      engine: g.engine,
      status: g.status,
      version: g.version,
      tags: g.tags.join(', '),
      localPath: g.localPath ?? '',
      previewUrl: g.previewUrl ?? '',
      pitch: g.pitch,
    })
    setGameModalOpen(true)
  }

  function handleSaveGame(e: FormEvent) {
    e.preventDefault()
    const name = gameForm.name.trim()
    if (!name) return
    const tags = gameForm.tags
      .split(/[,，]/)
      .map((s) => s.trim())
      .filter(Boolean)

    if (gameForm.id) {
      setGames((prev) =>
        prev.map((g) =>
          g.id === gameForm.id
            ? {
                ...g,
                name,
                engine: gameForm.engine.trim(),
                status: gameForm.status,
                version: gameForm.version.trim() || 'v0.1',
                tags,
                localPath: gameForm.localPath.trim(),
                previewUrl: gameForm.previewUrl.trim(),
                pitch: gameForm.pitch.trim(),
                updatedAt: todayStr(),
              }
            : g,
        ),
      )
      notify('已更新游戏档案')
    } else {
      const newId = `game-${Date.now()}`
      const ver = gameForm.version.trim() || 'v0.1'
      const newGame: WorkbenchGame = {
        id: newId,
        name,
        engine: gameForm.engine.trim(),
        status: gameForm.status,
        version: ver,
        tags,
        localPath: gameForm.localPath.trim(),
        previewUrl: gameForm.previewUrl.trim(),
        pitch: gameForm.pitch.trim(),
        updatedAt: todayStr(),
        metrics: [],
        tables: [],
        changelog: [{ version: ver, date: todayStr(), commit: '-', note: '项目收录至工作台。' }],
        todos: [],
        notes: '',
      }
      setGames((prev) => [newGame, ...prev])
      setSelectedId(newId)
      setActiveTab('overview')
      notify(`已收录 ${name}`)
    }
    setGameModalOpen(false)
  }

  function handleDeleteGame(g: WorkbenchGame) {
    if (!window.confirm(`确定要从工作台删除 ${g.name} 吗？`)) return
    setGames((prev) => {
      const next = prev.filter((item) => item.id !== g.id)
      setSelectedId(next[0]?.id ?? '')
      return next
    })
    notify('已删除游戏档案')
  }

  function handleAddMetric(e: FormEvent) {
    e.preventDefault()
    if (!metricKey.trim() || !metricVal.trim()) return
    updateSelectedGame((g) => ({
      ...g,
      metrics: [
        ...g.metrics,
        { key: metricKey.trim(), value: metricVal.trim(), note: metricNote.trim() },
      ],
    }))
    setMetricKey('')
    setMetricVal('')
    setMetricNote('')
    notify('已收录新指标')
  }

  function handleCreateTable(e: FormEvent) {
    e.preventDefault()
    const columns = tableCols
      .split(/[,，]/)
      .map((s) => s.trim())
      .filter(Boolean)
    if (!tableTitle.trim() || columns.length === 0) return
    updateSelectedGame((g) => ({
      ...g,
      tables: [...g.tables, { id: `tbl-${Date.now()}`, title: tableTitle.trim(), columns, rows: [] }],
    }))
    setTableTitle('')
    setTableCols('')
    setTableModalOpen(false)
    notify('已创建数据表')
  }

  function handleAddRow(tableId: string, colCount: number, e: FormEvent) {
    e.preventDefault()
    const draft = Array.from({ length: colCount }, (_, i) => (rowDrafts[tableId]?.[i] ?? '').trim())
    if (draft.every((v) => !v)) return
    updateSelectedGame((g) => ({
      ...g,
      tables: g.tables.map((t) => (t.id === tableId ? { ...t, rows: [...t.rows, draft] } : t)),
    }))
    setRowDrafts((prev) => ({ ...prev, [tableId]: Array(colCount).fill('') }))
    notify('已追加数据行')
  }

  function handleAddLog(e: FormEvent) {
    e.preventDefault()
    if (!logVer.trim() || !logNote.trim()) return
    const ver = logVer.trim()
    updateSelectedGame((g) => ({
      ...g,
      version: logSyncVer ? ver : g.version,
      changelog: [
        {
          version: ver,
          commit: logCommit.trim() || '-',
          date: logDate || todayStr(),
          note: logNote.trim(),
        },
        ...g.changelog,
      ],
    }))
    setLogVer('')
    setLogCommit('')
    setLogNote('')
    notify(`已收录 ${ver} 迭代日志`)
  }

  function handleAddTodo(e: FormEvent) {
    e.preventDefault()
    if (!todoText.trim()) return
    updateSelectedGame((g) => ({
      ...g,
      todos: [...g.todos, { text: todoText.trim(), done: false }],
    }))
    setTodoText('')
  }

  function handleExportJson() {
    const blob = new Blob([JSON.stringify(games, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `game_workbench_backup_${todayStr()}.json`
    a.click()
    URL.revokeObjectURL(url)
    notify('已导出 JSON 备份')
  }

  function handleImportJson(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result))
        if (!Array.isArray(parsed)) throw new Error('Invalid format')
        setGames(parsed as WorkbenchGame[])
        setSelectedId((parsed[0] as WorkbenchGame | undefined)?.id ?? '')
        notify(`已导入 ${parsed.length} 款游戏数据`)
      } catch {
        window.alert('导入失败：请选择工作台导出的合法 JSON 文件。')
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  function handleCopyMarkdown() {
    const md = [
      `# 个人游戏开发作品集与数据总览（更新于 ${todayStr()}）\n`,
      ...games.map((g, i) => {
        const st = STATUS_META[g.status]?.label ?? g.status
        const metricsLine = g.metrics
          .map((m) => `- **${m.key}**：${m.value}${m.note ? `（${m.note}）` : ''}`)
          .join('\n')
        const latestLog = g.changelog[0]
          ? `- **最新进展（${g.changelog[0].version}）**：${g.changelog[0].note}`
          : ''
        return [
          `## ${i + 1}. ${g.name} \`${g.version || '-'}\``,
          `- **状态**：${st} ｜ **引擎**：${g.engine || '-'}`,
          g.pitch ? `- **简介**：${g.pitch}` : '',
          g.previewUrl ? `- **在线试玩**：${g.previewUrl}` : '',
          metricsLine,
          latestLog,
          '',
        ]
          .filter(Boolean)
          .join('\n')
      }),
    ].join('\n')

    navigator.clipboard?.writeText(md)
    notify('已复制作品集 Markdown')
  }

  function handleResetDefault() {
    if (!window.confirm('确定重置为内置的 7 款游戏初始数据吗？（当前浏览器未导出的修改将被覆盖）')) return
    const fresh = structuredClone(DEFAULT_WORKBENCH_GAMES)
    setGames(fresh)
    setSelectedId(fresh[0]?.id ?? '')
    notify('已恢复内置初始数据')
  }

  return (
    <main className="wb-page" id="mainContent">
      <header className="wb-top-banner">
        <div>
          <p className="wb-kicker">STUDIO WORKBENCH / GAME ARCHIVE</p>
          <h1 className="wb-heading">游戏开发数据工作台</h1>
          <p className="wb-subtitle">
            收录每款独立游戏的体量指标、数值表、版本迭代与设计笔记（浏览器本地自动保存，支持 JSON 备份）。
          </p>
        </div>
        <div className="wb-toolbar">
          <button type="button" className="wb-btn wb-btn-primary" onClick={openNewGameModal}>
            + 收录新游戏
          </button>
          <button type="button" className="wb-btn" onClick={handleExportJson}>
            导出 JSON
          </button>
          <button type="button" className="wb-btn" onClick={() => importRef.current?.click()}>
            导入 JSON
          </button>
          <input
            ref={importRef}
            type="file"
            accept=".json"
            style={{ display: 'none' }}
            onChange={handleImportJson}
          />
          <button type="button" className="wb-btn" onClick={handleCopyMarkdown}>
            复制作品集 MD
          </button>
          <button type="button" className="wb-btn" onClick={handleResetDefault} title="恢复内置初始数据">
            重置
          </button>
        </div>
      </header>

      <section className="wb-kpi-grid" aria-label="工作台总览指标">
        <div className="wb-kpi-card">
          <div className="wb-kpi-label">已收录游戏总数</div>
          <div className="wb-kpi-val">
            {kpi.total}
            <span className="wb-kpi-sub">款作品</span>
          </div>
        </div>
        <div className="wb-kpi-card">
          <div className="wb-kpi-label">开发中 / 打磨中</div>
          <div className="wb-kpi-val">
            {kpi.active}
            <span className="wb-kpi-sub">款活跃</span>
          </div>
        </div>
        <div className="wb-kpi-card">
          <div className="wb-kpi-label">已上线 / 作品集</div>
          <div className="wb-kpi-val">
            {kpi.published}
            <span className="wb-kpi-sub">款发布</span>
          </div>
        </div>
        <div className="wb-kpi-card">
          <div className="wb-kpi-label">迭代日志 / 待办</div>
          <div className="wb-kpi-val">
            {kpi.logs}
            <span className="wb-kpi-sub">条记录 · {kpi.openTodos} 项待办</span>
          </div>
        </div>
      </section>

      <div className="wb-layout">
        <aside className="wb-sidebar" aria-label="游戏项目列表">
          <input
            className="wb-input"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜索游戏名、引擎、标签..."
          />
          <div className="wb-pills">
            {(['all', 'active', 'polishing', 'published', 'archived'] as const).map((st) => (
              <button
                key={st}
                type="button"
                className={`wb-pill ${filterStatus === st ? 'is-active' : ''}`}
                onClick={() => setFilterStatus(st)}
              >
                {st === 'all' ? '全部' : STATUS_META[st].label}
              </button>
            ))}
          </div>

          <div className="wb-game-list">
            {filteredGames.length === 0 ? (
              <div className="wb-empty">没有匹配的游戏项目</div>
            ) : (
              filteredGames.map((g) => {
                const st = STATUS_META[g.status]
                const isSelected = g.id === selectedGame?.id
                return (
                  <button
                    key={g.id}
                    type="button"
                    className={`wb-game-item ${isSelected ? 'is-active' : ''}`}
                    onClick={() => setSelectedId(g.id)}
                  >
                    <div className="wb-game-item-top">
                      <span className="wb-game-item-name">{g.name}</span>
                      <span className="wb-ver-chip">{g.version || '-'}</span>
                    </div>
                    <div className="wb-game-item-meta">
                      <span className={`wb-badge ${st.className}`} style={{ padding: '1px 6px', fontSize: 11 }}>
                        <span className="wb-dot" />
                        {st.label}
                      </span>
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {g.engine || '未填引擎'}
                      </span>
                    </div>
                  </button>
                )
              })
            )}
          </div>
        </aside>

        <section className="wb-detail">
          {!selectedGame ? (
            <div className="wb-card wb-empty">点击上方「+ 收录新游戏」开始建立你的游戏数据档案。</div>
          ) : (
            <>
              <div className="wb-card">
                <div className="wb-game-header-top">
                  <div>
                    <div className="wb-title-row">
                      <h2 className="wb-game-title">{selectedGame.name}</h2>
                      <span className={`wb-badge ${STATUS_META[selectedGame.status].className}`}>
                        <span className="wb-dot" />
                        {STATUS_META[selectedGame.status].label}
                      </span>
                      <span className="wb-ver-chip">{selectedGame.version}</span>
                      <span className="wb-badge wb-badge-engine">{selectedGame.engine}</span>
                    </div>
                    <p className="wb-pitch">{selectedGame.pitch || '暂无简介，可点击右侧「编辑档案」补充。'}</p>
                  </div>
                  <div className="wb-toolbar">
                    <button
                      type="button"
                      className="wb-btn wb-btn-sm"
                      onClick={() => openEditGameModal(selectedGame)}
                    >
                      编辑档案
                    </button>
                    <button
                      type="button"
                      className="wb-btn wb-btn-sm wb-btn-danger"
                      onClick={() => handleDeleteGame(selectedGame)}
                    >
                      删除
                    </button>
                  </div>
                </div>

                <div className="wb-meta-bar">
                  {selectedGame.previewUrl && (
                    <a
                      className="wb-btn wb-btn-sm wb-btn-primary"
                      href={selectedGame.previewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      打开在线试玩 ↗
                    </a>
                  )}
                  {selectedGame.localPath && (
                    <button
                      type="button"
                      className="wb-path-chip"
                      title="点击复制工程路径"
                      onClick={() => {
                        navigator.clipboard?.writeText(selectedGame.localPath ?? '')
                        notify('已复制工程路径')
                      }}
                    >
                      {selectedGame.localPath}
                    </button>
                  )}
                  {selectedGame.tags.map((t) => (
                    <span key={t} className="wb-badge wb-badge-tag">
                      #{t}
                    </span>
                  ))}
                  <span style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--text-secondary)' }}>
                    更新于 {selectedGame.updatedAt}
                  </span>
                </div>
              </div>

              <div className="wb-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'overview'}
                  className={`wb-tab ${activeTab === 'overview' ? 'is-active' : ''}`}
                  onClick={() => setActiveTab('overview')}
                >
                  概览与核心指标 ({selectedGame.metrics.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'tables'}
                  className={`wb-tab ${activeTab === 'tables' ? 'is-active' : ''}`}
                  onClick={() => setActiveTab('tables')}
                >
                  数值与系统表 ({selectedGame.tables.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'changelog'}
                  className={`wb-tab ${activeTab === 'changelog' ? 'is-active' : ''}`}
                  onClick={() => setActiveTab('changelog')}
                >
                  版本迭代日志 ({selectedGame.changelog.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'notes'}
                  className={`wb-tab ${activeTab === 'notes' ? 'is-active' : ''}`}
                  onClick={() => setActiveTab('notes')}
                >
                  待办与设计笔记 ({selectedGame.todos.filter((t) => !t.done).length})
                </button>
              </div>

              {activeTab === 'overview' && (
                <div className="wb-card">
                  <div className="wb-section-head">
                    <h3 className="wb-section-title">核心数据指标卡片</h3>
                    <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                      随时录入体量、留存、帧率、关卡数等关键数据
                    </span>
                  </div>
                  {selectedGame.metrics.length === 0 ? (
                    <div className="wb-empty">暂无指标卡片，在下方添加一条数据。</div>
                  ) : (
                    <div className="wb-metrics-grid">
                      {selectedGame.metrics.map((m, idx) => (
                        <div key={`${m.key}-${idx}`} className="wb-metric-card">
                          <button
                            type="button"
                            className="wb-icon-del"
                            title="删除指标"
                            onClick={() =>
                              updateSelectedGame((g) => ({
                                ...g,
                                metrics: g.metrics.filter((_, i) => i !== idx),
                              }))
                            }
                          >
                            ✕
                          </button>
                          <div className="wb-metric-k">{m.key}</div>
                          <div className="wb-metric-v">{m.value}</div>
                          {m.note && <div className="wb-metric-note">{m.note}</div>}
                        </div>
                      ))}
                    </div>
                  )}

                  <form className="wb-inline-form" onSubmit={handleAddMetric}>
                    <input
                      className="wb-input"
                      style={{ flex: 1, minWidth: 130 }}
                      placeholder="指标名（如：次留 / 关卡数）"
                      value={metricKey}
                      onChange={(e) => setMetricKey(e.target.value)}
                      required
                    />
                    <input
                      className="wb-input"
                      style={{ flex: 1, minWidth: 110 }}
                      placeholder="数值（如：42% / 24 关）"
                      value={metricVal}
                      onChange={(e) => setMetricVal(e.target.value)}
                      required
                    />
                    <input
                      className="wb-input"
                      style={{ flex: 1.5, minWidth: 150 }}
                      placeholder="补充说明（可选）"
                      value={metricNote}
                      onChange={(e) => setMetricNote(e.target.value)}
                    />
                    <button type="submit" className="wb-btn wb-btn-primary wb-btn-sm">
                      + 添加指标
                    </button>
                  </form>
                </div>
              )}

              {activeTab === 'tables' && (
                <>
                  <div className="wb-section-head" style={{ marginBottom: 0 }}>
                    <h3 className="wb-section-title">自定义数值 / 系统 / 测试记录表</h3>
                    <button
                      type="button"
                      className="wb-btn wb-btn-primary wb-btn-sm"
                      onClick={() => setTableModalOpen(true)}
                    >
                      + 新建数据表
                    </button>
                  </div>
                  {selectedGame.tables.length === 0 ? (
                    <div className="wb-card wb-empty">
                      暂无数据表。点击右上角「+ 新建数据表」记录星球倍率、角色数值或测试记录。
                    </div>
                  ) : (
                    selectedGame.tables.map((tbl) => (
                      <div key={tbl.id} className="wb-card">
                        <div className="wb-section-head">
                          <h4 className="wb-section-title">{tbl.title}</h4>
                          <button
                            type="button"
                            className="wb-btn wb-btn-sm wb-btn-danger"
                            onClick={() => {
                              if (!window.confirm(`确定删除数据表「${tbl.title}」吗？`)) return
                              updateSelectedGame((g) => ({
                                ...g,
                                tables: g.tables.filter((t) => t.id !== tbl.id),
                              }))
                            }}
                          >
                            删除表
                          </button>
                        </div>
                        <div className="wb-table-wrap">
                          <table className="wb-table">
                            <thead>
                              <tr>
                                {tbl.columns.map((c) => (
                                  <th key={c}>{c}</th>
                                ))}
                                <th style={{ width: 42 }} />
                              </tr>
                            </thead>
                            <tbody>
                              {tbl.rows.length === 0 ? (
                                <tr>
                                  <td
                                    colSpan={tbl.columns.length + 1}
                                    style={{ textAlign: 'center', color: 'var(--text-secondary)' }}
                                  >
                                    暂无行数据
                                  </td>
                                </tr>
                              ) : (
                                tbl.rows.map((row, rIdx) => (
                                  <tr key={rIdx}>
                                    {tbl.columns.map((_, cIdx) => (
                                      <td key={cIdx}>{row[cIdx] ?? ''}</td>
                                    ))}
                                    <td>
                                      <button
                                        type="button"
                                        className="wb-icon-del"
                                        onClick={() =>
                                          updateSelectedGame((g) => ({
                                            ...g,
                                            tables: g.tables.map((t) =>
                                              t.id === tbl.id
                                                ? { ...t, rows: t.rows.filter((_, i) => i !== rIdx) }
                                                : t,
                                            ),
                                          }))
                                        }
                                      >
                                        ✕
                                      </button>
                                    </td>
                                  </tr>
                                ))
                              )}
                            </tbody>
                          </table>
                        </div>
                        <form
                          className="wb-inline-form"
                          onSubmit={(e) => handleAddRow(tbl.id, tbl.columns.length, e)}
                        >
                          {tbl.columns.map((col, cIdx) => (
                            <input
                              key={col}
                              className="wb-input"
                              style={{ flex: 1, minWidth: 100 }}
                              placeholder={col}
                              value={rowDrafts[tbl.id]?.[cIdx] ?? ''}
                              onChange={(e) =>
                                setRowDrafts((prev) => {
                                  const next = [...(prev[tbl.id] ?? Array(tbl.columns.length).fill(''))]
                                  next[cIdx] = e.target.value
                                  return { ...prev, [tbl.id]: next }
                                })
                              }
                            />
                          ))}
                          <button type="submit" className="wb-btn wb-btn-sm">
                            + 追加一行
                          </button>
                        </form>
                      </div>
                    ))
                  )}
                </>
              )}

              {activeTab === 'changelog' && (
                <>
                  <div className="wb-card">
                    <h3 className="wb-section-title" style={{ marginBottom: 10 }}>
                      记录新版本构建
                    </h3>
                    <form onSubmit={handleAddLog}>
                      <div className="wb-inline-form" style={{ marginTop: 0, paddingTop: 0, borderTop: 'none' }}>
                        <input
                          className="wb-input"
                          style={{ width: 140 }}
                          placeholder="版本号（如 v22.12）"
                          value={logVer}
                          onChange={(e) => setLogVer(e.target.value)}
                          required
                        />
                        <input
                          className="wb-input"
                          style={{ width: 155 }}
                          placeholder="Commit Hash（可选）"
                          value={logCommit}
                          onChange={(e) => setLogCommit(e.target.value)}
                        />
                        <input
                          className="wb-input"
                          type="date"
                          style={{ width: 145 }}
                          value={logDate}
                          onChange={(e) => setLogDate(e.target.value)}
                        />
                        <label
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 6,
                            fontSize: 12,
                            color: 'var(--text-muted)',
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={logSyncVer}
                            onChange={(e) => setLogSyncVer(e.target.checked)}
                          />
                          同步更新当前版本号
                        </label>
                      </div>
                      <div className="wb-inline-form">
                        <input
                          className="wb-input"
                          style={{ flex: 1, minWidth: 220 }}
                          placeholder="本版本更新内容、修复项或关键数值调整..."
                          value={logNote}
                          onChange={(e) => setLogNote(e.target.value)}
                          required
                        />
                        <button type="submit" className="wb-btn wb-btn-primary wb-btn-sm">
                          + 收录日志
                        </button>
                      </div>
                    </form>
                  </div>

                  <div className="wb-card">
                    <div className="wb-section-head">
                      <h3 className="wb-section-title">版本迭代时间线</h3>
                      <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                        共 {selectedGame.changelog.length} 条记录
                      </span>
                    </div>
                    {selectedGame.changelog.length === 0 ? (
                      <div className="wb-empty">暂无版本记录。</div>
                    ) : (
                      <div className="wb-timeline">
                        {selectedGame.changelog.map((log, idx) => (
                          <div key={`${log.version}-${idx}`} className="wb-log-item">
                            <div className="wb-log-top">
                              <span className="wb-log-ver">{log.version}</span>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <span className="wb-log-meta">
                                  {log.date}
                                  {log.commit && log.commit !== '-' ? ` · #${log.commit}` : ''}
                                </span>
                                <button
                                  type="button"
                                  className="wb-icon-del"
                                  onClick={() =>
                                    updateSelectedGame((g) => ({
                                      ...g,
                                      changelog: g.changelog.filter((_, i) => i !== idx),
                                    }))
                                  }
                                >
                                  ✕
                                </button>
                              </div>
                            </div>
                            <div className="wb-log-note">{log.note}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}

              {activeTab === 'notes' && (
                <div className="wb-split-2">
                  <div className="wb-card">
                    <div className="wb-section-head">
                      <h3 className="wb-section-title">迭代待办清单</h3>
                      <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                        {selectedGame.todos.filter((t) => t.done).length}/{selectedGame.todos.length} 已完成
                      </span>
                    </div>
                    <div className="wb-todo-list">
                      {selectedGame.todos.length === 0 ? (
                        <div className="wb-empty" style={{ padding: 14 }}>
                          暂无待办事项
                        </div>
                      ) : (
                        selectedGame.todos.map((t, idx) => (
                          <div key={idx} className={`wb-todo-item ${t.done ? 'is-done' : ''}`}>
                            <input
                              type="checkbox"
                              checked={t.done}
                              onChange={(e) =>
                                updateSelectedGame((g) => ({
                                  ...g,
                                  todos: g.todos.map((item, i) =>
                                    i === idx ? { ...item, done: e.target.checked } : item,
                                  ),
                                }))
                              }
                            />
                            <span>{t.text}</span>
                            <button
                              type="button"
                              className="wb-icon-del"
                              onClick={() =>
                                updateSelectedGame((g) => ({
                                  ...g,
                                  todos: g.todos.filter((_, i) => i !== idx),
                                }))
                              }
                            >
                              ✕
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                    <form className="wb-inline-form" onSubmit={handleAddTodo}>
                      <input
                        className="wb-input"
                        style={{ flex: 1 }}
                        placeholder="输入下一项优化或开发任务..."
                        value={todoText}
                        onChange={(e) => setTodoText(e.target.value)}
                        required
                      />
                      <button type="submit" className="wb-btn wb-btn-primary wb-btn-sm">
                        添加
                      </button>
                    </form>
                  </div>

                  <div className="wb-card">
                    <div className="wb-section-head">
                      <h3 className="wb-section-title">设计笔记与架构备忘</h3>
                      <span style={{ fontSize: 12, color: 'var(--brand)' }}>实时自动保存</span>
                    </div>
                    <textarea
                      className="wb-textarea wb-notes-area"
                      value={selectedGame.notes}
                      onChange={(e) => updateSelectedGame((g) => ({ ...g, notes: e.target.value }))}
                      placeholder="记录数值公式、美术规范、踩坑总结、上线复盘..."
                    />
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      {gameModalOpen && (
        <div
          className="wb-modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setGameModalOpen(false)
          }}
        >
          <div className="wb-modal" role="dialog" aria-modal="true">
            <h2>{gameForm.id ? `编辑档案：${gameForm.name}` : '收录新游戏'}</h2>
            <form onSubmit={handleSaveGame}>
              <div className="wb-field">
                <label>游戏名称 *</label>
                <input
                  className="wb-input"
                  required
                  value={gameForm.name}
                  onChange={(e) => setGameForm({ ...gameForm, name: e.target.value })}
                  placeholder="例如：《地心列车：掘进大亨》"
                />
              </div>
              <div className="wb-form-grid">
                <div className="wb-field">
                  <label>开发引擎 / 平台</label>
                  <input
                    className="wb-input"
                    value={gameForm.engine}
                    onChange={(e) => setGameForm({ ...gameForm, engine: e.target.value })}
                    placeholder="TapTap Maker (UrhoX Lua 5.4)"
                  />
                </div>
                <div className="wb-field">
                  <label>当前状态</label>
                  <select
                    className="wb-select"
                    value={gameForm.status}
                    onChange={(e) => setGameForm({ ...gameForm, status: e.target.value as GameStatus })}
                  >
                    <option value="active">开发中</option>
                    <option value="polishing">打磨中</option>
                    <option value="published">已上线</option>
                    <option value="archived">已归档</option>
                  </select>
                </div>
              </div>
              <div className="wb-form-grid">
                <div className="wb-field">
                  <label>当前版本号</label>
                  <input
                    className="wb-input"
                    value={gameForm.version}
                    onChange={(e) => setGameForm({ ...gameForm, version: e.target.value })}
                    placeholder="v1.0"
                  />
                </div>
                <div className="wb-field">
                  <label>品类 / 标签（逗号分隔）</label>
                  <input
                    className="wb-input"
                    value={gameForm.tags}
                    onChange={(e) => setGameForm({ ...gameForm, tags: e.target.value })}
                    placeholder="增量放置, 蒸汽朋克, 竖屏"
                  />
                </div>
              </div>
              <div className="wb-field">
                <label>工程目录备注（可选）</label>
                <input
                  className="wb-input"
                  value={gameForm.localPath}
                  onChange={(e) => setGameForm({ ...gameForm, localPath: e.target.value })}
                  placeholder="例如：my_game_repo"
                />
              </div>
              <div className="wb-field">
                <label>试玩 / 预览链接</label>
                <input
                  className="wb-input"
                  value={gameForm.previewUrl}
                  onChange={(e) => setGameForm({ ...gameForm, previewUrl: e.target.value })}
                  placeholder="https://maker.taptap.cn/app/..."
                />
              </div>
              <div className="wb-field">
                <label>一句话核心卖点 / 简介</label>
                <textarea
                  className="wb-textarea"
                  rows={3}
                  value={gameForm.pitch}
                  onChange={(e) => setGameForm({ ...gameForm, pitch: e.target.value })}
                  placeholder="简述核心玩法循环、视觉风格或亮点..."
                />
              </div>
              <div className="wb-modal-actions">
                <button type="button" className="wb-btn" onClick={() => setGameModalOpen(false)}>
                  取消
                </button>
                <button type="submit" className="wb-btn wb-btn-primary">
                  保存收录
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {tableModalOpen && (
        <div
          className="wb-modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setTableModalOpen(false)
          }}
        >
          <div className="wb-modal" role="dialog" aria-modal="true">
            <h2>新增自定义数据表</h2>
            <form onSubmit={handleCreateTable}>
              <div className="wb-field">
                <label>数据表标题 *</label>
                <input
                  className="wb-input"
                  required
                  value={tableTitle}
                  onChange={(e) => setTableTitle(e.target.value)}
                  placeholder="例如：Boss 数值表 / 留存测试记录"
                />
              </div>
              <div className="wb-field">
                <label>列名（逗号分隔）*</label>
                <input
                  className="wb-input"
                  required
                  value={tableCols}
                  onChange={(e) => setTableCols(e.target.value)}
                  placeholder="名称, 倍率, 解锁条件, 备注"
                />
              </div>
              <div className="wb-modal-actions">
                <button type="button" className="wb-btn" onClick={() => setTableModalOpen(false)}>
                  取消
                </button>
                <button type="submit" className="wb-btn wb-btn-primary">
                  创建数据表
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && (
        <div className="wb-toast" role="status">
          {toast}
        </div>
      )}
    </main>
  )
}

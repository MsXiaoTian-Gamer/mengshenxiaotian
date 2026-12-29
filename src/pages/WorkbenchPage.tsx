import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { setPageMeta } from '../lib/seo'
import {
  DEFAULT_WORKBENCH_GAMES,
  getPublicPreviewUrl,
  getUnreleasedPath,
  isGameUnreleased,
  loadWorkbenchGames,
  STATUS_META,
  WORKBENCH_STORAGE_KEY,
  type GameStatus,
  type WorkbenchGame,
} from '../data/workbenchGames'

type ActiveTab = 'overview' | 'gallery' | 'tables' | 'changelog' | 'notes'

interface FetchedGamePreview {
  source?: 'taptap' | 'itch'
  url?: string
  title?: string
  description?: string
  coverImage?: string
  screenshots: string[]
  warning?: string
}

const WORKBENCH_EDIT_SESSION_KEY = 'wb_edit_unlocked_v1'
const WORKBENCH_EDIT_PASS_SHA256 =
  '61eaa40934e92287aaacff60cb1bcd9321035bda37f2882ed9909b65910a38eb'

/** Pure-JS SHA-256 fallback for non-HTTPS local preview environments. */
function sha256Fallback(ascii: string): string {
  const bytes = new TextEncoder().encode(ascii)
  const bitLen = bytes.length * 8
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64
  const padded = new Uint8Array(paddedLen)
  padded.set(bytes)
  padded[bytes.length] = 0x80
  const view = new DataView(padded.buffer)
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false)
  view.setUint32(paddedLen - 4, bitLen >>> 0, false)

  const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]
  const H = [
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]
  const rotr = (n: number, x: number) => (x >>> n) | (x << (32 - n))
  const w = new Uint32Array(64)

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(offset + i * 4, false)
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(7, w[i - 15]) ^ rotr(18, w[i - 15]) ^ (w[i - 15] >>> 3)
      const s1 = rotr(17, w[i - 2]) ^ rotr(19, w[i - 2]) ^ (w[i - 2] >>> 10)
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0
    }
    let [a, b, c, d, e, f, g, h] = H
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e)
      const ch = (e & f) ^ (~e & g)
      const temp1 = (h + S1 + ch + K[i] + w[i]) >>> 0
      const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a)
      const maj = (a & b) ^ (a & c) ^ (b & c)
      const temp2 = (S0 + maj) >>> 0
      h = g
      g = f
      f = e
      e = (d + temp1) >>> 0
      d = c
      c = b
      b = a
      a = (temp1 + temp2) >>> 0
    }
    H[0] = (H[0] + a) >>> 0
    H[1] = (H[1] + b) >>> 0
    H[2] = (H[2] + c) >>> 0
    H[3] = (H[3] + d) >>> 0
    H[4] = (H[4] + e) >>> 0
    H[5] = (H[5] + f) >>> 0
    H[6] = (H[6] + g) >>> 0
    H[7] = (H[7] + h) >>> 0
  }
  return H.map((v) => v.toString(16).padStart(8, '0')).join('')
}

async function sha256Hex(input: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    try {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input))
      return Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('')
    } catch {
      // Fallback below
    }
  }
  return sha256Fallback(input)
}

function todayStr() {
  return new Date().toISOString().slice(0, 10)
}

/** Compress uploaded local image via Canvas so localStorage stays lightweight. */
function compressImageToDataUrl(file: File, maxDim = 1280): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('读取图片失败'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('图片格式不支持'))
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height))
        const w = Math.max(1, Math.round(img.width * scale))
        const h = Math.max(1, Math.round(img.height * scale))
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          resolve(String(reader.result))
          return
        }
        ctx.drawImage(img, 0, 0, w, h)
        const webp = canvas.toDataURL('image/webp', 0.84)
        resolve(webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', 0.84))
      }
      img.src = String(reader.result)
    }
    reader.readAsDataURL(file)
  })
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
  const [editUnlocked, setEditUnlocked] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(WORKBENCH_EDIT_SESSION_KEY) === '1'
    } catch {
      return false
    }
  })
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [passInput, setPassInput] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)
  const [verifying, setVerifying] = useState(false)

  const [games, setGames] = useState<WorkbenchGame[]>(loadWorkbenchGames)
  const [selectedId, setSelectedId] = useState<string>(() => loadWorkbenchGames()[0]?.id ?? '')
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

  const [scrapeUrl, setScrapeUrl] = useState('')
  const [scraping, setScraping] = useState(false)
  const [scrapeError, setScrapeError] = useState<string | null>(null)
  const [scrapedPreview, setScrapedPreview] = useState<FetchedGamePreview | null>(null)
  const [shotUrl, setShotUrl] = useState('')
  const [shotCaption, setShotCaption] = useState('')
  const [uploadingShot, setUploadingShot] = useState(false)
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null)

  const importRef = useRef<HTMLInputElement>(null)
  const shotFileRef = useRef<HTMLInputElement>(null)
  const toastTimerRef = useRef<number | null>(null)

  useEffect(() => {
    setPageMeta('游戏开发数据工作台 - 萌神小天', '独立游戏项目档案、画面画廊、数值系统表、版本迭代日志与设计笔记')
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(WORKBENCH_STORAGE_KEY, JSON.stringify(games))
    } catch {
      // Ignore storage quota errors
    }
  }, [games])

  useEffect(() => {
    if (!lightboxSrc) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxSrc(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [lightboxSrc])

  function notify(msg: string) {
    setToast(msg)
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2200)
  }

  function openAuthModal() {
    setPassInput('')
    setAuthError(null)
    setShowPass(false)
    setAuthModalOpen(true)
  }

  async function handleUnlockEdit(e: FormEvent) {
    e.preventDefault()
    if (!passInput) return
    setVerifying(true)
    setAuthError(null)
    const digest = await sha256Hex(passInput)
    setVerifying(false)
    if (digest === WORKBENCH_EDIT_PASS_SHA256) {
      try {
        sessionStorage.setItem(WORKBENCH_EDIT_SESSION_KEY, '1')
      } catch {
        // Ignore sessionStorage errors
      }
      setEditUnlocked(true)
      setAuthModalOpen(false)
      setPassInput('')
      notify('已解锁编辑模式')
    } else {
      setAuthError('密码错误，请重新输入。')
    }
  }

  function handleLockEdit() {
    try {
      sessionStorage.removeItem(WORKBENCH_EDIT_SESSION_KEY)
    } catch {
      // Ignore
    }
    setEditUnlocked(false)
    setGameModalOpen(false)
    setTableModalOpen(false)
    notify('已切换回只读浏览模式')
  }

  function requireEdit(): boolean {
    if (editUnlocked) return true
    openAuthModal()
    return false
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
    if (!selectedGame || !requireEdit()) return
    setGames((prev) =>
      prev.map((g) =>
        g.id === selectedGame.id ? { ...updater(g), updatedAt: todayStr() } : g,
      ),
    )
  }

  function openNewGameModal() {
    if (!requireEdit()) return
    setGameForm(EMPTY_GAME_FORM)
    setGameModalOpen(true)
  }

  function openEditGameModal(g: WorkbenchGame) {
    if (!requireEdit()) return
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
    if (!requireEdit()) return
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
        screenshots: [],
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
    if (!requireEdit()) return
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
    if (!requireEdit() || !metricKey.trim() || !metricVal.trim()) return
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
    if (!requireEdit()) return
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
    if (!requireEdit()) return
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
    if (!requireEdit() || !logVer.trim() || !logNote.trim()) return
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
    if (!requireEdit() || !todoText.trim()) return
    updateSelectedGame((g) => ({
      ...g,
      todos: [...g.todos, { text: todoText.trim(), done: false }],
    }))
    setTodoText('')
  }

  async function handleFetchGamePage(e: FormEvent) {
    e.preventDefault()
    if (!requireEdit()) return
    const target = (scrapeUrl || selectedGame?.previewUrl || '').trim()
    if (!target) {
      setScrapeError('请先输入 TapTap 或 itch.io 游戏页面链接')
      return
    }
    setScraping(true)
    setScrapeError(null)
    setScrapedPreview(null)
    try {
      const resp = await fetch(`/api/fetch-game?url=${encodeURIComponent(target)}`)
      if (!resp.ok) {
        throw new Error(`HTTP ${resp.status}`)
      }
      const data = await resp.json()
      if (!data?.ok) {
        setScrapeError(data?.error || '抓取失败，目标站点可能触发防爬验证。')
        return
      }
      setScrapedPreview({
        source: data.source,
        url: data.url || target,
        title: data.title,
        description: data.description,
        coverImage: data.coverImage,
        screenshots: Array.isArray(data.screenshots) ? data.screenshots : [],
        warning: data.warning,
      })
      notify('抓取完成，请确认后应用到当前作品')
    } catch {
      setScrapeError(
        '无法连接到 /api/fetch-game（本地 Vite 开发模式下需通过 Vercel 部署或 vercel dev 运行；你也可以直接贴图链接或本地上传截图）。',
      )
    } finally {
      setScraping(false)
    }
  }

  function handleApplyScrapedVisuals(includeText: boolean) {
    if (!requireEdit() || !scrapedPreview || !selectedGame) return
    updateSelectedGame((g) => {
      const existing = g.screenshots ?? []
      const existingUrls = new Set(existing.map((s) => s.url))
      const incoming = scrapedPreview.screenshots
        .filter((url) => url && !existingUrls.has(url))
        .map((url, idx) => ({
          url,
          caption: `${scrapedPreview.source === 'taptap' ? 'TapTap' : 'itch.io'} 抓取画面 ${existing.length + idx + 1}`,
        }))
      return {
        ...g,
        coverImage: scrapedPreview.coverImage || g.coverImage,
        screenshots: [...existing, ...incoming],
        previewUrl: scrapedPreview.url || g.previewUrl,
        pitch: includeText && scrapedPreview.description ? scrapedPreview.description : g.pitch,
      }
    })
    notify(includeText ? '已应用抓取的封面、画面与简介' : '已应用抓取的封面与画面')
  }

  function handleAddShotByUrl(e: FormEvent) {
    e.preventDefault()
    if (!requireEdit()) return
    const url = shotUrl.trim()
    if (!url) return
    updateSelectedGame((g) => {
      const nextShots = [...(g.screenshots ?? []), { url, caption: shotCaption.trim() || undefined }]
      return {
        ...g,
        coverImage: g.coverImage || url,
        screenshots: nextShots,
      }
    })
    setShotUrl('')
    setShotCaption('')
    notify('已添加游戏画面')
  }

  async function handleUploadLocalShot(e: ChangeEvent<HTMLInputElement>) {
    if (!requireEdit()) {
      e.target.value = ''
      return
    }
    const files = Array.from(e.target.files ?? [])
    if (files.length === 0) return
    setUploadingShot(true)
    try {
      const added: { url: string; caption?: string }[] = []
      for (const file of files.slice(0, 6)) {
        const dataUrl = await compressImageToDataUrl(file)
        const baseName = file.name.replace(/\.[^.]+$/, '')
        added.push({ url: dataUrl, caption: baseName })
      }
      updateSelectedGame((g) => ({
        ...g,
        coverImage: g.coverImage || added[0]?.url,
        screenshots: [...(g.screenshots ?? []), ...added],
      }))
      notify(`已上传 ${added.length} 张本地画面`)
    } catch {
      window.alert('图片处理失败，请选择常规 PNG/JPG/WebP 图片文件。')
    } finally {
      setUploadingShot(false)
      e.target.value = ''
    }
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
    if (!requireEdit()) {
      e.target.value = ''
      return
    }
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
    if (!requireEdit()) return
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
          <p className="wb-kicker">
            STUDIO WORKBENCH / {editUnlocked ? 'EDIT MODE UNLOCKED' : 'READ-ONLY VIEW'}
          </p>
          <h1 className="wb-heading">游戏开发数据工作台</h1>
          <p className="wb-subtitle">
            {editUnlocked
              ? '编辑模式已解锁：所有新增、修改、抓取的画面与笔记将自动保存在本地浏览器。'
              : '当前为只读浏览模式，可自由查阅全部项目数据与画面画廊；如需编辑或抓取链接请先解锁。'}
          </p>
        </div>
        <div className="wb-toolbar">
          {editUnlocked ? (
            <>
              <button type="button" className="wb-btn wb-btn-primary" onClick={openNewGameModal}>
                + 收录新游戏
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
              <button
                type="button"
                className="wb-btn"
                onClick={handleResetDefault}
                title="恢复内置初始数据"
              >
                重置
              </button>
              <button type="button" className="wb-btn wb-btn-danger" onClick={handleLockEdit}>
                🔒 锁定编辑
              </button>
            </>
          ) : (
            <button type="button" className="wb-btn wb-btn-primary" onClick={openAuthModal}>
              🔓 解锁编辑模式
            </button>
          )}
          <button type="button" className="wb-btn" onClick={handleExportJson}>
            导出 JSON
          </button>
          <button type="button" className="wb-btn" onClick={handleCopyMarkdown}>
            复制作品集 MD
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
                    onClick={() => {
                      setSelectedId(g.id)
                      setScrapeUrl(g.previewUrl ?? '')
                      setScrapeError(null)
                      setScrapedPreview(null)
                    }}
                  >
                    <div className="wb-game-item-top">
                      <span className="wb-game-item-name">{g.name}</span>
                      <span className="wb-ver-chip">{g.version || '-'}</span>
                    </div>
                    <div className="wb-game-item-meta">
                      <span
                        className={`wb-badge ${st.className}`}
                        style={{ padding: '1px 6px', fontSize: 11 }}
                      >
                        <span className="wb-dot" />
                        {st.label}
                      </span>
                      <span
                        style={{
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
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
            <div className="wb-card wb-empty">暂无游戏档案。</div>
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
                    <p className="wb-pitch">{selectedGame.pitch || '暂无简介。'}</p>
                  </div>
                  {editUnlocked && (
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
                  )}
                </div>

                <div className="wb-meta-bar">
                  {getPublicPreviewUrl(selectedGame) ? (
                    <a
                      className="wb-btn wb-btn-sm wb-btn-primary"
                      href={getPublicPreviewUrl(selectedGame)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      打开在线试玩 ↗
                    </a>
                  ) : isGameUnreleased(selectedGame) ? (
                    <Link
                      className="wb-btn wb-btn-sm"
                      to={getUnreleasedPath(selectedGame.id)}
                    >
                      暂未发布说明 →
                    </Link>
                  ) : null}
                  {editUnlocked && isGameUnreleased(selectedGame) && selectedGame.previewUrl && (
                    <a
                      className="wb-btn wb-btn-sm"
                      href={selectedGame.previewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      内部预览 ↗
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
                  aria-selected={activeTab === 'gallery'}
                  className={`wb-tab ${activeTab === 'gallery' ? 'is-active' : ''}`}
                  onClick={() => {
                    setActiveTab('gallery')
                    setScrapeUrl(selectedGame.previewUrl ?? '')
                    setScrapeError(null)
                    setScrapedPreview(null)
                  }}
                >
                  画面画廊与抓取 ({selectedGame.screenshots?.length ?? 0})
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
                      {editUnlocked ? '随时录入体量、留存、帧率、关卡数等关键数据' : '只读展示'}
                    </span>
                  </div>
                  {selectedGame.metrics.length === 0 ? (
                    <div className="wb-empty">暂无指标卡片。</div>
                  ) : (
                    <div className="wb-metrics-grid">
                      {selectedGame.metrics.map((m, idx) => (
                        <div key={`${m.key}-${idx}`} className="wb-metric-card">
                          {editUnlocked && (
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
                          )}
                          <div className="wb-metric-k">{m.key}</div>
                          <div className="wb-metric-v">{m.value}</div>
                          {m.note && <div className="wb-metric-note">{m.note}</div>}
                        </div>
                      ))}
                    </div>
                  )}

                  {editUnlocked && (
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
                  )}
                </div>
              )}

              {activeTab === 'gallery' && (
                <div className="wb-card">
                  <div className="wb-section-head">
                    <h3 className="wb-section-title">游戏封面、实机画面与链接抓取</h3>
                    <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                      点击图片可放大预览 · 同步展示到作品详情页与首页卡片
                    </span>
                  </div>

                  {editUnlocked && (
                    <div className="wb-scraper-box">
                      <form className="wb-scraper-bar" onSubmit={handleFetchGamePage}>
                        <input
                          className="wb-input"
                          style={{ flex: 1, minWidth: 240 }}
                          type="url"
                          value={scrapeUrl}
                          onChange={(e) => setScrapeUrl(e.target.value)}
                          placeholder="粘贴 TapTap (taptap.cn/app/...) 或 itch.io 游戏页面链接..."
                        />
                        <button
                          type="submit"
                          className="wb-btn wb-btn-primary wb-btn-sm"
                          disabled={scraping}
                        >
                          {scraping ? '抓取中...' : '🔗 一键抓取页面与画面'}
                        </button>
                      </form>

                      {scrapeError && (
                        <p
                          style={{ fontSize: 12.5, color: 'var(--c-red)', margin: '8px 0 0' }}
                          role="alert"
                        >
                          {scrapeError}
                        </p>
                      )}

                      {scrapedPreview && (
                        <div className="wb-scraper-preview">
                          <div className="wb-scraper-meta">
                            {scrapedPreview.title && (
                              <div>
                                <strong>抓取标题：</strong>
                                {scrapedPreview.title}
                              </div>
                            )}
                            {scrapedPreview.description && (
                              <div>
                                <strong>抓取简介：</strong>
                                {scrapedPreview.description}
                              </div>
                            )}
                            {scrapedPreview.warning && (
                              <div style={{ color: 'var(--c-amber)', marginTop: 4 }}>
                                提示：{scrapedPreview.warning}
                              </div>
                            )}
                          </div>
                          {scrapedPreview.screenshots.length > 0 && (
                            <div className="wb-scraper-thumbs">
                              {scrapedPreview.screenshots.map((url, idx) => (
                                <div key={`${url}-${idx}`} className="wb-scraper-thumb">
                                  <img src={url} alt={`抓取画面 ${idx + 1}`} loading="lazy" />
                                </div>
                              ))}
                            </div>
                          )}
                          <div className="wb-toolbar">
                            <button
                              type="button"
                              className="wb-btn wb-btn-primary wb-btn-sm"
                              onClick={() => handleApplyScrapedVisuals(false)}
                            >
                              应用封面与 {scrapedPreview.screenshots.length} 张画面
                            </button>
                            {scrapedPreview.description && (
                              <button
                                type="button"
                                className="wb-btn wb-btn-sm"
                                onClick={() => handleApplyScrapedVisuals(true)}
                              >
                                同时覆盖游戏简介
                              </button>
                            )}
                            <button
                              type="button"
                              className="wb-btn wb-btn-sm"
                              onClick={() => setScrapedPreview(null)}
                            >
                              关闭预览
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {(selectedGame.screenshots?.length ?? 0) === 0 ? (
                    <div className="wb-empty">
                      暂无游戏画面。
                      {editUnlocked
                        ? '可在上方一键抓取 TapTap / itch.io，或在下方粘贴图片链接 / 上传本地截图。'
                        : '解锁编辑模式后可抓取或上传游戏画面。'}
                    </div>
                  ) : (
                    <div className="wb-gallery-grid">
                      {(selectedGame.screenshots ?? []).map((shot, idx) => {
                        const isCover = selectedGame.coverImage === shot.url
                        return (
                          <div
                            key={`${shot.url}-${idx}`}
                            className={`wb-shot-card ${isCover ? 'is-cover' : ''}`}
                          >
                            <button
                              type="button"
                              className="wb-shot-img-btn"
                              onClick={() => setLightboxSrc(shot.url)}
                              title="点击查看大图"
                            >
                              <img
                                src={shot.url}
                                alt={shot.caption || `${selectedGame.name} 画面 ${idx + 1}`}
                                loading="lazy"
                              />
                            </button>
                            <div className="wb-shot-foot">
                              <div className="wb-shot-caption">
                                {shot.caption || `画面 #${idx + 1}`}
                              </div>
                              <div className="wb-shot-actions">
                                {isCover ? (
                                  <span className="wb-cover-tag">★ 当前封面</span>
                                ) : editUnlocked ? (
                                  <button
                                    type="button"
                                    className="wb-btn wb-btn-sm"
                                    onClick={() => {
                                      updateSelectedGame((g) => ({ ...g, coverImage: shot.url }))
                                      notify('已设为作品封面')
                                    }}
                                  >
                                    设为封面
                                  </button>
                                ) : (
                                  <span />
                                )}
                                {editUnlocked && (
                                  <button
                                    type="button"
                                    className="wb-icon-del"
                                    title="删除此画面"
                                    onClick={() =>
                                      updateSelectedGame((g) => {
                                        const remaining = (g.screenshots ?? []).filter(
                                          (_, i) => i !== idx,
                                        )
                                        return {
                                          ...g,
                                          screenshots: remaining,
                                          coverImage:
                                            g.coverImage === shot.url
                                              ? remaining[0]?.url
                                              : g.coverImage,
                                        }
                                      })
                                    }
                                  >
                                    ✕
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}

                  {editUnlocked && (
                    <form className="wb-inline-form" onSubmit={handleAddShotByUrl}>
                      <input
                        className="wb-input"
                        style={{ flex: 2, minWidth: 200 }}
                        placeholder="粘贴图片链接（https://... 或 /games/...）"
                        value={shotUrl}
                        onChange={(e) => setShotUrl(e.target.value)}
                      />
                      <input
                        className="wb-input"
                        style={{ flex: 1, minWidth: 130 }}
                        placeholder="画面说明（可选）"
                        value={shotCaption}
                        onChange={(e) => setShotCaption(e.target.value)}
                      />
                      <button type="submit" className="wb-btn wb-btn-primary wb-btn-sm">
                        + 添加图片链接
                      </button>
                      <button
                        type="button"
                        className="wb-btn wb-btn-sm"
                        disabled={uploadingShot}
                        onClick={() => shotFileRef.current?.click()}
                      >
                        {uploadingShot ? '压缩上传中...' : '📁 上传本地截图'}
                      </button>
                      <input
                        ref={shotFileRef}
                        type="file"
                        accept="image/*"
                        multiple
                        style={{ display: 'none' }}
                        onChange={handleUploadLocalShot}
                      />
                    </form>
                  )}
                </div>
              )}

              {activeTab === 'tables' && (
                <>
                  <div className="wb-section-head" style={{ marginBottom: 0 }}>
                    <h3 className="wb-section-title">自定义数值 / 系统 / 测试记录表</h3>
                    {editUnlocked && (
                      <button
                        type="button"
                        className="wb-btn wb-btn-primary wb-btn-sm"
                        onClick={() => setTableModalOpen(true)}
                      >
                        + 新建数据表
                      </button>
                    )}
                  </div>
                  {selectedGame.tables.length === 0 ? (
                    <div className="wb-card wb-empty">暂无数据表。</div>
                  ) : (
                    selectedGame.tables.map((tbl) => (
                      <div key={tbl.id} className="wb-card">
                        <div className="wb-section-head">
                          <h4 className="wb-section-title">{tbl.title}</h4>
                          {editUnlocked && (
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
                          )}
                        </div>
                        <div className="wb-table-wrap">
                          <table className="wb-table">
                            <thead>
                              <tr>
                                {tbl.columns.map((c) => (
                                  <th key={c}>{c}</th>
                                ))}
                                {editUnlocked && <th style={{ width: 42 }} />}
                              </tr>
                            </thead>
                            <tbody>
                              {tbl.rows.length === 0 ? (
                                <tr>
                                  <td
                                    colSpan={tbl.columns.length + (editUnlocked ? 1 : 0)}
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
                                    {editUnlocked && (
                                      <td>
                                        <button
                                          type="button"
                                          className="wb-icon-del"
                                          onClick={() =>
                                            updateSelectedGame((g) => ({
                                              ...g,
                                              tables: g.tables.map((t) =>
                                                t.id === tbl.id
                                                  ? {
                                                      ...t,
                                                      rows: t.rows.filter((_, i) => i !== rIdx),
                                                    }
                                                  : t,
                                              ),
                                            }))
                                          }
                                        >
                                          ✕
                                        </button>
                                      </td>
                                    )}
                                  </tr>
                                ))
                              )}
                            </tbody>
                          </table>
                        </div>
                        {editUnlocked && (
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
                                    const next = [
                                      ...(prev[tbl.id] ?? Array(tbl.columns.length).fill('')),
                                    ]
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
                        )}
                      </div>
                    ))
                  )}
                </>
              )}

              {activeTab === 'changelog' && (
                <>
                  {editUnlocked && (
                    <div className="wb-card">
                      <h3 className="wb-section-title" style={{ marginBottom: 10 }}>
                        记录新版本构建
                      </h3>
                      <form onSubmit={handleAddLog}>
                        <div
                          className="wb-inline-form"
                          style={{ marginTop: 0, paddingTop: 0, borderTop: 'none' }}
                        >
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
                  )}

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
                                {editUnlocked && (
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
                                )}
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
                        {selectedGame.todos.filter((t) => t.done).length}/{selectedGame.todos.length}{' '}
                        已完成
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
                              disabled={!editUnlocked}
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
                            {editUnlocked && (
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
                            )}
                          </div>
                        ))
                      )}
                    </div>
                    {editUnlocked && (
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
                    )}
                  </div>

                  <div className="wb-card">
                    <div className="wb-section-head">
                      <h3 className="wb-section-title">设计笔记与架构备忘</h3>
                      <span
                        style={{
                          fontSize: 12,
                          color: editUnlocked ? 'var(--brand)' : 'var(--text-secondary)',
                        }}
                      >
                        {editUnlocked ? '实时自动保存' : '只读模式'}
                      </span>
                    </div>
                    <textarea
                      className="wb-textarea wb-notes-area"
                      value={selectedGame.notes}
                      readOnly={!editUnlocked}
                      onChange={(e) => updateSelectedGame((g) => ({ ...g, notes: e.target.value }))}
                      placeholder={editUnlocked ? '记录数值公式、美术规范、踩坑总结、上线复盘...' : '暂无笔记。'}
                    />
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      {authModalOpen && (
        <div
          className="wb-modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAuthModalOpen(false)
          }}
        >
          <div className="wb-modal" role="dialog" aria-modal="true" style={{ maxWidth: 420 }}>
            <h2>解锁编辑模式</h2>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 14 }}>
              浏览工作台无需密码；输入管理员密码后可新增、编辑、抓取游戏画面与笔记。
            </p>
            <form onSubmit={handleUnlockEdit}>
              <div className="wb-field">
                <label>编辑密码</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    className="wb-input"
                    type={showPass ? 'text' : 'password'}
                    value={passInput}
                    onChange={(e) => {
                      setPassInput(e.target.value)
                      if (authError) setAuthError(null)
                    }}
                    placeholder="请输入密码..."
                    autoFocus
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    className="wb-btn wb-btn-sm"
                    onClick={() => setShowPass((v) => !v)}
                  >
                    {showPass ? '隐藏' : '显示'}
                  </button>
                </div>
              </div>
              {authError && (
                <p style={{ fontSize: 12.5, color: 'var(--c-red)', marginBottom: 8 }} role="alert">
                  {authError}
                </p>
              )}
              <div className="wb-modal-actions">
                <button type="button" className="wb-btn" onClick={() => setAuthModalOpen(false)}>
                  取消
                </button>
                <button type="submit" className="wb-btn wb-btn-primary" disabled={verifying}>
                  {verifying ? '校验中...' : '解锁编辑'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {editUnlocked && gameModalOpen && (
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
                    onChange={(e) =>
                      setGameForm({ ...gameForm, status: e.target.value as GameStatus })
                    }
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
                  placeholder="https://www.taptap.cn/app/..."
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

      {editUnlocked && tableModalOpen && (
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

      {lightboxSrc && (
        <div
          className="v4-lightbox"
          onClick={() => setLightboxSrc(null)}
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            className="v4-lightbox-close"
            onClick={() => setLightboxSrc(null)}
            aria-label="关闭大图预览"
          >
            ×
          </button>
          <img
            src={lightboxSrc}
            alt="游戏画面放大预览"
            onClick={(e) => e.stopPropagation()}
          />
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

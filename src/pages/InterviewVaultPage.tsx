import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { ENCRYPTED_INTERVIEW_VAULT } from '../data/interviewVault.encrypted'
import {
  VAULT_CATEGORIES,
  VAULT_STATUS_META,
  type VaultCard,
  type VaultStatus,
} from '../data/interviewVault.types'
import {
  decryptVaultJson,
  encryptVaultJson,
  formatEncryptedTsFile,
} from '../lib/vaultCrypto'

const LOCAL_DRAFT_KEY = 'iv_local_cards_draft_v1'

function todayStr() {
  return new Date().toISOString().slice(0, 10)
}

function emptyForm(): Omit<VaultCard, 'id' | 'updatedAt'> {
  return {
    category: VAULT_CATEGORIES[0],
    trigger: '',
    question: '',
    mistake: '',
    answer30s: '',
    keywords: [],
    followUp: '',
    status: 'red',
    source: '模拟面试',
  }
}

export default function InterviewVaultPage() {
  const [unlocked, setUnlocked] = useState(false)
  const [sessionPassword, setSessionPassword] = useState('')
  const [passInput, setPassInput] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const [cards, setCards] = useState<VaultCard[]>([])
  const [filterStatus, setFilterStatus] = useState<'all' | VaultStatus>('all')
  const [filterCat, setFilterCat] = useState<string>('all')
  const [search, setSearch] = useState('')
  const [quizMode, setQuizMode] = useState(false)
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({})
  const [hasLocalChanges, setHasLocalChanges] = useState(false)

  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [kwInput, setKwInput] = useState('')
  const [toast, setToast] = useState<string | null>(null)

  const toastTimer = useRef<number | null>(null)
  const importRef = useRef<HTMLInputElement>(null)

  // 禁止搜索引擎索引此私密路由
  useEffect(() => {
    document.title = '私有空间'
    let meta = document.querySelector<HTMLMetaElement>('meta[name="robots"]')
    const prev = meta?.getAttribute('content') ?? null
    if (!meta) {
      meta = document.createElement('meta')
      meta.name = 'robots'
      document.head.appendChild(meta)
    }
    meta.setAttribute('content', 'noindex, nofollow, noarchive')
    return () => {
      if (meta) {
        if (prev !== null) meta.setAttribute('content', prev)
        else meta.remove()
      }
    }
  }, [])

  function notify(msg: string) {
    setToast(msg)
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), 2400)
  }

  function persistLocal(next: VaultCard[]) {
    setCards(next)
    setHasLocalChanges(true)
    try {
      localStorage.setItem(LOCAL_DRAFT_KEY, JSON.stringify(next))
    } catch {
      // Ignore storage quota errors
    }
  }

  async function handleUnlock(e: FormEvent) {
    e.preventDefault()
    if (!passInput) return
    if (!ENCRYPTED_INTERVIEW_VAULT) {
      setSessionPassword(passInput)
      setPassInput('')
      try {
        const draft = localStorage.getItem(LOCAL_DRAFT_KEY)
        if (draft) {
          const parsed = JSON.parse(draft)
          if (Array.isArray(parsed)) setCards(parsed as VaultCard[])
        }
      } catch {
        // Ignore
      }
      setUnlocked(true)
      notify('已进入初始化模式，可导入或新增考点')
      return
    }

    setBusy(true)
    setAuthError(null)
    try {
      const decrypted = await decryptVaultJson<VaultCard[]>(ENCRYPTED_INTERVIEW_VAULT, passInput)
      let initial = Array.isArray(decrypted) ? decrypted : []
      try {
        const draft = localStorage.getItem(LOCAL_DRAFT_KEY)
        if (draft) {
          const parsed = JSON.parse(draft)
          if (Array.isArray(parsed) && parsed.length > 0) {
            initial = parsed as VaultCard[]
            setHasLocalChanges(true)
          }
        }
      } catch {
        // Ignore
      }
      setCards(initial)
      setSessionPassword(passInput)
      setPassInput('')
      setUnlocked(true)
      notify('已解密打开私密考点本')
    } catch {
      setAuthError('密码错误或密文校验失败，请重新输入。')
    } finally {
      setBusy(false)
    }
  }

  function handleLock() {
    setUnlocked(false)
    setSessionPassword('')
    setCards([])
    setRevealedIds({})
    setPassInput('')
    setAuthError(null)
  }

  function handleDiscardLocalDraft() {
    if (!ENCRYPTED_INTERVIEW_VAULT) return
    if (!window.confirm('确定丢弃当前浏览器的本地未同步修改，重新读取线上密文吗？')) return
    try {
      localStorage.removeItem(LOCAL_DRAFT_KEY)
    } catch {
      // Ignore
    }
    setHasLocalChanges(false)
    if (sessionPassword) {
      decryptVaultJson<VaultCard[]>(ENCRYPTED_INTERVIEW_VAULT, sessionPassword)
        .then((res) => {
          setCards(Array.isArray(res) ? res : [])
          notify('已恢复为线上同步版本')
        })
        .catch(() => notify('恢复失败，请重新锁定解锁'))
    }
  }

  const stats = useMemo(() => {
    const red = cards.filter((c) => c.status === 'red').length
    const yellow = cards.filter((c) => c.status === 'yellow').length
    const green = cards.filter((c) => c.status === 'green').length
    return { total: cards.length, red, yellow, green }
  }, [cards])

  const categories = useMemo(() => {
    const set = new Set<string>(VAULT_CATEGORIES)
    cards.forEach((c) => set.add(c.category))
    return Array.from(set)
  }, [cards])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return cards.filter((c) => {
      if (filterStatus !== 'all' && c.status !== filterStatus) return false
      if (filterCat !== 'all' && c.category !== filterCat) return false
      if (!q) return true
      const hay = [
        c.category,
        c.trigger,
        c.question,
        c.mistake,
        c.answer30s,
        c.followUp,
        ...(c.keywords ?? []),
      ]
        .join(' ')
        .toLowerCase()
      return hay.includes(q)
    })
  }, [cards, filterStatus, filterCat, search])

  function updateStatus(id: string, status: VaultStatus) {
    persistLocal(
      cards.map((c) => (c.id === id ? { ...c, status, updatedAt: todayStr() } : c)),
    )
  }

  function openNewModal() {
    setEditingId(null)
    setForm(emptyForm())
    setKwInput('')
    setModalOpen(true)
  }

  function openEditModal(card: VaultCard) {
    setEditingId(card.id)
    setForm({
      category: card.category,
      trigger: card.trigger,
      question: card.question,
      mistake: card.mistake,
      answer30s: card.answer30s,
      keywords: card.keywords ?? [],
      followUp: card.followUp,
      status: card.status,
      source: card.source ?? '模拟面试',
    })
    setKwInput((card.keywords ?? []).join(', '))
    setModalOpen(true)
  }

  function handleSaveCard(e: FormEvent) {
    e.preventDefault()
    if (!form.question.trim() || !form.answer30s.trim()) return
    const keywords = kwInput
      .split(/[,，]/)
      .map((s) => s.trim())
      .filter(Boolean)

    if (editingId) {
      persistLocal(
        cards.map((c) =>
          c.id === editingId
            ? {
                ...c,
                ...form,
                keywords,
                question: form.question.trim(),
                trigger: form.trigger.trim(),
                mistake: form.mistake.trim(),
                answer30s: form.answer30s.trim(),
                followUp: form.followUp.trim(),
                updatedAt: todayStr(),
              }
            : c,
        ),
      )
      notify('已更新考点卡片')
    } else {
      const nextCard: VaultCard = {
        id: `iv-${Date.now()}`,
        ...form,
        keywords,
        question: form.question.trim(),
        trigger: form.trigger.trim(),
        mistake: form.mistake.trim(),
        answer30s: form.answer30s.trim(),
        followUp: form.followUp.trim(),
        updatedAt: todayStr(),
      }
      persistLocal([nextCard, ...cards])
      notify('已新增考点卡片')
    }
    setModalOpen(false)
  }

  function handleDeleteCard(card: VaultCard) {
    if (!window.confirm(`确定删除这条考点吗？\n「${card.question.slice(0, 28)}」`)) return
    persistLocal(cards.filter((c) => c.id !== card.id))
    notify('已删除考点')
  }

  async function handleExportEncryptedTs() {
    const pwd = sessionPassword || window.prompt('请输入用于加密的密码：') || ''
    if (!pwd) return
    setBusy(true)
    try {
      const payload = await encryptVaultJson(cards, pwd, todayStr())
      const tsContent = formatEncryptedTsFile(payload)
      const blob = new Blob([tsContent], { type: 'text/plain;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'interviewVault.encrypted.ts'
      a.click()
      URL.revokeObjectURL(url)
      try {
        localStorage.removeItem(LOCAL_DRAFT_KEY)
      } catch {
        // Ignore
      }
      setHasLocalChanges(false)
      notify('已导出加密 TS 文件，替换到 src/data/ 后推送即可同步')
    } finally {
      setBusy(false)
    }
  }

  function handleExportPlainJson() {
    const blob = new Blob([JSON.stringify(cards, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `interview_vault_backup_${todayStr()}.json`
    a.click()
    URL.revokeObjectURL(url)
    notify('已导出明文 JSON 备份（请勿提交到公开仓库）')
  }

  function handleImportJson(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result))
        if (!Array.isArray(parsed)) throw new Error('invalid')
        persistLocal(parsed as VaultCard[])
        notify(`已导入 ${parsed.length} 条考点`)
      } catch {
        window.alert('导入失败：请选择合法的 JSON 考点数组文件。')
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  function toggleReveal(id: string) {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  if (!unlocked) {
    return (
      <main className="iv-page" id="mainContent">
        <div className="iv-lock-wrap">
          <div className="iv-lock-card">
            <p className="iv-kicker">PRIVATE VAULT · AES-256-GCM</p>
            <h1 className="iv-lock-title">
              {ENCRYPTED_INTERVIEW_VAULT ? '面试错题考点本' : '初始化私密考点本'}
            </h1>
            <p className="iv-lock-desc">
              {ENCRYPTED_INTERVIEW_VAULT
                ? '此页面仅存储 AES-256-GCM 密文，输入密码后仅在当前设备浏览器内存中解密查看。'
                : '当前尚未写入加密数据。输入你想设置的密码即可进入并初始化考点内容。'}
            </p>
            <form className="iv-lock-form" onSubmit={handleUnlock}>
              <div className="iv-pass-row">
                <input
                  className="iv-input"
                  type={showPass ? 'text' : 'password'}
                  value={passInput}
                  onChange={(e) => {
                    setPassInput(e.target.value)
                    if (authError) setAuthError(null)
                  }}
                  placeholder={ENCRYPTED_INTERVIEW_VAULT ? '输入解锁密码…' : '设置初始密码…'}
                  autoComplete="current-password"
                  autoFocus
                  required
                />
                <button
                  type="button"
                  className="iv-btn"
                  onClick={() => setShowPass((v) => !v)}
                >
                  {showPass ? '隐藏' : '显示'}
                </button>
              </div>
              {authError && (
                <p className="iv-error" role="alert">
                  {authError}
                </p>
              )}
              <button type="submit" className="iv-btn iv-btn-primary" disabled={busy}>
                {busy ? '解密中…' : ENCRYPTED_INTERVIEW_VAULT ? '解锁查看' : '进入并初始化'}
              </button>
            </form>
            {ENCRYPTED_INTERVIEW_VAULT && (
              <p className="iv-hint">密文更新于 {ENCRYPTED_INTERVIEW_VAULT.updatedAt} · 手机端可直接加入主屏幕速查</p>
            )}
          </div>
        </div>
        {toast && (
          <div className="iv-toast" role="status">
            {toast}
          </div>
        )}
      </main>
    )
  }

  return (
    <main className="iv-page" id="mainContent">
      <header className="iv-header">
        <div>
          <p className="iv-kicker">PRIVATE VAULT · UNLOCKED</p>
          <h1 className="iv-title">面试错题考点本</h1>
          <p className="iv-subtitle">
            按“口述骨架”而非长篇八股记录；考前 1 小时只刷红灯与黄灯。
            {hasLocalChanges ? '（有本地未同步修改，导出加密 TS 后推送即可多端同步）' : ''}
          </p>
        </div>
        <div className="iv-actions">
          <button type="button" className="iv-btn iv-btn-primary" onClick={openNewModal}>
            + 新增考点
          </button>
          <button
            type="button"
            className={`iv-btn ${quizMode ? 'iv-btn-primary' : ''}`}
            onClick={() => {
              setQuizMode((v) => !v)
              setRevealedIds({})
            }}
          >
            {quizMode ? '🙈 遮挡自测中' : '👁 开启遮挡自测'}
          </button>
          <button
            type="button"
            className="iv-btn"
            onClick={handleExportEncryptedTs}
            disabled={busy}
            title="生成加密后的 src/data/interviewVault.encrypted.ts"
          >
            导出加密同步文件
          </button>
          <button type="button" className="iv-btn" onClick={handleLock}>
            🔒 锁定
          </button>
        </div>
      </header>

      <section className="iv-stats" aria-label="考点掌握统计">
        <div className="iv-stat-card">
          <div className="iv-stat-label">考点总数</div>
          <div className="iv-stat-val">{stats.total}</div>
        </div>
        <div className="iv-stat-card is-red">
          <div className="iv-stat-label">红灯 · 待攻克</div>
          <div className="iv-stat-val">{stats.red}</div>
        </div>
        <div className="iv-stat-card is-yellow">
          <div className="iv-stat-label">黄灯 · 巩固中</div>
          <div className="iv-stat-val">{stats.yellow}</div>
        </div>
        <div className="iv-stat-card is-green">
          <div className="iv-stat-label">绿灯 · 已掌握</div>
          <div className="iv-stat-val">{stats.green}</div>
        </div>
      </section>

      <section className="iv-controls" aria-label="筛选与搜索">
        <div className="iv-search-row">
          <input
            className="iv-input"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜 API、关键词、原题或失误点…"
          />
          <button type="button" className="iv-btn" onClick={() => importRef.current?.click()}>
            导入 JSON
          </button>
          <input
            ref={importRef}
            type="file"
            accept=".json"
            style={{ display: 'none' }}
            onChange={handleImportJson}
          />
          <button type="button" className="iv-btn" onClick={handleExportPlainJson}>
            备份 JSON
          </button>
          {hasLocalChanges && ENCRYPTED_INTERVIEW_VAULT && (
            <button type="button" className="iv-btn iv-btn-danger" onClick={handleDiscardLocalDraft}>
              丢弃本地草稿
            </button>
          )}
        </div>

        <div className="iv-pill-row">
          {(['all', 'red', 'yellow', 'green'] as const).map((st) => (
            <button
              key={st}
              type="button"
              className={`iv-pill ${st !== 'all' ? `is-${st}` : ''} ${filterStatus === st ? 'is-active' : ''}`}
              onClick={() => setFilterStatus(st)}
            >
              {st === 'all' ? '全部状态' : VAULT_STATUS_META[st].label}
            </button>
          ))}
        </div>

        <div className="iv-pill-row">
          <button
            type="button"
            className={`iv-pill ${filterCat === 'all' ? 'is-active' : ''}`}
            onClick={() => setFilterCat('all')}
          >
            全部模块
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`iv-pill ${filterCat === cat ? 'is-active' : ''}`}
              onClick={() => setFilterCat(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      <section className="iv-list" aria-label="考点列表">
        {filtered.length === 0 ? (
          <div className="iv-empty">当前筛选条件下没有考点卡片。</div>
        ) : (
          filtered.map((card) => {
            const isHidden = quizMode && !revealedIds[card.id]
            return (
              <article key={card.id} className={`iv-card is-${card.status}`}>
                <div className="iv-card-top">
                  <div className="iv-badges">
                    <span className="iv-cat-tag">{card.category}</span>
                    {card.trigger && <span className="iv-trigger-tag">{card.trigger}</span>}
                  </div>
                  <div className="iv-status-switch" role="group" aria-label="切换掌握状态">
                    {(['red', 'yellow', 'green'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        className={`iv-status-btn is-${st} ${card.status === st ? 'is-active' : ''}`}
                        onClick={() => updateStatus(card.id, st)}
                      >
                        {VAULT_STATUS_META[st].short}
                      </button>
                    ))}
                  </div>
                </div>

                <h2 className="iv-question">{card.question}</h2>

                {isHidden ? (
                  <button
                    type="button"
                    className="iv-btn iv-btn-sm"
                    style={{ width: '100%', marginTop: 4 }}
                    onClick={() => toggleReveal(card.id)}
                  >
                    先口述一遍，再点此显示失误点与 30 秒标准答案
                  </button>
                ) : (
                  <>
                    {card.mistake && (
                      <div className="iv-section is-mistake">
                        <span className="iv-section-label">我的失误 / 口误</span>
                        {card.mistake}
                      </div>
                    )}

                    <div className="iv-section is-answer">
                      <span className="iv-section-label">30 秒标准口述版</span>
                      {card.answer30s}
                      {card.keywords && card.keywords.length > 0 && (
                        <div className="iv-keywords">
                          {card.keywords.map((kw) => (
                            <span key={kw} className="iv-kw">
                              {kw}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {card.followUp && (
                      <div className="iv-section">
                        <span className="iv-section-label">下一步可能追问</span>
                        {card.followUp}
                      </div>
                    )}
                  </>
                )}

                <div className="iv-card-foot">
                  <span className="iv-meta">
                    {card.source || '复盘记录'} · {card.updatedAt}
                  </span>
                  <div className="iv-card-actions">
                    {quizMode && revealedIds[card.id] && (
                      <button
                        type="button"
                        className="iv-btn iv-btn-sm"
                        onClick={() => toggleReveal(card.id)}
                      >
                        收起
                      </button>
                    )}
                    <button
                      type="button"
                      className="iv-btn iv-btn-sm"
                      onClick={() => openEditModal(card)}
                    >
                      编辑
                    </button>
                    <button
                      type="button"
                      className="iv-btn iv-btn-sm iv-btn-danger"
                      onClick={() => handleDeleteCard(card)}
                    >
                      删除
                    </button>
                  </div>
                </div>
              </article>
            )
          })
        )}
      </section>

      {modalOpen && (
        <div
          className="iv-modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false)
          }}
        >
          <div className="iv-modal" role="dialog" aria-modal="true">
            <h2>{editingId ? '编辑考点卡片' : '新增考点卡片'}</h2>
            <form onSubmit={handleSaveCard}>
              <div className="iv-grid-2">
                <div className="iv-field">
                  <label>模块分类</label>
                  <select
                    className="iv-select"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="iv-field">
                  <label>掌握状态</label>
                  <select
                    className="iv-select"
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as VaultStatus })}
                  >
                    <option value="red">红灯 · 待攻克</option>
                    <option value="yellow">黄灯 · 巩固中</option>
                    <option value="green">绿灯 · 已掌握</option>
                  </select>
                </div>
              </div>

              <div className="iv-grid-2">
                <div className="iv-field">
                  <label>触发关键词（对应简历）</label>
                  <input
                    className="iv-input"
                    value={form.trigger}
                    onChange={(e) => setForm({ ...form, trigger: e.target.value })}
                    placeholder="如：OverlapSphere / UniTask"
                  />
                </div>
                <div className="iv-field">
                  <label>来源场次（可选）</label>
                  <input
                    className="iv-input"
                    value={form.source ?? ''}
                    onChange={(e) => setForm({ ...form, source: e.target.value })}
                    placeholder="如：2026-12-23 模拟一面"
                  />
                </div>
              </div>

              <div className="iv-field">
                <label>面试原题 *</label>
                <input
                  className="iv-input"
                  required
                  value={form.question}
                  onChange={(e) => setForm({ ...form, question: e.target.value })}
                  placeholder="写下面试官是怎么问的…"
                />
              </div>

              <div className="iv-field">
                <label>我的失误 / 口误</label>
                <textarea
                  className="iv-textarea"
                  value={form.mistake}
                  onChange={(e) => setForm({ ...form, mistake: e.target.value })}
                  placeholder="直白记下当时卡壳或说错的地方…"
                />
              </div>

              <div className="iv-field">
                <label>30 秒标准口述版 *</label>
                <textarea
                  className="iv-textarea"
                  required
                  value={form.answer30s}
                  onChange={(e) => setForm({ ...form, answer30s: e.target.value })}
                  placeholder="提炼 3-4 个核心点 + 准确 API 名…"
                />
              </div>

              <div className="iv-field">
                <label>必背关键词（逗号分隔）</label>
                <input
                  className="iv-input"
                  value={kwInput}
                  onChange={(e) => setKwInput(e.target.value)}
                  placeholder="Physics.OverlapSphereNonAlloc, 预分配数组, GC"
                />
              </div>

              <div className="iv-field">
                <label>下一步可能追问</label>
                <input
                  className="iv-input"
                  value={form.followUp}
                  onChange={(e) => setForm({ ...form, followUp: e.target.value })}
                  placeholder="面试官听完大概率接着问什么…"
                />
              </div>

              <div className="iv-modal-actions">
                <button type="button" className="iv-btn" onClick={() => setModalOpen(false)}>
                  取消
                </button>
                <button type="submit" className="iv-btn iv-btn-primary">
                  保存考点
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && (
        <div className="iv-toast" role="status">
          {toast}
        </div>
      )}
    </main>
  )
}

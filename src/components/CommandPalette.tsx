import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ARTICLES } from '../data/articles'
import { loadWorkbenchGames } from '../data/workbenchGames'
import { toggleTheme, setCrt, type CrtPalette } from '../lib/theme'

interface Cmd {
  id: string
  group: string
  label: string
  hint?: string
  keywords: string
  run: () => void
}

const CRT_PALETTES: { v: CrtPalette; label: string; desc: string }[] = [
  { v: 'green', label: 'PHOSPHOR.GREEN', desc: '磷光绿（默认）' },
  { v: 'amber', label: 'PHOSPHOR.AMBER', desc: '琥珀暖光' },
  { v: 'blue', label: 'PHOSPHOR.BLUE', desc: '蓝磷冷光' },
]

export default function CommandPalette() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [idx, setIdx] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const restoreRef = useRef<HTMLElement | null>(null)
  const navigate = useNavigate()

  const run = (fn: () => void) => {
    setOpen(false)
    setQuery('')
    setIdx(0)
    fn()
  }

  const items = useMemo<Cmd[]>(() => {
    const q = query.trim().toLowerCase()
    const nav: Cmd[] = [
      { id: 'nav-home', group: '导航', label: '首页', hint: '/', keywords: 'home 首页', run: () => navigate('/') },
      { id: 'nav-projects', group: '导航', label: '游戏作品集', hint: '/projects', keywords: 'projects 作品 游戏 展示', run: () => navigate('/projects') },
      { id: 'nav-workbench', group: '导航', label: '游戏数据工作台', hint: '/workbench', keywords: 'workbench 工作台 数据 数值', run: () => navigate('/workbench') },
      { id: 'nav-roadmap', group: '导航', label: 'Unity 学习路线关系图', hint: '/unity-roadmap', keywords: 'roadmap 关系图 知识图谱 unity 学习路线 bilibili 视频', run: () => navigate('/unity-roadmap') },
      { id: 'nav-learn', group: '导航', label: 'Unity 学习路线', hint: '/learn', keywords: 'learn 学习路线 unity 阶段 自检 地图', run: () => navigate('/learn') },
      { id: 'nav-archive', group: '导航', label: '文章归档', hint: '/archive', keywords: 'archive 归档 文章 列表', run: () => navigate('/archive') },
      { id: 'nav-quiz', group: '导航', label: 'Unity 面试题库', hint: '/quiz', keywords: 'quiz 八股 unity 题库 面试', run: () => navigate('/quiz') },
      { id: 'nav-play', group: '导航', label: 'WebGL 试玩 & 街机', hint: '/play', keywords: 'play webgl 试玩 游戏 pong', run: () => navigate('/play') },
      { id: 'nav-stats', group: '导航', label: '统计仪表盘', hint: '/stats', keywords: 'stats 统计 访问 阅读 数据', run: () => navigate('/stats') },
      { id: 'nav-about', group: '导航', label: '关于我', hint: '/about', keywords: 'about 关于 简历 联系', run: () => navigate('/about') },
    ]
    const games: Cmd[] = loadWorkbenchGames().map((g) => ({
      id: 'game-' + g.id,
      group: '游戏作品',
      label: g.name,
      hint: `${g.engine} · ${g.version}`,
      keywords: `${g.name} ${g.engine} ${g.tags.join(' ')} ${g.pitch} game 游戏`,
      run: () => navigate('/projects/' + g.id),
    }))
    const actions: Cmd[] = [
      {
        id: 'act-random-post',
        group: '操作',
        label: '手气不错 · 随机阅读一篇文章',
        hint: 'Random',
        keywords: 'random 随机 文章 手气不错',
        run: () => {
          if (ARTICLES.length > 0) {
            const pick = ARTICLES[Math.floor(Math.random() * ARTICLES.length)]
            navigate('/post/' + pick.slug)
          }
        },
      },
      { id: 'act-theme', group: '操作', label: '切换明暗主题', keywords: 'theme dark light 主题 明暗 深色 浅色', run: () => toggleTheme() },
      ...CRT_PALETTES.map<Cmd>(p => ({
        id: 'act-crt-' + p.v,
        group: '操作',
        label: p.label,
        hint: p.desc,
        keywords: p.label + ' crt 配色 颜色 ' + p.v + ' ' + p.desc,
        run: () => setCrt(p.v),
      })),
      { id: 'act-top', group: '操作', label: '回到顶部', keywords: 'top 顶部 上滚 scroll', run: () => window.scrollTo({ top: 0, behavior: 'smooth' }) },
    ]
    const posts: Cmd[] = ARTICLES.slice(0, 50).map(a => ({
      id: 'post-' + a.slug,
      group: '文章',
      label: a.title,
      hint: a.date + (a.tags?.length ? ' · #' + a.tags.slice(0, 3).join(' #') : ''),
      keywords: a.title + ' ' + (a.tags || []).join(' ') + ' ' + a.slug,
      run: () => navigate('/post/' + a.slug),
    }))

    const match = (cmd: Cmd) => {
      if (!q) return cmd.group !== '文章'
      const hay = cmd.keywords.toLowerCase()
      return hay.includes(q) || hay.startsWith(q)
    }
    const list = [...nav, ...games, ...posts, ...actions].filter(match)
    const scored = [...list].sort((a, b) => {
      const rank = (c: Cmd) => {
        const hay = c.keywords.toLowerCase()
        if (q && hay.startsWith(q)) return 0
        return 1
      }
      return rank(a) - rank(b)
    })
    return scored
  }, [query, navigate])

  const groups = useMemo(() => {
    const map: { name: string; list: Cmd[] }[] = []
    items.forEach(it => {
      const last = map[map.length - 1]
      if (last && last.name === it.group) last.list.push(it)
      else map.push({ name: it.group, list: [it] })
    })
    return map
  }, [items])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase()
      if ((e.metaKey || e.ctrlKey) && k === 'k') {
        e.preventDefault()
        setOpen(v => {
          if (!v) {
            setQuery('')
            setIdx(0)
          }
          return !v
        })
        return
      }
      if (!open) return
      if (k === 'escape') {
        e.preventDefault()
        setOpen(false)
        setQuery('')
        setIdx(0)
      } else if (k === 'arrowdown') {
        e.preventDefault()
        setIdx(i => Math.min(items.length - 1, i + 1))
      } else if (k === 'arrowup') {
        e.preventDefault()
        setIdx(i => Math.max(0, i - 1))
      } else if (k === 'tab') {
        // 焦点陷阱：Tab 在面板内循环，防止焦点逃逸到背景页面
        const panel = panelRef.current
        if (panel && document.activeElement && panel.contains(document.activeElement)) {
          const focusables = Array.from(
            panel.querySelectorAll<HTMLElement>('button, input, [tabindex]:not([tabindex="-1"])'),
          )
          if (!focusables.length) return
          const first = focusables[0]
          const last = focusables[focusables.length - 1]
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault()
            last.focus()
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault()
            first.focus()
          }
        } else if (panel) {
          e.preventDefault()
          const target = panel.querySelector<HTMLElement>('button, input')
          target?.focus()
        }
      } else if (k === 'enter') {
        e.preventDefault()
        const target = items[idx]
        if (target) run(target.run)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, items, idx])

  useEffect(() => {
    if (open) {
      // 记录触发元素，供关闭时归还焦点
      restoreRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
      setIdx(0)
      requestAnimationFrame(() => inputRef.current?.focus())
    } else if (restoreRef.current) {
      restoreRef.current.focus?.()
      restoreRef.current = null
    }
  }, [open])

  if (!open) return null

  return (
    <div
      className="cmd-overlay"
      onMouseDown={e => {
        if (e.target === e.currentTarget) {
          setOpen(false)
          setQuery('')
          setIdx(0)
        }
      }}
    >
      <div ref={panelRef} className="cmd-panel" role="dialog" aria-label="命令面板">
        <div className="cmd-input-row">
          <span className="cmd-prompt">❯</span>
          <input
            ref={inputRef}
            className="cmd-input"
            value={query}
            onChange={e => {
              setQuery(e.target.value)
              setIdx(0)
            }}
            placeholder="输入命令 / 搜索文章..."
            spellCheck={false}
            autoComplete="off"
          />
          <span className="cmd-kbd-hint">ESC</span>
        </div>
        {items.length === 0 ? (
          <div className="cmd-empty">没有匹配项</div>
        ) : (
          <div className="cmd-list" onMouseDown={e => e.preventDefault()}>
            {groups.map(g => (
              <div className="cmd-group" key={g.name}>
                <div className="cmd-group-name">{g.name}</div>
                {g.list.map(it => {
                  const flat = groups.reduce((acc: number, x) => acc + x.list.length, 0)
                  void flat
                  const globalIndex = (() => {
                    let n = 0
                    for (const x of groups) {
                      for (const c of x.list) {
                        if (c.id === it.id) return n
                        n++
                      }
                    }
                    return -1
                  })()
                  const active = globalIndex === idx
                  return (
                    <button
                      key={it.id}
                      type="button"
                      className={'cmd-item' + (active ? ' active' : '')}
                      onMouseEnter={() => setIdx(globalIndex)}
                      onClick={() => run(it.run)}
                    >
                      <span className="cmd-item-label">{it.label}</span>
                      {it.hint && <span className="cmd-item-hint">{it.hint}</span>}
                    </button>
                  )
                })}
              </div>
            ))}
          </div>
        )}
        <div className="cmd-footer">
          <span>↑↓ 选择</span>
          <span>↵ 执行</span>
          <span>⌘K 开关</span>
        </div>
      </div>
    </div>
  )
}

import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ARTICLES } from '../data/articles'
import { loadWorkbenchGames } from '../data/workbenchGames'
import { toggleTheme } from '../lib/theme'

interface Cmd {
  id: string
  group: string
  label: string
  hint?: string
  keywords: string
  run: () => void
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable
}

export default function CommandPalette() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [idx, setIdx] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const restoreRef = useRef<HTMLElement | null>(null)
  const navigate = useNavigate()

  const cachedGames = useMemo(() => loadWorkbenchGames(), [])

  const run = (fn: () => void) => {
    setOpen(false)
    setQuery('')
    setIdx(0)
    fn()
  }

  const items = useMemo<Cmd[]>(() => {
    const q = query.trim().toLowerCase()
    const nav: Cmd[] = [
      { id: 'nav-home', group: '导航', label: '首页', hint: '/', keywords: 'home 首页 studio', run: () => navigate('/') },
      { id: 'nav-projects', group: '导航', label: '游戏作品集', hint: '/projects', keywords: 'projects 作品 游戏 展示', run: () => navigate('/projects') },
      { id: 'nav-roadmap', group: '导航', label: 'Unity 技能路线地图', hint: '/unity-roadmap', keywords: 'roadmap 地图 关系图 unity 学习路线 bilibili 视频', run: () => navigate('/unity-roadmap') },
      { id: 'nav-archive', group: '导航', label: '文章归档', hint: '/archive', keywords: 'archive 归档 文章 列表', run: () => navigate('/archive') },
      { id: 'nav-workbench', group: '导航', label: '游戏数据工作台', hint: '/workbench', keywords: 'workbench 工作台 数据 数值', run: () => navigate('/workbench') },
      { id: 'nav-learn', group: '导航', label: 'Unity 阶段自检清单', hint: '/learn', keywords: 'learn 学习路线 unity 自检', run: () => navigate('/learn') },
      { id: 'nav-quiz', group: '导航', label: 'Unity 面试题库', hint: '/quiz', keywords: 'quiz 八股 unity 题库 面试', run: () => navigate('/quiz') },
      { id: 'nav-daily', group: '导航', label: 'Unity 日报', hint: '/unity-daily', keywords: 'daily 日报 资讯 unity', run: () => navigate('/unity-daily') },
      { id: 'nav-about', group: '导航', label: '关于我', hint: '/about', keywords: 'about 关于 简历 联系', run: () => navigate('/about') },
    ]
    const games: Cmd[] = cachedGames.map((g) => ({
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
        label: '随机阅读一篇文章',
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
      { id: 'act-top', group: '操作', label: '回到顶部', keywords: 'top 顶部 上滚 scroll', run: () => window.scrollTo({ top: 0, behavior: 'smooth' }) },
    ]
    const posts: Cmd[] = ARTICLES.slice(0, 60).map((a) => ({
      id: 'post-' + a.slug,
      group: '文章',
      label: a.title,
      hint: a.date + (a.tags?.length ? ' · #' + a.tags.slice(0, 2).join(' #') : ''),
      keywords: a.title + ' ' + (a.tags || []).join(' ') + ' ' + a.slug,
      run: () => navigate('/post/' + a.slug),
    }))

    const match = (cmd: Cmd) => {
      if (!q) return cmd.group !== '文章'
      return cmd.keywords.toLowerCase().includes(q)
    }
    const list = [...nav, ...games, ...posts, ...actions].filter(match)
    return [...list].sort((a, b) => {
      const rank = (c: Cmd) => (q && c.label.toLowerCase().includes(q) ? 0 : 1)
      return rank(a) - rank(b)
    })
  }, [query, navigate, cachedGames])

  const groups = useMemo(() => {
    const map: { name: string; list: Cmd[] }[] = []
    items.forEach((it) => {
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
        setOpen((v) => {
          if (!v) {
            setQuery('')
            setIdx(0)
          }
          return !v
        })
        return
      }
      if (!open && e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey && !isEditableTarget(e.target)) {
        e.preventDefault()
        setQuery('')
        setIdx(0)
        setOpen(true)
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
        setIdx((i) => Math.min(Math.max(0, items.length - 1), i + 1))
      } else if (k === 'arrowup') {
        e.preventDefault()
        setIdx((i) => Math.max(0, i - 1))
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
    if (!open) return
    const activeEl = listRef.current?.querySelector<HTMLElement>('.cmd-item.active')
    activeEl?.scrollIntoView({ block: 'nearest' })
  }, [idx, open])

  useEffect(() => {
    if (open) {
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
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          setOpen(false)
          setQuery('')
          setIdx(0)
        }
      }}
    >
      <div className="cmd-panel" role="dialog" aria-modal="true" aria-label="全站命令面板">
        <div className="cmd-input-row">
          <span className="cmd-prompt" aria-hidden="true">❯</span>
          <input
            ref={inputRef}
            className="cmd-input"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setIdx(0)
            }}
            placeholder="搜索作品、文章或页面…"
            aria-label="搜索全站内容"
            spellCheck={false}
            autoComplete="off"
          />
          <span className="cmd-kbd-hint">ESC</span>
        </div>
        {items.length === 0 ? (
          <div className="cmd-empty">
            <p style={{ margin: '0 0 0.75rem' }}>没有找到与「{query.trim()}」匹配的内容</p>
            <button
              type="button"
              className="v4-btn v4-btn-secondary"
              onClick={() => {
                setQuery('')
                setIdx(0)
                inputRef.current?.focus()
              }}
            >
              清空关键词
            </button>
          </div>
        ) : (
          <div ref={listRef} className="cmd-list" role="listbox" onMouseDown={(e) => e.preventDefault()}>
            {groups.map((g) => (
              <div className="cmd-group" key={g.name}>
                <div className="cmd-group-name">{g.name}</div>
                {g.list.map((it) => {
                  const globalIndex = items.findIndex((x) => x.id === it.id)
                  const active = globalIndex === idx
                  return (
                    <button
                      key={it.id}
                      type="button"
                      role="option"
                      aria-selected={active}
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
          <span>/ 或 ⌘K 唤起</span>
        </div>
      </div>
    </div>
  )
}

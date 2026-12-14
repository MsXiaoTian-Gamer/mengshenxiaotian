import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { setPageMeta } from '../lib/seo'
import { TAPTAP_PROFILE_URL } from '../data/links'
import { DEFAULT_WORKBENCH_GAMES } from '../data/workbenchGames'
import { ARTICLES } from '../data/articles'

const STACK_GROUPS = [
  {
    title: '引擎与核心语言',
    items: ['Unity 6', 'C#', 'TapTap Maker (UrhoX)', 'Lua 5.4', 'C++'],
  },
  {
    title: '客户端与表现',
    items: ['游戏玩法原型', '数值与商业化设计', 'NanoVG 矢量 UI', 'Blender 硬表面建模', 'Shader / 粒子'],
  },
  {
    title: '工程与全栈工具',
    items: ['Git / CI', 'TypeScript', 'React + Vite', 'AI 辅助研发工作流', '性能优化'],
  },
]

const MILESTONES = [
  {
    date: '2026.12',
    title: '《地心列车：掘进大亨》v22.12 持续迭代',
    desc: '完成全量纯矢量蒸汽朋克 UI 套件、6 颗星球跨星系折跃、4×4 遗迹秘境、全服三榜与 16 处真实激励视频广告位闭环。',
    link: '/projects/core-train-tycoon',
  },
  {
    date: '2026.11',
    title: '《星核清道夫》3D 硬表面机甲肉鸽打磨',
    desc: '在 Blender 中构建 6 台硬表面旗舰机甲模型，专注 3D 战场光影材质与战斗打击感升级。',
    link: '/projects/survivor-3d',
  },
  {
    date: '2026.11',
    title: '《百万粉主播》《小绿虫的冒险蹦践》上线 TapTap',
    desc: '跑通独立小游戏从立项、数值策划、剧情系统到 TapTap 平台正式发布的完整链路。',
    link: '/projects/million-streamer',
  },
  {
    date: '2026.05 — 10',
    title: 'Unity 6 客户端工程与《ThePetSandWar》发布',
    desc: '发布 Unity 6 宠物沙盒对战作品至 itch.io，开源 Unity 网格寻路可视化项目并持续沉淀客户端技术文章。',
    link: '/projects/the-pet-sand-war',
  },
]

export default function AboutPage() {
  useEffect(() => {
    setPageMeta('关于 - 萌神小天', 'Unity 客户端开发者与 TapTap Maker 独立游戏创作者个人名片')
  }, [])

  return (
    <main className="v4-about-page" id="mainContent">
      <section className="v4-about-hero">
        <div className="v4-about-avatar" aria-hidden="true">
          萌
        </div>
        <div className="v4-about-intro">
          <span className="v4-kicker">INDIE GAME DEVELOPER · CHONGQING</span>
          <h1>萌神小天</h1>
          <p className="v4-about-role">Unity 客户端开发者 · TapTap Maker 独立游戏创作者</p>
          <p className="v4-about-bio">
            热爱把好玩的点子快速做成真正能上手玩的游戏。擅长 Unity / C# 客户端开发、TapTap Maker (Lua) 快速原型与商业化系统搭建，
            目前持续深耕独立游戏创作，同时积极探索 AI 与游戏产品结合的新方向。
          </p>
          <div className="v4-about-stats">
            <span>🎮 {DEFAULT_WORKBENCH_GAMES.length} 款收录作品</span>
            <span>✍️ {ARTICLES.length} 篇技术手记</span>
            <span>🚀 Unity 6 + TapTap Maker</span>
          </div>
          <div className="v4-about-links">
            <a
              href="https://github.com/MsXiaoTian-Gamer"
              target="_blank"
              rel="noopener noreferrer"
              className="v4-btn v4-btn-primary"
            >
              GitHub ↗
            </a>
            <a
              href={TAPTAP_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="v4-btn v4-btn-secondary"
            >
              TapTap 主页 ↗
            </a>
            <a
              href="https://msxiaotian.itch.io/tiny-pet-sand-wars"
              target="_blank"
              rel="noopener noreferrer"
              className="v4-btn v4-btn-secondary"
            >
              itch.io ↗
            </a>
            <a href="mailto:msxiaotian@icloud.com" className="v4-btn v4-btn-ghost">
              ✉️ 联系邮箱
            </a>
          </div>
        </div>
      </section>

      <section className="v4-detail-section" aria-labelledby="about-stack-title">
        <span className="v4-kicker">TECH STACK</span>
        <h2 id="about-stack-title">技术栈与能力矩阵</h2>
        <div className="v4-stack-grid">
          {STACK_GROUPS.map((group) => (
            <div key={group.title} className="v4-stack-card">
              <h3>{group.title}</h3>
              <div className="v4-stack-pills">
                {group.items.map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="v4-detail-section" aria-labelledby="about-timeline-title">
        <span className="v4-kicker">MILESTONES</span>
        <h2 id="about-timeline-title">开发历程与代表作</h2>
        <ol className="v4-changelog-list">
          {MILESTONES.map((m) => (
            <li key={m.title} className="v4-changelog-item">
              <div className="v4-changelog-head">
                <span className="wb-ver-chip">{m.date}</span>
                <Link to={m.link} className="v4-milestone-link">
                  <strong>{m.title}</strong> ↗
                </Link>
              </div>
              <p>{m.desc}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="v4-about-cta">
        <div>
          <h2>欢迎交流合作或试玩反馈</h2>
          <p>
            邮箱：<code>msxiaotian@icloud.com</code> · 也可以在 GitHub Discussions 直接留言。
          </p>
        </div>
        <div className="v4-about-cta-btns">
          <Link to="/projects" className="v4-btn v4-btn-primary">
            浏览全部作品 →
          </Link>
          <Link to="/archive" className="v4-btn v4-btn-secondary">
            查看文章归档
          </Link>
        </div>
      </section>
    </main>
  )
}

// Unity 学习路线交互式地图数据模型
// 5 大疆域 + 20 个技能节点 + 依赖有向图 + Bilibili / Unity 中文课堂精选课程

export type RoadmapTrack = 'core' | 'graphics' | 'engineering' | 'multiplayer'

export type NodeStatus = 'todo' | 'learning' | 'done'

export interface RoadmapVideo {
  title: string
  url: string
  platform: 'bilibili' | 'unity-cn'
  author: string
  note?: string
}

export interface RoadmapBlogLink {
  title: string
  to: string
  kind: 'post' | 'quiz' | 'learn'
}

export interface MapRegion {
  id: string
  code: string
  name: string
  subtitle: string
  track: RoadmapTrack
  /** 逻辑地图矩形区域，用于渲染疆域底图、地形等高线与小地图 */
  x: number
  y: number
  w: number
  h: number
}

export interface RoadmapNode {
  id: string
  title: string
  shortTitle: string
  subtitle: string
  icon: string
  tier: 0 | 1 | 2 | 3 | 4
  track: RoadmapTrack
  regionId: string
  /** 逻辑地图坐标 (px) */
  x: number
  y: number
  difficulty: 1 | 2 | 3
  estHours: string
  hoursAvg: number
  summary: string
  keyPoints: string[]
  prereqs: string[]
  videos: RoadmapVideo[]
  blogLinks?: RoadmapBlogLink[]
}

export interface RoadmapEdge {
  from: string
  to: string
  kind: 'required' | 'branch'
}

export const MAP_WIDTH = 2240
export const MAP_HEIGHT = 1340

export const TRACK_META: Record<
  RoadmapTrack,
  { label: string; shortLabel: string; colorVar: string; bgVar: string; desc: string }
> = {
  core: {
    label: '核心主线',
    shortLabel: '核心主线',
    colorVar: 'var(--brand)',
    bgVar: 'var(--brand-soft)',
    desc: '所有 Unity 开发者必经的语言、引擎机制与项目架构基础',
  },
  graphics: {
    label: '渲染 / TA 向',
    shortLabel: '渲染 TA',
    colorVar: 'var(--c-purple)',
    bgVar: 'var(--c-purple-bg)',
    desc: 'URP 渲染管线、Shader Graph 与 HLSL 着色器表现力进阶',
  },
  engineering: {
    label: '工程化与性能向',
    shortLabel: '工程性能',
    colorVar: 'var(--c-amber)',
    bgVar: 'var(--c-amber-bg)',
    desc: '资源管理、热更新、Profiler 性能优化与编辑器工具链',
  },
  multiplayer: {
    label: '联机与前沿架构',
    shortLabel: '联机前沿',
    colorVar: 'var(--c-cyan)',
    bgVar: 'var(--c-cyan-bg)',
    desc: '多人网络同步、DOTS/ECS 高性能架构与 Unity 6 / 团结引擎新特性',
  },
}

export const TIER_LABELS: { tier: 0 | 1 | 2 | 3 | 4; label: string; code: string }[] = [
  { tier: 0, code: 'ZONE 01', label: '启蒙群岛' },
  { tier: 1, code: 'ZONE 02', label: '引擎核心大陆' },
  { tier: 2, code: 'ZONE 03', label: '架构要塞' },
  { tier: 3, code: 'ZONE 04', label: '渲染与 TA 峰峦' },
  { tier: 4, code: 'ZONE 05', label: '工程与前沿星域' },
]

export const MAP_REGIONS: MapRegion[] = [
  {
    id: 'origin',
    code: 'ZONE 01',
    name: '启蒙群岛',
    subtitle: '语言底座 · 编辑器入门 · 脚本生命周期',
    track: 'core',
    x: 64,
    y: 290,
    w: 440,
    h: 720,
  },
  {
    id: 'core-land',
    code: 'ZONE 02',
    name: '引擎核心大陆',
    subtitle: '物理输入 · UGUI · 动画寻路 · 2D/3D 实战',
    track: 'core',
    x: 548,
    y: 210,
    w: 490,
    h: 880,
  },
  {
    id: 'citadel',
    code: 'ZONE 03',
    name: '架构要塞',
    subtitle: '设计模式 · 数据驱动 · 客户端核心框架',
    track: 'core',
    x: 1082,
    y: 350,
    w: 390,
    h: 620,
  },
  {
    id: 'graphics-peaks',
    code: 'ZONE 04 · TA',
    name: '渲染与 TA 峰峦',
    subtitle: 'URP 管线 · Shader Graph · 图形学与 HLSL',
    track: 'graphics',
    x: 1520,
    y: 66,
    w: 650,
    h: 350,
  },
  {
    id: 'engineering-forge',
    code: 'ZONE 05 · ENG',
    name: '工程化与性能工坊',
    subtitle: 'Addressables · 编辑器扩展 · 热更新 · Profiler',
    track: 'engineering',
    x: 1520,
    y: 454,
    w: 650,
    h: 420,
  },
  {
    id: 'frontier-spire',
    code: 'ZONE 06 · NEXT',
    name: '联机与前沿星域',
    subtitle: '多人联机 · DOTS/ECS · Unity 6 / 团结引擎',
    track: 'multiplayer',
    x: 1520,
    y: 912,
    w: 650,
    h: 356,
  },
]

export const ROADMAP_NODES: RoadmapNode[] = [
  // ================= ZONE 01: 启蒙群岛 =================
  {
    id: 'csharp-basics',
    title: 'C# 语言基础与面向对象',
    shortTitle: 'C# 语言基础',
    subtitle: '类型系统 · OOP · 委托事件 · 泛型集合',
    icon: '⌘',
    tier: 0,
    track: 'core',
    regionId: 'origin',
    x: 205,
    y: 465,
    difficulty: 1,
    estHours: '25-40h',
    hoursAvg: 32,
    summary:
      'Unity 脚本开发的基石。重点吃透值类型与引用类型、继承多态、接口、委托/事件（Action/Func）、泛型集合与基础 GC 概念，写脚本时不再靠“复制粘贴”。',
    keyPoints: [
      '值类型 vs 引用类型、装箱拆箱与内存分配直觉',
      '类、结构体、继承、多态、抽象类与接口设计',
      '委托（Delegate）、事件（Event）与 Lambda 表达式',
      'List / Dictionary / HashSet 常用集合与泛型约束',
    ],
    prereqs: [],
    videos: [
      {
        title: 'C# 语言入门详解（33集全 · 经典系统课）',
        url: 'https://www.bilibili.com/video/BV1st411w7ZD/',
        platform: 'bilibili',
        author: '刘铁猛',
        note: 'B站口碑天花板，把类型、类、委托讲得极透彻',
      },
      {
        title: 'C# 语言入门详解二期（泛型、集合与项目实战）',
        url: 'https://www.bilibili.com/video/BV1Bb4y1i7UU/',
        platform: 'bilibili',
        author: '刘铁猛',
        note: '衔接第一季，深入泛型与集合底层用法',
      },
      {
        title: 'Unity C# 编程：面向对象篇',
        url: 'https://www.bilibili.com/video/BV1RL411T7Ai/',
        platform: 'bilibili',
        author: 'SiKi学院',
        note: '偏向游戏开发语境的 OOP 速通',
      },
    ],
  },
  {
    id: 'unity-env',
    title: 'Unity 编辑器与场景基础',
    shortTitle: 'Unity 编辑器入门',
    subtitle: 'Hub · 视图操作 · Transform · Prefab',
    icon: '◈',
    tier: 0,
    track: 'core',
    regionId: 'origin',
    x: 205,
    y: 825,
    difficulty: 1,
    estHours: '8-12h',
    hoursAvg: 10,
    summary:
      '熟悉 Unity Hub 版本管理、编辑器四大核心窗口、坐标系与 Transform 层次结构，以及 Prefab（预制体）的复用与变体工作流。',
    keyPoints: [
      'Unity Hub 安装 LTS 版本与 IDE（Rider / VS）联调配置',
      'Scene / Game / Hierarchy / Inspector / Project 协作',
      '局部坐标 vs 世界坐标、父子层级与 Transform 变换',
      'Prefab 预制体创建、嵌套与 Prefab Variant 覆盖机制',
    ],
    prereqs: [],
    videos: [
      {
        title: '从零开始学 Unity 游戏开发（入门篇）',
        url: 'https://learn.u3d.cn/tutorial/unity-game-dev-intro-1',
        platform: 'unity-cn',
        author: 'Unity 中文课堂',
        note: '官方体系入门课，涵盖界面操作、场景搭建与基础流程',
      },
      {
        title: '从零开始的 Unity 魔法学堂（官方新手合集）',
        url: 'https://learn.u3d.cn/bundle/beginner-bundle',
        platform: 'unity-cn',
        author: 'Unity 中文课堂',
        note: '官方打包的新手必看学习路径与常见报错排坑',
      },
      {
        title: '安装 Unity 引擎与代码编辑器｜勇士传说 #01',
        url: 'https://www.bilibili.com/video/BV1mL411o77x/',
        platform: 'bilibili',
        author: 'M_Studio（麦扣）',
        note: 'Unity 中国价值专家出品，4K 清晰度手把手配环境',
      },
    ],
    blogLinks: [
      { title: 'Unity 零基础入门指南', to: '/post/2026-07-31-Unity-零基础入门指南', kind: 'post' },
      { title: 'Unity 新手学习推荐', to: '/post/2025-10-20-Unity新手学习推荐', kind: 'post' },
    ],
  },
  {
    id: 'monobehaviour',
    title: '组件化思维与生命周期',
    shortTitle: '脚本与生命周期',
    subtitle: 'MonoBehaviour · 协程 · 场景切换',
    icon: '⟳',
    tier: 1,
    track: 'core',
    regionId: 'origin',
    x: 410,
    y: 645,
    difficulty: 1,
    estHours: '12-18h',
    hoursAvg: 15,
    summary:
      '理解 Unity“组合优于继承”的组件式架构，牢记 Awake → OnEnable → Start → FixedUpdate → Update → LateUpdate → OnDestroy 的执行时机，掌握协程与时间步长。',
    keyPoints: [
      'GameObject 与 Component 组合关系及 GetComponent 缓存原则',
      'MonoBehaviour 完整生命周期调用顺序与脚本执行顺序',
      'Time.deltaTime / FixedUpdate 与帧率无关运动',
      'Coroutine 协程、Invoke 与 async/await（UniTask）基础对比',
    ],
    prereqs: ['csharp-basics', 'unity-env'],
    videos: [
      {
        title: 'Unity Essentials 速成与 C# 脚本入门',
        url: 'https://learn.u3d.cn/campus/course/unity-essentials-crash-course-with-csharp/introduction',
        platform: 'unity-cn',
        author: 'Unity 中文课堂',
        note: '官方出品，结合 C# 脚本讲透组件与核心机制',
      },
      {
        title: '场景管理和切换｜Unity 4K 入门到进阶',
        url: 'https://www.bilibili.com/video/BV1mu4y1E7de/',
        platform: 'bilibili',
        author: 'M_Studio（麦扣）',
        note: '实战讲解异步场景加载、跨场景数据保留与生命周期',
      },
    ],
    blogLinks: [
      { title: 'Unity 第一阶段：基础入门与核心概念', to: '/post/2026-08-11-Unity-基础入门与核心概念', kind: 'post' },
      { title: '去刷 Unity 核心八股题', to: '/quiz', kind: 'quiz' },
    ],
  },

  // ================= ZONE 02: 引擎核心大陆 =================
  {
    id: 'physics-input',
    title: '物理系统、碰撞与输入系统',
    shortTitle: '物理与输入系统',
    subtitle: 'Rigidbody · Collider · Raycast · Input System',
    icon: '⚡',
    tier: 1,
    track: 'core',
    regionId: 'core-land',
    x: 690,
    y: 380,
    difficulty: 1,
    estHours: '12-16h',
    hoursAvg: 14,
    summary:
      '掌握 2D/3D 刚体动力学、碰撞器与触发器事件、射线检测（Raycast/Overlap），并上手 Unity 官方推荐的 New Input System，轻松支持键鼠与手柄多端操作。',
    keyPoints: [
      'Rigidbody / Rigidbody2D 运动学与动力学模式区别',
      'OnCollision vs OnTrigger 触发条件与物理层（Layer）过滤',
      'Physics.Raycast / SphereCast / OverlapBox 常用空间检测',
      'New Input System Action Map 配置与事件回调绑定',
    ],
    prereqs: ['monobehaviour'],
    videos: [
      {
        title: 'Unity 2022.2《勇士传说》入门到进阶（含物理与新输入系统）',
        url: 'https://www.bilibili.com/video/BV17h4y1W7Z2/',
        platform: 'bilibili',
        author: 'M_Studio（麦扣）',
        note: '从零配置 New Input System、物理移动与地面检测',
      },
      {
        title: 'Unity 工程师成长之路（物理与交互模块）',
        url: 'https://learn.u3d.cn/unity-learning-path',
        platform: 'unity-cn',
        author: 'Unity 中文课堂',
        note: '官方整理的新手到进阶分模块视频地图',
      },
    ],
  },
  {
    id: 'ui-ugui',
    title: 'UGUI 界面系统与多端适配',
    shortTitle: 'UGUI 界面系统',
    subtitle: 'Canvas · RectTransform · 锚点 · 事件与合批',
    icon: '▣',
    tier: 1,
    track: 'core',
    regionId: 'core-land',
    x: 690,
    y: 645,
    difficulty: 2,
    estHours: '15-20h',
    hoursAvg: 18,
    summary:
      '游戏开发中占比极高的核心模块。掌握 Canvas 三种渲染模式、RectTransform 锚点与分辨率适配、自动布局组件、EventSystem 交互，以及动静分离与图集防打断合批基础。',
    keyPoints: [
      'Canvas 渲染模式（Overlay / Camera / World）与 CanvasScaler 适配策略',
      'RectTransform 锚点（Anchors）、轴心（Pivot）与刘海屏安全区',
      'ScrollRect、LayoutGroup、Mask 与 RectMask2D 的性能差异',
      'Raycast Target 管理、图集（Sprite Atlas）与动静 Canvas 分离',
    ],
    prereqs: ['monobehaviour'],
    videos: [
      {
        title: '从零开始学 Unity 游戏开发（含 UI 界面与交互基础）',
        url: 'https://learn.u3d.cn/tutorial/unity-game-dev-intro-1',
        platform: 'unity-cn',
        author: 'Unity 中文课堂',
        note: '官方课程中的 UGUI 基础与实战搭建',
      },
      {
        title: 'Unity 工程师成长之路（UI 与交互体系）',
        url: 'https://learn.u3d.cn/unity-learning-path',
        platform: 'unity-cn',
        author: 'Unity 中文课堂',
        note: '从基础控件到项目级 UI 框架的官方路径索引',
      },
    ],
  },
  {
    id: 'animation-nav',
    title: '动画系统与 AI 导航寻路',
    shortTitle: '动画与 AI 寻路',
    subtitle: 'Animator · BlendTree · Timeline · NavMesh',
    icon: '🧭',
    tier: 1,
    track: 'core',
    regionId: 'core-land',
    x: 690,
    y: 915,
    difficulty: 2,
    estHours: '15-20h',
    hoursAvg: 18,
    summary:
      '让角色和 NPC 真正“活起来”：掌握 Animator 状态机、混合树（Blend Tree）、动画事件与根运动（Root Motion），以及新版 AI Navigation（NavMeshSurface）实时烘焙与寻路避障。',
    keyPoints: [
      'Animator Controller 状态机、过渡条件、Layer 权重与 Avatar Mask',
      '1D/2D Blend Tree 平滑融合移动与转向动画',
      '动画事件（Animation Event）与 Timeline 过场演出编排',
      'AI Navigation（NavMeshSurface / NavMeshAgent / Obstacle）动态寻路',
    ],
    prereqs: ['monobehaviour'],
    videos: [
      {
        title: 'Unity 新版寻路导航系统 AI Navigation 快速入门（13集）',
        url: 'https://www.bilibili.com/video/BV1kt421w733/',
        platform: 'bilibili',
        author: 'Bilibili 教程合集',
        note: '基于新版 AI Navigation 包，讲解 NavMeshSurface 与动态障碍',
      },
      {
        title: 'Setup Animation 角色动画配置实战',
        url: 'https://www.bilibili.com/video/BV1MjJfzLEkf/',
        platform: 'bilibili',
        author: 'M_Studio（麦扣）',
        note: '快速理清角色动画状态机与脚本参数驱动',
      },
      {
        title: 'Unity 引擎影视动画与 Timeline 入门课程',
        url: 'https://learn.u3d.cn/tutorial/unity-hdrp-animated-film',
        platform: 'unity-cn',
        author: 'Unity 中文课堂',
        note: '学习镜头语言、Timeline 演出与动画控制',
      },
    ],
  },
  {
    id: 'dev-2d-3d',
    title: '2D / 3D 完整游戏项目实战',
    shortTitle: '2D/3D 项目实战',
    subtitle: 'Tilemap · Cinemachine · 战斗与关卡闭环',
    icon: '🎮',
    tier: 2,
    track: 'core',
    regionId: 'core-land',
    x: 945,
    y: 645,
    difficulty: 2,
    estHours: '30-50h',
    hoursAvg: 40,
    summary:
      '把前面分散的知识点串成一个能玩、能打包的完整 Demo！经历从素材导入、相机跟随（Cinemachine）、核心战斗手感、音频反馈到打包发布的完整闭环。',
    keyPoints: [
      '2D Tilemap / Sprite 切图与 3D 场景光照/天空盒搭建',
      'Cinemachine 虚拟相机跟随、震屏与镜头切换',
      '角色控制器、受击反馈（顿帧/击退/粒子/音效）与关卡流程',
      'Build Settings 打包测试与常见平台适配排错',
    ],
    prereqs: ['physics-input', 'ui-ugui', 'animation-nav'],
    videos: [
      {
        title: '《勇士传说》2D 横版动作游戏开发完整教程（4K）',
        url: 'https://www.bilibili.com/video/BV17h4y1W7Z2/',
        platform: 'bilibili',
        author: 'M_Studio（麦扣）',
        note: 'B站最受欢迎的 2D 动作完整实战系列之一',
      },
      {
        title: '【新手向】仿《元梦之星》3D 派对游戏开发教程（已完结）',
        url: 'https://learn.u3d.cn/tutorial/ymzx-like-game-dev',
        platform: 'unity-cn',
        author: 'Unity 中文课堂',
        note: '完整的 3D 角色控制、障碍机关与关卡实战',
      },
    ],
  },

  // ================= ZONE 03: 架构要塞 =================
  {
    id: 'design-patterns',
    title: '游戏设计模式与代码解耦',
    shortTitle: '设计模式与解耦',
    subtitle: 'FSM 状态机 · 观察者事件 · 对象池 · 单例',
    icon: '⬡',
    tier: 2,
    track: 'core',
    regionId: 'citadel',
    x: 1185,
    y: 520,
    difficulty: 2,
    estHours: '18-25h',
    hoursAvg: 22,
    summary:
      '从“能跑就行”迈向“可维护、可扩展”的分水岭。掌握游戏开发最高频的设计模式，解决脚本之间网状强耦合、Update 塞满 if-else 和频繁 Instantiate 导致的 GC 卡顿。',
    keyPoints: [
      '有限状态机（FSM）与分层状态机（HFSM）重构角色/AI逻辑',
      '观察者模式 / 事件中心（EventBus）实现 UI 与逻辑彻底解耦',
      '对象池（ObjectPool）复用子弹、特效与伤害飘字',
      '单例、工厂、命令模式与策略模式的适用边界（避免过度设计）',
    ],
    prereqs: ['dev-2d-3d'],
    videos: [
      {
        title: '制作《迷失岛2》游戏框架｜设计模式与面试题详解',
        url: 'https://www.bilibili.com/video/BV1ha41147RP',
        platform: 'bilibili',
        author: 'M_Studio（麦扣）',
        note: '结合真实游戏案例讲解事件解耦与架构思维',
      },
      {
        title: 'Unity 程序基础框架（面向有一定基础的学习者）',
        url: 'https://www.bilibili.com/video/BV1C441117wU?t=2803&p=5',
        platform: 'bilibili',
        author: '唐老狮',
        note: '手写单例基类、事件中心、缓存池与公共 Mono 模块',
      },
    ],
    blogLinks: [
      { title: 'Unity 第二阶段：设计模式与代码结构', to: '/post/2026-08-28-Unity-第二阶段-设计模式与代码结构', kind: 'post' },
      { title: '刷架构与设计模式面试题', to: '/quiz', kind: 'quiz' },
    ],
  },
  {
    id: 'data-save',
    title: '数据驱动与持久化存档',
    shortTitle: '数据驱动与存档',
    subtitle: 'ScriptableObject · JSON · 二进制 · 配表',
    icon: '▤',
    tier: 2,
    track: 'core',
    regionId: 'citadel',
    x: 1185,
    y: 800,
    difficulty: 2,
    estHours: '12-18h',
    hoursAvg: 15,
    summary:
      '把数值、道具、技能、关卡与代码分离！掌握 ScriptableObject 配置、Excel 导表（JSON / Luban）、以及支持防篡改和版本迁移的玩家存档系统。',
    keyPoints: [
      'ScriptableObject 数据容器与运行时事件通道',
      'PlayerPrefs、JSON（Newtonsoft）、XML 与二进制序列化对比',
      'Excel 配置表自动化导表思路与只读配置管理',
      '存档数据结构设计、多槽位存档与加密校验',
    ],
    prereqs: ['dev-2d-3d'],
    videos: [
      {
        title: 'Unity 数据持久化之二进制序列化详解',
        url: 'https://www.bilibili.com/video/BV15Q4y1z7pw/',
        platform: 'bilibili',
        author: '唐老狮',
        note: '把字节流、文件读写与序列化底层原理讲清楚',
      },
      {
        title: 'Unity 声音与资源导入配置实战',
        url: 'https://www.bilibili.com/video/BV16w41197Aw/',
        platform: 'bilibili',
        author: 'Bilibili 教程',
        note: '配合数据配置理解资产管线与内存占用控制',
      },
    ],
  },
  {
    id: 'game-framework',
    title: '客户端核心框架与工程化',
    shortTitle: '客户端框架搭建',
    subtitle: '分层架构 · UI 框架 · 音频/场景流 · 依赖管理',
    icon: '🏛',
    tier: 2,
    track: 'core',
    regionId: 'citadel',
    x: 1375,
    y: 660,
    difficulty: 3,
    estHours: '25-40h',
    hoursAvg: 32,
    summary:
      '整合设计模式与数据驱动，亲手搭出一套中小型商业项目可用的客户端框架：统一入口、UI 栈管理、资源加载抽象、音频池、流程状态机与日志系统。',
    keyPoints: [
      'MVC / MVP / MVVM 与表现层-逻辑层-数据层分层边界',
      'UI 管理器（层级 SortingOrder、弹窗栈、异步加载与生命周期）',
      '游戏主流程（Procedure / GameFlow）与统一初始化启动链',
      '了解主流开源框架思想（GameFramework / QFramework / ET）',
    ],
    prereqs: ['design-patterns', 'data-save'],
    videos: [
      {
        title: 'Unity 的程序基础框架（从零手写完整底层模块）',
        url: 'https://www.bilibili.com/video/BV1C441117wU?t=2803&p=5',
        platform: 'bilibili',
        author: '唐老狮',
        note: '经典手写框架入门课，适合建立模块拆分直觉',
      },
      {
        title: '《迷失岛2》完整项目框架搭建与解析',
        url: 'https://www.bilibili.com/video/BV1ha41147RP',
        platform: 'bilibili',
        author: 'M_Studio（麦扣）',
        note: '包含场景流、背包、存档与对话的完整工程实践',
      },
    ],
    blogLinks: [
      { title: 'Unity 第三阶段：项目架构与工程化实践', to: '/post/2026-09-08-Unity-第三阶段-项目架构与工程化实践', kind: 'post' },
    ],
  },

  // ================= ZONE 04: 渲染与 TA 峰峦 =================
  {
    id: 'urp-pipeline',
    title: 'URP 渲染管线与后处理',
    shortTitle: 'URP 渲染管线',
    subtitle: 'SRP · Lighting · Renderer Feature · Volume',
    icon: '☀',
    tier: 3,
    track: 'graphics',
    regionId: 'graphics-peaks',
    x: 1645,
    y: 255,
    difficulty: 2,
    estHours: '18-25h',
    hoursAvg: 22,
    summary:
      '现代 Unity 项目的默认渲染方案。理解前向渲染与延迟渲染、光照烘焙（Lightmapping）、Volume 后处理系统，并能编写自定义 ScriptableRendererFeature 扩展渲染管线。',
    keyPoints: [
      'Built-in vs URP vs HDRP 选型差异与 SRP Batcher 原理',
      '实时光、烘焙光照贴图（Lightmap）与反射探针配置',
      'Volume 后处理（Bloom / ToneMapping / Vignette / LUT）',
      '自定义 ScriptableRendererFeature 实现全屏后处理效果',
    ],
    prereqs: ['dev-2d-3d'],
    videos: [
      {
        title: 'URP 系列教程：实现自定义全屏后处理效果',
        url: 'https://learn.u3d.cn/tutorial/urp-tutorial-how-to-create-custom-post-processing-in-urp',
        platform: 'unity-cn',
        author: 'Unity 中文课堂',
        note: '官方实战课，演示 Renderer Feature 与全屏 Shader 结合',
      },
      {
        title: 'URP 冰 Shader（从原理到实践）',
        url: 'https://learn.u3d.cn/tutorial/urp-ice-shader',
        platform: 'unity-cn',
        author: 'Unity 中文课堂',
        note: '深入理解 URP 下的矢量空间变换与材质编写',
      },
    ],
  },
  {
    id: 'shader-graph',
    title: 'Shader Graph 可视化材质特效',
    shortTitle: 'Shader Graph',
    subtitle: '节点连线 · UV 扰动 · 溶解 · 扫描线',
    icon: '✦',
    tier: 3,
    track: 'graphics',
    regionId: 'graphics-peaks',
    x: 1855,
    y: 255,
    difficulty: 2,
    estHours: '15-22h',
    hoursAvg: 18,
    summary:
      '无需先死磕复杂语法就能做出惊艳视觉表现！通过节点图理解 PBR 材质通道、噪声、菲涅耳（Fresnel）、深度图与 UV 动画，快速做出溶解、护盾、水面和流光。',
    keyPoints: [
      'Blackboard 属性暴露、SubGraph 复用与 Master Stack 配置',
      'UV 滚动/扭曲、噪声图采样实现溶解、火焰与水流材质',
      'Fresnel 边缘光、深度交叉（Scene Depth）制作能量护盾与水岸线',
      '通过 MaterialPropertyBlock 在 C# 中高效驱动材质参数',
    ],
    prereqs: ['urp-pipeline'],
    videos: [
      {
        title: 'Shader Graph 官方实例零起点实现',
        url: 'https://learn.u3d.cn/tutorial/shader-graph-basics',
        platform: 'unity-cn',
        author: 'Unity 中文课堂',
        note: 'Unity 官方出品，逐个复现漫反射、法线与常见特效节点',
      },
      {
        title: 'URP 系列教程：Shader Graph 与全屏后处理结合',
        url: 'https://learn.u3d.cn/tutorial/urp-tutorial-how-to-create-custom-post-processing-in-urp',
        platform: 'unity-cn',
        author: 'Unity 中文课堂',
        note: '把 Shader Graph 接入 URP Renderer Feature 做出全屏滤镜',
      },
    ],
    blogLinks: [
      { title: '站内 Shader Graph 专项自检', to: '/learn', kind: 'learn' },
    ],
  },
  {
    id: 'hlsl-shader',
    title: '图形学数学与手写 HLSL Shader',
    shortTitle: '图形学与 HLSL',
    subtitle: 'MVP 矩阵 · 光照模型 · PBR · Compute Shader',
    icon: '▲',
    tier: 4,
    track: 'graphics',
    regionId: 'graphics-peaks',
    x: 2065,
    y: 255,
    difficulty: 3,
    estHours: '40-60h',
    hoursAvg: 50,
    summary:
      '进阶 TA 与渲染程序的核心壁垒。掌握线性代数在 3D 变换中的应用（MVP 矩阵）、Phong/Blinn-Phong 与 PBR 光照推导、阴影与透明混合、以及 URP 下的手写 HLSL 着色器。',
    keyPoints: [
      '顶点着色器 → 光栅化 → 片元着色器完整 GPU 渲染管线',
      'MVP 空间变换、法线矩阵、深度测试（ZTest/ZWrite）与模板测试',
      'Blinn-Phong、PBR（金属度/粗糙度 BRDF）与风格化卡通渲染',
      'GPU Instancing、SRP Batcher 兼容写法与 Compute Shader 并行计算',
    ],
    prereqs: ['urp-pipeline', 'shader-graph'],
    videos: [
      {
        title: '庄懂的技术美术入门课（美术与程序通用必看）',
        url: 'https://www.bilibili.com/video/BV1nZ4y1W7Bb',
        platform: 'bilibili',
        author: '庄懂',
        note: '国内 TA 启蒙神课，用极直观的方式讲透光照、法线与 Shader',
      },
      {
        title: '《Unity Shader 入门精要》完整精讲（完结）',
        url: 'https://www.bilibili.com/video/BV1sh41147zb/',
        platform: 'bilibili',
        author: 'Bilibili 教程',
        note: '配合冯乐乐经典教材逐章手敲 Shader 代码',
      },
    ],
  },

  // ================= ZONE 05: 工程化与性能工坊 =================
  {
    id: 'asset-addressables',
    title: 'AssetBundle 与 Addressables 资源管理',
    shortTitle: 'AB 与 Addressables',
    subtitle: '异步加载 · 引用计数 · 分包策略 · CDN 更新',
    icon: '📦',
    tier: 3,
    track: 'engineering',
    regionId: 'engineering-forge',
    x: 1650,
    y: 600,
    difficulty: 3,
    estHours: '20-30h',
    hoursAvg: 25,
    summary:
      '中大型项目必考的工程能力。理解 Resources 文件夹的局限性，吃透 AssetBundle 依赖关系与内存卸载，掌握 Addressables（或 YooAsset）实现按需异步加载与 CDN 热更资源。',
    keyPoints: [
      'AssetBundle 打包粒度、依赖图谱与冗余资源排查',
      'Addressables Group 配置、Label 标签与异步 Handle 释放',
      '引用计数防内存泄漏（Unload(false) vs Unload(true)）',
      '本地包体瘦身、首包分包与 CDN 增量更新流程',
    ],
    prereqs: ['game-framework'],
    videos: [
      {
        title: 'Unity 热更新之 AssetBundle 底层原理与实战',
        url: 'https://www.bilibili.com/video/BV1LD4y1m7kF/',
        platform: 'bilibili',
        author: '唐老狮',
        note: '先搞懂 AB 底层依赖与卸载，再学上层工具事半功倍',
      },
      {
        title: '十分钟上手 Addressables 资源管理实践',
        url: 'https://www.bilibili.com/video/BV1b24y127dx/',
        platform: 'bilibili',
        author: 'Bilibili 教程',
        note: '快速建立 Addressables 分组、异步加载与构建认知',
      },
    ],
  },
  {
    id: 'ui-toolkit-editor',
    title: 'UI Toolkit 与编辑器工具扩展',
    shortTitle: '编辑器扩展与 UITK',
    subtitle: 'CustomEditor · EditorWindow · UI Toolkit',
    icon: '🛠',
    tier: 3,
    track: 'engineering',
    regionId: 'engineering-forge',
    x: 1650,
    y: 785,
    difficulty: 2,
    estHours: '15-20h',
    hoursAvg: 18,
    summary:
      '大幅提升个人和团队研发效率的利器。掌握自定义 Inspector、资产导入后处理（AssetPostprocessor）、一键校验工具，以及新一代基于 UXML/USS 的 UI Toolkit。',
    keyPoints: [
      'CustomEditor / PropertyDrawer 打造策划友好的配置面板',
      'AssetPostprocessor 自动规范贴图压缩、模型导入与音频格式',
      'UI Toolkit（UXML / USS / UI Builder）构建现代化编辑器窗口',
      '结合 GraphView 实现对话树、技能节点或任务状态可视化编辑器',
    ],
    prereqs: ['ui-ugui', 'game-framework'],
    videos: [
      {
        title: 'UI Toolkit 基础教程：从零制作可视化节点编辑系统',
        url: 'https://learn.u3d.cn/tutorial/Unity-UIToolkit-Practical-Tutorial',
        platform: 'unity-cn',
        author: 'Unity 中文课堂',
        note: '高质量官方课堂实战，打通 UI Toolkit 与节点编辑器开发',
      },
    ],
  },
  {
    id: 'hotfix-hybridclr',
    title: '代码热更新（HybridCLR / Lua）',
    shortTitle: '热更新 HybridCLR',
    subtitle: 'IL2CPP · AOT 泛型补充 · HybridCLR 闭环',
    icon: '🔥',
    tier: 4,
    track: 'engineering',
    regionId: 'engineering-forge',
    x: 1995,
    y: 590,
    difficulty: 3,
    estHours: '20-30h',
    hoursAvg: 25,
    summary:
      '国内手游与微信小游戏线上运维的核心能力。理解 IL2CPP 编译机制与 iOS/小游戏禁 JIT 限制，掌握原生 C# 热更新方案 HybridCLR（原 huatuo）与资源热更的完整集成闭环。',
    keyPoints: [
      'Mono vs IL2CPP 运行机制与热更新的本质需求',
      'HybridCLR 工作原理：解释器 + AOT 混合执行与补充元数据',
      '程序集（Assembly Definition）划分：AOT 层 vs HotUpdate 层',
      '与 Addressables / YooAsset 联动实现全自动资源+代码热更新',
    ],
    prereqs: ['asset-addressables'],
    videos: [
      {
        title: 'HybridCLR 项目集成 C# 热更完整流程（Unity）',
        url: 'https://www.bilibili.com/video/BV1yj411X7GC/',
        platform: 'bilibili',
        author: 'Bilibili 教程',
        note: '从零配置 HybridCLR、划分热更程序集到成功跑通热更 DLL',
      },
      {
        title: 'Unity 主程进阶：HybridCLR 热更新原理与项目实战',
        url: 'https://www.bilibili.com/video/BV1fT411u79y/',
        platform: 'bilibili',
        author: 'Bilibili 教程',
        note: '深入理解底层解释器原理与商业项目避坑指南',
      },
    ],
    blogLinks: [
      { title: '刷热更新专题面试题', to: '/quiz', kind: 'quiz' },
    ],
  },
  {
    id: 'profiling-opt',
    title: '全链路性能优化与内存治理',
    shortTitle: '性能优化 Profiler',
    subtitle: 'Profiler · Frame Debugger · DrawCall · GC',
    icon: '📈',
    tier: 4,
    track: 'engineering',
    regionId: 'engineering-forge',
    x: 1995,
    y: 785,
    difficulty: 3,
    estHours: '25-35h',
    hoursAvg: 30,
    summary:
      '区分初级开发者与资深客户端的关键能力。学会用数据说话：熟练使用 Profiler、Memory Profiler 与 Frame Debugger 定位 CPU 瓶颈、GC 尖刺、DrawCall 暴涨、Overdraw 与内存泄漏。',
    keyPoints: [
      'CPU 优化：减少 GC Alloc、避免每帧反射/Linq、分帧加载与对象池',
      '渲染优化：静态/动态合批、SRP Batcher、GPU Instancing、LOD 与遮挡剔除',
      'UI 优化：UGUI 重建（Rebuild）定位、动静分离与减少 Overdraw',
      '内存治理：Memory Profiler 抓快照、贴图压缩（ASTC）与卸载验证',
    ],
    prereqs: ['asset-addressables', 'urp-pipeline'],
    videos: [
      {
        title: '《Unity 性能优化》官方系列课程',
        url: 'https://learn.u3d.cn/tutorial/unity-optimization-metaverse',
        platform: 'unity-cn',
        author: 'Unity 中文课堂',
        note: '系统讲解静态资源优化、动画/贴图检查与运行时性能调优',
      },
    ],
    blogLinks: [
      { title: '刷性能优化面试高频题', to: '/quiz', kind: 'quiz' },
    ],
  },

  // ================= ZONE 06: 联机与前沿星域 =================
  {
    id: 'networking',
    title: '多人联机网络与同步架构',
    shortTitle: '多人联机网络',
    subtitle: 'NGO · Mirror · 状态同步 · 帧同步',
    icon: '🌐',
    tier: 3,
    track: 'multiplayer',
    regionId: 'frontier-spire',
    x: 1645,
    y: 1110,
    difficulty: 3,
    estHours: '25-40h',
    hoursAvg: 32,
    summary:
      '打开联机游戏大门！理解 TCP/UDP/KCP 协议特性、客户端-服务器权威模型、状态同步 vs 帧同步的适用场景，并上手 Unity Netcode for GameObjects（NGO）或 Mirror 完成联机原型。',
    keyPoints: [
      'Host / Dedicated Server / Relay 联机拓扑与权威校验防作弊',
      'RPC（ServerRpc / ClientRpc）与 NetworkVariable 状态同步',
      '状态同步（插值/客户端预测/延迟补偿）vs 帧同步（定点数/确定性）',
      '断线重连、房间匹配大厅（Lobby）与网络带宽压缩优化',
    ],
    prereqs: ['game-framework'],
    videos: [
      {
        title: 'Unity 网络基础与多人联机实战教程',
        url: 'https://www.bilibili.com/video/BV1uvmvBAEsi/',
        platform: 'bilibili',
        author: 'Bilibili 教程',
        note: '覆盖 Unity 网络基础概念、Netcode 与房间联机流程',
      },
      {
        title: 'Unity 多人联机 Mirror API 实战系列',
        url: 'https://www.bilibili.com/video/BV1B741177mT/',
        platform: 'bilibili',
        author: 'Bilibili 教程',
        note: '开源社区最常用的 Mirror 框架上手指南',
      },
    ],
  },
  {
    id: 'dots-ecs',
    title: 'DOTS / ECS 面向数据架构',
    shortTitle: 'DOTS / ECS',
    subtitle: 'Entities · Job System · Burst 编译器',
    icon: '⚛',
    tier: 4,
    track: 'multiplayer',
    regionId: 'frontier-spire',
    x: 1855,
    y: 1110,
    difficulty: 3,
    estHours: '25-40h',
    hoursAvg: 32,
    summary:
      '当割草、RTS 或沙盒需要同屏数万个单位时，面向数据设计（DOD）是终极解法。掌握 C# Job System 多线程、Burst SIMD 编译优化，以及 ECS（Entities）内存连续布局。',
    keyPoints: [
      'CPU 缓存命中率（Cache Miss）与面向数据设计（DOD）思想',
      'NativeContainer、C# Job System 多核并行与安全检查机制',
      'Burst Compiler 将 C# 高性能代码编译为高度优化的原生机器码',
      'Entities（Entity / Component / System）与混合架构落地实践',
    ],
    prereqs: ['game-framework', 'profiling-opt'],
    videos: [
      {
        title: '《DOTS 之路》系列课程（基于 DOTS 正式版）',
        url: 'https://learn.u3d.cn/tutorial/road-to-dots',
        platform: 'unity-cn',
        author: 'Unity 中文课堂',
        note: '基于 DOTS 正式版系统讲解 Entities、Job System 与 Burst',
      },
    ],
  },
  {
    id: 'unity6-tuanjie',
    title: 'Unity 6 / 团结引擎与跨平台发布',
    shortTitle: 'Unity 6 / 团结引擎',
    subtitle: 'GPU Resident Drawer · 微信小游戏 · 鸿蒙',
    icon: '🚀',
    tier: 4,
    track: 'multiplayer',
    regionId: 'frontier-spire',
    x: 2065,
    y: 1110,
    difficulty: 2,
    estHours: '12-20h',
    hoursAvg: 16,
    summary:
      '紧跟最新引擎演进与国内生态：掌握 Unity 6 的 GPU Resident Drawer、Render Graph，以及团结引擎在微信小游戏、OpenHarmony 与移动端功耗优化上的最新工程能力。',
    keyPoints: [
      'Unity 6 核心升级：Render Graph、GPU Resident Drawer 与光照新特性',
      '团结引擎国内生态：微信小游戏转换、WASM 分包与首包加载提速',
      'OpenHarmony 鸿蒙原生导出与移动端功耗/发热控制',
      'AI 辅助工作流（MCP / 自动化脚本 / 素材管线）融入日常开发',
    ],
    prereqs: ['urp-pipeline', 'profiling-opt'],
    videos: [
      {
        title: 'TJTalk 团结引擎新版本特性详解（官方直播回放）',
        url: 'https://learn.u3d.cn/tutorial/tuanjie-1-6-release-notes-live',
        platform: 'unity-cn',
        author: 'Unity 中国官方',
        note: '涵盖 GPU Resident Drawer、小游戏降功耗与 OpenHarmony',
      },
      {
        title: 'Unity 工程师成长之路（官方持续更新路线）',
        url: 'https://learn.u3d.cn/unity-learning-path',
        platform: 'unity-cn',
        author: 'Unity 中文课堂',
        note: '跟踪 Unity 中国官方最新专题课程与行业实践',
      },
    ],
    blogLinks: [
      { title: '每日 Unity 资讯日报', to: '/unity-daily', kind: 'learn' },
    ],
  },
]

export const ROADMAP_EDGES: RoadmapEdge[] = [
  // Origin Isles
  { from: 'csharp-basics', to: 'monobehaviour', kind: 'required' },
  { from: 'unity-env', to: 'monobehaviour', kind: 'required' },

  // Origin -> Core Engine Heartland
  { from: 'monobehaviour', to: 'physics-input', kind: 'required' },
  { from: 'monobehaviour', to: 'ui-ugui', kind: 'required' },
  { from: 'monobehaviour', to: 'animation-nav', kind: 'required' },
  { from: 'physics-input', to: 'dev-2d-3d', kind: 'required' },
  { from: 'ui-ugui', to: 'dev-2d-3d', kind: 'required' },
  { from: 'animation-nav', to: 'dev-2d-3d', kind: 'required' },

  // Core -> Architecture Citadel
  { from: 'dev-2d-3d', to: 'design-patterns', kind: 'required' },
  { from: 'dev-2d-3d', to: 'data-save', kind: 'required' },
  { from: 'design-patterns', to: 'game-framework', kind: 'required' },
  { from: 'data-save', to: 'game-framework', kind: 'required' },

  // Citadel / Core -> Graphics & TA Peaks
  { from: 'dev-2d-3d', to: 'urp-pipeline', kind: 'branch' },
  { from: 'urp-pipeline', to: 'shader-graph', kind: 'required' },
  { from: 'shader-graph', to: 'hlsl-shader', kind: 'required' },
  { from: 'urp-pipeline', to: 'hlsl-shader', kind: 'branch' },

  // Citadel -> Engineering Forge
  { from: 'game-framework', to: 'asset-addressables', kind: 'required' },
  { from: 'game-framework', to: 'ui-toolkit-editor', kind: 'branch' },
  { from: 'asset-addressables', to: 'hotfix-hybridclr', kind: 'required' },
  { from: 'asset-addressables', to: 'profiling-opt', kind: 'required' },
  { from: 'urp-pipeline', to: 'profiling-opt', kind: 'branch' },

  // Citadel / Forge -> Frontier Spire
  { from: 'game-framework', to: 'networking', kind: 'branch' },
  { from: 'game-framework', to: 'dots-ecs', kind: 'branch' },
  { from: 'profiling-opt', to: 'dots-ecs', kind: 'branch' },
  { from: 'profiling-opt', to: 'unity6-tuanjie', kind: 'branch' },
  { from: 'urp-pipeline', to: 'unity6-tuanjie', kind: 'branch' },
]

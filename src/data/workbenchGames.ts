export type GameStatus = 'active' | 'polishing' | 'published' | 'archived'

export interface GameMetric {
  key: string
  value: string
  note?: string
}

export interface GameDataTable {
  id: string
  title: string
  columns: string[]
  rows: string[][]
}

export interface GameChangelogEntry {
  version: string
  date: string
  commit?: string
  note: string
}

export interface GameTodo {
  text: string
  done: boolean
}

export interface GameScreenshot {
  url: string
  caption?: string
}

export interface WorkbenchGame {
  id: string
  name: string
  engine: string
  status: GameStatus
  version: string
  tags: string[]
  localPath?: string
  previewUrl?: string
  coverImage?: string
  screenshots?: GameScreenshot[]
  pitch: string
  updatedAt: string
  metrics: GameMetric[]
  tables: GameDataTable[]
  changelog: GameChangelogEntry[]
  todos: GameTodo[]
  notes: string
}

export const WORKBENCH_STORAGE_KEY = 'indie_game_workbench_v1'

export const STATUS_META: Record<GameStatus, { label: string; className: string }> = {
  active: { label: '开发中', className: 'wb-status-active' },
  polishing: { label: '打磨中', className: 'wb-status-polishing' },
  published: { label: '已上线', className: 'wb-status-published' },
  archived: { label: '已归档', className: 'wb-status-archived' },
}

export const DEFAULT_WORKBENCH_GAMES: WorkbenchGame[] = [
  {
    id: 'city-skylines-2d',
    name: '《晴雨海湾物语》',
    engine: 'TapTap Maker (UrhoX Lua 5.4)',
    status: 'polishing',
    version: 'v5.0.0',
    tags: ['海岛度假村', '模拟经营', '全水彩4帧动画', 'MVC+对象池', '多岛开荒', '萌宠奇遇', '云端串门'],
    localPath: '/Users/a1234/TapTapMakerProjects/city-skylines-2d',
    coverImage: '/games/city-skylines-2d/v4_resort_showcase.png',
    screenshots: [
      { url: '/games/city-skylines-2d/v4_resort_showcase.png', caption: '《晴雨海湾物语》v4.0.0 萌宠奇遇与阳光福利版主宣传图（Nano Banana 重绘）' },
      { url: '/games/city-skylines-2d/v2_resort_showcase.png', caption: '《晴雨海湾物语》v2.0.0 纯海岛度假村实景美术总览' },
      { url: '/games/city-skylines-2d/cover_horizontal_16x9.jpg', caption: '《晴雨海湾物语》横版主封面（16:9）' },
      { url: '/games/city-skylines-2d/screenshot_1_daytime_bay.jpg', caption: '早期 v1.0.6 版本留档 · 白昼海湾全景' },
      { url: '/games/city-skylines-2d/screenshot_2_sunset_godrays.jpg', caption: '早期 v1.0.6 版本留档 · 黄昏光影与水面波光' },
      { url: '/games/city-skylines-2d/screenshot_3_rainy_night_hdr.jpg', caption: '早期 v1.0.6 版本留档 · 雨夜 HDR 泛光' },
      {
        url: 'https://img.tapimg.com/market/images/ef4719159691d7db73760cadfc67eac4.png',
        caption: 'TapTap 官方主图标',
      },
    ],
    pitch:
      '横屏 2D 吉卜力暖水彩治愈系海岛度假村建造经营游戏。v5.0.0 完成全游戏 14 角色 56 帧水彩动画与 24 座建筑/地标/装饰/游艇统一美术收官，并全面落地 MVC 架构（GameController）、5 组预热对象池（ObjectPool + O(1) SwapRemove）、策略模式（Strategies）与事件总线（EventBus），实现渲染与粒子热路径零 GC 分配；玩法涵盖 4 座海岛开荒、7 星级成长、27 种设施与 3 套换肤、A* 步道连通寻路、4 只海陆萌宠、VIP 奇遇与云端好友串门。',
    updatedAt: '2026-12-25',
    metrics: [
      { key: 'Lua 工程架构', value: '22 脚本 · 14,383 行', note: 'MVC 分层（Core/GameController + EventBus）+ 策略注册表 + 0 冗余旧代码' },
      { key: '性能优化体系', value: '5 组预热对象池', note: 'renderItem/particle/floatText/vfxBurst/pickup + O(1) SwapRemove + 首帧精灵缓存' },
      { key: '水彩美术资产', value: '14 角色 56 帧 · 125 精灵', note: '8 游客 + 4 萌宠 + 2 VIP 全员 4 帧水彩动画 + 4 款雨伞 + Lv.5 暖金光环' },
      { key: '海岛与星级', value: '7 星级 · 4 座海岛', note: '晴雨主岛 / 珊瑚环礁岛 / 星海双湾岛 / 翡翠温泉岛，27 种建筑装饰 + 3 套换肤' },
      { key: '云端社交与奇遇', value: '双榜 + 串门 + 福利社', note: 'TapTap clientCloud 排行榜与云档串门、萌宠喂食、VIP 品鉴、漂流瓶与 6 激励视频位' },
      { key: '构建与质量状态', value: '0 警告 · 0 运行报错', note: '已清理 108 个旧城建遗留文件，移动端安全区居中 HUD 与 A* 防抽搐寻路全通过' },
    ],
    tables: [
      {
        id: 'tbl-resort-stars',
        title: '海岛度假村 7 星级成长阶梯',
        columns: ['星级', '海湾称号', '目标魅力 / 种类', '晋升奖金 / 基础客容'],
        rows: [
          ['1★', '秘境小湾', '0 魅力 / 0 种', '¥0 · 基础客容 14'],
          ['2★', '阳光沙滩', '140 魅力 / 4 种', '+¥450 · 基础客容 24'],
          ['3★', '珊瑚度假湾', '360 魅力 / 7 种', '+¥1,100 · 基础客容 36'],
          ['4★', '星海慢生活', '720 魅力 / 10 种', '+¥2,200 · 基础客容 52'],
          ['5★', '梦幻晴雨岛', '1,250 魅力 / 12 种', '+¥4,000 · 基础客容 72'],
          ['6★', '翡翠盛典湾', '2,000 魅力 / 16 种', '+¥6,800 · 基础客容 90'],
          ['7★', '传说蔚蓝群岛', '3,200 魅力 / 20 种', '+¥11,000 · 基础客容 108'],
        ],
      },
      {
        id: 'tbl-resort-islands',
        title: '四座个人群岛开荒与云端串门',
        columns: ['岛屿 / 模式', '解锁条件', '地貌与玩法特色'],
        rows: [
          ['晴雨主岛（阳光沙滩湾）', '默认解锁', '经典避风金色沙滩湾与平坦绿洲，适合均衡规划民宿、美食与玩乐地标'],
          ['珊瑚环礁岛（梦幻浅海泻湖）', '1★ · ¥1,800', '环状月牙沙洲 + 中央宽阔松石绿泻湖，专为水上玻璃屋、水上栈桥与帆船码头打造'],
          ['星海双湾岛（翡翠双湾秘境）', '2★ · ¥4,800', '南北双弧形白沙滩与广阔海景草坡，适合布局无边泳池、灯塔与贝壳音乐台大场面'],
          ['翡翠温泉岛（秘境火山暖汤）', '4★ · ¥8,800', '中央翡翠地热温泉湖与双月金色沙滩湾，温泉别院与大型地标圣地'],
          ['好友海岛串门（云端异步）', '排行榜 / 海岛航线', '通过 TapTap clientCloud 同步 island_snap 快照，观光模式点赞送花领 +¥150 伴手礼'],
        ],
      },
      {
        id: 'tbl-resort-modules',
        title: 'v5.0.0 MVC + 对象池 + 策略模式核心架构（scripts/Resort/）',
        columns: ['核心模块', '行数', '架构层与技术亮点'],
        rows: [
          ['Core/{GameController,EventBus,ObjectPool,Strategies}.lua', '967', 'MVC 控制器、同步事件总线、5 组预热对象池（O(1) SwapRemove）与 O(1) 特效/拾取/寻路策略表'],
          ['World.lua / Config.lua / Navigation.lua', '3,639', 'Model 层：4 岛地形生成、27 种设施配置、A* 步道连通与防抽搐导航、游客策略链寻路与云档持久化'],
          ['Renderer.lua / VfxRenderer.lua / JuiceAndPlay.lua', '2,846', '渲染与手感 View：首帧静态与 56 帧序列动画句柄缓存、池化深度排序零 GC、共鸣连线与粒子拾贝反馈'],
          ['HUD.lua / HUDQuestsAndTitle.lua / HUDVoyageAndRank.lua / HUDPetsEventsAds.lua', '4,002', '暖阳奶油柚木 9 宫格 UI View：安全区居中双栏、手账图表、心愿签到、航线排行与萌宠福利弹窗'],
          ['PetsAndEvents.lua / Visitors.lua / Goals.lua / Leaderboard.lua / ResortAds.lua', '1,835', '领域子系统：4 萌宠互动、VIP 奇遇与双彩虹、8 游客图鉴、云端双榜与 6 激励视频位'],
        ],
      },
    ],
    changelog: [
      {
        version: 'v5.0.0',
        date: '2026-12-25',
        commit: 'd693e16',
        note: '全员水彩动画收官与性能架构重构：新增 Resort/Core（GameController、EventBus、ObjectPool、Strategies）落地 MVC、5 组预热对象池 + O(1) SwapRemove、首帧精灵句柄缓存与 O(1) 策略注册表，消除渲染与粒子热路径每帧 GC；全游戏 14 角色 56 帧动画与 24 座建筑/地标/装饰/游艇统一升级暖水彩画风；新增 4 款雨伞、Lv.5 暖金光环、A* 防抽搐寻路与移动端安全区居中顶栏；清理 108 个旧城建冗余文件达成 0 警告 0 报错。',
      },
      {
        version: 'v4.0.0',
        date: '2026-12-24',
        commit: '5348a7c',
        note: '萌宠奇遇与阳光福利版：新增 4 只海陆萌宠（豆包/团子/慢漫/星澜）与双倍欢欣喂食互动；新增 VIP 美食家/旅行大V品鉴、浅海发光漂流瓶与雨后双彩虹奇景；上线「海湾阳光福利社」6 大自愿激励视频广告位；使用 Nano Banana 重绘全新商店宣传主图并延展 16:9 / 3:4 封面。',
      },
      {
        version: 'v3.0.0',
        date: '2026-12-24',
        commit: '19e42a5',
        note: '群岛庆典与海风心愿版：新增第 4 座海岛「翡翠温泉岛」、贝壳星砂路、10 座新建筑与 6 件零维护装饰（27 种设施）、7 星级体系、春夏秋冬四季轮转、花火大会/许愿灯节 2 大盛典、建筑 3 套皮肤换装、8 位 Q 版游客图鉴与对话气泡、游客心愿/每日任务/7 日签到、开场主菜单与 5 步新手向导；修复沙箱存读档、花火音效与 9 宫格按钮文字留白。',
      },
      {
        version: 'v2.0.0',
        date: '2026-12-24',
        commit: 'd3611ee',
        note: '彻底转型为纯海岛度假村经营游戏（scripts/Resort/）：重绘 2.5D 手绘度假建筑、5 套热带树林/花树/椰林、2 款双帆游艇与数学无缝水彩海浪；修复 UrhoX 9 宫格切片拉伸与卡片宽度；新增「海岛航线」三岛群岛开荒 + TapTap clientCloud 云端排行榜与异步好友串门（点赞送花+扬帆转场）；新增周期维护开销与 Lv.1~Lv.5 建筑品质升级重平衡经济循环。',
      },
      {
        version: 'v1.0.6',
        date: '2026-12-20',
        commit: '5f3184c',
        note: '更名为《晴雨海湾物语》，重构全量建筑/经营中心/主题片区/合作邀约与图鉴文案，完成 TapTap 商店初版封面、4 张 1080p 实机截图与宣传视频素材包。',
      },
      {
        version: 'v1.0.5',
        date: '2026-12-19',
        commit: '0d91bc1',
        note: '新增 NanoVG HDR Bloom 泛光（VfxShaderLayer.lua）、水面星芒波光、黄昏丁达尔光束与雨夜路面车灯反射特效。',
      },
      {
        version: 'v1.0.4',
        date: '2026-12-19',
        commit: '17e17c0',
        note: '接入 TapTap 激励视频广告发奖（RewardAds.lua）并清理预留文案；新增聚变能源站/艺术馆/海湾航站等奇观、3 种恶劣天气护航考验与 8 项海湾合作邀约（9941c9a）。',
      },
      {
        version: 'v1.0.3',
        date: '2026-12-18',
        commit: '87f4d4f',
        note: '优化 iPhone 17 Pro 及手机网页端紧凑自适应布局，解决顶栏截断与 UI 堆叠遮挡。',
      },
      {
        version: 'v1.0.2',
        date: '2026-12-18',
        commit: '0b6933c',
        note: '慢节奏慢升级成长曲线与点击房屋双通道醒目问题诊断，提升城建经营反馈清晰度。',
      },
      {
        version: 'v1.0.2',
        date: '2026-12-18',
        commit: '3d2ae12',
        note: '新增街景路边电杆、自由选址基建、开局暂停与流动河水；完成全量素材重制与硬核前期经济曲线调优。',
      },
      {
        version: 'v1.0.1',
        date: '2026-12-18',
        commit: '2ca5f4f',
        note: '实装交互音效、撤销操作、新手引导与 6 类新建筑贴图，完成脚本模块化拆分并修复种子与开荒荒废问题。',
      },
      {
        version: 'v1.0.1',
        date: '2026-12-18',
        commit: '27ca571',
        note: '优化 UI 遮挡排版与高速路牌避让，平衡中后期 RCI 需求与建筑废弃数值。',
      },
      {
        version: 'v1.0.0',
        date: '2026-12-18',
        commit: '6b77ffd',
        note: '实装动态天气配乐、完整天际线六大核心系统与现代 HUD 界面。',
      },
      {
        version: 'v0.9.5',
        date: '2026-12-17',
        commit: '816e6a1',
        note: '统一 Nano Banana 画风，新增马路外 2 格可建、市政法令、市长任务链与世界飘字提示。',
      },
      {
        version: 'v0.9.2',
        date: '2026-12-17',
        commit: '0b2e8bb',
        note: '完成 20:9/19.5:9 横屏手机与 4:3 横屏平板的响应式 HUD 布局适配。',
      },
    ],
    todos: [
      { text: '彻底转型为纯海岛度假村玩法，剥离所有市政/税收/借贷元素', done: true },
      { text: '全游戏 14 角色 56 帧水彩动画与 24 座建筑/地标/装饰统一美术升级', done: true },
      { text: '落地 MVC + 5 组预热对象池 + 策略模式 + EventBus 零 GC 热路径优化', done: true },
      { text: '修复 A* 寻路转圈抽搐、移动端胶囊安全区与清理 108 个旧城建冗余文件', done: true },
      { text: '真机验证 6 项激励视频发奖回调并提交 v5.0.0 审核上线', done: false },
    ],
    notes:
      '【项目档案 · v5.0.0 水彩全员动画 + MVC 性能优化版】\n- TapTap Maker Project ID: b0298172-96c1-4137-b6da-c36b25fd7e01（尚未正式发布）。\n- 工程现包含 22 个纯净 Lua 脚本（14,383 行）与 125 张暖水彩精灵，已彻底清理 108 个旧城建遗留文件；核心层引入 GameController / EventBus / ObjectPool / Strategies，启动即预热 5 组高频对象池且实机日志 0 警告 0 报错。\n- 下一步：真机实测激励视频广告回调，并规划海湾拍照明信片与更多季节限定奇遇。',
  },
  {
    id: 'core-train-tycoon',
    name: '《地心列车：掘进大亨》',
    engine: 'TapTap Maker (UrhoX Lua 5.4)',
    status: 'active',
    version: 'v22.13',
    tags: ['增量放置', '蒸汽朋克', '竖屏', '多星球折跃', '16激励广告位'],
    coverImage: '/games/core-train/bg_depot_header.png',
    screenshots: [
      { url: '/games/core-train/bg_depot_header.png', caption: '蒸汽列车车站编组横幅' },
      { url: '/games/core-train/sprite_drill_loco.png', caption: '蒸汽钻头机车主体美术' },
      { url: '/games/core-train/sprite_rock_magma.png', caption: '地心熔岩岩层与钻探目标' },
      { url: '/games/core-train/ui_quest_banner.png', caption: '蒸汽朋克任务指令横幅' },
    ],
    pitch:
      '竖屏蒸汽朋克题材增量掘进游戏。融合手动温控钻探、列车车厢编组羁绊、6颗星球跨星系折跃、4×4地心遗迹秘境、盲盒零件升星、16处真实激励视频广告位与 TapTap 全服大数值三榜。',
    updatedAt: '2026-12-14',
    metrics: [
      { key: 'Lua 工程脚本', value: '22 个', note: '核心逻辑与自定义 NanoVG UI 套件' },
      { key: '可折跃星球', value: '6 颗', note: '地球地壳 ×1.0 → 戴森奇点 ×300.0' },
      { key: '激励广告位', value: '16 个', note: '覆盖折跃翻倍/满炉收菜/地热晶/竞速/全图雷达等' },
      {
        key: '养成与收集',
        value: '10钻头 · 6车厢 · 6羁绊',
        note: '6技师 · 6科技 · 9遗物 · 8模组 · 8盲盒件',
      },
      {
        key: '目标与长线',
        value: '22成就 · 18任务',
        note: '11里程碑 · 3日常契约 · 6星际天赋 · 7皮肤',
      },
      { key: '云端排行榜', value: '3 榜单（无上限）', note: '对数压缩排序 + 原值展示，真实 TapTap 昵称' },
    ],
    tables: [
      {
        id: 'tbl-planets',
        title: '星球折跃倍率表',
        columns: ['序号', '星球名称', '永久产出/伤害倍率', '定位阶段'],
        rows: [
          ['1', '地球地壳 · 铁锈层', '×1.0', '新手引导与基础车厢成型'],
          ['2', '火星地幔 · 熔岩层', '×2.8', '首次折跃、技师自动化解锁'],
          ['3', '木卫二 · 冰晶深渊', '×8.0', '星际科技与遗迹秘境发力期'],
          ['4', '中子星核 · 暗能奇点', '×25.0', '中后期编组羁绊与盲盒升星'],
          ['5', '泰坦星 · 液态甲烷海', '×85.0', '高倍率星际天赋叠加'],
          ['6', '戴森奇点 · 恒星熔炉', '×300.0', '终局冲榜与深渊竞速'],
        ],
      },
      {
        id: 'tbl-systems',
        title: '核心系统与内容体量清单',
        columns: ['模块分类', '内容体量', '核心设计要点'],
        rows: [
          ['掘进与钻头', '10 钻头升级 + 8 岩层 + 6 Boss', '手动点击控温（黄金温区）+ 自动推进 DPS + 顶部「深渊」一键竞速'],
          ['列车车厢', '6 节车厢 + 6 套编组羁绊', '加煤鼓风加速 + 技师自动运转 + 全车厢协同加成'],
          ['技师与科技', '6 名技师 + 6 项星际科技', '独立星际实验室 UI（TechWidgets.lua）'],
          ['收集与随机', '9 遗物 + 8 钻头模组 + 8 盲盒零件', '盲盒升星羁绊 + 4×4 遗迹秘境挖宝'],
          [
            '外围与留存',
            '7日签到 + 5远征 + 7皮肤 + 6星际天赋',
            '11 深度里程碑 + 22 成就 + 18 任务 + 3 日常契约',
          ],
          [
            '社交与排行',
            'TapTap 云端 3 榜',
            '综合战力榜 (lb_power_v2)、掘进深度榜 (lb_depth)、深渊竞速榜 (lb_speedrun_v2)，支持突破 2.15B 大数值与真实 TapTap 昵称',
          ],
        ],
      },
    ],
    changelog: [
      {
        version: 'v22.13',
        date: '2026-12-14',
        commit: '8d116eb',
        note: '大数值排行榜与深渊体验升级：顶部快捷栏新增「深渊」一键入口；TapTap 云榜（lb_power_v2 / lb_speedrun_v2）改用对数压缩排序 + values 原值展示突破 2.15B（32 位整数）上限，并接入真实 TapTap 玩家昵称；同步完成主流增量难度曲线重构（强化岩层/Boss 血量、折跃与热能收益梯度）。',
      },
      {
        version: 'v22.12',
        date: '2026-12-14',
        commit: 'ac11d0c',
        note: '全量 16 激励广告位版：新增星际折跃地核翻倍、全车厢满炉鼓风收菜、地热晶紧急补给箱、深渊竞速双倍大奖、每日全勤宝箱翻倍、遗迹秘境全图雷达 6 大高转化激励视频位，并扩容蒸汽激励补给站。',
      },
      {
        version: 'v22.11',
        date: '2026-12-13',
        commit: '91d82db',
        note: '全量纯矢量蒸汽黄铜按钮零拉伸版：将 5 套 TexButton 皮肤与 DepthProgressBar 外框全面升级为 NanoVG 纯矢量斜切黄铜与真圆铆钉，任何宽高比下零拉伸变形。',
      },
      {
        version: 'v22.10',
        date: '2026-12-13',
        commit: '4443ab7',
        note: '全弹窗自适应防裁切与排行榜排版修复版：竖屏下小弹窗自动扩展至 90% 宽高防裁切；修复遗迹秘境状态胶囊间距与排行榜分数列竖排折行问题。',
      },
      {
        version: 'v22.9',
        date: '2026-12-13',
        commit: '1373ee2',
        note: '弹窗铆钉青铜标题栏全面修复版：13 个弹窗统一覆写为 NanoVG 定制铆钉青铜铭牌与自适应标题排版。',
      },
      {
        version: 'v22.8',
        date: '2026-12-13',
        commit: '0d91488',
        note: '科技星际实验室专属 UI 重构版：新增 TechWidgets.lua 并接入 PanelCrewTech.lua。',
      },
      {
        version: 'v22.7',
        date: '2026-12-13',
        commit: 'bbfcbc1',
        note: '地心蒸汽盲盒工坊专属 UI 重绘，优化零件升星羁绊总览与抽卡反馈。',
      },
      {
        version: 'v22.6',
        date: '2026-12-13',
        commit: '3e7c924',
        note: '修复自动置顶与强制不自动置顶代码冲突导致的列表滚动抖动。',
      },
      {
        version: 'v22.5',
        date: '2026-12-13',
        commit: 'a4953fb',
        note: '车厢编组与车厢卡片专属蒸汽朋克 UI 重构。',
      },
    ],
    todos: [
      { text: '真机回归测试 v22.13 顶部「深渊」入口与大数值排行榜（>2.15B）', done: false },
      { text: '梳理第 4~6 颗星球中后期数值增长曲线与折跃节奏', done: false },
      { text: '准备 TapTap 商店截图与版本更新日志', done: false },
    ],
    notes:
      '【架构笔记】\n- UI 全面向 NanoVG 程序化矢量绘制迁移（SteampunkWidgets / TechWidgets / RelicMineWidgets），避免整图按钮在非标准宽高比下拉伸。\n- TapTap clientCloud iscores 仅支持 32 位整数（<=2147483647），大数值榜采用 log10 对数压缩写入 iscores 排序 + Set() 存原值展示。\n- 每次修改脚本后统一通过 TapTap Maker 构建触发云端编译与在线预览校验。',
  },
  {
    id: 'survivor-3d',
    name: '《星核清道夫》(survivor_3d)',
    engine: 'TapTap Maker (UrhoX 3D)',
    status: 'polishing',
    version: 'v5.0+',
    tags: ['3D肉鸽', '幸存者', '硬表面机甲', 'Blender'],
    coverImage: '/games/survivor-3d/showcase.png',
    screenshots: [
      { url: '/games/survivor-3d/showcase.png', caption: '星核清道夫 · 超大弹幕横扫虫群实机画面' },
    ],
    pitch:
      '3D 机甲题材肉鸽幸存者，配备 6 台 Blender 硬表面旗舰机甲模型。当前阶段专注整体画面质感、光照材质与战斗特效升级。',
    updatedAt: '2026-11-28',
    metrics: [
      { key: '旗舰机甲数', value: '6 台', note: 'Blender 硬表面建模' },
      { key: '当前重心', value: '画面升级', note: '材质、光影与战斗视觉表现' },
      { key: '版本阶段', value: 'v5.0+', note: '核心循环已稳，聚焦美术品质' },
    ],
    tables: [
      {
        id: 'tbl-mech-focus',
        title: '视觉打磨重点清单',
        columns: ['维度', '当前状态', '优化方向'],
        rows: [
          ['机甲模型', '6 台硬表面旗舰机甲已入库', '强化金属高光、边缘磨损与自发光层次'],
          ['场景与光照', '持续迭代中', '提升战场对比度与可读性，避免弹幕糊成一团'],
          ['战斗反馈', '持续迭代中', '击杀爆裂粒子、镜头微震与命中闪白'],
        ],
      },
    ],
    changelog: [
      {
        version: 'v5.0+',
        date: '2026-11-28',
        commit: '-',
        note: '确立现阶段专注画面与视觉品质升级，集中打磨 6 台旗舰机甲与战场观感。',
      },
    ],
    todos: [
      { text: '统一 6 台旗舰机甲的 PBR 材质反光与主光角度', done: false },
      { text: '优化高密度敌群同屏时的特效层级与帧率', done: false },
    ],
    notes: '2026-11-28 约定：后续迭代聚焦视觉与画面表现升级。',
  },
  {
    id: 'loot-shoot-extract',
    name: '《搜打撤》',
    engine: 'TapTap Maker',
    status: 'active',
    version: 'v0.1',
    tags: ['搜打撤', 'Extraction', '玩法原型'],
    coverImage: '/games/covers/loot-shoot-extract.svg',
    screenshots: [
      { url: '/games/covers/loot-shoot-extract.svg', caption: '搜打撤 · 概念封面（可在工作台替换为实机截图）' },
    ],
    pitch: '轻量化“搜刮—战斗—撤离”核心玩法原型，验证高风险高回报的单局博弈与背包物资带出体验。',
    updatedAt: '2026-12-01',
    metrics: [
      { key: '开发阶段', value: '原型验证', note: '跑通搜刮/战斗/撤离闭环' },
      { key: '核心体验', value: '单局博弈', note: '负重/价值与撤离风险权衡' },
    ],
    tables: [],
    changelog: [
      { version: 'v0.1', date: '2026-12-01', commit: '-', note: '搭建搜打撤基础工程与在线预览环境。' },
    ],
    todos: [{ text: '细化物资稀有度梯度与撤离点倒计时压迫感', done: false }],
    notes: '核心验证点：3~5 分钟一局的快节奏搜打撤爽点设计。',
  },
  {
    id: 'stack-defense',
    name: '《叠垒防线》',
    engine: 'TapTap Maker',
    status: 'polishing',
    version: 'v1.x',
    tags: ['下落方块', '策略防线', '休闲'],
    coverImage: '/games/stack-defense/showcase.png',
    screenshots: [
      { url: '/games/stack-defense/showcase.png', caption: '叠垒防线 · 双路守城与兵种配队实机画面' },
    ],
    pitch:
      '下落方块结合防线构筑的休闲策略游戏。已针对真机（Redmi K80 Pro）完成匀速慢降手感与底部可视区适配。',
    updatedAt: '2026-11-25',
    metrics: [
      { key: '真机适配', value: 'Redmi K80 Pro', note: '底部安全区与可视性已调优' },
      { key: '手感核心', value: '匀速慢降', note: '降低操作焦虑，强化排布思考' },
    ],
    tables: [],
    changelog: [
      {
        version: 'v1.x',
        date: '2026-11-25',
        commit: '-',
        note: '在 Redmi K80 Pro 上完成匀速慢降节奏与底部屏幕可视性专项调优。',
      },
    ],
    todos: [],
    notes: '保持清晰的底部安全区留白，避免全面屏手势条误触。',
  },
  {
    id: 'million-streamer',
    name: '《百万粉主播》',
    engine: 'TapTap Maker',
    status: 'published',
    version: 'v1.0',
    tags: ['模拟经营', '主播题材', '剧情', '已上线TapTap'],
    previewUrl: 'https://www.taptap.cn/app/976057',
    coverImage: '/images/posts/2026-10-19-streamer-star-plan.png',
    screenshots: [
      { url: '/images/posts/2026-10-19-streamer-star-plan.png', caption: '《百万粉主播》星途企划版本实机海报' },
    ],
    pitch:
      '已上线 TapTap 的主播成长模拟经营游戏，内置 7 档打赏礼物、自动应援体系、8 章主线剧情与转生重开系统。',
    updatedAt: '2026-11-20',
    metrics: [
      { key: '发布状态', value: 'TapTap 已上线', note: '完整闭环作品' },
      { key: '内容体量', value: '7档礼物 · 8章剧情', note: '含自动应援与转生系统' },
    ],
    tables: [],
    changelog: [
      {
        version: 'v1.0',
        date: '2026-11-20',
        commit: '-',
        note: '正式上线 TapTap，包含 7 档礼物、自动应援、8 章剧情与转生系统。',
      },
    ],
    todos: [],
    notes: '代表作之一，可作为数值成长与剧情节点结合的参考案例。',
  },
  {
    id: 'green-worm-jump',
    name: '《小绿虫的冒险蹦践》',
    engine: 'TapTap Maker',
    status: 'published',
    version: 'v1.0',
    tags: ['平台跳跃', '休闲冒险', '已上线TapTap'],
    coverImage: 'https://img.tapimg.com/market/images/48516f625646b5ea2c66f0cab3c9c52a.png',
    screenshots: [
      { url: 'https://img.tapimg.com/market/images/48516f625646b5ea2c66f0cab3c9c52a.png', caption: 'TapTap 聚光灯开发日志 Day4 实机画面' },
      { url: 'https://img.tapimg.com/market/images/0f170d4b1ecf80c267e5a44b5992a199.png', caption: 'TapTap 聚光灯开发日志 Day7 实机画面' },
    ],
    pitch: '已上线 TapTap 的轻快休闲平台跳跃冒险游戏，主打简洁上手与跳跃节奏感。',
    updatedAt: '2026-11-10',
    metrics: [{ key: '发布状态', value: 'TapTap 已上线', note: '休闲轻度作品' }],
    tables: [],
    changelog: [{ version: 'v1.0', date: '2026-11-10', commit: '-', note: '正式上线 TapTap。' }],
    todos: [],
    notes: '',
  },
  {
    id: 'the-pet-sand-war',
    name: '《ThePetSandWar》',
    engine: 'Unity 6 (C#)',
    status: 'published',
    version: 'v1.0',
    tags: ['Unity 6', '沙盒对战', '宠物', 'WebGL'],
    previewUrl: 'https://msxiaotian.itch.io/tiny-pet-sand-wars',
    coverImage: '/games/covers/the-pet-sand-war.svg',
    screenshots: [
      { url: '/games/covers/the-pet-sand-war.svg', caption: 'ThePetSandWar · 概念封面（可在工作台一键抓取 itch.io 或上传实机图）' },
    ],
    pitch: '基于 Unity 6 (C#) 开发的宠物沙盒对战项目，展现客户端架构、战斗逻辑与沙盒单位交互能力。',
    updatedAt: '2026-10-15',
    metrics: [
      { key: '技术栈', value: 'Unity 6 / C#', note: '客户端工程项目' },
      { key: '玩法定位', value: '宠物沙盒对战', note: '多单位 AI 与战场模拟' },
    ],
    tables: [],
    changelog: [
      {
        version: 'v1.0',
        date: '2026-10-15',
        commit: '-',
        note: '完成 Unity 6 宠物沙盒对战版本并发布至 itch.io。',
      },
    ],
    todos: [],
    notes: '可重点记录帧率优化、AI 状态机与对象池等客户端技术亮点。',
  },
  {
    id: 'cat-scratch',
    name: '《猫猫刮刮乐》',
    engine: 'TapTap Maker',
    status: 'published',
    version: 'v1.0',
    tags: ['休闲模拟', '刮刮乐', '收集图鉴', '猫猫'],
    coverImage: '/games/cat-scratch/showcase.png',
    screenshots: [
      { url: '/games/cat-scratch/showcase.png', caption: '猫猫刮刮乐 · 票柜与刮卡中奖实机画面' },
    ],
    pitch:
      '轻松治愈的模拟经营向刮刮乐小游戏（CAT LUCK ARCADE）。包含猫猫票柜、多档刮刮乐票种（猫爪零钱、猫爪风铃、贝壳心愿、气球派对、糖果三重奏等）、图鉴与猫窝收集、称号任务与全服排行榜。',
    updatedAt: '2026-12-14',
    metrics: [
      { key: '核心玩法', value: '单区/双区/三区刮卡', note: '真实刮开兑奖与一键刮开体验' },
      { key: '外围系统', value: '图鉴 · 猫窝 · 任务 · 排行', note: '含千万存款阶梯目标与称号系统' },
    ],
    tables: [],
    changelog: [
      { version: 'v1.0', date: '2026-12-14', commit: '-', note: '完成《猫猫刮刮乐》TapTap 版本发布并收录至工作台。' },
    ],
    todos: [],
    notes: '可在工作台「画面画廊与抓取」上传实机截图并设为封面。',
  },
]

export function isGameUnreleased(game: Pick<WorkbenchGame, 'status'>): boolean {
  return game.status !== 'published'
}

export function isInternalPreviewUrl(url?: string): boolean {
  if (!url) return false
  return /maker\.taptap\.cn\/app\/.*[?&]localDev=1/i.test(url)
}

export function getPublicPreviewUrl(
  game: Pick<WorkbenchGame, 'status' | 'previewUrl'>,
): string | undefined {
  if (isGameUnreleased(game)) return undefined
  const url = game.previewUrl?.trim()
  if (!url || isInternalPreviewUrl(url)) return undefined
  return url
}

export function getUnreleasedPath(gameId: string): string {
  return `/projects/${gameId}/unreleased`
}

export function loadWorkbenchGames(): WorkbenchGame[] {
  try {
    const raw = localStorage.getItem(WORKBENCH_STORAGE_KEY)
    if (!raw) return structuredClone(DEFAULT_WORKBENCH_GAMES)
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed) && parsed.length > 0) {
      const defaultById = new Map(DEFAULT_WORKBENCH_GAMES.map((g) => [g.id, g]))
      const hydrated = (parsed as WorkbenchGame[]).map((game) => {
        const fallback = defaultById.get(game.id)
        if (fallback && fallback.updatedAt > (game.updatedAt || '')) {
          return structuredClone(fallback)
        }
        const isPlaceholderCover = Boolean(game.coverImage?.startsWith('/games/covers/'))
        const hasRealShots =
          Array.isArray(game.screenshots) &&
          game.screenshots.length > 0 &&
          !game.screenshots.every((s) => s.url.startsWith('/games/covers/'))
        const cleanedPreviewUrl =
          isGameUnreleased(game) && isInternalPreviewUrl(game.previewUrl)
            ? undefined
            : game.previewUrl
        return {
          ...game,
          previewUrl: cleanedPreviewUrl,
          coverImage:
            !game.coverImage ||
            (isPlaceholderCover && fallback?.coverImage && !fallback.coverImage.startsWith('/games/covers/'))
              ? fallback?.coverImage
              : game.coverImage,
          screenshots: hasRealShots ? game.screenshots : fallback?.screenshots ?? [],
        }
      })
      const existingIds = new Set(hydrated.map((g) => g.id))
      const missingDefaults = DEFAULT_WORKBENCH_GAMES.filter((g) => !existingIds.has(g.id))
      return [...hydrated, ...structuredClone(missingDefaults)]
    }
  } catch {
    /* ignore storage errors */
  }
  return structuredClone(DEFAULT_WORKBENCH_GAMES)
}

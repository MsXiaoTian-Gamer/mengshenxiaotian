// 由迁移脚本生成：文章元数据（与 src/content/*.md 一一对应）
export interface DownloadItem {
  name: string;
  url: string;
  desc?: string;
}

/** 内容类型：学习 / 面试 / 游戏更新 / 开发日志 / 普通文章 */
export type ArticleKind = 'post' | 'devlog' | 'interview' | 'learn' | 'release'

export interface ArticleMeta {
  title: string;
  date: string; // YYYY-MM-DD
  tags: string[];
  kind: ArticleKind; // 内容类型（阶段3A 信息架构）
  path: string;  // md 文件名，content key
  slug: string;  // 路由 slug（path 去掉 .md）
  downloads?: DownloadItem[]; // 附件/资源下载（手写补充，脚本生成部分为空）
}

export const ARTICLES: ArticleMeta[] = [
  { title: "《晴雨海湾物语》v5.0.0：全员水彩动画大升级与 MVC / 对象池 / 策略模式性能优化", date: "2026-12-25", tags: ["TapTap", "TapMaker", "UrhoX", "Lua", "性能优化", "独立游戏", "更新"], kind: "release", path: "2026-12-25-sunny-rainy-bay-resort-v5-mvc-optimization.md", slug: "2026-12-25-sunny-rainy-bay-resort-v5-mvc-optimization" },
  { title: "《晴雨海湾物语》v3.0 ~ v4.0 更新：萌宠奇遇、四季盛典与阳光福利", date: "2026-12-24", tags: ["TapTap", "TapMaker", "UrhoX", "Lua", "独立游戏", "更新"], kind: "release", path: "2026-12-24-sunny-rainy-bay-resort-v4.md", slug: "2026-12-24-sunny-rainy-bay-resort-v4" },
  { title: "《晴雨海湾物语》v2.0.0 大版本重构：从城市建造到治愈海岛度假村", date: "2026-12-24", tags: ["TapTap", "TapMaker", "UrhoX", "Lua", "独立游戏", "更新"], kind: "release", path: "2026-12-24-sunny-rainy-bay-resort-v2.md", slug: "2026-12-24-sunny-rainy-bay-resort-v2" },
  { title: "UrhoX-ECS：面向 TapTap 制造的高性能 Lua ECS 框架（v1.3.0）", date: "2026-12-21", tags: ["TapTap", "TapMaker", "UrhoX", "Lua", "ECS", "性能优化"], kind: "post", path: "2026-12-21-urhox-ecs-high-performance-framework.md", slug: "2026-12-21-urhox-ecs-high-performance-framework", downloads: [{ name: "urhox-ecs-framework v1.3.0 Release 离线包", url: "https://github.com/MsXiaoTian-Gamer/urhox-ecs-framework/releases/tag/v1.3.0", desc: "UrhoX（Lua 5.4）零依赖高性能 ECS 框架与 Agent Skill（新增 queryNearest 自动索敌 / queryCircleExact / 零 GC Timers / World 层级工具，全链路分代校验）" }, { name: "TapTap 制造 SkillHub 主页", url: "https://maker.taptap.cn/skills/@msxiaotian/urhox-ecs-framework", desc: "在 TapTap 制造 SkillHub 一键安装 UrhoX ECS Skill" }] },
  { title: "《百万粉主播》大版本更新：星途企划开启！", date: "2026-10-19", tags: ["TapTap", "TapMaker", "GameDev", "独立游戏", "更新"], kind: "release", path: "2026-10-19-million-fans-streamer-star-plan-update.md", slug: "2026-10-19-million-fans-streamer-star-plan-update" },
  { title: "《百万粉主播》上线啦！我的第一次 TapMaker 制作之旅", date: "2026-10-16", tags: ["TapTap", "TapMaker", "GameDev", "独立游戏"], kind: "post", path: "2026-10-16-百万粉主播-TapMaker-首作上线.md", slug: "2026-10-16-百万粉主播-TapMaker-首作上线" },
  { title: "武汉微派一面：从 UGUI 到行为树，一场硬核的客户端技术面", date: "2026-09-22", tags: ["面试", "微派", "Unity"], kind: "post", path: "2026-09-22-wuhan-weipai-phone-interview.md", slug: "2026-09-22-wuhan-weipai-phone-interview" },
  { title: "PathFinding：Unity 网格寻路算法可视化 Demo", date: "2026-09-11", tags: ["Unity", "算法", "GameDev"], kind: "post", path: "2026-09-11-PathFinding-Unity-网格寻路算法可视化.md", slug: "2026-09-11-PathFinding-Unity-网格寻路算法可视化", downloads: [{ name: "PathFinding 仓库源码", url: "https://github.com/MsXiaoTian-Gamer/PathFinding-A-Unity-Grid-Pathfinding-Algorithm-Visualizer", desc: "Unity 网格寻路 / 迷宫生成算法可视化 Demo（Unity 6 + URP，纯 C#）" }] },
  { title: "Unity 第二阶段：设计模式与代码结构学习笔记", date: "2026-08-28", tags: ["Unity", "学习"], kind: "learn", path: "2026-08-28-Unity-第二阶段-设计模式与代码结构.md", slug: "2026-08-28-Unity-第二阶段-设计模式与代码结构" },
  { title: "Unity 第三阶段：项目架构与工程化实践学习笔记", date: "2026-09-08", tags: ["Unity", "学习"], kind: "learn", path: "2026-09-08-Unity-第三阶段-项目架构与工程化实践.md", slug: "2026-09-08-Unity-第三阶段-项目架构与工程化实践" },
  { title: "C++ 八股与计算机组成原理八股", date: "2026-09-08", tags: ["C++", "面试", "计算机组成原理"], kind: "interview", path: "2026-09-08-cpp-and-co-baguwen.md", slug: "2026-09-08-cpp-and-co-baguwen" },
  { title: "吉比特 Unity 客户端面试经历", date: "2026-08-19", tags: ["面试", "吉比特", "Unity"], kind: "interview", path: "2026-08-19-gbits-unity-client-interview.md", slug: "2026-08-19-gbits-unity-client-interview" },
  { title: "米哈游游戏客户端笔经", date: "2026-08-17", tags: ["笔试", "米哈游", "客户端"], kind: "interview", path: "2026-08-17-mihoyo-game-client-interview.md", slug: "2026-08-17-mihoyo-game-client-interview" },
  { title: "Unity 第一阶段：基础入门与核心概念学习笔记", date: "2026-08-11", tags: ["Unity", "学习"], kind: "learn", path: "2026-08-11-Unity-基础入门与核心概念.md", slug: "2026-08-11-Unity-基础入门与核心概念" },
  { title: "Unity 零基础入门指南", date: "2026-07-31", tags: ["Unity", "学习"], kind: "learn", path: "2026-07-31-Unity-零基础入门指南.md", slug: "2026-07-31-Unity-零基础入门指南" },
  { title: "Tiny Pet Sand Wars 更新来啦！🎉", date: "2026-07-14", tags: ["GameDev", "独立游戏", "更新"], kind: "release", path: "2026-07-14-Tiny-Pet-Sand-Wars-更新.md", slug: "2026-07-14-Tiny-Pet-Sand-Wars-更新" },
  { title: "Tiny Pet Sand Wars 更新来啦！", date: "2026-06-15", tags: ["GameDev", "独立游戏", "更新"], kind: "release", path: "2026-06-15-Tiny-Pet-Sand-Wars-更.md", slug: "2026-06-15-Tiny-Pet-Sand-Wars-更" },
  { title: "小宠沙暴大战1.2-游戏更新啦", date: "2026-05-31", tags: ["GameDev", "独立游戏", "更新"], kind: "release", path: "2026-05-31-小宠沙暴大战12-游戏更新啦.md", slug: "2026-05-31-小宠沙暴大战12-游戏更新啦" },
  { title: "游戏发布itch啦", date: "2026-05-10", tags: ["GameDev", "独立游戏"], kind: "release", path: "2026-05-10-游戏发布itch啦.md", slug: "2026-05-10-游戏发布itch啦" },
  { title: "腾讯游戏客户端一面凉经", date: "2025-11-15", tags: ["面试", "腾讯"], kind: "interview", path: "2025-11-15-腾讯游戏客户端一面凉经.md", slug: "2025-11-15-腾讯游戏客户端一面凉经" },
  { title: "TapTap聚光灯开发日志Day7", date: "2025-10-30", tags: ["TapTap", "GameDev", "聚光灯"], kind: "devlog", path: "2025-10-30-TapTap聚光灯开发日志Day7.md", slug: "2025-10-30-TapTap聚光灯开发日志Day7" },
  { title: "TapTap聚光灯开发日志Day6", date: "2025-10-27", tags: ["TapTap", "GameDev", "聚光灯"], kind: "devlog", path: "2025-10-27-TapTap聚光灯开发日志Day6.md", slug: "2025-10-27-TapTap聚光灯开发日志Day6" },
  { title: "TapTap聚光灯开发日志Day5", date: "2025-10-24", tags: ["TapTap", "GameDev", "聚光灯"], kind: "devlog", path: "2025-10-24-TapTap聚光灯开发日志Day5.md", slug: "2025-10-24-TapTap聚光灯开发日志Day5" },
  { title: "Unity新手学习推荐", date: "2025-10-20", tags: ["Unity", "学习"], kind: "learn", path: "2025-10-20-Unity新手学习推荐.md", slug: "2025-10-20-Unity新手学习推荐" },
  { title: "TapTap聚光灯开发日志Day4", date: "2025-10-19", tags: ["TapTap", "GameDev", "聚光灯"], kind: "devlog", path: "2025-10-19-TapTap聚光灯开发日志Day4.md", slug: "2025-10-19-TapTap聚光灯开发日志Day4" },
  { title: "Unity资源分享", date: "2025-10-19", tags: ["Unity"], kind: "learn", path: "2025-10-19-Unity资源分享.md", slug: "2025-10-19-Unity资源分享", downloads: [{ name: "Unity 学习资源合集", url: "https://github.com/MsXiaoT/Unity-resource-sharing-for-learning", desc: "网上收集整理的 Unity 学习资源（如侵权秒删），也包含本系列文章的配套资料" }] },
  { title: "TapTap聚光灯开发日志Day3", date: "2025-10-17", tags: ["TapTap", "GameDev", "聚光灯"], kind: "devlog", path: "2025-10-17-TapTap聚光灯开发日志Day3.md", slug: "2025-10-17-TapTap聚光灯开发日志Day3" },
  { title: "TapTap聚光灯开发日志Day2", date: "2025-10-14", tags: ["TapTap", "GameDev", "聚光灯"], kind: "devlog", path: "2025-10-14-TapTap聚光灯开发日志Day2.md", slug: "2025-10-14-TapTap聚光灯开发日志Day2" },
  { title: "TapTap聚光灯开发日志Day1", date: "2025-10-11", tags: ["TapTap", "GameDev", "聚光灯"], kind: "devlog", path: "2025-10-11-TapTap聚光灯开发日志Day1.md", slug: "2025-10-11-TapTap聚光灯开发日志Day1" },
];

export const ARTICLES_SORTED: ArticleMeta[] = [...ARTICLES].sort((a, b) => b.date.localeCompare(a.date));
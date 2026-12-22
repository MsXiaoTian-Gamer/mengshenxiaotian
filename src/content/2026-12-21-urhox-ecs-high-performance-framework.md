# UrhoX-ECS：面向 TapTap 制造的高性能 Lua ECS 框架（v1.3.0）

> 开源项目介绍：一套专门针对 **UrhoX 引擎（Lua 5.4）** 和 **TapTap 制造** 的零依赖高性能 ECS 框架与 AI Agent Skill。把割草、弹幕、肉鸽类游戏里的高频逻辑从面向对象拆成数据导向（Data-Oriented）结构，核心只有 8 个纯 Lua 文件，既可以直接 `require` 进项目，也可以作为 Skill 装给 AI 编程工具使用。

- GitHub 仓库：https://github.com/MsXiaoTian-Gamer/urhox-ecs-framework
- 最新 Release（离线 ZIP）：https://github.com/MsXiaoTian-Gamer/urhox-ecs-framework/releases/tag/v1.3.0
- TapTap 制造 SkillHub：https://maker.taptap.cn/skills/@msxiaotian/urhox-ecs-framework

## 一、为什么写这套 ECS 框架

最近在 TapTap 制造（底层是 UrhoX + Lua 5.4）里写割草和弹幕原型时，遇到一个很现实的问题：同屏敌人和子弹一过几百，默认写出来的面向对象（OOP）代码就会开始掉帧，而且每隔两三秒画面还会突然顿一下。

把 Profiler 和代码翻一遍，卡顿基本都出在四个地方：

- **嵌套 Table 查表**：每个实体都是 `{ pos = { x, y }, vel = { vx, vy } }`，上千个实体每帧遍历都在不停做哈希查找和指针跳跃；
- **热循环隐式分配触发 GC**：每帧在循环里临时建 `{}`、拼空间哈希字符串 `cx .. "," .. cy`、或者反复创建 `Quaternion(...)` / `Color(...)` / `nvgRGBA(...)` 等 tolua 对象，几秒就能攒出一波 Full GC 停顿；
- **O(N²) 暴力碰撞**：200 颗子弹 × 800 个敌人就是 16 万次距离计算，单帧预算直接被打穿；
- **滥用节点与逐个绘制**：UrhoX 的 `scene:CreateChild()` 默认是 `REPLICATED` 模式，给每颗子弹建一个 Node，或者在循环里逐个调 `nvgBeginPath()` / `nvgFill()`，跨 C++/Lua 边界开销非常高。

所以这个项目的目标很明确：**把高频数值和碰撞逻辑做成热循环零分配的 ECS，把渲染节点彻底解耦出去**。同时把它打包成标准的 Agent Skill——装给 AI 编程助手后，以后让 AI 写 UrhoX 割草/弹幕原型时，它默认就会按这套规范写，不用每次都反复提醒别在循环里建表。

## 二、功能一览

核心能力都在纯 Lua 5.4 里实现，没有第三方依赖：

| 模块 / 特性 | 作用 | 说明 |
| --- | --- | --- |
| 64-bit 分代 Entity ID | 实体标识与防悬空 | 用 `(gen << 24) \| idx` 打包成一个整数，实体本身不占 Table 内存；读写、删除与节点绑定全链路校验分代 ID |
| SoA + SparseSet 双存储 | 组件数据管理 | 坐标、速度、血量等高频数值走 SoA 连续平行数组；AI 状态、标签等低频复杂数据走 SparseSet（`dense` + `data` + `sparse`） |
| 64-bit 空间哈希 | 邻域、碰撞与自动索敌 | 位打包整数格键，零字符串拼接；支持 `queryCircleExact()`、`queryNearest()` 自动索敌、`shrink()` 与 `stats()` |
| 固定步长 + 双缓冲销毁 | 系统调度与生命周期 | 固定 `input → fixed_update → collision → cleanup → render_sync` 五阶段；`World:step()` 末尾自动 Ping-Pong 双缓冲 `flush()`，并提供 `layerMatch` / `hasAll` / `getStoreCount` / `clearStore` |
| 零 GC 帧内事件缓冲 | 命中/伤害/音效通知 | `events.lua` 用平行数组存单帧事件（最多 4 个标量载荷），替代闭包回调和临时事件表 |
| 零 GC 定时器 / DOT | 冷却、波次与持续伤害 | `timers.lua`（v1.3.0 新增）用 SoA 并行数组管理单次/有限/无限重复定时器，绑定 `World` 自动剔除死实体，到期事件直推 `ECS.Events` |
| 2D / 3D 渲染桥接 | UrhoX 渲染解耦 | `Bridge2D` 支持 NanoVG 单路径批绘制（`NanoVGRender` 生命周期）与 `StaticSprite2D` 节点池；`Bridge3D` 支持 `LOCAL` 节点池（`SetDeepEnabled` / `ResetDeepEnabled`） |

一个小细节：`clearEntities()` 重开对局时会保留并递增 `generations`，这样上一局残留的旧 Entity ID 不会误伤到新一局刚生成的实体。

### 性能对比演示

下面这段 32 秒的左右分屏对比演示了同一套 2D 割草玩法（自动弹幕 + 环绕飞刃 + 经验球磁吸 + 三阶段怪潮与 Boss 弹幕，同屏实体从 200+ 拉升到 1,500+）下，传统 OOP 与 UrhoX ECS 的差异：

<video controls playsinline preload="metadata" class="art-video" src="/videos/urhox-ecs-game-demo-compare.mp4"></video>

前期实体少的时候两边差别不大；进到中后期怪潮和 Boss 弹幕阶段后，左边传统 OOP 写法会因为哈希查表、暴力碰撞和频繁 GC 出现明显掉帧和瞬时卡顿，右边 UrhoX ECS 则一直稳在 60 FPS 附近。视频逻辑对应仓库里的 `examples/survivors_2d_demo.lua`，想看自己机器上的真实耗时可以直接跑 `scripts/benchmark.lua`。

### 在线试玩：3D 割草架构实时对比（HTML5 + Three.js）

如果想亲手感受两种架构在同屏怪潮下的手感差异，可以直接在下面这个 3D 割草小游戏里试玩（支持 **WASD / 方向键 / 触屏拖拽**走位，默认开启自动巡航方便直接看效果；建议把「目标怪潮」滑块拉到 **1,200~1,800** 再点顶部切换 **`⚡ UrhoX ECS`** 与 **`🐢 传统 OOP`**）：

<div style="margin:16px 0;border-radius:12px;overflow:hidden;border:1px solid rgba(148,163,184,0.28);background:#0b101b;">
  <iframe src="/demos/urhox-ecs-3d-playground.html" title="UrhoX ECS vs 传统 OOP 3D 性能对比试玩" loading="lazy" style="display:block;width:100%;height:540px;border:0;"></iframe>
</div>

> 说明：这是基于同一套算法与数据结构思路（**SoA 类型化数组 + 零分配整数空间哈希 + `InstancedMesh` 合批** vs **逐实体对象 + 独立 `Mesh` 节点 + O(N²) 暴力碰撞**）实现的浏览器 3D 交互演示，方便直观观察 FPS、单帧逻辑耗时、Draw Calls 与碰撞检测次数的实时变化；真正运行在 UrhoX C++ + Lua 5.4 上的数据请以仓库实测为准。[独立窗口全屏试玩 ↗](/demos/urhox-ecs-3d-playground.html)

## 三、快速开始

### 方式一：装成 AI Agent Skill

如果你在用 Gemini、Codex、Claude Code 或 Antigravity 这类支持 Agent Skill 的工具，直接一行命令安装就行：

```bash
npx skills add MsXiaoTian-Gamer/urhox-ecs-framework
```

> 一个小细节：如果在 TapTap 制造的云端「文档 / Skill」里导入，直接上传纯 `.md` 和 `.lua` 文件即可（单文件 ≤ 500 KB），不需要打包 `.sh` 脚本或嵌套 `.zip`。

### 方式二：直接在 UrhoX 项目里 `require`

把仓库里的 `skills/urhox-ecs-framework/assets/ecs/` 复制到项目的 `scripts/ecs/` 目录，就能直接引入：

```lua
local ECS = require("ecs.init")

local world = ECS.World.new({ maxEntities = 4096, fixedDt = 1 / 60 })
local events = ECS.Events.new({ maxEvents = 1024 })
world:registerSoA("pos", { "x", "y" })
world:registerSoA("vel", { "vx", "vy" })

local e = world:spawn()
world:setSoA("pos", e, 360, 640)
world:setSoA("vel", e, 120, 0)

world:addSystem("fixed_update", function(w, dt)
    local pos = w:getSoA("pos")
    local vel = w:getSoA("vel")
    local ids = vel.dense
    local px, py = pos.x, pos.y
    local vx, vy = vel.vx, vel.vy
    local pSparse = pos.sparse
    local pDense = pos.dense

    for i = 1, vel.count do
        local id = ids[i]
        local pi = pSparse[id & 0xFFFFFF]
        if pi and pDense[pi] == id then
            px[pi] = px[pi] + vx[i] * dt
            py[pi] = py[pi] + vy[i] * dt
        end
    end
end, 10)
```

## 四、代码结构

```text
skills/urhox-ecs-framework/
├─ SKILL.md                  # Agent Skill 主指令与编码红线
├─ assets/ecs/
│  ├─ init.lua               # 统一导出入口（v1.3.0）
│  ├─ world.lua              # Entity 生命周期、SoA/SparseSet 存储、层过滤与固定步长调度
│  ├─ spatial_hash.lua       # 64-bit 位打包零 GC 空间哈希（queryCircleExact / queryNearest / shrink / stats）
│  ├─ events.lua             # 零 GC 帧内事件缓冲（SoA 平行数组）
│  ├─ timers.lua             # 零 GC 定时器 / 冷却 / DOT 调度器（v1.3.0 新增）
│  ├─ pool.lua               # 通用对象池
│  ├─ bridge_2d.lua          # NanoVG 单路径合批绘制 + StaticSprite2D LOCAL 节点池
│  └─ bridge_3d.lua          # 按 prefab 分桶的 3D LOCAL 节点池与批量变换同步
├─ references/               # 架构指南、性能清单与迁移参考
└─ scripts/
   ├─ test_ecs.lua           # 自动化自检套件（10 组核心断言）
   └─ benchmark.lua          # 5,000 实体基准测试
examples/
└─ survivors_2d_demo.lua     # 完整 2D 肉鸽割草对比示例
```

核心模块职责如下：

| 文件 | 职责 |
| --- | --- |
| `world.lua` | 负责实体生成/延迟销毁、SoA（最多 8 字段）与 SparseSet 组件读写、`layerMatch` / `hasAll` / `getStoreCount` / `clearStore`、系统增删与固定步长推进 |
| `spatial_hash.lua` | 按 `cellSize` 切分二维网格，提供半径/AABB 查询、`queryCircleExact()` 精确圆过滤、`queryNearest()` 自动索敌与桶复用 |
| `events.lua` | 承载单帧内的命中、飘字、音效与特效事件，`push()` / `clear()` 全程零表分配 |
| `timers.lua` | 零 GC 定时器/冷却/DOT 调度器（SoA 布局），自动清理死实体并将到期事件推入 `ECS.Events` |
| `pool.lua` | 复用的轻量对象池，处理非 ECS 层的临时对象复用 |
| `bridge_2d.lua` / `bridge_3d.lua` | 连接 ECS 逻辑与 UrhoX 场景渲染，支持 `bindWorld(world)` 自动归还、`releaseAll()` 一键回收、`acquireNode()` 分代存活校验与 `SetDeepEnabled(false)` / `ResetDeepEnabled()` 子树池化 |

## 五、几个实现要点

- **全链路 64-bit 分代校验防悬空引用**：Lua 5.4 原生支持 64 位整数和位运算，把 `index`（低 24 位）和 `generation`（中 24 位）拼在一起，既省内存又快。v1.2.0 在 `setSoA()` / `setComponent()`、`has()`、`getComponent()`、`getSoAIndex()`、`remove*()`、`Bridge:acquireNode()` 和 `Bridge:release()` 全链路都做了存活与分代校验，旧 ID 既读不到也写不进去，不会污染复用槽位。
- **高频走 SoA，低频走 SparseSet**：不是所有组件都适合拆成平行数组。移动、速度、血量这种每帧全量扫的数据放 SoA，连续数组遍历对缓存最友好；像状态机、标签、配置表引用这种低频字段放 SparseSet，增删 O(1)（Swap-and-Pop）且代码写起来更顺手。
- **空间哈希不拼字符串**：很多 Lua 空间哈希习惯用 `cx .. "," .. cy` 当 key，每帧塞上千个实体就会产生几千个短命字符串。这里直接用位打包 `((cx & 0x7FFFFFFF) << 31) | (cy & 0x7FFFFFFF)` 做整数 key，覆盖 ±10 亿格且零 GC；波次间隙再调一次 `shrink()` 就能回收空桶。
- **Ping-Pong 双缓冲延迟销毁**：遍历组件时直接删实体很容易把数组下标搞乱，所以统一走 `destroyDeferred()`，使用 `World:step()` 时会在 `cleanup` 阶段结束后自动触发一次 Ping-Pong 双缓冲 `flush()`——哪怕在 `onDestroy` 回调里又连锁销毁了子实体，同一帧也会全部排空，不需要在 `cleanup` 系统内重复手动调 `flush()`。
- **贴合 UrhoX 真实运行时的几个坑（v1.2.0 已收口）**：
  - NanoVG 批绘制必须在 `SubscribeToEvent(vg, "NanoVGRender", handler)`（先声明回调再订阅）内用 `nvgBeginFrame` / `nvgEndFrame` 包围调用，不能放在 `Update` 或 `render_sync` 里；
  - 2D 精灵节点池里 `Sprite2D` 是 Resource 而非组件，需要挂载 `StaticSprite2D` 组件再调用 `SetSprite(...)`；
  - 多节点 prefab 池化回收统一用 `SetDeepEnabled(false)` 隐藏整棵子树、复用时用 `ResetDeepEnabled()` 恢复，避免 `SetEnabled(false)` 漏掉子节点渲染；
  - `Vector2`/`Vector3` 是 UrhoX 的 Lua 原生值类型（须整体 `SetPosition(...)` 写回），`Quaternion`/`Color`/`nvgRGBA` 才需要模块级缓存复用，帧间隔用 `eventData:GetFloat("TimeStep")` 读取。

## 六、自检测试与后续可以怎么玩

仓库自带了覆盖核心场景的自动化自检脚本（v1.3.0 扩展至 **10 组**断言，覆盖分代校验、链式 `flush()`、空间哈希精确圆与最近邻索敌、零 GC 定时器与 `World` 辅助工具）和 5,000 实体基准测试，改完代码可以直接在本地跑一遍验证：

```bash
lua5.4 skills/urhox-ecs-framework/scripts/test_ecs.lua
lua5.4 skills/urhox-ecs-framework/scripts/benchmark.lua
```

如果你想拿去用到自己的项目里，几个顺手的扩展方向：

- 直接拿 `examples/survivors_2d_demo.lua` 当脚手架，把里面的子弹/怪物逻辑换成你自己的弹幕或塔防玩法；
- 跑真实关卡时调用空间哈希的 `stats()`，观察活跃格数和最大桶密度，把 `cellSize` 调到实体直径的 2~4 倍通常最稳；
- 3D 割草或群聚玩法可以把 `Bridge3D` 接上自己的 prefab 池，再配合 `getAlpha()` 做渲染层插值，高刷屏下移动会顺滑很多。

仓库源码和完整 README：

https://github.com/MsXiaoTian-Gamer/urhox-ecs-framework

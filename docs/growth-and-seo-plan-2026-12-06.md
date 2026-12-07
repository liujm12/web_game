# TurboArcade (`playturboarcade.com`) 产品升级、原创游戏扩容与增长落地全案手册

> **版本**：v2.0（可执行操作手册）  
> **更新日期**：2026-12-06  
> **适用仓库**：`d:\AI_Projects\web_game`  
> **核心目标**：以 **“高留存原创产品力（Patrol Escape 2.0 + 3 款全新原创游戏）”** 为根基，配合 **“可量化、可照步执行的 SEO 与站外推广 SOP”**，在 6–8 周内建立真实玩家留存、自然搜索点击与站外反向链接，彻底摆脱 `低价值内容` 拒审并形成可持续变现飞轮。

---

## 总览：为什么要“产品力升级 + 增长 SOP”双线并行？

```mermaid
flowchart TD
    A["线 1：旗舰打磨<br/>Patrol Escape 2.0<br/>实时跟手拖拽 + 顶级视觉 + 阶梯关卡 + 每日挑战"] --> D["用户留存提升<br/>次日回访 + 主动分享战绩"]
    B["线 2：原创扩容<br/>3 款原创留存游戏<br/>Rail Switch / Signal Relay / Hexa Chain"] --> D
    D --> E["线 3：站外引流与外链<br/>Reddit / itch.io / Show HN / Dev.to / Shorts"]
    E --> F["真实玩家数据 + 高权重相关外链 + 品牌词搜索"]
    C["线 4：GSC SEO 精细运营<br/>查词改标题 + 消未索引页 + 长尾攻略集群"] --> G["自然搜索点击起量<br/>10-30+ 点击/天"]
    F --> G
    G --> H["AdSense 一次过审 + 真实可持续收益"]
```

---

# 第一部分：旗舰游戏 `Patrol Escape 2.0` 深度升级规格书

> 通过审查当前 [components/games/patrol-escape-game.tsx](file:///d:/AI_Projects/web_game/components/games/patrol-escape-game.tsx) 与 [data/patrol-escape-levels.ts](file:///d:/AI_Projects/web_game/data/patrol-escape-levels.ts)，已定位出 4 个直接影响玩家“爽感与留存”的真实短板，下面给出精确到文件和验收标准的升级方案。

## 1.1 现状诊断（为什么当前版还不够惊艳）

1. **拖拽不跟手（最大手感痛点）**：当前只监听了 `onPointerDown` 和 `onPointerUp`，**没有 `onPointerMove` 实时位移反馈**。玩家手指或鼠标拖动车辆时，车子纹丝不动，松手后才突然跳过去，手感明显僵硬。
2. **关卡难度曲线抖动 & 模板重复**：
   - 1–100 关的 `par` 步数上下跳动（例如第 3 关 7 步、第 4 关回落到 4 步、第 21 关 10 步、第 22 关回落到 6 步），缺乏“循序渐进掌握技巧”的节奏感。
   - 101–120 关全部复用同一个 `templateIndex = 12`（`Dense Alpha`），20 关车辆数量与形状完全一样，只是位置重排，后期视觉和解法新鲜感不足。
   - 选关弹窗只显示 `Best X`，未显示每关的 **星级（★ / ★★ / ★★★）** 与 **章节进度条**（如 `Chapter 1: 16/20 · 44/60 ★`）。
3. **视觉质感偏像“方块按钮”**：
   - `VehicleBody` 目前是纯 CSS 渐变圆角矩形 + `CAR` / `TRUCK` / `POLICE` 文字，棋盘是纯色深灰格子，缺少俯视角俯瞰街道/车库质感、车灯/挡风玻璃细节、可移动轨道高亮以及警车冲出出口的通关动画。
4. **缺少留存与裂变钩子**：没有 **Daily Dispatch（全球统一每日一关）**、没有 `?level=101` 关卡直达 URL、也没有过关后的 **Wordle 风格一键复制战绩卡片**。

---

## 1.2 关卡设计精细化重构方案（`data/patrol-escape-levels.ts` + `lib/patrol-escape.ts`）

### A. 6 大章节化结构（每章 20 关，共 120 关，单调递增的 Par 曲线）

| 章节 | 关卡范围 | 难度 | 目标 Par 区间 | 教学 / 机制焦点 | 模板要求 |
| :--- | :---: | :--- | :---: | :--- | :--- |
| **Ch.1 First Shift** | 1–20 | Easy | 3 → 7 步 | 单障碍、双障碍、认识长卡车与水平/垂直轴限制 | 4–6 辆车，前 5 关单调递增（3, 4, 5, 5, 6） |
| **Ch.2 Cross Streets** | 21–45 | Medium | 6 → 10 步 | 二级依赖链（先移 B 再移 A）与“倒车让位”概念 | 6–8 辆车，至少 6 种不同车辆组合模板 |
| **Ch.3 Midtown Jam** | 46–75 | Hard | 9 → 14 步 | 双卡车锁死、临时停车位（Parking Pocket）构建 | 7–9 辆车，横向/纵向长卡车混搭 |
| **Ch.4 Rush Hour** | 76–100 | Expert | 13 → 19 步 | 3–4 级反向链、警车需先“后退腾位”再前进 | 8–10 辆车，禁用单一模板连续出现 |
| **Ch.5 Master Lock** | 101–120 | Master | 20 → 35 步 | 深度多步腾挪（≥20 步），**至少 4 套不同高密车辆拓扑模板** | 每套模板 5 关，彻底告别单一 `Dense Alpha` 重复感 |

> [!IMPORTANT]
> **注意兼容性**：`tests/guides.test.tsx` 强校验了攻略案例关卡 **Level 18、31、94、101、102、119** 的初始布局与解法步数。重构关卡曲线时，保留这 6 个攻略验证关的布局与 ID（或同步校验攻略与求解器单测），保证 0 破坏！

### B. 新增「Daily Dispatch（每日一关）」模式
- 基于 UTC 日期种子（复用 [lib/player-profile.ts](file:///d:/AI_Projects/web_game/lib/player-profile.ts) 中的 `getUtcDateKey`），每天从 46–120 关（或独立每日题库）抽取 1 关作为全站统一 **Daily Challenge**。
- 记录连续打卡天数（`dailyStreak`）与当日完成步数，展示在棋盘顶部。

---

## 1.3 视觉与交互品质升级方案（`components/games/patrol-escape-game.tsx`）

### A. 实时跟手拖拽 + 合法滑道预览（核心交互质变）
1. **实时 `onPointerMove` 跟随**：
   - `dragRef` 记录 `vehicleId`、`startX`、`startY`、当前 `legalMinPx` 和 `legalMaxPx`（根据 `getLegalDeltas(state, vehicleId)` 实时算出该车前后最多能滑几格的像素边界）。
   - 拖动过程中通过 `transform: translate3d(dx, dy, 0)` 实时贴手跟随（零 React 重渲染抖动，60fps 丝滑），撞到障碍物或棋盘边缘时被硬边界自然挡住。
   - 松手（`onPointerUp`）后吸附到最近合法网格格位并提交 `moveVehicle`，同时播放轻快滑动音效。
2. **合法滑道高亮指示**：
   - 选中或拖动某辆车时，在棋盘底层把该车可合法滑动到达的空格用柔和的青色虚线/光晕标出，新手一眼看懂“这辆车能滑多远”。
3. **通关冲出出口动画**：
   - 当警车到达最右出口列（`col === 4`）完成过关时，先播放 350ms 警车加速驶出右侧 `EXIT` 闸门 + 顶部红蓝警灯闪烁动效，再淡入星级结算面板。

### B. 俯视角精绘 SVG 车辆与沥青街道棋盘
- **棋盘底面升级**：
  - 替换纯色格子为带细微颗粒感的深蓝灰沥青路面（`#131d2c`）、淡虚线停车位标线、外框路缘石质感、以及出口处 **黄黑/青白警示斜纹 + 动态指示箭头（`EXIT >>>`）**。
- **SVG 俯视车辆组件（替换掉文字 `CAR`/`TRUCK` 标签）**：
  - **警车（Police Cruiser）**：流线车身、前挡风与后窗玻璃高光、车顶红蓝双闪灯条（带微弱发光）、前大灯锥形光束（照射右侧出口方向）、车侧浅色条纹。
  - **轿车（2 格 Sedan/Taxi）**：圆润车头、前后风挡、侧后视镜轮廓、柔和顶面高光与底盘投影。
  - **货车/卡车（3 格 Truck）**：独立驾驶室 + 货箱分隔线 + 货箱加强筋纹理，一眼就能从视觉上区分 2 格车与 3 格卡车，不再需要写大号 `CAR` / `TRUCK` 字样。
- **无障碍保留**：所有视觉细节用 `aria-hidden="true"`，按钮继续保留清晰的 `aria-label={vehicle.label}` 和颜色+纹理双编码（色弱友好）。

### C. 关卡直达、星级地图与一键战绩分享
- **URL 直达**：支持 `/games/patrol-escape?level=101`，打开即跳至第 101 关，方便在 Reddit/攻略/群聊中直接分享难题。
- **星级进度选关器**：每关卡片展示已获得星级（`★★★` 金色、`★★` 青色、`★` 白色），弹窗顶部显示总完成数（如 `24/120 cleared`）与总星数（`65/360 ★`）。
- **通关一键分享战绩**：过关弹窗新增 `Copy result` 按钮，复制纯文本战绩（可直接粘贴到 Reddit / Discord / X）：
  ```text
  Patrol Escape · Level 101 (Master)
  ★★★ Cleared in 27 moves (Par 27) · 1m 42s
  Can you beat par? https://playturboarcade.com/games/patrol-escape?level=101
  ```

### D. 验收测试标准
- [ ] `npm test` 全部通过（含 `tests/patrol-escape.test.ts` 全 120 关 BFS 最短步数校验与 `tests/guides.test.tsx` 攻略案例校验）。
- [ ] 桌面鼠标拖拽 + 手机 390×844 触摸拖拽均能实时跟手并在障碍边界精确停住。
- [ ] `?level=101` 正确加载 101 关；`Copy result` 成功复制战绩并给出 `Copied!` 提示。

---

# 第二部分：3 款高留存原创小游戏立项规格书

> **选型原则**：零外部引擎依赖（纯 React + SVG / Canvas + Web Audio 合成音效）、单局 60 秒–3 分钟、规则 5 秒看懂、策略深度足够写 2–3 篇高价值原创攻略、且在市面上极具差异化。

## 原创游戏 1：`Rail Switch`（原创铁路道岔调度 — 强关联交通宇宙）

- **Slug / 分类**：`/games/rail-switch`（`Brain`，A 级核心游戏）
- **核心玩法循环**：
  - 俯视角网格轨道图（6×6 到 8×8），画面上有若干**彩色列车发车点**、**对应颜色的终点站台**、以及可点击切换方向的**铁路道岔（Switch）**与**信号灯（Signal）**。
  - **两阶段玩法（策略感极强）**：
    1. **布轨规划期**：玩家点击道岔切换左/右分叉，预先规划好所有列车的行驶路线（可点击 `Preview` 看到虚线预计轨迹）；
    2. **发车调度期**：点击 `Dispatch` 发车，多列火车按固定节拍同步行驶；玩家也可在行进中实时切换道岔和红绿信号灯，避免相撞并让所有列车安全进站。
  - **过关与星级**：全部列车安全进站即过关；按道岔切换次数/用时评 1–3 星。
- **为什么极度利于留存与增长**：
  - 直接融入 TurboArcade 现有的 **`/traffic-puzzle-games`** 专题集群（从 1 款交通游戏升级为“交通调度宇宙”），SEO 相关性拉满！
  - 视觉动态感极强（彩色小火车沿铁轨过道岔、冒轻烟、进站亮灯+清脆汽笛 Web Audio 音效），录 15 秒短视频发 Reddit / YouTube Shorts 极具吸引力。
- **工程实现规划**：
  - 引擎：`lib/games/rail-switch.ts`（网格轨道拓扑、确定性离散步进模拟、碰撞检测、关卡合法性自动校验）
  - 关卡：`data/rail-switch-levels.ts`（首发 40–50 个原创关卡：Easy 10 + Medium 15 + Hard 15 + Expert 10）
  - UI：`components/games/rail-switch-game.tsx`（SVG 轨道与道岔动画 + 触摸/鼠标大点击热区）
  - 配套 SEO 攻略：*How to Play Rail Switch* + *Rail Switch Multi-Train Timing Guide*
- **预计研发周期**：3–4 天（含引擎、40 关校验测试、UI、截图与 2 篇攻略）。

---

## 原创游戏 2：`Signal Relay`（原创光束/电路反射谜题 — 每日一关留存王牌）

- **Slug / 分类**：`/games/signal-relay`（`Brain`，A 级核心游戏）
- **核心玩法循环**：
  - 6×6 / 7×7 暗黑霓虹电路板。板上有 1–2 个激光信号源（青色 / 橙色）、若干固定墙体、目标接收器（Receiver），以及玩家可点击旋转（45° / 90°）或放置的**斜镜（`/` `\`）**、**分光棱镜（Splitter，一束分两束）**与**滤色门**。
  - 每次点击旋转镜片，SVG 激光束实时重算全盘反射路径并瞬间点亮沿途节点，同时触发渐进升调的 Web Audio 合成音；当所有接收器同时通电持续 0.3s 即清关。
- **核心留存机制**：
  - **内置「Daily Circuit（每日电路）」**：每天一道基于日期种子生成的唯一可解光路题，支持连胜记录与 Emoji 网格战绩分享（类似 NYT Connections / Wordle）。
  - **60 关递进战役**：从单色单镜教学 → 双镜反射 → 分光双路 → 双色交叉回路。
- **工程实现规划**：
  - 引擎：`lib/games/signal-relay.ts`（射线步进追踪、环路防死循环检测、接收器状态判定、自动出题/解校验器）
  - 关卡：`data/signal-relay-levels.ts`（60 关 + 确定性每日生成器）
  - UI：`components/games/signal-relay-game.tsx`（SVG 发光光束 `<line>` + 镜片旋转过渡动画）
  - 配套 SEO 攻略：*Signal Relay Laser Mirror Basics* + *Splitting Dual Beams Without Cross-Blocking*
- **预计研发周期**：2–3 天（含引擎、60 关 + 每日模式、UI、单测与 2 篇攻略）。

---

## 原创游戏 3：`Orbit Chain`（原创数字/能量链消除 — 90 秒“再来一局”爽感担当）

- **Slug / 分类**：`/games/orbit-chain`（`Arcade`，A 级核心游戏）
- **核心玩法循环**：
  - 6×6（或蜂窝六边形）能量核心盘面，每个节点带有数值（`1, 2, 4, 8, 16...`）与对应颜色。
  - **一笔画连线进化**：按住鼠标或手指划过任意相邻（含斜向 8 方向）的**相同数值节点**，形成连线链（至少 2 个）；连线越长，终点位置合成为更高等级节点（2–3 个合成 ×2，4–5 个合成 ×4，6+ 个直接合成 ×8 并清掉周围干扰块！）。
  - 每次连线后上方新节点重力下落补齐，带连击计数器（Combo Multiplier）与步数/能量条机制（每完成一次长链可回复步数，形成极强的风险-回报循环）。
- **为什么留存高**：
  - 兼顾 `2048` 的数字成长爽感与一笔画连线的解压反馈；单局 90 秒–3 分钟，极易让人连玩 5–10 局，显著拉高站点平均停留时长（Average Engagement Time）。
- **工程实现规划**：
  - 引擎：`lib/games/orbit-chain.ts`（邻接判定、链长倍率进化、重力下落填充、死局自动检测与洗牌保护）
  - UI：`components/games/orbit-chain-game.tsx`（Pointer Capture 丝滑划选连线 + SVG 动态连线光带 + 连击升调 Web Audio 音效）
  - 配套 SEO 攻略：*Orbit Chain Long-Link Strategy: Building 6-Node Jumps*
- **预计研发周期**：2–3 天。

---

## 研发排期建议（先深再广）

| 迭代阶段 | 核心交付 | 周期 | 对应目标 |
| :--- | :--- | :---: | :--- |
| **Sprint 1** | **`Patrol Escape 2.0`**（实时拖拽 + 精绘 SVG 车辆/街道 + 5 章节平滑曲线 + 每日一关 + `?level=` 分享） | 第 1 周 | 把现有第一王牌打磨到“发 Reddit 能获赞”的精品级 |
| **Sprint 2** | **原创游戏 `Signal Relay`**（60 关 + 每日电路 + 2 篇攻略） | 第 2 周 | 建立“每日回访”留存锚点，提升老访客占比 |
| **Sprint 3** | **原创游戏 `Rail Switch`**（40 关 + 2 篇攻略 + 接入 `/traffic-puzzle-games` 专题） | 第 3–4 周 | 做厚“交通调度益智”护城河，产出高传播短视频素材 |
| **Sprint 4** | **原创游戏 `Orbit Chain`**（无尽高分 + 每日冲榜 + 1 篇攻略） | 第 5–6 周 | 补齐 Arcade 分类的原创高粘性王牌 |

---

# 第三部分：自然搜索点击（SEO）精细化操作 SOP

> 这一部分不讲空话，全部拆成**具体点哪里、看什么指标、怎么改、改完怎么验收**的标准动作。

## SOP 1：每两周一次的 GSC「低 CTR 词 → 标题改写」闭环

1. **导出数据**：
   - 打开 `https://search.google.com/search-console` → 选择 `sc-domain:playturboarcade.com` → 左侧 **效果（Performance）** → 时间范围选 **最近 28 天** → 勾选顶部 4 个指标（总点击、总曝光、平均 CTR、平均排名）。
2. **定位黄金机会词**：
   - 点开下方 **查询（Queries）**，按 **曝光（Impressions）降序**。
   - 筛选出同时满足以下条件的词：
     - 曝光 `>= 20`；
     - 平均排名在 **`5 ~ 30`** 之间；
     - 点击率 CTR `< 2%`。
   - 点击该查询词 → 切到 **网页（Pages）** 标签，找出承接该词的具体 URL。
3. **按公式重写 `seoTitle` 和 `seoDescription`**：
   - **Title 公式**（控制在 50–60 字符内，防止 Google 截断）：
     `[核心精准词] – [差异化卖点/具体数字] | TurboArcade`
     - *优化前*：`Minesweeper | TurboArcade`（泛泛无点击欲）
     - *优化后*：`Free Minesweeper Online – Safe Opening & 3 Grid Sizes | TurboArcade`
   - **Description 公式**（135–155 字符，写清收益 + 消除顾虑）：
     `Play [游戏/攻略核心] instantly in your browser with [核心特性]. No downloads or sign-up—works on desktop and mobile.`
4. **提交重抓并追踪 14 天**：
   - 代码上线后，在 GSC 顶部“检查网域中的任何网址”输入该 URL → 点击 **请求编入索引**。
   - 14 天后对比该 URL 的 CTR 与平均排名变化，记入迭代日志。

## SOP 2：处理 GSC 未编入索引页面的排查流程

1. 进入 GSC → **网页（Pages）** → 查看 **未编入索引** 列表：
   - **“已抓取 - 尚未编入索引”**：逐条点开看 URL。
     - 如果是有效游戏页或攻略页：核查该页是否有至少 2 条来自首页/分类页/相关攻略的内链 → 确认本次已加厚文案后，手动点击 **请求编入索引**（每天限额内优先提核心页）。
     - 如果是过期/无意义的旧路径：确认其返回 404 或 301 到对应有效页。
   - **“未找到 (404)”**：点开检查具体 2 个 404 URL。如果是曾经上线过后来改名的旧路径，在 [next.config.ts](file:///d:/AI_Projects/web_game/next.config.ts) 增加 301 永久重定向指向新路径；如果是垃圾探测路径（如 `/wp-login.php`），保持 404 即可，无需处理。
   - **“已被 robots.txt 屏蔽”**：核对确认只包含 `/admin`、`/api`、`/my-games` 这类刻意屏蔽的私密/工具页，不含任何公开游戏或攻略。

## SOP 3：开启 Cloudflare Web Analytics（5 分钟零成本监控）

1. 打开 Cloudflare 控制台 → 左侧 **Analytics & Logs → Web Analytics**。
2. 点击 **Add a site** → 输入 `playturboarcade.com` → 选择 **Automatic setup**（或复制轻量 JS 片段；因当前 DNS 为灰云直连 Vercel，选 **Manual setup** 复制 `<script defer src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{"token": "..."}'></script>` 到 [app/layout.tsx](file:///d:/AI_Projects/web_game/app/layout.tsx) 即可，通过环境变量 `NEXT_PUBLIC_CF_BEACON_TOKEN` 控制）。
3. **每周一早上花 5 分钟看 4 个核心数字**：
   - 周独立访客数（Visits）
   - Top 10 落地页（哪款游戏或攻略最吸引人）
   - Referrers（哪个站外渠道带来了真实访客）
   - Core Web Vitals（移动端 LCP 是否保持 `< 2.5s`、CLS `< 0.1`）

---

# 第四部分：站外推广与反向链接逐平台执行 SOP

> **黄金发帖节奏**：先完成 **`Patrol Escape 2.0` 升级**，再去 Reddit / HN / Product Hunt 做集中首秀，确保第一位点进来的玩家就被丝滑拖拽与高质感界面惊艳到，而不是看半成品！

## 渠道 1：itch.io（第 1 周优先做 — 稳拿高权重游戏垂类外链）

- **操作步骤**：
  1. 注册/登录 `https://itch.io`（支持 GitHub 登录），完善开发者主页（Bio 填写 `TurboArcade — Fast, zero-bloat browser puzzle & arcade games`，Website 填 `https://playturboarcade.com`）。
  2. 点击 **Upload new project**，创建一个名为 **`Patrol Escape — 120-Level Sliding Traffic Puzzle`** 的免费项目：
     - **Classification**：Games
     - **Kind of project**：HTML（可打包一个极简启动/导流页或独立可玩导出包；若不想另打包，也可把 itch 页面做成免费试玩介绍页并设置外部游玩链接指向 `https://playturboarcade.com/games/patrol-escape`）
     - **Cover image & Screenshots**：直接上传 `Patrol Escape 2.0` 的 4 张高质量桌面+手机实机截图。
     - **Description**：介绍 120 关求解器校验机制、键盘+触控操作，并附带链接指向：
       - 官方全量版：`https://playturboarcade.com/games/patrol-escape`
       - 交通谜题攻略专题：`https://playturboarcade.com/traffic-puzzle-games`
     - **Tags**：`puzzle`, `sliding-puzzle`, `traffic`, `logic`, `browser`, `mobile-friendly`, `free`
- **验收标准**：itch.io 项目页公开可访问，带有指向 `playturboarcade.com` 的有效链接。

## 渠道 2：Reddit（`r/WebGames`、`r/puzzles`、`r/SideProject` — 精准高留存玩家）

- **发帖前准备（避坑必看）**：
  - 账号需有基础活跃度（提前 3–5 天在相关版块真诚评论 5–10 条别人的作品，不要新号第一帖直接丢链接）。
  - **最佳发帖时间**：**周二–周四 北京时间 21:00–23:30**（对应美国东岸上午 9:00–11:30，流量最高）。
  - **不同版块分周错峰发，绝不一天群发**：
    - 第 2 周周二：`r/WebGames`（链接直接指向 `https://playturboarcade.com/games/patrol-escape`，遵守该版块“必须直达游戏且免登录”规则）
    - 第 2 周周四：`r/puzzles`（贴一张高难 Master 101 关棋盘截图 + 询问大家能用多少步解开，评论区再附直玩链接 `https://playturboarcade.com/games/patrol-escape?level=101`——这种“出题互动帖”在 `r/puzzles` 互动率比直接推链接高 5 倍！）
    - 第 3 周周三：`r/SideProject` 或 `r/webdev`（讲“零外部 UI/音频依赖 + 120 关 BFS 求解器单测 + Web Audio 合成音效”的构建复盘）
- **发帖后 2 小时黄金互动规则**：
  - **每一条玩家留言必回**（真诚感谢、记录 Bug 或关卡反馈）；
  - 有人提出合理体验建议时，当天修完上线并在原帖回复 `"Just shipped your suggestion — thanks!"`，极易收获二次点赞和回访！

## 渠道 3：Dev.to / Hashnode（技术长文外链 + 搜索引擎实体背书）

- **文章选题（2 篇即可建立极强技术背书）**：
  1. 《*How I Verified 120 Sliding-Block Puzzle Levels with a BFS Solver in Vitest*》— 附精简代码片段、求解时间数据、以及在线试玩链接（`https://playturboarcade.com/games/patrol-escape`）。
  2. 《*Zero-Dependency Arcade Audio in React: Synthesizing 12 Game Sounds with Web Audio API*》— 分享 [lib/game-sound.ts](file:///d:/AI_Projects/web_game/lib/game-sound.ts) 的音频包络设计思路，并放上 3 款游戏的体验链接。
- **验收标准**：每篇文章 1,000+ 英文词，含真实代码与架构图，发布到 Dev.to 并同步设置 Canonical 链接或首发在 Dev.to + Hashnode。

## 渠道 4：Hacker News (`Show HN`) & Product Hunt

- **Show HN 发布时机**：在 **`Patrol Escape 2.0` + `Signal Relay`** 两个原创王牌都上线后发布，信息密度更足。
  - 标题：`Show HN: TurboArcade – 20+ zero-dependency browser games with solver-verified puzzles`
  - 第一条自我评论（HN 惯例）：200 字以内说明构建动机（厌倦了满屏弹窗和 20MB 广告脚本的小游戏站）、技术亮点（零第三方 UI/音频依赖、BFS 全关卡校验、本地存储零账号）以及希望听取的意见。
- **Product Hunt 发布清单**：
  - 准备 1 张 240×240 清晰 Logo、4 张 1270×760 精致展示图（首页、Patrol Escape 2.0、Signal Relay、攻略页）、1 条 30 秒操作动图/视频。
  - Tagline：`Fast, zero-bloat browser games with solver-verified puzzles and strategy guides`

## 渠道 5：Pinterest + YouTube Shorts（低成本持续长尾导流）

- **制作极简流水线（每周 2 条，每条耗时 < 15 分钟）**：
  1. 用 OBS / Windows 自带录屏以 `9:16` 竖屏录一段 15–25 秒实机操作（开启 Web Audio 音效）：
     - 例 1：`Patrol Escape` Level 101 丝滑 27 步破局加速演示（标题：*Can you solve this 27-move traffic jam?*）
     - 例 2：`Signal Relay` 激光反射瞬间点亮全盘
     - 例 3：`2048` 残局 1 步救活对比
  2. 同步分发至 **YouTube Shorts**、**X (Twitter)** 与 **Pinterest Idea Pin**，简介和置顶评论放对应直达链接。

---

# 第五部分：8 周总执行路线图与 AdSense 复审门禁

## 5.1 分周执行计划

| 周次 | 产品开发线（核心留存） | SEO 与推广运营线（流量与外链） | 本周验收产出 |
| :---: | :--- | :--- | :--- |
| **第 1 周** | 完成 **`Patrol Escape 2.0`**（实时拖拽 + 精绘 SVG 车/棋盘 + 章节重构 + 每日一关 + `?level=` + 战绩分享） | ① Gmail 别名发信 + Cloudflare SPF 更新；② 补全 AdSense 收款信息；③ 接入 Cloudflare Web Analytics；④ GSC 手动提交新攻略页索引 | `Patrol Escape 2.0` 上线；邮件收发正常；流量统计开始记录 |
| **第 2 周** | 开发并上线原创游戏 1：**`Signal Relay`**（60 关 + 每日电路 + 2 篇攻略 + 实机截图） | ① 上架 **itch.io**；② 在 Reddit **`r/WebGames`** 和 **`r/puzzles`** 发布 `Patrol Escape 2.0`；③ 录制 2 条 20 秒竖屏演示发 YouTube Shorts / X | 拿到首批 100–500 真实玩家与前 3 个高权重外链 |
| **第 3 周** | 开发原创游戏 2：**`Rail Switch`**（引擎 + 40 关校验 + SVG 轨道动画） | ① 在 **Dev.to** 发第一篇 BFS 求解器技术复盘文；② 第一次 GSC 数据复盘，改写 5 个高曝光低 CTR 页面的 Title/Meta | 原创技术外链上线；GSC CTR 开始提升 |
| **第 4 周** | 上线 **`Rail Switch`** + 2 篇配套攻略 + 接入 `/traffic-puzzle-games` 专题 | ① 在 **Hacker News (`Show HN`)** 发布技术展示；② 在 `r/puzzles` / `r/WebGames` 推广 `Signal Relay` 或 `Rail Switch` | 交通调度专题形成多款原创矩阵；品牌词出现自然搜索 |
| **第 5 周** | 开发并上线原创游戏 3：**`Orbit Chain`**（一笔画连线进化 + 1 篇攻略） | ① 在 **Dev.to** 发第二篇 Web Audio 零依赖技术文；② 提交 **Product Hunt** & **Indie Hackers**；③ 发布 4 张攻略图解到 **Pinterest** | 全站达 4 款标志性原创王牌 + 21 篇深度攻略 |
| **第 6 周** | 根据真实玩家反馈打磨手机触控与加载细节；为 3 款新原创游戏补全 WebP 实机截图画廊 | 第二次 GSC 查词复盘 + 清理未编入索引页面；检查全站 Lighthouse 移动端评分（目标 90+） | 日均自然搜索点击稳定起量，第三方外链可被 Google 搜到 |
| **第 7–8 周** | 保持站点稳定，**冻结大规模 URL 改动** | 对照下方 **AdSense 复审 6 项硬性门禁** 逐条勾选 → 达标后在 AdSense 点击 **“申请审核”** | 一次性高把握通过 AdSense 审核 |

---

## 5.2 AdSense 复审前 6 项硬性门禁检查表（全部打勾再点击“申请审核”）

- [ ] **门禁 1（原创差异化护城河）**：`Patrol Escape 2.0` 已上线，且至少有 **2–3 款全新原创游戏**（`Signal Relay` / `Rail Switch` / `Orbit Chain`）稳定可玩并配有实机截图与攻略。
- [ ] **门禁 2（自然搜索起量）**：GSC 过去 14–28 天自然搜索点击明显脱离“个位数”，达到 **稳定每日 10–30+ 自然搜索点击**（或周曝光持续稳定破千且呈上升趋势）。
- [ ] **门禁 3（站外足迹可查）**：在 Google 搜索 `"playturboarcade.com"`，除了自家网站外，已稳定出现来自 **itch.io / Reddit / Dev.to / GitHub / Product Hunt** 等第三方平台的相关结果。
- [ ] **门禁 4（索引与技术零瑕疵）**：GSC 显示核心页面（首页、分类页、游戏页、攻略页）绝大部分已编入索引，`sitemap.xml` 状态 `成功`，无新增 404/5xx，移动端无横向溢出。
- [ ] **门禁 5（账号与合规完备）**：AdSense `Ads.txt` 为 **`已授权`**、个人收款信息已填写完整、`hello@playturboarcade.com` 可正常收发、隐私政策退订外链可访问。
- [ ] **门禁 6（冷却期充足）**：距离上次拒审（2026-12-05）至少经过 **3–4 周** 以上，且最近 7 天内未大规模改动核心 URL。

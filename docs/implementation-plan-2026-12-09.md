# TurboArcade (`playturboarcade.com`) 后续详细实施方案（达成共识定稿版 · 2026-12-09）

> **文档定位**：本文件为 Antigravity（Gemini）与 Codex 经两轮代码级交叉评审达成完全一致后的**唯一正式执行基线**（讨论过程归档见 [seo-and-launch-plan-2026-12-09.md](./seo-and-launch-plan-2026-12-09.md)）。后续开发、测试、上线与站外分发严格按本文件分阶段执行，不混入未确认范围。

---

## 一、全局执行原则与边界

1. **事实第一（零夸大宣传）**：所有站内外文案、日期、算法描述与测试保障范围必须与仓库真实代码和实测证据严格一致。
2. **小步分阶段推进**：严格按 **Phase 0（站内质量与信任资产）→ Phase 1（核心索引与独立 itch.io 包构建测试）→ Phase 2–3（单款尖刀逐渠道分发）→ Phase 4（真实数据精修与 AdSense 复审）** 顺序推进，不在 Phase 0 混入外部打包或第三方账号发帖。
3. **不虚构外部平台规则或统计能力**：
   - 不把游玩时长、品牌回搜写成可直接操控的 Google 排名信号；
   - 不把“40 页收录 / 固定流量阈值”写成 Google AdSense 官方审批条件；
   - 明确当前 **Cloudflare Web Analytics 免费版不支持自定义事件、不记录查询字符串、无法直接做 UTM 归因**；Phase 0 仅保留 Visits、Pageviews、Referrers 与 Core Web Vitals 观察，并规范外部推广链接 UTM 命名以便未来扩展，不在站内链接追加统计参数。

---

## 二、Phase 0：上线前站内质量修复与方法论页（第一批代码实施详案）

### 任务 0.1 — 真实页面日期体系、隐私披露同步与 `app/sitemap.ts` 精细化

#### 1. 代码改动点
- **`lib/site-content.ts` & `data/site-content.json`**：
  - 为 `GameRecord` 增加可选字段 `updatedAt?: string`（英文确切日期格式，如 `"December 8, 2026"`），将“内容实质修改日期（`updatedAt`）”与“实机游玩核验日期（`lastChecked`）”解耦。
  - 核对 Git 历史（含 `2026-12-06` 内容扩充提交 `a461bea`、`2026-12-07` 与 `2026-12-08` 新游戏/改版提交）：**仅对真实发生过实质内容或玩法更新的游戏写入确切的 `updatedAt`**；仅有月份（如 `"October 2026"`）且无确切日级别变更记录的旧条目，不伪造具体某一天。
- **`lib/page-dates.ts`（新建集中式真实页面日期源）**：
  - 将各独立静态页/合规页的可见“最后更新日期”与 `app/sitemap.ts` 统一到同一数据源，杜绝页面展示日期与 Sitemap 不一致或互相借用日期：
    - `/privacy`：同步在 `app/privacy/page.tsx` 补充一段如实的 **Cloudflare Web Analytics（`static.cloudflareinsights.com/beacon.min.js`，无 Cookie 聚合统计页面浏览、来源 Referrer 与 Core Web Vitals，不支持个人画像或跨站追踪）** 披露说明，并将 `/privacy` 的更新日期更新为本次真实修订日 `"December 9, 2026"`；
    - `/terms`：保留真实日期 `"July 24, 2026"`（与 `app/terms/page.tsx` 同源）；
    - `/dmca`：保留真实日期 `"July 24, 2026"`（与 `app/dmca/page.tsx` 同源）；
    - `/editorial-policy`：保留 `EDITORIAL_POLICY_UPDATED_AT`（`"November 12, 2026"`，若因链接方法页做实质修订则按实更新）；
    - `/how-we-verify-puzzle-levels`：新建日期 `"December 9, 2026"`；
    - `/traffic-puzzle-games`：按实际最后实质更新日记录（`"December 8, 2026"`）；
    - `/about`、`/contact`：若页面无确切日级别可靠修改记录且本次未做实质内容修改，不强行编造日期，在 Sitemap 中省略 `lastModified`。
- **`data/guides.ts`**：
  - 将 12 月 7–8 日实际新建的 6 篇原创攻略（`signal-relay-*`、`rail-switch-*`、`orbit-chain-*`）的 `updatedAt` 更新为真实创建日（`"December 7, 2026"` / `"December 8, 2026"`）；`verifiedAt` 仅在确实完成对应实机游玩核验时填写对应真实核验日期，旧攻略保留原日期不动。
- **`app/sitemap.ts`**：
  - 只输出希望被搜索引擎收录的纯净主地址（不含 `?level=` 或任何查询参数，不含 `/admin`、`/my-games`、`/api`）；
  - 每个游戏 URL 优先读取确切日级别的 `game.updatedAt`（无确切日级别可靠日期时省略 `lastModified` 字段，不回退到笼统的全站日期）；
  - 每篇攻略 URL 读取各自的 `guide.updatedAt`；
  - 首页 `/`、`/games`、`/guides` 与 `/categories/[slug]` 根据其列表/正文最近一次实质变更日期计算（分类页取该分类下具有确切 `updatedAt` 的最新游戏或分类正文变更日）；
  - 合规页与专题页从 `lib/page-dates.ts` 读取各自独立真实日期。
- **测试改造（`tests/content-authenticity.test.tsx` & 新建 `tests/sitemap.test.ts`）**：
  - 移除 `const today = new Date("2026-11-28T23:59:59Z")` 硬编码上限，改为基于运行时当前 UTC 日期校验“任何 `updatedAt` / `verifiedAt` / `lastChecked` 不得晚于当天（防未来日期）”，并补充日期解析与未来日期拦截边界单测；
  - 移除 `expect(guide.updatedAt).toBe(guide.verifiedAt)` 的强制相等断言，改为分别校验两者均为合法、非未来的真实日期字符串；
  - 新增 `tests/sitemap.test.ts`：验证 Sitemap 仅含公开规范主地址、合规页各自 `lastModified` 与页面展示一致、无确切日期的条目不伪造日期、12 月新游戏与旧游戏日期真实分化。

---

### 任务 0.2 — Next.js 16 首屏候选主图加载优化

#### 1. 代码改动点
- 依据仓库 `node_modules/next/dist/docs/01-app/03-api-reference/02-components/image.md`（Next.js 16 规范：`priority` 已弃用，`preload` 不可与 `loading` / `fetchPriority` 混用）：
  - **`components/game-card.tsx`**：`GameCardProps` 新增可选属性 `prioritizeImage?: boolean`（默认 `false`）。当 `prioritizeImage === true` 时，向封面 `<Image>` 传入 `loading="eager"` 与 `fetchPriority="high"`；其余所有卡片保持默认懒加载，不新增已弃用的 `priority` 属性。
  - **`app/page.tsx`**：在 `#featured-games` 网格中仅对 `index === 0`（首张主要游戏封面）传入 `prioritizeImage={index === 0}`。
- **验收要点**：
  - 构建与运行期间无 Next.js `<Image>` 警告；
  - 在手机宽度（如 390×844）与桌面宽度（如 1440×900）下核对首屏 DOM、图片 `loading`/`fetchpriority` 属性输出及卡片容器尺寸稳定性（固定 `aspect-[16/10] min-h-[248px]`，确保无布局偏移 CLS）。

---

### 任务 0.3 — 基础安全响应头加固

#### 1. 代码改动点
- **`next.config.ts`**：新增 `async headers()`，对 `source: "/:path*"` 返回以下 4 项低风险基础安全响应头（**不启用未经验证的阻断式 CSP**）：
  1. `X-Content-Type-Options: nosniff`
  2. `Referrer-Policy: strict-origin-when-cross-origin`
  3. `Permissions-Policy: camera=(), microphone=(), geolocation=()`
  4. `X-Frame-Options: SAMEORIGIN`
- **测试与回归要点**：
  - 在 `tests/next-config.test.ts` 增加对 `nextConfig.headers()` 返回结构与 4 项键值断言；
  - 实测验证同源嵌入游戏页 `/games/comet-loop`（加载同源 `/embed/comet-loop.html`）、Web Audio 音效开关、全屏切换、Cloudflare `beacon.min.js` 及 AdSense 脚本加载均不受影响。

---

### 任务 0.4 — 新建高可信技术编辑页 `/how-we-verify-puzzle-levels`

#### 1. 页面定位与核心内容（`app/how-we-verify-puzzle-levels/page.tsx`）
- **独立元数据**：配置专属 `title`、`description`、规范 `canonical`（`https://playturboarcade.com/how-we-verify-puzzle-levels`）及 `Article` / `BreadcrumbList` JSON-LD。
- **正文严格遵守两项技术事实边界**：
  1. **准确区分网格步数（Par）与拖拽次数（Ghost Hint）**：
     - `Patrol Escape`（120 关）：主求解器 `solvePatrolEscape` 使用 TypedArray 状态编码 + BFS 计算把警车移出右侧出口的**最少单格移动步数（grid steps）**，并以此校验每关存储的 `par`、零死局以及单调难度区间；提示求解器 `solveConcisePatrolEscape` 使用桶式最短路按字典序优化 **`(最少网格步数, 最少独立拖拽次数)`**——即**在保持最优网格步数（Par）的前提下尽量减少分段拖拽次数**。同时如实说明其状态上限剪枝、条件回退与保证边界：全部 120 个发布初始盘面均经单测核验达到对应 `par` 步数；对任意中途盘面，当已记录的不同编码状态数达到 `75,000` 上限时，`solveConcisePatrolEscape` 会跳过新出现的未知状态（不再无条件保证超限后的全局最优）并返回已在访问子空间内找到的最佳候选路线；仅当简洁求解器未找到任何获胜路线（返回空数组）时，`getGroupedPatrolEscapeHint` 才回退调用单步 BFS `solvePatrolEscape`（同样受 75,000 状态上限约束）并合并首辆车的连续同向步数。
     - `Signal Relay`（60 关）：如实说明二维光线追踪的循环截断保护，以及 `solveSignalRelay` 通过组合搜索校验“初始未解”与“点亮全部接收器的最少翻转点击数（Par）”。
     - `Rail Switch`（40 关）：如实说明离散 Tick 多列车同步推进规则（同格碰撞、迎头换位碰撞、脱轨、错站进站与 64-tick 死循环判定），以及 `solveRailSwitch` 对最少道岔翻转次数（Par）的组合校验。
     - `Orbit Chain`：如实说明其属于带确定性种子 PRNG 与无解自动洗牌保护（`hasAnyValidOrbitLink` → `shuffleBoardToPlayable`）的街机计分游戏，而非固定关卡解谜，清晰界定不同品类游戏的验证边界。
  2. **如实描述测试与发布流程边界**：
     - 明确说明当前仓库在开发与每次发布前手动/脚本执行 `vitest run`（校验关卡可解性、无重复棋盘、Par 一致性及 UI 交互）以及 `tsc`、`eslint`、`next build`；**绝不虚构“已部署自动阻断上线的 CI/CD 门禁”**。

#### 2. 站内内链与 Sitemap 接入
- 在 `components/site-footer.tsx` 页脚导航加入 `How We Verify Levels`（`/how-we-verify-puzzle-levels`）；
- 在 `app/editorial-policy/page.tsx`、`app/traffic-puzzle-games/page.tsx` 增加自然上下文内链；
- 在 `Patrol Escape`、`Signal Relay`、`Rail Switch` 的游戏详情页（或 `relatedHub` / 测试说明区）提供指向该验证方法页的清晰入口（注意保持现有 `tests/content-cluster-links.test.tsx` 的链接数量断言兼容）；
- 将 `/how-we-verify-puzzle-levels` 加入 `app/sitemap.ts`。

---

### 任务 0.5 — 站外事实化推广文案定稿与外部渠道 UTM 规范表

#### 1. 文案红线修正（统一适用于 itch.io / Reddit / Dev.to / Show HN）
- 禁用 `120 handcrafted grids` → 统一使用 **`120 distinct, solver-verified grids`**；
- 禁用 `no ads` → 统一使用 **`free to play, no login, instant browser play`**；
- 禁用暗示品类首创的泛化 `original puzzle genre` → 统一表述为 **`TurboArcade's original sliding-traffic implementation with 120 distinct solver-verified boards`**。

#### 2. 外部推广链接 UTM 命名规范（仅用于外部发帖链接管理，站内链接绝不添加）
> **已知限制声明**：当前站点接入的 Cloudflare Web Analytics 免费版不记录 URL Query String，因此以下 UTM 参数**不会**在当前 Cloudflare 面板中自动生成渠道归因报表；保留该规范用于统一外部投放链接台账，以及未来按需接入持久化归因分析时无缝衔接。

| 外部渠道 | 目标着陆页 | 标准投放 URL |
| :--- | :--- | :--- |
| **itch.io 项目页正文** | Patrol Escape 游戏页 | `https://playturboarcade.com/games/patrol-escape?utm_source=itch&utm_medium=project_page&utm_campaign=patrol_escape_launch` |
| **itch.io HTML5 包内页脚** | 官网全目录 / 专题页 | `https://playturboarcade.com/?utm_source=itch&utm_medium=html5_embed&utm_campaign=patrol_escape_launch` |
| **Reddit `r/WebGames`** | Patrol Escape 游戏页 | `https://playturboarcade.com/games/patrol-escape?utm_source=reddit&utm_medium=social&utm_campaign=r_webgames_patrol_escape` |
| **Reddit `r/puzzles`** | Patrol Escape 第 101 关 | `https://playturboarcade.com/games/patrol-escape?level=101&utm_source=reddit&utm_medium=social&utm_campaign=r_puzzles_lv101` |
| **Dev.to 技术文章** | 关卡验证方法论页 | `https://playturboarcade.com/how-we-verify-puzzle-levels?utm_source=devto&utm_medium=article&utm_campaign=bfs_solver_post` |
| **Hacker News `Show HN`** | Patrol Escape 或方法页 | `https://playturboarcade.com/games/patrol-escape?utm_source=hackernews&utm_medium=social&utm_campaign=show_hn_patrol_escape` |

*(注：所有带查询参数的访问在页面 HTML 中均保持 `<link rel="canonical" href="https://playturboarcade.com/games/patrol-escape" />` 指向无参数规范主地址。)*

#### 3. 各渠道可直接复制发布的英文定稿文案（已通过事实核查）

##### A. `itch.io` 项目页定稿（单款首发完整可玩版 `Patrol Escape`）
- **Title**: `Patrol Escape — 120-Level Solver-Verified Sliding Traffic Puzzle`
- **Short tagline**: `Slide direction-locked vehicles, use concise Ghost Hints, and clear 120 distinct solver-verified grids + Daily Dispatch.`
- **Description**:
  ```markdown
  Patrol Escape is TurboArcade's original sliding-traffic puzzle implementation built for instant browser play on desktop and mobile—free to play, no login, and no downloads.

  ### What's inside this full playable build
  - **120 distinct, solver-verified 6x6 boards** across 5 escalating chapters (Easy 4-step warmups to Master 20+ step grids)
  - **Smooth live pointer drag** + keyboard navigation, Undo, Restart, and 3-star par targets
  - **Concise Ghost Hints** powered by a bucketed shortest-path search that groups multi-cell slides cleanly while targeting optimal grid-step routes
  - **Daily Dispatch** challenge with UTC date seeding and one-click result sharing

  ### Explore more solver-verified games & guides
  - Full TurboArcade catalog (including Signal Relay, Rail Switch, and Orbit Chain): https://playturboarcade.com/?utm_source=itch&utm_medium=project_page&utm_campaign=patrol_escape_launch
  - Patrol Escape web page & strategy notes: https://playturboarcade.com/games/patrol-escape?utm_source=itch&utm_medium=project_page&utm_campaign=patrol_escape_launch
  - How we verify all 220 puzzle boards with deterministic solvers: https://playturboarcade.com/how-we-verify-puzzle-levels?utm_source=itch&utm_medium=project_page&utm_campaign=patrol_escape_launch
  ```
- **Tags**: `puzzle`, `sliding-puzzle`, `logic`, `traffic`, `browser`, `mobile-friendly`, `daily-challenge`, `free`

##### B. Reddit `r/WebGames` 首发贴定稿
- **Title**: `[HTML5] Patrol Escape – 120 distinct solver-verified sliding traffic puzzles with live drag & Daily Dispatch (free, no login)`
- **Link URL**: `https://playturboarcade.com/games/patrol-escape?utm_source=reddit&utm_medium=social&utm_campaign=r_webgames_patrol_escape`
- **Author first comment**:
  ```text
  Hi r/WebGames! I built Patrol Escape as an original browser implementation of a 6x6 sliding-traffic puzzle—free to play in the browser on mobile or desktop with no login required.

  A few details I spent extra care on:
  - Every one of the 120 boards is checked by a typed-array BFS solver so there are no dead layouts and every par target equals the shortest single-cell step count.
  - The Hint button groups consecutive slides on the same vehicle so hints feel like natural drags rather than chopped single-cell nudges.
  - Sound effects are synthesized directly with the Web Audio API (with a quick Sound On/Off toggle right below the board).

  If you try a few levels—or jump into Chapter 3+ / Daily Dispatch via the level picker—I'd really appreciate feedback on how the drag responsiveness and difficulty curve feel!
  ```

##### C. Reddit `r/puzzles` 单关卡挑战贴定稿（与 `r/WebGames` 间隔至少 7–10 天）
- **Title**: `Can you clear this 6x6 Master traffic grid in 20 grid steps? (Level 101)`
- **Post format**: 上传 `Patrol Escape` 第 101 关清晰棋盘实机截图
- **Author first comment**:
  ```text
  Rules: Horizontal vehicles slide only left/right, vertical vehicles slide only up/down, and the goal is to guide the blue patrol cruiser out the right-hand exit on row 3.

  Our BFS solver verifies a minimum route of 20 single-cell grid steps on this board. If you want to test your route interactively in the browser (free, no login):
  https://playturboarcade.com/games/patrol-escape?level=101&utm_source=reddit&utm_medium=social&utm_campaign=r_puzzles_lv101
  ```

##### D. Hacker News `Show HN` 压轴贴定稿（待前几轮反馈收口且账号满足社区条件后使用）
- **Title**: `Show HN: Patrol Escape – 120 sliding-block puzzles verified by a typed-array BFS solver`
- **Link URL**: `https://playturboarcade.com/games/patrol-escape?utm_source=hackernews&utm_medium=social&utm_campaign=show_hn_patrol_escape`
- **Author first comment**:
  ```text
  Hi HN, I built Patrol Escape (and three sibling browser puzzle/arcade games on TurboArcade) using Next.js, SVG/CSS, and synthesized Web Audio API sound effects without external game-engine libraries.

  While building 120 traffic grids—plus 60 optical ray-tracing circuits in Signal Relay and 40 multi-train dispatch yards in Rail Switch—manual playtesting alone kept missing subtle shortcut routes that made stored par targets inaccurate. I ended up writing deterministic solvers in TypeScript and running them in our pre-release Vitest suite:
  https://playturboarcade.com/how-we-verify-puzzle-levels?utm_source=hackernews&utm_medium=social&utm_campaign=show_hn_patrol_escape

  Switching Patrol Escape's solver from object allocations to Int8Array coordinates + a Uint8Array(36) occupancy grid cut full 120-level verification from ~71.7s down to ~1.2s, and adding a lexicographic (gridSteps, dragCount) bucketed search kept in-game hints from splitting one smooth multi-cell slide across separate drags.

  Feedback on mobile/desktop touch handling, solver edge cases, or level pacing is very welcome!
  ```

---

### 任务 0.6 — Phase 0 完整验收门禁

Phase 0 代码编写完毕后，必须逐项通过以下检查方可请求提交上线：
1. `npx tsc --noEmit`：0 错误；
2. `npm run lint`：0 错误、0 警告；
3. `npm test`：全部现有测试 + 新增 `sitemap` / `next-config` / `content-authenticity` / 方法页测试 100% 通过；
4. `npm run build`：Next.js 16 生产构建成功，无弃用属性警告；
5. 本地生产模式抽测：
   - 核对 `/sitemap.xml` 输出 URL 集合与逐页 `lastModified` 准确性；
   - 核对 HTTP 响应头包含 4 项安全头，且 `/games/comet-loop` 同源 iframe、4 款原创游戏、手机端布局、音效与全屏均正常；
   - 核对 `/how-we-verify-puzzle-levels` 与 `/privacy` 文案同代码事实 100% 一致。

---

## 三、Phase 1：核心索引提交与 `Patrol Escape` 独立 itch.io 包（Phase 0 上线后执行）

1. **Google Search Console 精准提交（不刷全量）**：
   - 确认新 `sitemap.xml`（含 `/how-we-verify-puzzle-levels` 与修正后 `lastModified`）读取正常；
   - 仅手动请求编入索引 **5 个最高价值主页面**：
     1. `https://playturboarcade.com/games/patrol-escape`
     2. `https://playturboarcade.com/games/signal-relay`
     3. `https://playturboarcade.com/games/rail-switch`
     4. `https://playturboarcade.com/games/orbit-chain`
     5. `https://playturboarcade.com/how-we-verify-puzzle-levels`
2. **Bing Webmaster Tools + IndexNow**：
   - 从 GSC 一键导入站点至 Bing Webmaster Tools，并在 Cloudflare 开启 Crawler Hints / IndexNow（不额外自维护重复推送脚本）。
3. **构建并测试 `Patrol Escape` 独立 HTML5 ZIP（供 itch.io 托管上传）**：
   - 新增独立打包脚本（输出到构建产物目录，不污染 Next.js 主站路由），将 `Patrol Escape` 完整 120 关 + 每日挑战打包为**纯静态相对路径 HTML5 ZIP**（不通过 iframe 指向生产域名，不受主站 `X-Frame-Options: SAMEORIGIN` 影响，不做 15 关硬截断）；
   - **独立包专项验收**：在本地沙盒 iframe 环境完整测试资源相对路径、`localStorage` 异常降级（itch 沙盒无痕模式防崩）、Web Audio 合成音效、鼠标/触控实时拖拽、键盘操作、全屏降级、剪贴板 `Copy result` 权限受限降级，以及外链 `_blank` 正常打开；明确说明 itch 本地进度与官网不自动跨站同步。
4. **准备单款首发素材包**：
   - `Patrol Escape` 封面图（适配 itch 630×500 与社交卡 1200×630）、4 张真实实机截图（含拖拽中、Ghost Hint、Master 关卡、手机竖屏）、1 段 15 秒实机操作 GIF/短视频、事实化定稿英文简介。

---

## 四、Phase 2–3：单款尖刀逐渠道发布节奏（第 2–3 周，需每次发布前确认）

1. **第 1 站：`itch.io` 首发完整可玩版 `Patrol Escape`**
   - 上传经 Phase 1 验证通过的 HTML5 ZIP 与真实截图/GIF，观察 3–5 天站内运行与玩家反馈。
2. **第 2 站：Reddit `r/WebGames` 单款首发**
   - 直接链接 `https://playturboarcade.com/games/patrol-escape`（附合规 UTM），标题与首评严格使用事实化表述（`120 distinct, solver-verified grids`、`free, no login`），按发帖当周美东工作日上午动态换算发帖时间，发帖后专注回复真实体验反馈。
3. **第 3 站：`Dev.to / Hashnode` 硬核求解器技术长文**
   - 围绕 `lib/patrol-escape.ts` 与 `/how-we-verify-puzzle-levels` 撰写，包含真实状态编码、TypedArray 队列对比对象分配的实测耗时（`71.7s → 1.2s`）、`(gridSteps, dragCount)` 桶式搜索设计及失败关卡排查实例。
4. **第 4 站（间隔 7–10 天后）：`r/puzzles` 单关卡挑战 & 视表现推进第 2 款游戏 / `Show HN`**
   - `r/puzzles` 发单张 Master 101 关棋盘谜题互动贴；
   - 视 `Patrol Escape` 在 itch.io 的完播与收藏反馈，决定是否打包上架第 2 款（`Signal Relay`）；
   - 待 HN 账号具备正常社区参与记录且前几站反馈打磨完毕后，压轴发布 `Show HN`（直链最强可玩页或方法论故事，不发泛首页）。

---

## 五、Phase 4：数据驱动精修与 Google AdSense 复审（第 4 周+）

1. **GSC 真实曝光词优化（每两周一次）**：
   - 仅针对已有真实曝光且平均排名在 `5~30` 区间、CTR 偏低的页面精修 `seoTitle`、`seoDescription` 与首段导语；不为零曝光页面盲目反复改写元数据。
2. **Core Web Vitals 实测复盘**：
   - 在 Cloudflare Web Analytics 查看真实访客 P75 的 `LCP`、`INP`、`CLS`，定位慢页面针对性优化。
3. **Google AdSense 复审内部检查清单**（作为内部质量把关，不作审批承诺）：
   - 4 款原创游戏页与 `/how-we-verify-puzzle-levels` 已被 Google 抓取；
   - 全站核心游戏均可真实顺畅游玩，页面间无大面积低价值模板重复，无开发期广告占位残留文案；
   - `/privacy`（含 AdSense Cookie 与 Cloudflare Web Analytics 如实披露）、`/terms`、`/dmca`、`/editorial-policy`、`/about`、`/contact` 及 `hello@playturboarcade.com` 邮件收发正常；
   - 线上 `https://playturboarcade.com/ads.txt` 与 AdSense 脚本配置核对无误，且距离最近一次重大改版线上稳定运行约 7–14 天后，由站点所有者确认提交复审。

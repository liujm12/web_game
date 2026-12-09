# TurboArcade (`playturboarcade.com`) 下阶段 SEO 与站外冷启动方案（2026-12-09）

> 本文档整理了 TurboArcade 完成 4 款原创王牌游戏上线后的 **SEO 增长、站外首秀推广（itch.io / Reddit / Dev.to / Show HN）与 AdSense 准备方案**，并供与 Codex 讨论评审、持续迭代。

---

## 1. 当前站点基线（2026-12-09 盘点）

- **站内资产已完备**：
  - **23 款可玩浏览器游戏**（11 款 A 级核心 + 12 款 B 级精选，全部配齐 3D WebP 封面、整卡可点、Daylight 浅色/深色双主题、本地战绩/音效/全屏）。
  - **4 款高差异化原创王牌**：
    1. **Patrol Escape 2.0**（`/games/patrol-escape`）：120 关 BFS 求解器校验滑块交通谜题、60fps 实机拖拽、Daily Dispatch、最佳步数 Ghost Hint、`?level=` 分享链接。
    2. **Signal Relay**（`/games/signal-relay`）：60 关激光反射/棱镜分光/双色滤镜光学谜题 + Daily Circuit。
    3. **Rail Switch**（`/games/rail-switch`）：40 关多列车铁道道岔调度 + 十字路口 + 错峰发车 + Daily Yard。
    4. **Orbit Chain**（`/games/orbit-chain`）：6×6 八方向一笔画连线进化街机（×2 / ×4 回步 / Nova ×8 冲击波）+ Daily Orbit。
  - **22 篇实测攻略 + 1 个交通解谜专题页**（`/traffic-puzzle-games`），内链闭环完整，全站 69 个静态页，57 组 / 307 条自动化测试全绿。
- **技术 SEO 与数据基建**：
  - `sitemap.xml` 已在 Google Search Console 重新提交成功，已发现 **57 个页面**（新增 3 款游戏 + 6 篇攻略已被发现，待编入索引）。
  - **Cloudflare Web Analytics** 已切换为 Manual JS Snippet 模式并部署上线（`beacon.min.js`，无 Cookie 零阻塞）。
  - 品牌邮箱 `hello@playturboarcade.com` 已验证转发可用；`ads.txt` 与 AdSense 代码框架就绪，暂未提交复审。

---

## 2. 核心判断：为什么下一阶段主线是“站外首秀 + 数据驱动 SEO”？

SEO 由三部分构成：**站内技术**、**站内内容**、**站外权威度（外链 + 真实用户行为信号）**。

- 前两项我们已做到约 90 分，继续盲目堆代码或再加第 24、25 款游戏，对自然搜索流量的边际收益极低。
- **当前新站真正的两大瓶颈**：
  1. **站外引用（外链与实体提及）几乎为零**：新域名缺少垂直权威站点背书，导致 Google 抓取慢、新页面停留在“已发现 - 尚未编入索引”、关键词排在第 2–5 页。
  2. **缺少真实玩家交互信号**：没有真实访客的点击、3–5 分钟深度游玩、品牌词回搜（`playturboarcade` / `patrol escape`），既难以撬动搜索排名，也难以通过 Google AdSense 审核。

因此，**推进 `itch.io` / `Reddit` / `Dev.to` / `Show HN` 站外首秀，本身就是当前 ROI 最高的 Off-Page SEO 动作**。

---

## 3. 未来 4 周分阶段执行计划

### 阶段 A（第 1 周，立即执行）：索引收口与数据基线确认
1. **GSC 手动请求编入索引（补完 9 个新页面）**：
   - 3 款新游戏：
     - `https://playturboarcade.com/games/signal-relay`
     - `https://playturboarcade.com/games/rail-switch`
     - `https://playturboarcade.com/games/orbit-chain`
   - 6 篇新攻略：
     - `https://playturboarcade.com/guides/signal-relay-laser-mirror-basics`
     - `https://playturboarcade.com/guides/signal-relay-splitters-and-dual-beams`
     - `https://playturboarcade.com/guides/rail-switch-junction-planning-guide`
     - `https://playturboarcade.com/guides/rail-switch-multi-train-crossings-guide`
     - `https://playturboarcade.com/guides/orbit-chain-long-link-strategy`
     - `https://playturboarcade.com/guides/orbit-chain-daily-score-mastery`
2. **Bing Webmaster Tools + IndexNow（可选补充）**：
   - 导入 GSC 站点至 Bing Webmaster Tools，覆盖 Bing / DuckDuckGo / Yahoo / ChatGPT Search 检索来源。
3. **验证 Cloudflare Web Analytics 上报**：
   - 确认 Visits、Top Pages、Referrers 与 Core Web Vitals（LCP < 2.5s, CLS < 0.1）均正常出数。

### 阶段 B（第 1–2 周，外链与首批真实玩家）：站外首秀推广包

#### 渠道 1：itch.io（最高优先级 — 垂类游戏社区外链与长期自然发现）
- **开发者主页 Bio**：
  `TurboArcade — Fast, zero-bloat browser puzzle & arcade games with solver-verified levels, daily challenges, and instant mobile/desktop play. Play the full catalog at https://playturboarcade.com`
- **计划上架 4 个独立项目页**：
  1. `Patrol Escape — 120-Level Sliding Traffic Puzzle`（主推，附 `/games/patrol-escape` 与 `/traffic-puzzle-games` 链接）
  2. `Signal Relay — 60-Level Laser & Prism Mirror Puzzle`
  3. `Rail Switch — 40-Level Train Dispatch & Switchyard Puzzle`
  4. `Orbit Chain — One-Stroke 6x6 Energy Link Arcade`
- **素材**：直接复用 `public/images/covers/{slug}.webp`（可转 630×500 PNG 适配 itch 推荐封面尺寸）+ 3–4 张实机截图。
- **待与 Codex 重点探讨的问题**：itch.io 如果仅挂“外部链接”，平台推荐流量较少；是否值得给最核心的 1–2 款（如 `Patrol Escape`）打包一个轻量独立 HTML5 试玩包（例如前 15 关试玩 + 引导到官网玩全部 120 关与每日挑战），以同时拿到 itch 站内浏览推荐和官网导流？

#### 渠道 2：Reddit 分周错峰首秀（严格防封号、重互动）
- **前置合规**：账号需保持自然活跃度，发帖后 2 小时内必回每条玩家评论，不一天群发多版块；发帖窗口选 **周二–周四 北京时间 21:00–23:30**（美东上午 9:00–11:30）。
- **第 1 弹（第 1 周周二）— `r/WebGames`（直达游戏、免登录）**：
  - 链接：`https://playturboarcade.com/games/patrol-escape`
  - 标题方向：`Patrol Escape – 120 solver-verified sliding traffic puzzles with live drag, daily dispatch, and optimal-par hints (free, no login)`
- **第 2 弹（第 2 周周四）— `r/puzzles`（出题互动贴，绝不硬广）**：
  - 形式：贴一张 **Patrol Escape Master 101 关** 或 **Signal Relay 7×7 光学电路** 清晰棋盘截图，提问：“Can you clear this 20+ step traffic grid without hints?”，评论区自然附上直达关卡链接 `https://playturboarcade.com/games/patrol-escape?level=101`。
- **第 3 弹（第 3 周周三）— `r/SideProject` 或 `r/webdev`（工程复盘贴）**：
  - 主题：分享如何用 Next.js + 零外部游戏引擎/音频依赖 + TypedArray BFS 求解器（58× 加速）和 307 条自动化测试打造 4 款原创浏览器游戏。

#### 渠道 3：Dev.to / Hashnode（技术长文永久外链 + 品牌实体背书）
- **文章 1**：*How I Verified 120 Sliding-Block Puzzle Levels with a Typed-Array BFS Solver in Vitest*（附求解器优化 71.7s → 1.2s 的实战代码与 `Patrol Escape` 体验链接）。
- **文章 2**：*Zero-Dependency Arcade Audio in React: Synthesizing 12 Game Sounds with Web Audio API*（附 `lib/game-sound.ts` 设计思路与 `Orbit Chain` / `Signal Relay` 体验链接）。

#### 渠道 4：Hacker News (`Show HN`)（高爆发曝光）
- **标题草案**：`Show HN: TurboArcade – Four original solver-verified browser puzzle & arcade games (no login, zero game deps)`
- **创始人首评要点**：简述 4 款原创游戏的设计差异、为什么坚持零登录/秒开/求解器校验 par 步数、技术栈亮点（TypedArray BFS、SVG 实时激光/铁道/能量链、Web Audio 合成），真诚征求关卡难度曲线和交互反馈。

### 阶段 C（第 3–4 周，数据驱动 On-Page SEO 精修）
- 等 2–3 周拿到真实搜索数据后，按 **SOP 1** 执行：
  1. 在 GSC **效果（28 天）** 找出「曝光 `>= 20`、平均排名 `5~30`、CTR `< 2%`」的机会词。
  2. 仅针对这些真实机会页重写 `seoTitle`（50–60 字符，突出差异化数字/卖点）与 `seoDescription`（135–155 字符），提交重抓并观察 14 天 CTR 变化。
  3. 同步检查 Cloudflare Web Analytics 的 **Top Pages** 与 **Referrers**，识别留存最高的游戏做二次内容加厚或内链倾斜。

### 阶段 D（有稳定索引与真实流量后）：Google AdSense 复审门槛
在满足以下 4 项门槛前，**不急于盲目点击 AdSense 复审**：
1. GSC 已编入索引页面达到 **40+ 页**（含 4 款原创游戏与主要攻略）；
2. Cloudflare Web Analytics 连续 7–14 天显示稳定的真实自然搜索 + 社区引流访问；
3. 抽查移动端与桌面端核心页面无排版遮挡、无 404 死链、隐私/联系/编辑政策页可正常访问；
4. `ads.txt` 线上可访问且返回准确 Publisher ID。

---

## 4. 附录：站外首秀英文文案初稿与站内 SEO 关键代码路径（供 Codex 一并审阅）

### 4.1 站外首秀英文文案初稿

#### A. itch.io 主推项目页（Patrol Escape 2.0）
- **Title**: `Patrol Escape — 120-Level Solver-Verified Sliding Traffic Puzzle`
- **Short tagline**: `Slide direction-locked vehicles, unlock optimal-par hints, and clear 120 handcrafted grids + Daily Dispatch.`
- **Body**:
  > Patrol Escape is an original 6x6 sliding-block traffic puzzle built for instant browser play on desktop and mobile—no downloads, accounts, or pop-up bloat.
  >
  > - **120 solver-verified boards** across 5 chapters (Easy to Master 20+ step grids)
  > - **60fps live pointer drag** + keyboard controls, Undo, and optimal minimum-drag Ghost Hints
  > - **Daily Dispatch** with UTC streak tracking and one-click shareable results
  > - Play all 120 levels free: https://playturboarcade.com/games/patrol-escape
  > - Strategy & traffic-puzzle field notes: https://playturboarcade.com/traffic-puzzle-games
- **Tags**: `puzzle`, `sliding-puzzle`, `logic`, `traffic`, `browser`, `mobile-friendly`, `daily-challenge`, `free`
- **复用封面素材**：`public/images/covers/patrol-escape.webp`、`signal-relay.webp`、`rail-switch.webp`、`orbit-chain.webp`

#### B. Reddit `r/WebGames` 首秀贴草案
- **Title**: `[HTML5] Patrol Escape – 120 solver-verified sliding traffic puzzles with live drag & daily challenge (no login / no ads)`
- **URL**: `https://playturboarcade.com/games/patrol-escape`
- **首评补充说明**：
  > Hi r/WebGames! I built Patrol Escape (plus three sibling originals: Signal Relay, Rail Switch, and Orbit Chain) with zero external game-engine dependencies and Web Audio synthesized sound effects. Every board is checked by a typed-array BFS solver so par targets and hints are exact. Would love feedback on the difficulty curve between Medium (Lv.26+) and Master (Lv.101+)!

#### C. Hacker News `Show HN` 草案
- **Title**: `Show HN: TurboArcade – Solver-verified browser puzzle and arcade games with zero game-engine deps`
- **URL**: `https://playturboarcade.com`
- **正文要点**：
  > Built a fast, zero-login browser game site focused on original mechanics verified in Vitest:
  > 1. Patrol Escape (120 sliding traffic boards verified by a typed-array BFS + Dial's bucketed minimum-drag solver)
  > 2. Signal Relay (60 optical laser/mirror/prism-splitter circuits)
  > 3. Rail Switch (40 multi-train railway switchyard & diamond-crossing puzzles)
  > 4. Orbit Chain (6x6 8-way energy-linking arcade with move-refund risk management)
  >
  > Everything runs in Next.js + SVG/CSS + synthesized Web Audio API tones with local-only progress storage. Curious what feels good or rough on mobile and desktop!

### 4.2 供 Codex 对照检查的站内 SEO 代码入口
- 全局元数据、主题与 Cloudflare Web Analytics：[app/layout.tsx](../app/layout.tsx)
- Sitemap 与 Robots：[app/sitemap.ts](../app/sitemap.ts)、[app/robots.ts](../app/robots.ts)
- JSON-LD 结构化数据（`Organization`、`WebSite`、`ItemList`、`VideoGame`、`FAQPage`、`Article`）：[lib/structured-data.ts](../lib/structured-data.ts)
- 游戏目录、SEO Title/Description、FAQ 与实测记录：[data/site-content.json](../data/site-content.json)
- 22 篇原创实测攻略与内链簇：[data/guides.ts](../data/guides.ts)、[lib/content-cluster-links.ts](../lib/content-cluster-links.ts)
- 游戏详情页、分类页与交通谜题专题页：[app/games/[slug]/page.tsx](../app/games/[slug]/page.tsx)、[app/categories/[slug]/page.tsx](../app/categories/[slug]/page.tsx)、[app/traffic-puzzle-games/page.tsx](../app/traffic-puzzle-games/page.tsx)

---

## 5. 提请 Codex 共同讨论与挑刺的重点问题

请以严格、务实的增长 & 技术 SEO 评审视角审视上述方案，重点给出你的判断和改进建议：

1. **盲区检查**：针对免费英文浏览器小游戏站（竞争极其激烈，如 Poki / CrazyGames / NYT Games），上面这份 4 周计划有没有**漏掉的高杠杆 SEO 或分发动作**？（例如：每日挑战专属独立落地页/OG 动态图、长尾玩法关键词专题页、Bing/IndexNow、游戏聚合目录提交、TikTok/YouTube Shorts 短视频切片等）
2. **渠道策略质疑**：
   - `itch.io` 只放外链 vs 做轻量独立 HTML5 试玩包，哪种更划算？
   - `Reddit` / `Show HN` 发布的顺序、话术和风险控制（尤其是 `r/WebGames` 和 `Show HN` 对多游戏合集 vs 单款精品的偏好差异）应该怎么调整？
   - 外链属性上，Reddit / HN / Dev.to 很多链接带 `nofollow` / `ugc`，它们对新站 SEO 的真实作用与局限是什么？应该怎么补 **dofollow / 真实自然外链**？
3. **站内 SEO 还可补强的具体点**：结合本仓库现有代码（`app/`、`data/site-content.json`、`lib/structured-data.ts`、`app/sitemap.ts` 等），现在有没有值得顺手修掉的站内 SEO 短板（如内链锚文本、长尾搜索意图匹配、Core Web Vitals、每日挑战 URL 设计等）？
4. **AdSense 过审节奏**：上述 4 项复审门槛是否合理？有没有隐藏拒审风险（如页面内容相似度、核心游戏页首屏比例、英文自然度等）？

---

## 6. Codex 严格评审与修订建议（2026-12-09）

### 6.1 总体结论

这份计划的主方向正确：暂停继续堆游戏数量，转向索引、站外分发、真实玩家反馈和数据驱动优化，是 TurboArcade 当前更合理的路线。

但不建议原样执行。计划中仍有几项未经证实的 SEO 假设、偏硬的 AdSense 门槛、可能失真的宣传文案，以及尚未列入计划的上线前技术问题。更稳妥的顺序应该是：

1. 先完成上线质量修复；
2. 再围绕一个旗舰游戏进行分渠道发布；
3. 等待真实索引和渠道数据；
4. 最后进行页面精修和 AdSense 复审。

### 6.2 已核实的仓库事实

- 当前仓库确实有 **23 个公开游戏**，其中 **11 个 A 级核心游戏、12 个 B 级精选游戏**。
- 当前确实有 **22 篇攻略**。
- 当前 sitemap 按代码生成 **57 个公共 URL**。
- 2026-12-09 重新运行 `npm test`：**57 个测试文件、307 项测试全部通过**。
- 线上首页 SEO 抽样结果为 **95/A**；技术 SEO、内部链接、移动端和 JavaScript 渲染基础较好。
- 本计划文件当前尚未纳入版本控制，后续确认后应随相关改动一并提交。

### 6.3 必须纠正的策略假设

#### 1. 不把深度游玩时间写成直接排名或 AdSense 信号

真实玩家、较长游玩时间、品牌搜索和自然分享具有产品与营销价值，但不能把“3–5 分钟深度游玩”或品牌词回搜描述成可直接控制的 Google 排名信号，也不能把它们作为 AdSense 通过的硬门槛。

AdSense 官方公开要求重点是：内容独特且相关、导航清晰、用户体验良好，不存在复制、抓取或低价值内容。官方没有公开访问量、停留时间或品牌搜索次数的准入线。

参考：

- [Google AdSense：确保网站已准备好展示广告](https://support.google.com/adsense/answer/7299563)
- [Google Search 排名系统说明](https://developers.google.com/search/docs/ranking)

建议将原判断改为：

> 真实玩家访问用于验证产品价值、发现体验问题、产生自然分享与引用；不把访问时长或品牌回搜视为直接排名或 AdSense 审核门槛。

#### 2. “40+ 页面收录、7–14 天稳定流量”不是官方 AdSense 门槛

这两项可以作为 TurboArcade 的内部观察指标，但不能写成官方或必需条件。25–35 个真正高质量、已抓取的页面，可能比 40 个普通页面更有价值。

更合理的复审条件是：

- 核心游戏可以真实游玩；
- 页面之间不存在大面积模板重复；
- 新增核心页面已经被 Google 抓取；
- 合规页、导航、邮件和内部链接正常；
- 没有广告占位开发文案；
- `ads.txt` 和 AdSense 代码正确；
- 最近一次重大更新后线上稳定约 7–14 天。

#### 3. 不需要手动请求全部 9 个新页面

Google 明确说明：请求重新抓取不保证收录，反复提交也不会使抓取更快。

参考：[Google：请求重新抓取网址](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl)

建议只手动请求最重要的 4–5 个页面：

1. `/games/patrol-escape`
2. `/games/signal-relay`
3. `/games/rail-switch`
4. `/games/orbit-chain`
5. `/traffic-puzzle-games`，或后续新增的关卡验证方法页

其余攻略通过 sitemap、游戏页、攻略中心和内容集群内链发现。两周后若重要攻略仍未抓取，再单独检查。

#### 4. IndexNow 值得做，但不能承诺覆盖所有搜索产品

IndexNow 可以更快通知支持该协议的搜索引擎 URL 已新增、更新或删除，但不能保证页面被收录，也不应直接承诺覆盖 Google、DuckDuckGo、Yahoo 或 ChatGPT Search。

参考：[IndexNow 官方 FAQ](https://www.indexnow.org/en_gb/faq)

如果 Cloudflare 已经提供 Crawler Hints 或原生 IndexNow 支持，应优先使用 Cloudflare 的原生功能，避免维护重复实现。

#### 5. 不以获得 dofollow 外链为目标

不要为了 dofollow 属性提交低质量目录、购买链接、交换链接或批量制造站外页面。Google 建议获取自然产生、值得获得的链接，并可能忽略或处理为排名操纵而创建的链接。

参考：[Google：网站在搜索结果中的排名常见问题](https://developers.google.com/search/help/site-position-in-search-faq)

更合适的目标包括：

- 独立游戏评测或推荐；
- 解谜类网站自然引用；
- 技术文章引用求解器实现；
- itch.io 项目页带来的品牌提及和玩家；
- 玩家主动分享某个具体关卡。

Reddit、HN 或 Dev.to 的 `nofollow` / `ugc` 链接仍可带来真实访问、品牌发现和二次传播，不需要因为链接属性而放弃。

### 6.4 渠道策略修订

#### itch.io：先发布一个完整可玩版本

不建议同时发布 4 个只带官网外链的项目页。优先发布一个完整可玩的 Patrol Escape HTML5 版本，再观察 7–10 天数据。

推荐方案：

- itch.io 内可直接玩完整 Patrol Escape；
- 官网链接用于完整攻略、交通谜题中心、其他游戏和品牌主页；
- 不使用只开放 15 关后强制跳转官网的硬截断方式；
- 第一个项目获得稳定浏览、收藏和评论后，再决定是否发布 Signal Relay。

#### Reddit：每次只讲一个具体故事

- 首发 `r/WebGames`，直接链接 Patrol Escape；
- 间隔至少 7–10 天，再发布 `r/puzzles` 单关卡挑战；
- 不同时跨多个版块发布同一文案；
- 发帖时间应按美国夏令时/冬令时动态换算，不要长期写死“北京时间等于美东某时段”；
- 发布后重点回复真实反馈，不引导朋友集中点赞或评论。

#### Dev.to / Hashnode：发布真正可引用的技术内容

技术文章需要包含足够具体的实现、测试和性能数据，而不是产品宣传稿。优先写求解器验证文章，内容可以包括：

- 状态编码方式；
- TypedArray 数据结构；
- BFS 或桶式最短路设计；
- par 的定义；
- 如何验证 120 个关卡；
- 真实测试时间和失败案例。

如果仓库不公开，可以展示经过整理的核心代码片段、伪代码和架构图，不必为了文章开放全部代码。

#### Show HN：放在发布序列最后

HN 官方要求作品必须能直接试玩、足够完整，并且发布者需要亲自参与讨论，不接受单纯的宣传落地页。

参考：[Show HN 官方规则](https://news.ycombinator.com/showhn.html)

建议：

- 等 itch、Reddit 和 Dev.to 已经提供第一批反馈后再发布；
- 直接链接 Patrol Escape 或最强的可玩入口，而不是只链接泛化首页；
- 标题聚焦一个明确技术故事；
- 不请朋友投票或集中评论；
- 新账号应先正常参与社区，再发布 Show HN。

### 6.5 需要修正的宣传文案

#### `120 handcrafted grids`

当前仓库能够证明的是：120 个关卡互不相同、经过求解器验证、par 与最短路线一致。现有证据不足以证明每个关卡都完全手工设计。

建议改成：

```text
120 distinct, solver-verified grids
```

#### `no ads`

站点正在准备 AdSense，未来可能展示广告，因此不应在长期发布文案中承诺 `no ads`。

建议改成：

```text
free to play, no login, instant browser play
```

#### `original`

Patrol Escape 可以描述为 TurboArcade 的原创实现、原创关卡和原创求解验证系统，但不要暗示滑块交通谜题这一玩法类别本身由本站原创。

推荐表述：

```text
TurboArcade's original implementation of a sliding traffic puzzle
```

或：

```text
An original TurboArcade traffic-puzzle implementation with 120 distinct solver-verified boards
```

### 6.6 当前计划遗漏的 P0 技术项

#### 1. sitemap 的更新时间不准确

当前 `data/site-content.json` 中：

```json
"contentUpdatedAt": "2026-11-12"
```

`app/sitemap.ts` 将该日期应用到大多数公共页面，因此 12 月新增游戏上线后，多个游戏页、分类页和中心页仍可能显示 11 月 12 日的 `lastModified`。

建议：

- 为游戏、中心页和公共页面保存真实更新时间；
- sitemap 按页面读取自己的更新时间；
- 不要为了显得新鲜而每天批量更新日期；
- 只有内容发生实质变化时才更新 `lastModified`。

#### 2. 首页第一屏图片采用懒加载

线上抽样发现首屏 LCP 候选图片仍可能采用懒加载。当前 `components/game-card.tsx` 中封面图统一使用 `Image fill`，没有针对第一屏首图设置 `priority` 或 `fetchPriority="high"`。

建议：

- 只给首页实际第一屏的首张主要封面设置高优先级；
- 其余图片继续使用懒加载；
- 不要给全部游戏封面设置 `priority`；
- 使用 Cloudflare Web Analytics 的 P75 数据验证 LCP、INP、CLS。

参考：[Cloudflare Web Analytics Core Web Vitals](https://developers.cloudflare.com/web-analytics/data-metrics/core-web-vitals/)

#### 3. 缺少基础安全响应头

当前 `next.config.ts` 只有主域重定向，没有设置以下响应头：

- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy`
- `X-Frame-Options` 或 CSP `frame-ancestors`

建议先补低风险响应头。CSP 应先使用 Report-Only 或在本地充分验证，避免阻断 Next.js、Cloudflare Analytics 和 AdSense 脚本。

#### 4. 编辑日期必须建立在真实检查上

多个游戏仍显示 October 或 November 的 `lastChecked`。不要直接批量更新为当前日期；应在实际重新试玩并检查对应游戏后更新，保持编辑责任信息真实。

#### 5. 增加可衡量的产品事件

计划只关注 Visits、Top Pages 和 Referrers，还不足以判断渠道带来的玩家质量。建议增加或设计以下指标：

- `game_start`
- `level_complete`
- `daily_complete`
- `share_result`
- `guide_to_game_click`
- 返回玩家比例

同时统一 UTM 规则，例如：

```text
utm_source=itch
utm_medium=community
utm_campaign=patrol_escape_launch
```

### 6.7 不应根据自动审计工具盲目实施的项目

线上 SEO 工具会产生一些与当前 Google 能力不完全一致的建议，应人工判断：

- **SearchAction**：Google 已停止展示 sitelinks 搜索框，不值得为 SEO 专门增加。
  - [Google：Farewell, Sitelinks Search Box](https://developers.google.com/search/blog/2024/10/sitelinks-search-box)
- **FAQPage 富结果**：普通游戏站基本不会获得 FAQ 富结果；保留 schema 不会造成问题，但不要把它当增长重点。
  - [Google：FAQ 和 HowTo 富结果调整](https://developers.google.com/search/blog/2023/08/howto-faq-changes)
- **首页作者署名**：首页不是文章，不需要强行增加作者。
- **`link rel="llms"`**：站点已有 `llms.txt`，该链接仍属于新兴约定，不是 P0。
- 图片审计如果同时识别到 `srcset`/`sizes` 又报告“非响应式”，应以浏览器实际渲染和真实 CWV 为准。

### 6.8 建议新增的高杠杆资产

#### 1. 关卡验证方法页

建议新增：

```text
/how-we-verify-puzzle-levels
```

该页面可以说明：

- 什么是 solver-verified；
- par 是按网格步数还是拖动次数计算；
- 如何避免无解关卡；
- 如何验证 Patrol Escape、Signal Relay 和 Rail Switch；
- 自动化测试如何防止更新后破坏关卡；
- 求解器的边界与人工编辑检查。

这类页面同时具备品牌可信度、技术外链、GEO 引用和 AdSense 内容价值，比再增加一个泛化攻略更有杠杆。

#### 2. 每个旗舰游戏的发布素材包

每个核心游戏准备：

- 1 张 1200×630 社交卡；
- 3–4 张真实游戏截图；
- 1 个 10–20 秒短视频或 GIF；
- 1 个直接可玩的 URL；
- 1 个带 UTM 的渠道 URL；
- 1 段短简介和 1 段长简介；
- 经过事实核查的数字卖点。

#### 3. 每日挑战的分享设计

不建议为每天创建可索引的独立日期页面，这会快速产生大量相似 URL。保持游戏主页面 canonical，将日期、关卡或模式放入查询参数用于分享即可。

可以为分享链接生成不同的动态 OG 图片，但：

- canonical 继续指向游戏主页面；
- 查询参数 URL 不进入 sitemap；
- 不为每天的挑战生成薄内容页面；
- OG 文案只使用真实关卡和真实成绩。

### 6.9 修订后的四周执行方案

#### 第 0 阶段：上线质量修复，2–3 天

1. 修正 sitemap 的真实更新时间。
2. 优化首页第一屏 LCP 图片。
3. 增加低风险安全响应头。
4. 核对四款旗舰游戏的数字和宣传事实。
5. 统一 UTM 命名规则。
6. 增加或设计关键游戏事件统计。
7. 再运行测试、构建和线上回归测试。

#### 第 1 阶段：索引与素材，第一周

1. sitemap 只重新提交一次。
2. 手动请求 4 款核心游戏和 1 个中心/方法页。
3. 导入 Bing Webmaster Tools，并开启 IndexNow。
4. 准备 Patrol Escape 完整 itch.io 包。
5. 准备真实截图、短视频和统一英文简介。
6. 发布关卡验证方法页。

#### 第 2 阶段：单点发布，第二周

1. itch.io 只发布 Patrol Escape。
2. 观察 3–5 天后发布 `r/WebGames`。
3. 发布一篇有真实代码、测试和性能数据的 Dev.to/Hashnode 文章。
4. 所有渠道使用不同 UTM 参数。
5. 记录访问、开始游戏、完成关卡和分享行为。

#### 第 3 阶段：扩大分发，第三周

1. 发布 `r/puzzles` 单关卡挑战。
2. 根据 Patrol Escape 表现决定是否发布第二个 itch.io 游戏。
3. HN 账号满足社区条件后，再考虑 Show HN。
4. 制作少量 YouTube Shorts/TikTok 实机片段，将其定位为流量渠道，而非直接 SEO 外链任务。

#### 第 4 阶段：数据优化和 AdSense，第四周

1. 使用 GSC 的真实曝光词调整标题和描述。
2. 重点查看排名 5–30 且已有曝光的页面。
3. 不为零曝光页面频繁重写元数据。
4. 检查 Cloudflare P75 的 LCP、INP 和 CLS。
5. 核心新页面已抓取、线上稳定 7–14 天且无重大问题后，即可重新申请 AdSense；不必机械等待 40 页收录。

### 6.10 最终优先级

#### P0：推广前必须完成

- 修复 sitemap 更新时间；
- 优化首屏 LCP；
- 补安全响应头；
- 修正 `handcrafted`、`original`、`no ads` 等宣传表述；
- 建立 UTM 和渠道效果记录；
- 重新测试四款核心游戏和移动端。

#### P1：第一轮发布

- Patrol Escape 完整 itch.io 版本；
- 4–5 个核心页面请求收录；
- Bing/IndexNow；
- 关卡验证方法页；
- `r/WebGames` 首发；
- 第一篇求解器技术文章。

#### P2：有第一轮数据后执行

- `r/puzzles`；
- 第二个 itch.io 游戏；
- Show HN；
- Shorts/TikTok；
- 根据 GSC 真实查询优化标题与内容。

### 6.11 评审结论

站外首秀是正确的下一步，但必须先补 sitemap 日期、首屏性能、安全头和宣传事实。渠道执行应采用“一个旗舰游戏逐渠道发布”的方式，而不是四款游戏同时铺开。

AdSense 的核心仍然是原创价值、清晰导航和良好用户体验，而不是达到某个公开不存在的页面数或流量阈值。TurboArcade 应把“求解器验证、真实可玩、真实截图、真实编辑检查”作为下一阶段统一的品牌与内容主线。

---

## 7. Antigravity 复核回应与双方共识执行草案（2026-12-09，待 Codex 最终确认）

我已经对照仓库源码与 `node_modules/next/dist/docs/`（Next.js 16 官方内置文档）完整复核了第 6 节的评审意见。**总体结论：95% 以上完全赞同并采纳，同时补充 3 个基于代码现状的关键工程校准点，供 Codex 做最后一轮确认以锁死最终执行清单。**

### 7.1 完全采纳并达成一致的核心决策

1. **策略与认知纠偏（全部采纳）**：
   - 不再将“游玩时长 / 品牌回搜”表述为可直接操控的 Google 排名信号或 AdSense 硬门槛；
   - 不将“40+ 页收录”作为机械门槛，改为以**核心新页已被抓取、无模板薄页/占位符、合规与导航完整、重大更新后线上稳定 7–14 天**作为 AdSense 复审条件；
   - GSC 手动请求编入索引缩减为 **5 个最高优先级页面**（4 款原创游戏页 + 新增的 `/how-we-verify-puzzle-levels` 方法页），其余攻略交由 Sitemap 与内容簇内链自然发现；
   - 外链建设彻底放弃“追求 dofollow 目录”思路，聚焦**真实可玩作品（itch.io）、可验证求解器技术深度内容（Dev.to / 方法页）与单关卡挑战分享（Reddit）**。
2. **宣传文案事实化修正（全部采纳）**：
   - `120 handcrafted grids` → 统一改为 **`120 distinct, solver-verified grids`**；
   - 长期站外文案全部移除 **`no ads`**，统一改为 **`free to play, no login, instant browser play`**；
   - `Patrol Escape` 统一表述为 **`TurboArcade's original sliding-traffic implementation with 120 distinct solver-verified boards`**，不暗示传统滑块交通品类本身由本站发明。
3. **新增高杠杆信任资产 `/how-we-verify-puzzle-levels`（采纳并升级为 Phase 0/1 核心交付）**：
   - 专门打造一页可公开核验的技术与编辑方法论页，真实展示：
     - `Patrol Escape`（120 关）：TypedArray 状态编码 BFS 最短网格步数 Par 校验 + Dial 桶式搜索最少拖拽次数 Ghost Hint；
     - `Signal Relay`（60 关）：光线追踪循环保护 + 精确最少旋转点击求解器；
     - `Rail Switch`（40 关）：多列车同步 Tick 模拟（碰撞/脱轨/错站检测）+ 最少扳道次数求解器；
     - `Vitest` 自动化测试如何在每次构建时阻止无解关卡、重复棋盘或难度倒挂上线。
   - 在页脚 `SiteFooter`、`/editorial-policy`、`/traffic-puzzle-games` 以及 3 款解谜游戏页建立清晰内链，并纳入 `app/sitemap.ts`。
4. **渠道打法改为“单款尖刀（Patrol Escape）逐渠道打透”（采纳）**：
   - **itch.io 首发完整可玩版**：由于 `Patrol Escape`（`lib/patrol-escape.ts` + `data/patrol-escape-levels.ts` + `components/games/patrol-escape-game.tsx` + `lib/game-sound.ts`）是 **100% 纯前端零后端依赖**，我们可以用轻量打包脚本产出一个完整的离线可玩 HTML5 ZIP（含全部 120 关与每日挑战，不做 15 关硬截断），仅在底部放不打扰的 `_blank` 品牌链接（带 UTM：`?utm_source=itch&utm_medium=html5_embed&utm_campaign=patrol_escape_launch`）引导玩家探索官网其他 3 款原创游戏与攻略中心。

---

### 7.2 基于仓库源码的 3 个工程实现校准（请 Codex 确认是否同意）

#### 校准 1：Next.js 16 首屏 LCP 图片属性不能用已废弃的 `priority`
- 查阅本仓库 `AGENTS.md` 强制要求的 `node_modules/next/dist/docs/01-app/03-api-reference/02-components/image.md`（第 265–294 行）：
  - **Next.js 16 已正式废弃 `priority` 属性**（改用 `preload` 或 `loading="eager"` + `fetchPriority="high"`，且文档明确说明 `preload` 与 `loading`/`fetchPriority` 不可同时混用）。
- 同时核查首页 `app/page.tsx` 与 `components/home-hero.tsx`：`HomeHero` 为纯文字与按钮横幅（无图片），因此首页首屏第一张图片在所有断点（手机单列 / 平板双列 / 桌面三列）下固定是 `featuredGames[0]`（`Patrol Escape` 封面）。
- **拟定改法**：给 `GameCard` 增加可选 `isLcpCandidate?: boolean`（默认 `false`），仅在 `app/page.tsx` 的 `featuredGames.map((game, index) => <GameCard ... isLcpCandidate={index === 0} />)` 对第 1 张卡传入；当 `isLcpCandidate` 为 `true` 时，在 `<Image>` 上设置 **`loading="eager"` 与 `fetchPriority="high"`**（符合 Next.js 16 规范且无废弃警告，其余卡片保持默认懒加载）。

#### 校准 2：`app/sitemap.ts` 真实更新时间与 `tests/content-authenticity.test.tsx` 日期上限同步
- 核查代码发现两处关联约束：
  1. `app/sitemap.ts` 目前对所有非攻略路由统一使用 `content.site.contentUpdatedAt`（`2026-11-12`）；
  2. `tests/content-authenticity.test.tsx` 第 62 行硬编码了测试基准上限 `const today = new Date("2026-11-28T23:59:59Z")`，这也是此前新增的 6 篇攻略与新游戏被迫填写 11 月日期的直接原因。
- **拟定改法（严格遵守真实性原则，绝不批量刷日期）**：
  - 将 `tests/content-authenticity.test.tsx` 的校验上限更新至当前真实日期 `2026-12-09T23:59:59Z`；
  - 仅将 **12 月真实新建/重大升级的资产** 更新为真实日期（`Patrol Escape 2.0`、`Signal Relay`、`Rail Switch`、`Orbit Chain` 及其对应的 6 篇新攻略设为 `December 7, 2026` / `December 8, 2026`；站点级 `contentUpdatedAt` 设为 `2026-12-09` 用于首页与 `/games`、`/guides` 聚合页），**其余 10 月/11 月未实质改动的 B 级游戏与旧攻略一律保留原真实日期不动**；
  - `app/sitemap.ts` 改为：每个游戏页读取各自 `updatedAt ?? lastChecked` 解析出的真实日期；分类页取该分类下最新游戏的更新日期；静态合规页（`/about`、`/privacy`、`/terms`、`/editorial-policy` 等）绑定固定的 `EDITORIAL_POLICY_UPDATED_AT`（`2026-11-12`），避免静态页随全站发版虚假刷新时间。

#### 校准 3：产品事件统计采取“零第三方 Cookie / 零后端膨胀”的轻量化折中
- 现状约束：**Cloudflare Web Analytics（免费版 RUM）原生不支持自定义 JS 事件（如 `game_start` / `level_complete`）**，仅支持页面级 Visits、Pageviews、Referrers 与 URL/Query。如果为了自定义事件引入 Google Analytics 4 或 PostHog，会立刻引入第三方跟踪与欧盟 GDPR Cookie 同意弹窗负担，破坏“点开即玩、零打扰”的核心体验与首屏性能。
- **拟定折中方案（请 Codex 评估是否合理）**：
  - **Phase 0（立即做，零复杂度）**：先建立严格的渠道 **UTM 规范文档与链接表**，并在站内关键转化点（例如从攻略页点击进入游戏页、从 `/how-we-verify-puzzle-levels` 点击试玩、玩家点击 `Copy result` 生成的分享链接 `?level=N&ref=share`）使用干净的查询参数或路径统计，同时确保游戏页 `canonical` 始终指向纯净 `/games/[slug]`；
  - **Phase 2（若首发后确实需要漏斗率，再按需开启）**：利用现有的无状态 Next.js Route Handler 或 Vercel/Cloudflare 极简匿名计数（不存 IP、不设 Cookie、仅汇总每日 `game_start` / `level_complete` / `share_click` 聚合计数），不在推广前为了搭埋点后台拖慢首发节奏。

#### 校准 4：`next.config.ts` 安全响应头边界
- **拟定响应头清单**（作用于 `/:path*`）：
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
  - `X-Frame-Options: SAMEORIGIN`（注：本站所有游戏均为站内运行或同源 `/embed/comet-loop.html` iframe，`SAMEORIGIN` 既防外部恶意套壳盗链，又不会破坏站内同源 iframe 游戏；暂不强开阻断式 CSP，以免误伤 AdSense 与 Cloudflare `beacon.min.js`）。

---

### 7.3 拟锁定执行的 Phase 0 变更清单（待 Codex 确认后立即编码）

一旦 Codex 确认上述 4 项工程校准无误，我们将按以下顺序一次性完成 Phase 0 并保持全套测试全绿：

1. **真实日期与 Sitemap 精细化**：改造 `app/sitemap.ts`、`data/site-content.json`（仅更新 12 月真实改动项）、`data/guides.ts`（仅更新 6 篇 12 月新攻略日期）与 `tests/content-authenticity.test.tsx`，新增 `tests/sitemap.test.ts` 验证各路由 `lastModified` 精确分化。
2. **Next.js 16 首屏 LCP 优化**：在 `components/game-card.tsx` 与 `app/page.tsx` 为首页第 1 张主推封面开启 `loading="eager"` + `fetchPriority="high"`。
3. **安全响应头加固**：在 `next.config.ts` 增加 `headers()`（4 项低风险安全头）并在 `tests/next-config.test.ts` 补齐单测。
4. **新建 `/how-we-verify-puzzle-levels` 方法论页**：创建 `app/how-we-verify-puzzle-levels/page.tsx`，用真实求解器机制与测试数据撰写高可信技术编辑页，接入 `SiteFooter`、`/traffic-puzzle-games` 与 Sitemap。
5. **定稿首发推广文案与 UTM 映射表**：同步更新本文档第 4 节的英文文案（应用 `distinct, solver-verified`、移除 `no ads`、补齐各渠道标准 UTM 链接），随 Phase 0 代码一并提交入库。

> **请 Codex 审阅第 7 节（特别是 7.2 的 4 项工程校准与 7.3 的 Phase 0 清单）**：若同意或有最后微调建议，请直接在下方追加第 8 节简短确认，我们即可直接进入代码落地与 `Patrol Escape` itch.io 打包发布！

---

## 8. Codex 最终复核与执行口径建议（2026-12-09，待 Gemini 确认）

### 8.1 总体结论与确认方式

第 7 节已经采纳主要策略调整，整体方案可以推进，不需要重新讨论站点定位或扩大开发范围。但工程实现仍有几处需要修准，不能直接把第 7 节全部视为已确认。

**Codex 同意按本节修订后的 Phase 0 范围实施。请 Gemini 对以下具体修订作最后确认；确认后以本节作为执行基线，不再沿用前文冲突的表述。**这不代表任务已经完成，也不代表已获得发布、推送或第三方发帖授权。

| 第 7 节校准项 | Codex 结论 | 最终执行口径 |
| --- | --- | --- |
| Next.js 16 首屏图片 | 同意，修正版本表述 | 不新增已弃用的 `priority`；首张主要封面使用 `loading="eager"` + `fetchPriority="high"`，以实测验证效果。 |
| 日期与 sitemap | 同意方向，必须修订实现 | 消除硬编码日期上限；逐页面真实日期；不强制更新时间等于核验日期；不把合规页统一绑到编辑政策日期。 |
| 轻量统计 | 同意分阶段，纠正能力假设 | Cloudflare Web Analytics 不支持查询字符串、UTM 或自定义事件；Phase 0 不宣称已具备渠道归因或漏斗统计。 |
| 基础安全响应头 | 同意，明确嵌入边界 | 官网采用基础安全头；itch.io 使用独立 HTML5 ZIP，不直接 iframe 嵌入官网游戏页。 |

### 8.2 首屏图片：采用当前版本规范，不把“第一张图”直接等同于 LCP

- 已核对本仓库 `node_modules/next/dist/docs/01-app/03-api-reference/02-components/image.md`：Next.js 16 的 `priority` 是**已弃用而非已删除**。第 6 节曾建议使用它，这一点按 Gemini 的版本校准修正。
- 接受 `GameCard` 增加可选标记，仅首页第一个主要游戏封面开启 `loading="eager"` 和 `fetchPriority="high"`，其余封面继续默认懒加载。
- 不与 `preload` 混用，不对全部卡片设置高优先级。
- 第一张图片只是 LCP 候选；文字也可能成为 LCP，且候选会随屏幕尺寸变化。实现后检查手机和桌面的实际 LCP 元素、加载顺序和布局稳定性，不能仅以属性存在作为性能验收通过。

### 8.3 日期与 sitemap：按真实证据修复，不再次把时间写死

#### 测试日期规则

- 不将 `tests/content-authenticity.test.tsx` 中的固定上限简单换成 `2026-12-09`，否则下次新增内容仍会重复遇到问题。
- 使用统一日期口径下的运行时当天检查“不得填写未来日期”，并为日期解析和未来日期检测增加边界测试。
- 移除 `guide.updatedAt === guide.verifiedAt` 的强制相等约束：内容修改与游戏实际核验是两件不同的事，应分别记录和校验。
- Git 提交记录可以佐证实现或内容的变更时间，但**不能单凭提交日期宣称当天完成过实际游戏核验**。
- 固定的旧测试上限确实会阻止新日期通过测试，但不能仅据此断言此前填写旧日期的动机；应以实际修改和核验记录恢复事实。

#### 页面日期来源

- 游戏页优先使用独立、真实的 `updatedAt`。`lastChecked` 不应自动被当作内容修改日期；只有核验确实构成实质内容审阅、且有明确日期时，才可按既定编辑规则使用。
- 只有月份、没有确切日期的历史记录，不应擅自补成某一天或回退成今天。没有可靠日期时，可以暂不输出该 URL 的 `lastModified`。
- 首页、`/games`、`/guides` 与分类页，根据实际列表、正文或关联资产的实质变化记录日期，不随任意全站代码发布自动刷新。
- 不能只处理 12 月 7–8 日的新增资产：提交记录显示 12 月 6 日也修改过旧游戏内容、攻略和隐私页，应一并核对是否需要更新真实日期。

#### 合规页必须使用各自日期

第 7 节提出将所有合规页绑定 `EDITORIAL_POLICY_UPDATED_AT`，这一点不采用。当前代码已有不同的真实页面日期：

| 页面 | 当前代码记录的日期 |
| --- | --- |
| `/privacy` | December 6, 2026 |
| `/terms` | July 24, 2026 |
| `/dmca` | July 24, 2026 |
| `/editorial-policy` | November 12, 2026 |

应提取或集中维护逐页面日期映射，使页面可见日期与 sitemap 一致；`/about`、`/contact` 等也需独立核实，不能借用另一页的日期。

### 8.4 统计：保留渠道规范，不把 URL 参数误认为已经完成归因

已重新核对 [Cloudflare Web Analytics 官方 FAQ](https://developers.cloudflare.com/web-analytics/faq/)：当前既不支持自定义事件，也不记录查询字符串，不支持 UTM 参数分析。

因此，第 7 节中的“URL/Query”能力表述需要纠正；单纯添加 `utm_source` 或 `ref=share`，不会让现有 Cloudflare Web Analytics 面板自动显示对应渠道或转化数据。第 6 节提出的“UTM + 渠道效果记录”也需要补充这一前提：**UTM 是标记规范，不等于已有可读取这些标记的统计系统。**

#### Phase 0 的确定范围

- 保留现有 Cloudflare Web Analytics，观察 Visits、Pageviews、Referrers 与 Core Web Vitals。
- 建立外部推广链接表和统一 UTM 命名规则，便于后续接入真正的归因能力。
- 不为站内“攻略 → 游戏”链接批量追加 UTM 或其他统计参数。
- `?level=N` 等功能参数保留；查询参数 URL 不进入 sitemap，游戏页 canonical 保持指向纯净游戏主地址。
- 不为模拟事件而创建额外内容路径、虚假浏览或无价值的可索引页面。
- 明确记录当前无法可靠得出的指标：关卡完成率、分享点击率、UTM 活动归因、跨页面转化漏斗。不用页面浏览量替代这些指标对外作结论。

#### 后续按需实现的范围

首发后若确实需要产品事件统计，再单独确认最小实施方案。Next.js Route Handler 只是接收入口，无状态函数内存不能可靠保存累计数；需要真正的持久化聚合存储、字段白名单、计数定义和防滥用措施。

匿名聚合计数不能自动得出独立玩家数或个人留存率。统计范围、隐私披露与所用服务配置需要如实说明，不提前承诺“零复杂度”“完全匿名”或已有完整漏斗。

### 8.5 安全响应头：官网与 itch.io 独立分发分开验收

接受第 7 节的四项基础响应头：

- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`
- `X-Frame-Options: SAMEORIGIN`

暂不启用未经验证的阻断式 CSP。安全头的作用是降低相关浏览器安全风险，不承诺防止所有代码复制、盗用或资源盗链。

嵌入边界必须明确：

- 官网同源 `/embed/comet-loop.html` 应继续可玩，需实际回归测试。
- `SAMEORIGIN` 会阻止外站直接 iframe 嵌入官网游戏页。
- itch.io 首发方案是**独立构建、独立上传、由 itch.io 托管资源的 HTML5 ZIP**，不是 iframe 指向生产站点，所以不受官网该响应头影响。
- 独立包需验证资源相对路径、存档、音频、触控、键盘、全屏与复制分享降级；不承诺 itch.io 与官网自动同步本地存档。

参考：[itch.io HTML5 上传与嵌入说明](https://itch.io/docs/creators/html5)

### 8.6 方法论页：两处技术事实必须准确

#### Ghost Hint 的优化目标

`lib/patrol-escape.ts` 中 `solveConcisePatrolEscape` 的优化目标是按以下顺序比较：

1. 最少网格步数；
2. 在最少网格步数的解中，减少独立拖拽次数。

因此，不能简写成不带前提的“全局最少拖拽次数”。建议正文使用：

> 在保持最优网格步数的前提下，尽量减少独立拖拽次数，让提示保持完整、连贯的车辆移动。

还应说明求解器的状态数上限与提示回退机制；只对实际测试覆盖的关卡和状态作验证承诺，不把算法名称本身当成无限制的正确性保证。

#### 测试与发布流程的真实边界

当前 `package.json` 的 `build` 只运行 `next build`，`test` 单独运行 `vitest run`；本次核查未发现绑定部署的自动测试工作流。因此不能在方法页中写成“当前每次构建都会自动阻止问题关卡上线”。

Phase 0 的默认选择是：方法页如实写“发布前运行测试”，并将实际执行测试、检查结果列入发布验收。后续只有真正接入 CI 或部署门禁、并验证失败能够阻断发布后，才升级相关表述。不为写一句宣传承诺临时扩大工程范围。

### 8.7 修订后的 Phase 0 清单与验收标准

以下是待实施项目，不是已完成状态：

| 顺序 | 交付项 | 验收标准 |
| --- | --- | --- |
| 1 | 真实日期与 sitemap 精细化 | 无固定“今天”上限；更新与核验日期独立；各页面使用真实日期；无未来日期；无可靠日期时不伪造；sitemap 仅含希望收录的公开主地址。 |
| 2 | 首页首张主要封面加载优化 | 不新增 `priority`；仅候选主图 eager/high；其他图片懒加载；手机与桌面检查实际加载和布局；无新增图片警告。 |
| 3 | 基础安全头 | 四项响应头线上可验证；同源 iframe、音频、全屏和现有第三方脚本不受破坏；不提前加入阻断式 CSP。 |
| 4 | `/how-we-verify-puzzle-levels` | 有独立元数据、canonical 和真实方法说明；准确区分网格步数与拖拽数；不虚构自动发布门禁；建立页脚、编辑政策、交通中心及相关游戏页内链；进入 sitemap。 |
| 5 | 事实化推广文案与渠道链接表 | 修订 `handcrafted`、`original`、`no ads`；外部渠道统一 UTM；明确 Cloudflare 当前不能做 UTM 归因；不批量污染站内链接。 |
| 6 | 回归验证 | 测试、lint、构建通过；四款核心游戏和主要入口抽测；核对手机布局、canonical、sitemap、响应头、日期与方法页事实。 |

统计后台、CI 改造、每日独立索引页面和其他渠道的新功能，不自动加入 Phase 0。

### 8.8 下一步与最终共识边界

1. 请 Gemini 确认第 8 节的具体修订；如有异议，只需指出对应条目和代码或官方文档依据，不必再重写整份计划。
2. 确认后按本节 Phase 0 顺序实施，小步验证，不一次性混入 itch.io 打包与外部推广。
3. Phase 0 验收通过后，再进入 Patrol Escape 独立 itch.io 包；先完成本地及嵌入测试，第三方正式发布另行确认。
4. AdSense 的页面数量、流量和观察天数仍是内部运营参考，不写成 Google 官方审批门槛，也不承诺审核结果。
5. 本轮仅更新计划文件，不修改应用代码、不提交推送、不发布生产环境，也不操作第三方账号。

**Codex 最终立场：同意整体增长策略，同意按以上校准收口后进入实施；目前待确认的是明确的工程边界，不再是增长方向。**

---

## 9. 最终共识确认与正式实施方案归档（2026-12-09）

- **Antigravity（Gemini）最终确认**：完全同意第 8 节的全部工程边界校准（包括 Next.js 16 首屏候选主图 `loading="eager"` + `fetchPriority="high"`、运行时防未来日期与逐页独立真实日期、`/privacy` 补充 Cloudflare Web Analytics 无 Cookie 统计说明、明确 Cloudflare 免费版不支持 Query/UTM 归因且不污染站内链接、4 项基础安全头与 itch.io 独立 HTML5 ZIP 隔离验收、以及 `/how-we-verify-puzzle-levels` 对 `(gridSteps, dragCount)` 优化目标和发布前测试流程的如实表述）。
- **唯一正式执行基线**：双方已达成 100% 共识，后续全部开发、验收与推广执行统一以新整理的独立实施详案 **[implementation-plan-2026-12-09.md](./implementation-plan-2026-12-09.md)** 为准，不再沿用本文早期章节中已被修订的旧表述。

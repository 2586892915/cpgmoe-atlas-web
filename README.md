# CPGMoE Atlas — Phase 1 pilot

一个可交互的学术数据门户，用于探索 **predicted**、panel-based、single-cell DNA methylation。首页是深色粒子入口与可旋转的 3D 染色体，向内页过渡为浅色科研数据门户。默认 `pilot_predicted` 模式读取 3M-cell Full-S3 预实验的聚合结果。

> 重要边界：本仓库不读取原始人类 scRNA 文件，不运行 CPGMoE 推理，不生成甲基化图谱。网站只读取离线聚合的预测值；全量 profile 通过 HTTP Range 从 GitHub release 读取。所有 `predicted_beta` 都不是实测甲基化。

## Phase 1 预实验（当前默认模式）

站点默认以 **pilot_predicted** 模式运行，查询真实的 3M-cell Full-S3 预实验聚合结果：

| 项 | 值 |
| --- | --- |
| 预实验细胞 | 3,000,000（组内覆盖 2,933,703） |
| tissue × cell-type 组 | 2,093（其中 564 组为高置信：≥100 cells / ≥3 donors / ≥2 studies） |
| 检索覆盖 | 全部 485,403 个 probe（注释 + 全局统计） |
| 全量组级 β | 569 细胞类型 / 207 组织 / 16 器官系统 / 2,093 tissue × cell-type 组 × 485,403 CpG（GitHub release `pilot-full450k-v1`） |
| 候选切片 | 512 个高变 CpG，用于热图与表格下载 |
| 聚合方式 | 每个单细胞预测值的组内均值 |
| 版本 | `pilot_3m_20261024` |

- 新增页面：`/groups`、`/groups/[id]`；`/atlas` 改为全量 Pan-tissue Atlas；`/browser`、`/compare` 接入 pilot 数据。
- 新增接口：`/api/v1/pilot/{release,search,cpgs/[id],groups,groups/[id],heatmap,compare,atlas}`。
- 回到 Phase 0 演示：构建时设置 `NEXT_PUBLIC_ATLAS_MODE=synthetic_demo`。
- 数据来源、checkpoint sha256、覆盖边界见 `docs/PILOT_RELEASE.md`。

> 预实验 ≠ 正式 Atlas。网站只提供聚合后的预测 β；逐细胞预测、原始 RNA、donor 级数据均不上线。

## 快速开始

环境：Node.js 18.18+（本机验证为 Node 24.16.0）、npm 11+。

```bash
npm install
npm run dev
```

打开 http://localhost:3000。

生产构建与本地预览：

```bash
npm run build
npm run start
```

质量检查：

```bash
npm run lint
npm test          # 52 个 Vitest 测试
npm run qa:ui     # 需要先运行 npm run dev；使用本机 Edge 生成截图
```

## 页面

| 路由 | 说明 |
| --- | --- |
| `/` | 首页：全局搜索、工具入口、审计占位指标、模型与证据边界 |
| `/datasets` | Phase 0 合成数据集表；pilot 模式下重定向到 `/tissues` |
| `/datasets/[id]` | Phase 0 详情页；pilot 模式下重定向到 `/tissues` |
| `/atlas` | 全量 Pan-tissue Atlas：染色体圆环选择 + 16 器官热图，485,403 CpG，可缩放到单个 CpG |
| `/spatial` | 空间甲基化：DLPFC、乳腺、GBM、心梗对照/缺血五张 V4 逐 spot 预测图，支持缩放、悬停和点选 |
| `/browser` | Gene / CpG probe / GRCh38 region 查询、基因示意、分布图、基因组轨道占位 |
| `/compare` | 两组切换、群体均值、Δ 热图、无推断统计的边界声明 |
| `/groups` | 兼容入口：重定向到 `/tissues`（组织优先） |
| `/groups/[id]` | 单组详情：支持度、全 485,403 CpG 的 top 30、跳转 Browser/Compare |
| `/tissues` | 组织目录：搜索、器官筛选、组数/细胞数 |
| `/tissues/[id]` | 组织详情：细胞类型构成、支持度、组织级 CpG 偏移 |
| `/cell-types/[id]` | 细胞类型详情：支持度 + 全量面板上 top 40 预测偏移 CpG |
| `/downloads` | pilot 表格、四级全量 profile release、字段字典、API 契约 |
| `/methods` | 方法、语义、评估边界、坐标约定、生命周期与治理 |
| `/about` | 定位、数据政策、引用与联系方式占位 |
| `/not-found`、`error.tsx`、`loading.tsx` | 404、路由错误和加载状态 |

## 首页 Hero

- 参考 Guomics（guomics.com）的入口语言：深蓝全屏、居中大标题、左上 logo 组、顶部中央标语、右上搜索与全屏菜单；不复制其粒子球，而是换成染色体主体。
- 主体由两条姐妹染色单体组成：约 14k 蓝色/白蓝粒子壳、暖色核心粒子、着丝粒处的黏连桥、半透明膜、内部双螺旋纤维和 Bloom 光晕。
- 鼠标靠近时粒子会被推开，形成可交互的“拨开染色体”效果；滚动时镜头绕行、标题淡出，进入下方数据平台。
- 使用 `three` + `EffectComposer` + `UnrealBloomPass`（来自 `three/examples/jsm`），通过 `next/dynamic` 延迟加载，不进入首页首屏初始 JS。
- `prefers-reduced-motion` 或 WebGL 不可用时，切换为同构图的静态 2D 粒子染色体封面。
- 页面在 1440 / 1024 / 390 三种视口检查；动画参数保持慢速，避免游戏化闪烁。

## 首页内容区

浅色部分参考 CELLxGENE、Arc Institute 与 Human Cell Atlas 的编辑式数据门户语言：

- 大字号衬线标题 + 正文 sans，减少等宽卡片堆叠。
- 左侧资源介绍与搜索，右侧是四个工具的编号索引。
- 资源范围指标：450K 面板、12 个合成数据集、审计中的人类细胞数 `—`。
- Featured datasets 以数据表而不是卡片展示，直接连到数据集详情。
- 三张可交互界面预览、Release state 列表、模型事实表和最终深色 CTA。

## API

所有响应包含 `data_mode: "synthetic_demo"`，并带 `X-Data-Mode` 响应头。

| 方法 | 端点 | 说明 |
| --- | --- | --- |
| GET | `/api/v1/status` | 审计中状态；production counts 为 `null` |
| GET | `/api/v1/datasets` | `search`、重复 `tissue`/`disease`/`assay`、`cursor`、`limit` |
| GET | `/api/v1/datasets/{id}` | 数据集详情；未知 ID 返回 404 |
| GET | `/api/v1/cpgs?query=&assembly=GRCh38` | gene / probe / region 查询 |
| GET | `/api/v1/groups` | 按 dataset/tissue/cell_type 聚合的合成组均值 |
| GET | `/api/v1/models` | CPGMoE metadata；`checkpoint_hash` 为 `null` |
| GET | `/api/v1/schema` | 字段字典与坐标约定 |
| POST | `/api/v1/preview/predictions` | 合成预测预览；`checkpoint_loaded: false` |
| GET | `/api/v1/pilot/release` | 预实验版本、计数、checkpoint 来源 |
| GET | `/api/v1/pilot/search?q=` | gene / probe / GRCh38 区间 / group 检索 |
| GET | `/api/v1/pilot/cpgs/{id}` | CpG 注释、分布统计、top groups |
| GET | `/api/v1/pilot/cpgs/{id}/profiles?level=` | 四级全量 profile（`celltype` / `tissue_celltype` / `tissue` / `organ`） |
| GET | `/api/v1/pilot/groups` | 组列表（`q`、`tissue`、`cell_type`、`organ_system`、`high_confidence`） |
| GET | `/api/v1/pilot/groups/{id}` | 组详情 + 全量 top CpGs |
| GET | `/api/v1/pilot/heatmap` | 器官系统 / top groups 的 512-CpG 矩阵 |
| GET | `/api/v1/pilot/atlas` | 全量器官热图（`mode=overview`、`chr=`、`start/end`、`q=`） |
| POST | `/api/v1/pilot/compare` | `{ group_a, group_b, cpg_ids[] }` → Δβ，`statistical_tests: unavailable` |
| POST | `/api/v1/preview/compare` | 合成 Δ 预览；`statistical_tests: "unavailable_in_demo"` |

完整参数、状态码和示例见 [docs/API_CONTRACT.md](docs/API_CONTRACT.md)。

## 代码结构

```text
src/
├── app/                     # Next.js App Router 页面与 API
├── components/              # 导航、图表、表格、状态组件
├── lib/
│   ├── atlas-provider.ts    # AtlasDataProvider 接口 + Synthetic 实现
│   ├── schemas.ts           # Zod 运行时 schema
│   ├── coordinate-utils.ts  # 0-based half-open ↔ 1-based inclusive
│   ├── api.ts               # 统一响应/错误/limit 处理
│   ├── colors.ts            # Viridis 与分类色
│   └── data-mode.ts         # 单一数据模式来源
└── mock/
    ├── datasets.ts          # 12 条 DEMO_ 数据集
    ├── cells.ts             # 360 个确定性合成细胞
    └── methylation.ts       # 14 条 CpG 记录、11 个 demo gene、聚合工具
tests/                       # 坐标、provider、API 路由测试
scripts/ui-qa.cjs            # Edge + Puppeteer 截图/交互验收
docs/                        # 契约、状态模型、接入计划、限制
screenshots/                 # 1440 / 1024 / 390 截图
```

## Mock 数据

- 12 个 `DEMO_*` 数据集，`source = Synthetic demo`，细胞数和 QC 均为 illustrative 占位。
- 360 个合成细胞（每个数据集 30 个），确定性 PRNG，可重复渲染。
- 14 条 CpG 记录：12 条 `synthetic_window`（`cgDEMO0001`–`cgDEMO0012`），2 条 `annotation_withheld`（`cg00000029`、`cg00000030`）。
- 11 个 demo gene（TP53、EGFR、CDKN2A 等），坐标为 **illustrative demo window**，不是 curated transcript annotation。
- 所有预测值都是合成值；可信的真实值必须来自审计后的 provider。

## 设计说明

- 浅色 white/slate，主色 `#156E86`，RNA `#158F80`，DNA `#5065A8`。
- 甲基化连续色使用 Viridis；Δ 使用蓝–白–赭色发散色。没有红绿高低编码。
- 顶部固定细导航；桌面左侧轻量 filter，移动端变 drawer。
- 每个图表实现 `loading / empty / error / demo` 四种状态，可通过图表头部的 `State` 选择器检查。
- 所有预测值、组比较和 API preview 都带 `Synthetic demo` 标记。

## 截图

代表性截图（完整列表见 [UI_QA.md](UI_QA.md)）：

| 页面 | 桌面 1440 | 移动 390 |
| --- | --- | --- |
| Home Hero | `screenshots/home-hero-1440.png` | `screenshots/home-hero-390.png` |
| Home（reduced motion） | `screenshots/home-reduced-1440.png` | — |
| Datasets | `screenshots/datasets-1440.png` | `screenshots/datasets-390.png` |
| Dataset detail | `screenshots/dataset-detail-1440.png` | — |
| Cell Atlas | `screenshots/atlas-1440.png` | `screenshots/atlas-390.png` |
| Gene & CpG | `screenshots/browser-tp53-1440.png` | `screenshots/browser-390.png` |
| Compare | `screenshots/compare-1440.png` | `screenshots/compare-390.png` |
| Downloads | `screenshots/downloads-1440.png` | `screenshots/downloads-390.png` |
| Methods | `screenshots/methods-1440.png` | — |
| About | `screenshots/about-1440.png` | — |

## 明确不可用的功能

- 真实数据浏览、真实细胞计数、真实 QC、真实 license 判定。
- CPGMoE 推理、checkpoint 加载、embedding 生成。
- 下载生产 TSV/Parquet、批量 cell×CpG 矩阵。
- p-values、FDR、DMR 调用、临床或因果解释。
- 账号、上传、GPU 触发、生产数据库。

## 文档

- [REPO_AUDIT.md](REPO_AUDIT.md)：环境与仓库审计
- [UI_QA.md](UI_QA.md)：截图、交互、状态与残留问题
- [docs/API_CONTRACT.md](docs/API_CONTRACT.md)
- [docs/DATA_STATE_MODEL.md](docs/DATA_STATE_MODEL.md)
- [docs/INTEGRATION_PLAN.md](docs/INTEGRATION_PLAN.md)
- [docs/DATASET_MASTER_CONTRACT.md](docs/DATASET_MASTER_CONTRACT.md)
- [docs/LIMITATIONS.md](docs/LIMITATIONS.md)

## 许可与引用

仅用于研究与界面原型评估。页面中的引用、联系方式和机构标识均为占位；没有声明任何真实论文 DOI、发表状态或机构隶属关系。

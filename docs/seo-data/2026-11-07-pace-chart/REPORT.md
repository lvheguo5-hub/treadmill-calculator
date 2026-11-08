# Treadmill Pace Conversion Chart — 交接报告

日期：2026-11-07。实现完成，留在工作区供 Claude 复核；未 commit、push 或部署。

## 页面与 SEO 意图

- 新页路径：`/treadmill-pace-conversion-chart/`。
- 预期生产 URL：`https://treadmilllab.com/treadmill-pace-conversion-chart`（本次未上线或验证线上状态）。
- canonical 沿用项目无尾斜杠约定，域名由既有 `NEXT_PUBLIC_SITE_URL` 配置控制。
- Title：`Treadmill Pace Conversion Chart: MPH & km/h`；H1：`Treadmill Pace Conversion Chart`。
- 原计算器 title/H1 仍为 `Treadmill Pace Calculator`，保留原 mph 小表，仅新增完整表链接；新页链接回计算器。
- 新页无计算器、输入框或表单，包含读表说明、速度与配速关系、坡度说明及显示速度与户外配速差异。
- 首页工具卡与主导航加入新页；sitemap 自动通过 `productRoutes` 收录。页脚现有约定仅列信任与政策页，因此未改页脚。
- 未增加可选 FAQ 或 FAQ 结构化数据。现有项目未发现 FAQPage 实现。
- 需求所附搜索量与 KD 为哥飞工具输出，本次未独立核实，也未写入公开页面。

## 修改文件

| 文件 | 变化 |
| --- | --- |
| `app/treadmill-pace-conversion-chart/page.tsx` | 新增静态页、两张生成表格和独立 SEO 元数据 |
| `app/treadmill-pace-calculator/page.tsx` | 在既有小表旁增加完整表链接 |
| `app/page.tsx` | 首页新增对照表工具卡 |
| `lib/site.ts` | 统一产品路由加入新页，供导航和 sitemap 使用 |
| `scripts/verify-static-output.mjs` | sitemap 页面总数从 9 更新为 10 |
| `tests/pace-chart.test.tsx` | 新增实际 HTML 表格、数值、无输入框、元数据与内链测试 |
| `tests/static-output-verifier.test.mjs` | 静态验证夹具加入新路由，数量更新为 10 |
| `tests/treadmill-site-contract.test.mjs` | sitemap 数量断言更新为 10 |
| `docs/seo-data/2026-11-07-pace-chart/REPORT.md` | 本报告 |

`app/sitemap.ts` 无需修改，沿用其读取统一路由数组的实现。未新增依赖或写入凭据；未修改 `docs/backlinks/` 或 `docs/seo-data/` 已有文件，包括本目录已有 TASK.md 和 codex.log。

## 表格与数值

- 主表：1.0–12.0 mph，每 0.1 mph 一行，共 **111 行数据**。
- 公制表：5–20 km/h，每 1 km/h 一行，共 **16 行数据**。
- 配速全部调用现有 `paceFromSpeed`，按最近整数秒四舍五入；速度转换沿用精确比例 1 mile = 1.609344 km，显示一位小数。配速计算基于原始速度，不基于显示后取整的速度。
- 表头和行头含 scope；复用可横向滚动表格样式，滚动区域可键盘聚焦；页面提供两表跳转链接。

| 原始速度 | 换算速度（显示） | 每英里配速 | 每公里配速 |
| --- | --- | --- | --- |
| 1.0 mph | 1.6 km/h | 60:00 | 37:17 |
| 6.0 mph | 9.7 km/h | 10:00 | 6:13 |
| 7.0 mph | 11.3 km/h | 8:34 | 5:20 |
| 12.0 mph | 19.3 km/h | 5:00 | 3:06 |
| 10.0 km/h | 6.2 mph | 9:39 | 6:00 |
| 20.0 km/h | 12.4 mph | 4:50 | 3:00 |

## 验证结果

1. 先写 `tests/pace-chart.test.tsx`，实现前运行失败，原因是新页面模块尚不存在（ERR_MODULE_NOT_FOUND）。
2. 实现后首次完整验证遇到测试直接渲染 Next Image 的原生 Node 兼容问题；导航测试改为核对统一路由与 Header 的路由映射，新页面本身仍使用实际 HTML 渲染测试。
3. 最终 `npm run verify` **退出码 0**：typecheck、lint、test、build、verify:static 全部通过；**75 tests / 75 pass / 0 fail**。
4. 静态导出验证通过 **10 个页面**的唯一元数据、canonical 与 sitemap 一致性、默认 noindex、品牌资源及安全响应头配置；未改变索引开关或部署配置。
5. 额外回读新页导出 HTML，确认标题、H1、canonical、111/16 行数据及无输入框/表单；`git diff --check` 通过。

验证仅覆盖本地构建及导出结果；未做线上验证或浏览器视觉验收。下一步由 Claude 复核后按用户安排提交部署。

# TASK：TreadmillLab 新建配速对照表页（哥飞建议，dazhi 已批准）

仓库：/Users/dazhilv/Downloads/web出海工作区/treadmill-calculator（Next.js 静态导出）。先读 README.md、app/treadmill-pace-calculator/、lib/、tests/、scripts/verify-static-output.mjs、app/sitemap.ts。

## 依据
哥飞 SEO Agent（2026-10-30）：目标词 "treadmill pace conversion chart"（月搜约 12,100，KD 33.7），搜这个词的人要一张能直接读的表，不是输入框。现有配速计算器页对准 "treadmill pace calculator"（约 4,400），两页不要抢同一个词。数字为哥飞工具输出，未独立核实。

## 要做
1. 新建 `/treadmill-pace-conversion-chart/`：静态表格页，不做计算器。
   - 主表：1.0 到 12.0 mph，每 0.1 mph 一行（或者 1.0–4.0 每 0.5、4.0–12.0 每 0.1，自行判断可读性），列：mph、km/h、每英里配速（mm:ss）、每公里配速（mm:ss）。全部数字用站内已有的换算函数或同一公式生成，不手写，测试里抽查几行（如 6.0 mph = 10:00 /mi = 6:13 /km，以实际四舍五入规则为准）。
   - 再加一张 km/h 为主的短表（例如 5–20 km/h）供公制用户。
   - 说明段落（原创、简洁）：怎么读这张表、mph 与配速的关系、坡度不改变配速读数、跑步机速度显示和户外配速的常见差异（不夸大、不给医疗建议）。可加 3–5 条 FAQ（沿用站内 FAQ 结构化数据做法）。
   - title 以 "Treadmill Pace Conversion Chart" 开头，H1 同义；canonical、sitemap、站内导航/页脚按现有约定加入。
2. 现有 `/treadmill-pace-calculator/`：确认 title/H1 以 "Treadmill Pace Calculator" 开头（若已是就不改）；页面里已有的 mph→配速小表保留，并加一句链接到新对照表页；新页也链回计算器。不要让计算器页 title 出现 "conversion chart"。
3. 首页或相关工具区加入新页链接（按现有内链做法）。

## 约束
- 不碰 docs/backlinks/ 下任何文件（有其他代理未提交的改动），不碰 docs/seo-data/ 里已有文件。
- 不 commit、不 push、不部署；改完留在工作区，由 Claude 复核后提交部署。
- 不加依赖，不写凭据，不抄竞品表格措辞。
- 完成标准：`npm run verify`（typecheck、lint、test、build、verify:static）全部通过；先写失败的测试再实现。

## 交付
写 /Users/dazhilv/Downloads/web出海工作区/treadmill-calculator/docs/seo-data/2026-11-07-pace-chart/REPORT.md：改了哪些文件、新页 URL、表格行数与抽查数值、验证结果。最终回复中文 5–8 行。

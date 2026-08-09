# Treadmill Lab 首版设计

状态：已批准执行（2026-08-09）；发布安全基线于 2026-08-10 修订

## 目标

把 `treadmill calculator` 的 standalone GO 做成一个真实可用、手机可用、无后端成本的静态工具站。首版解决跑步机用户的速度、配速、距离、坡度与热量估算，不提供医疗或个人训练建议。

## 产品与页面

- 品牌：`Treadmill Lab`。
- 首页主词：`treadmill calculator`。
- `/treadmill-calorie-calculator`：体重、速度、坡度和时长的热量估算。
- `/treadmill-pace-calculator`：`mph / km/h / min-mile / min-km` 换算与距离。
- `/treadmill-incline-calculator`：坡度与运动强度估算，明确公式和适用边界。
- 信任页：About、Contact、Privacy、Terms、Disclaimer。

## 核心交互

用户输入速度或配速、坡度、体重和时长，并明确选择 `Walking` 或 `Running`；即时获得配速、距离、皮带速度、ACSM 估算耗氧量、热量范围和公式说明。配速接受 `M:SS` 和明确标注的十进制分钟，秒数必须小于 60。用户选择决定公式；Walking 高于 6 km/h 或 Running 低于 8 km/h 时只显示适用范围警告，不报输入错误，也不自动切换公式。支持范围为 0.1–40 km/h（0.06–24.85 mph）、20–500 kg（44–1,102 lb）、0–30% 坡度和 0.1–1,440 分钟；范围外输入返回可恢复错误，所有公开结果必须为有限数。公式纯函数与 UI 分离，所有输入只在浏览器内计算。

## SEO 与发布

- Next.js 16.3.0 Active LTS + React 18 静态导出，从 Web Chuhai 模板复用信任页、品牌资产、sitemap、robots 和验收脚本。Next.js 14.x 已不在官方支持范围；本站固定 16.3.0，并以官方 npm registry 的 production audit 零 high 作为发布门禁。
- 每页唯一 Title、Description、H1 和 canonical；长尾页不是只换关键词的重复页。
- Vercel 预览项目名：`treadmill-calculator-free`。
- 预览阶段 `NEXT_PUBLIC_INDEX_SITE=false`，每页 `robots` 和 `googlebot` meta 均为 noindex；`robots.txt` 保持 `Allow: /`，让爬虫能读到页面级 noindex。绑定自定义域名并核对 canonical 后才切换为 `true`。
- 新 GA4 Property/Data Stream 在账号门禁完成前记为 `analytics-pending`，不借用其他站的 Measurement ID。
- 安全依据：[Next.js Support Policy](https://nextjs.org/support-policy) 与 [July 2026 Security Release](https://nextjs.org/blog/july-2026-security-release)。

## 不做

不做登录、课程、运动处方、会员、广告、付费 API、税务/医疗建议或批量内容。

## 验收

纯函数边界测试、真实组件交互测试、类型检查、lint、静态构建、metadata/robots/googlebot/sitemap/品牌扫描全部通过；桌面与手机能完成一次正常计算和一次错误恢复；公开预览 URL 可访问且仍为 noindex。

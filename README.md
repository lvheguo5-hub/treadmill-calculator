# Static SEO Site Template

复制整个目录到一个新的独立仓库，然后完成以下动作：

1. Replace the package/site configuration with the real product name, description and canonical domain.
2. Build the real core function and trust pages.
3. Design a product-owned Header/Footer mark in `public/favicon-source.svg` and a 1200×630 social card in `public/og-image-source.svg`.
4. Run `npm run generate:brand`; the template creates favicon/Apple/Android icons, a multi-size ICO and `og-image.png`, while `app/manifest.ts` supplies the Web App Manifest.
5. Create or reuse the correct GA4 Web Stream, set `NEXT_PUBLIC_GA_MEASUREMENT_ID`, update Privacy Policy, and record the consent/CMP/Consent Mode decision.
6. Maintain `docs/launch-checklist.md`; bind the deployed source commit to the deployment ID and production domain.
7. Run typecheck, lint, tests, production build, static checks and browser/production acceptance.
8. Verify GA4 configuration, runtime, request, and Google Realtime/DebugView before changing `analytics-pending` to verified.
9. In owner-only browser profiles, set `_internal=1` for the production origin with a one-year lifetime and `SameSite=Lax`; verify the GA4 request carries `traffic_type=internal` while the GA4 Internal Traffic filter remains in `Testing`.
10. Define a small product-specific business-event allowlist. Never send free text, form values, game answers, calculator inputs or other personal/sensitive data.

模板默认静态导出，适合 Cloudflare Pages 或其他静态托管。它不包含登录、数据库或广告。它也故意不提供通用品牌 SVG、产品 Measurement ID、业务事件名、Privacy claims 或 consent decision；每个产品必须在上线前提供自己的真实值。模板只读取 `_internal=1`，不会自动给普通访客写入内部标记。

The raw template intentionally fails `npm run verify` while `REPLACE_BEFORE_LAUNCH`, the example brand/domain, or placeholder contact/policy copy remains. Replace those values in the copied product repository, then rerun the same command; do not bypass the release gate.

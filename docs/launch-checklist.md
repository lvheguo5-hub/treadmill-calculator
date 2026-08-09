# Treadmill Lab Launch Checklist

Canonical production URL: not assigned; planned preview default is `https://treadmill-calculator-free.vercel.app`
Launch status: local-ready; external preview not deployed or claimed

## Release identity

- Repository: local independent repository `treadmill-calculator`
- Deployment provider/project: Vercel / `treadmill-calculator-free` planned, not created or verified here
- Verified source commit: `883cabe` (fresh automated release gate and real-Chrome recheck; independent cross-review pending)
- Deployed source commit: not deployed
- Deployment ID: not deployed
- Preview URL: not verified

## Automated and browser verification

- Framework/dependency gate: Next.js 16.3.0 Active LTS, React 18, ESLint 9 flat config; a fresh Git archive installed 403 packages from the official registry and the production audit returned `found 0 vulnerabilities`. npm 11.17 also printed its non-failing install-script review notice for `esbuild`, `fsevents`, and `unrs-resolver`; install and release verification both exited 0.
- Typecheck/lint/tests/build/static verification: PASS on 2026-08-10 from verified source `883cabe`; 67/67 tests and the 9-page noindex static contract passed under `npm run verify:release`
- Index-enabled gate: fail-closed check PASS—`NEXT_PUBLIC_INDEX_SITE=true` without an explicit site URL failed the build with the expected configuration error; exact and subdomain `.vercel.app` hostnames, including trailing-dot forms, are rejected by tests. Reserved custom-origin fixture builds passed in both exact noindex and exact `index, follow` modes. The final checked output was rebuilt with exact robots/googlebot noindex while `robots.txt` remains `Allow: /`. Real custom-domain verification remains external.
- Sitemap determinism: two consecutive default builds returned SHA-256 `d22e873750a811fb4e663f63028f2330c2d9ad6cb1a10a52e4062cf1ca05101f`
- Desktop/mobile/core/failure flows: PASS in real Chrome at `http://localhost:4173` using 1280×900 and 390×844 viewports; each document width matched its viewport exactly with no horizontal overflow, and warning/error console logs were empty
- Valid flows: desktop `6:30 min/km` + Walking returned 4.62 km, 9.23 km/h and 5.74 mph with a non-error range warning; the 390 px pace route returned `6:30 min/km` and the same dual belt speed after error recovery
- Failure recovery: desktop `1e308 kg` was rejected before unit conversion, retained metric units and never rendered `Infinity`/`NaN`; correction to `500 kg` converted to the supported `1102 lb` endpoint and calculated 2.87 miles. Mobile `6:60` produced `Pace seconds must be between 00 and 59.` and correction to `6:30` calculated successfully. Component tests also cover duration recovery, Reset, and obsolete-warning clearing.
- Input/output safety: supported speed, weight, duration, and incline bounds are shared by engine and form; unit switches validate the source transactionally and clamp rounded display endpoints into the target unit's supported range. Both unit systems' min/max calculation scenarios are asserted finite, including 0.06 mph and its 1000:00 min/mile pace. Walking and running nonzero-incline coefficient oracles remain locked by tests.
- Keyboard focus: the 3 px focus outline measures 3.98:1 on white, 3.65:1 on paper, and 3.51:1 on the dark track; real Chrome reported the expected solid 3 px `rgb(208, 93, 42)` outline after keyboard navigation
- Browser runtime: current verified source passed representative desktop/mobile flows without an application error overlay or console warning/error; loaded script tags contained no Google Analytics script while analytics remains disabled
- Sitemap route count and public HTTP results: 9/9 local pages plus robots, sitemap, manifest, favicon, and social image returned HTTP 200; production HTTP pending deployment
- HTTPS/canonical/apex/www path and query-string behavior: pending custom domain
- Security headers: static `_headers` and parsed `vercel.json` configuration both pass; public response pending deployment

## Brand assets

- Header/Footer mark and editable SVG source: implemented locally
- ICO, 16/32, Apple 180, Android 192/512, Manifest: generated and returned HTTP 200 locally
- 1200×630 social image and page-specific share metadata: implemented, visually checked, and returned HTTP 200 locally
- Custom-domain asset and HTML verification: pending deployment

## GA4 and privacy

- Analytics status: analytics-pending
- Account/Property/Web Stream/Measurement ID: none configured; new property requires external account gate
- Runtime dataLayer/gtag: disabled while Measurement ID is empty
- Analytics request: not applicable while disabled
- Google Realtime/DebugView receipt: pending a new approved stream
- Consent decision: no CMP or Consent Mode is deployed because GA4 is disabled; audience/region review is required before activation
- Privacy Policy: documents browser-local inputs and the current disabled analytics state
- Internal-traffic marker (`_internal=1`) and GA4 filter state (`Testing` by default): inactive until a correct stream exists
- Tagged owner-browser collect request carries `traffic_type=internal`: pending a correct stream
- Product-specific business-event allowlist: none; calculator inputs and free text are prohibited analytics parameters

## DNS and mail

- Before/after DNS inventory: no custom domain authorized or changed
- MX/SPF/DKIM/DMARC protection: not applicable until a domain is explicitly authorized
- Authoritative delegation and public resolvers: pending custom domain
- Branded email send/receive: no branded email claimed
- DNS/deployment/source rollback: source commits available; DNS and deployment points pending

## Google Search Console

- Property: not created or verified
- Sitemap submission/discovered pages: not submitted
- Representative indexing requests: not requested
- Confirmed indexed pages: current preview is intentionally noindex

## Open risks and external gates

- Root agent must create and verify the free public preview from a recorded source commit.
- The preview must remain noindex until a custom domain and every canonical URL are verified.
- A new GA4 property/stream, consent decision, request evidence, and Realtime/DebugView evidence remain external work.
- No public contact inbox, custom domain, DNS record, GSC property, or production response has been verified.

# Treadmill Lab Launch Checklist

Canonical production URL: not assigned; the verified preview canonical is `https://treadmill-calculator-free.vercel.app` and is not an indexing authorization
Launch status: public noindex preview verified; custom-domain/indexed production remains pending

## Release identity

- Repository: local independent repository `treadmill-calculator`
- Deployment provider/project: Vercel / `treadmill-calculator-free`, project ID `prj_1MmaeIYGzF0iSNDSIRtOnwQxp80U`
- Verified and deployed source commit: `735bd796d3950a7c862626401363f8e6942241a2`
- Deployed source commit: `735bd796d3950a7c862626401363f8e6942241a2`
- Deployment ID: `dpl_2MbuaCAdz16AoxHN1yDu7hzmXaM4`
- Immutable deployment URL: `https://treadmill-calculator-free-5q1fd7y91-lvheguo5-3483s-projects.vercel.app`
- Public preview alias: `https://treadmill-calculator-free.vercel.app`

## Automated and browser verification

- Framework/dependency gate: Next.js 16.3.0 Active LTS, React 18, ESLint 9 flat config; an independent fresh Git archive of `735bd796d3950a7c862626401363f8e6942241a2` installed from the official registry and the production audit returned 0 vulnerabilities. npm 11.17 also printed its non-failing install-script review notice for `esbuild`, `fsevents`, and `unrs-resolver`; install and release verification both exited 0.
- Typecheck/lint/tests/build/static verification: PASS on 2026-08-10 from exact deployed source `735bd796d3950a7c862626401363f8e6942241a2`; independent review passed 70/70 tests. After deployment, the exact receipt contract raised the suite to 71/71 and `npm run verify:release` again passed the 9-page exact canonical/noindex gate plus the official production audit with 0 vulnerabilities.
- Index-enabled gate: fail-closed check PASS—`NEXT_PUBLIC_INDEX_SITE=true` without an explicit site URL failed the build with the expected configuration error. Tests reject Vercel, Netlify, Cloudflare Pages, and GitHub Pages preview hosts (including subdomain and trailing-dot forms), local/loopback/IP hosts, reserved/example hosts, non-HTTPS URLs, credentials, ports, paths, queries, and hashes. The syntax-only fixture `https://treadmilllab.com` (not a domain-ownership claim) passed exact 9-page noindex and `index, follow` builds; the final checked output was rebuilt with exact robots/googlebot noindex while `robots.txt` remains `Allow: /`. Real custom-domain verification remains external.
- Canonical/sitemap mutation gate: every exported page canonical must equal its corresponding sitemap URL byte-for-byte. A temporary valid 9-page fixture passed, then a single `/about` canonical mutation caused the verifier to exit 1. The root sitemap URL was aligned to Next's emitted root canonical after this gate exposed the prior trailing-slash mismatch.
- Sitemap determinism: two consecutive default builds returned SHA-256 `e02695df06aec8e9ea2e9f23afd3ab4935381cf1dd1ab84a1a975c5090a8bda8`
- Desktop/mobile/core/failure flows: PASS in real Chrome at `http://localhost:4173` using 1280×900 and 390×844 viewports; each document width matched its viewport exactly with no horizontal overflow, and warning/error console logs were empty
- Valid flows: desktop imperial boundary checks showed `approximately 3.73 mph` for the walking warning and `approximately 4.97 mph` for the running warning, matching the exact 6 km/h and 8 km/h metric thresholds. The 390 px pace route returned `6:30 min/km`, 9.23 km/h, and 5.74 mph after error recovery.
- Failure recovery: desktop `1e308 kg` was rejected before unit conversion, retained metric units and never rendered `Infinity`/`NaN`; correction to `500 kg` converted to the supported `1102 lb` endpoint and calculated 2.87 miles. Mobile `6:60` produced `Pace seconds must be between 00 and 59.` and correction to `6:30` calculated successfully. Component tests also cover duration recovery, Reset, and obsolete-warning clearing.
- Input/output safety: supported speed, weight, duration, and incline bounds are shared by engine and form; unit switches validate the source transactionally and clamp rounded display endpoints into the target unit's supported range. Both unit systems' min/max calculation scenarios are asserted finite, including 0.06 mph and its 1000:00 min/mile pace. Walking and running nonzero-incline coefficient oracles remain locked by tests.
- Keyboard focus: the 3 px focus outline measures 3.98:1 on white, 3.65:1 on paper, and 3.51:1 on the dark track; real Chrome reported the expected solid 3 px `rgb(208, 93, 42)` outline after keyboard navigation
- Browser runtime: current verified source passed representative desktop/mobile flows without an application error overlay or console warning/error; loaded script tags contained no Google Analytics script while analytics remains disabled
- Public HTTP results: all 9 canonical pages plus `robots.txt`, `sitemap.xml`, `manifest.webmanifest`, favicon, and social image returned HTTP 200 from the public alias. Every page exposed the exact preview canonical, `robots=noindex,nofollow`, `googlebot=noindex,nofollow,noimageindex`, no GA tag, and the configured security headers. The sitemap contained exactly 9 URLs and `robots.txt` remained `Allow: /`.
- Production browser flow: the public pace calculator rejected `6:60` with the exact seconds error, recovered with `6:30`, and returned `6:30 min/km`, 9.23 km/h, and 5.74 mph. At 390×844, 4 mph with Walking showed the intended `approximately 3.73 mph` scope warning, all results remained finite, document/body widths equaled 390 px, and Chrome reported 0 warning or error.
- HTTPS/canonical/apex/www path and query-string behavior: exact preview canonical verified; custom domain remains pending
- Security headers: static `_headers` and parsed `vercel.json` configuration both pass; nosniff, strict-origin referrer policy, denied camera/microphone/geolocation, SAMEORIGIN framing, and HSTS were verified on public responses

## Brand assets

- Header/Footer mark and editable SVG source: implemented locally
- ICO, 16/32, Apple 180, Android 192/512, Manifest: generated and returned HTTP 200 locally
- 1200×630 social image and page-specific share metadata: implemented, visually checked, and returned HTTP 200 locally
- Preview-domain asset and HTML verification: PASS; custom-domain verification remains pending a separately authorized launch

## GA4 and privacy

- Analytics status: analytics-consent-gated
- Account/Property/Web Stream/Measurement ID: `Treadmill Lab` / `Treadmill Lab Web` / `G-N8299S9GXJ`; no previous product ID is reused
- Runtime dataLayer/gtag: absent before explicit visitor consent; a valid production environment ID is also required
- Analytics request: production pre-consent/allow/deny network receipt pending the consent release deployment
- Google Realtime/DebugView receipt: pending the consent release deployment
- Consent decision: explicit opt-in; `No thanks` loads no Google tag, and `Analytics settings` reopens the choice and clears known first-party GA cookies on withdrawal
- Privacy Policy: documents consent-gated GA4, local choice storage, possible first-party `_ga` cookies, and prohibited calculator-input collection
- Internal-traffic marker (`_internal=1`) is supported; GA4 internal-traffic filter and tagged-owner receipt remain pending
- Tagged owner-browser collect request carries `traffic_type=internal`: pending production verification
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
- Confirmed indexed pages: public preview is intentionally noindex; no indexing observation clock has started

## Open risks and external gates

- The verified preview must remain noindex until a custom domain and every canonical URL are verified.
- A new GA4 property/stream, consent decision, request evidence, and Realtime/DebugView evidence remain external work.
- No public contact inbox, custom domain, DNS record, GSC property, or indexed production origin has been verified.

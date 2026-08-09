# Treadmill Lab Launch Checklist

Canonical production URL: not assigned; planned preview default is `https://treadmill-calculator-free.vercel.app`
Launch status: local-ready; external preview not deployed or claimed

## Release identity

- Repository: local independent repository `treadmill-calculator`
- Deployment provider/project: Vercel / `treadmill-calculator-free` planned, not created or verified here
- Verified source commit: `0b30d4c` (local product/config source used for browser acceptance; not deployed)
- Deployed source commit: not deployed
- Deployment ID: not deployed
- Preview URL: not verified

## Automated and browser verification

- Framework/dependency gate: Next.js 16.3.0 Active LTS, React 18, ESLint 9 flat config; official-registry production audit returned `found 0 vulnerabilities`
- Typecheck/lint/tests/build/static verification: PASS on 2026-08-10; 46/46 tests and 9-page noindex static contract
- Index-enabled gate: PASS in a separate `NEXT_PUBLIC_INDEX_SITE=true` build with exact `index, follow`; final checked output rebuilt with exact robots/googlebot noindex while `robots.txt` remains `Allow: /`
- Sitemap determinism: two consecutive default builds returned SHA-256 `d22e873750a811fb4e663f63028f2330c2d9ad6cb1a10a52e4062cf1ca05101f`
- Desktop/mobile/core/failure flows: PASS locally at 1280×900 and 390×844; mobile document width was exactly 390 px with no horizontal overflow
- Valid flows: desktop `6:30 min/km` + Walking returned 4.62 km, 9.23 km/h and 5.74 mph with a non-error range warning; imperial Running `10:00 min/mile` recovered to 3 miles with no error/warning; mobile pace route returned the same `6:30` conversion and dual belt speed
- Failure recovery: `6:60` produced `Pace seconds must be between 00 and 59.`; a corrected desktop value recalculated successfully. The mobile valid and invalid states were also exercised before the Chrome control bridge timed out during the final repeated recovery click.
- Browser runtime: representative flows rendered without an application error overlay and the Next.js server returned 200 without runtime errors; a final dedicated console-log listing was not captured after the Chrome control timeout
- Sitemap route count and public HTTP results: 9/9 local routes returned HTTP 200; production HTTP pending deployment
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

# Treadmill Lab Launch Checklist

Canonical production URL: not assigned; planned preview default is `https://treadmill-calculator-free.vercel.app`
Launch status: local-ready; external preview not deployed or claimed

## Release identity

- Repository: local independent repository `treadmill-calculator`
- Deployment provider/project: Vercel / `treadmill-calculator-free` planned, not created or verified here
- Verified source commit: `7046b63` (local acceptance; not deployed)
- Deployed source commit: not deployed
- Deployment ID: not deployed
- Preview URL: not verified

## Automated and browser verification

- Typecheck/lint/tests/build/static verification: PASS on 2026-08-10; 27/27 tests and 9-page noindex static contract
- Index-enabled gate: PASS in a separate `NEXT_PUBLIC_INDEX_SITE=true` build; final checked output rebuilt with noindex
- Desktop/mobile/core/failure flows: PASS locally at 1280×900 and 390×844
- Valid flows: 10 km/h for 30 minutes = 5 km; 10:00 min/mile for 30 minutes = 3 miles
- Failure recovery: negative incline produced a readable error, then a corrected value recalculated successfully
- Browser console: 0 warnings and 0 errors during representative flows
- Sitemap route count and public HTTP results: 9/9 local routes returned HTTP 200; production HTTP pending deployment
- HTTPS/canonical/apex/www path and query-string behavior: pending custom domain
- Security headers: static `_headers` configured; public response pending deployment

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

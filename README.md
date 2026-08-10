# Treadmill Lab

Treadmill Lab is a static, browser-only treadmill calculator for pace, distance,
incline effort, and estimated calories. It includes three focused routes plus
About, Contact, Privacy Policy, Terms, and Disclaimer pages.

Runtime baseline: Next.js 16.3.0 Active LTS with React 18. The release gate
requires a zero-high production dependency audit against the official npm
registry.

## Local use

```bash
npm ci
npm run dev
```

Run the complete release gate, including the production dependency audit, with:

```bash
npm run verify:release
```

The gate checks TypeScript, lint, unit and route contracts, static export,
unique metadata, sitemap coverage, default preview noindex, brand assets, and
security-header configuration. It also checks the exact robots and googlebot
meta values plus the Vercel header configuration.

## Release configuration

- `NEXT_PUBLIC_SITE_URL` controls canonical, sitemap, and share URLs. The checked-in
  default is the planned Vercel preview address; deployment remains unverified until
  recorded in `docs/launch-checklist.md`.
- `NEXT_PUBLIC_INDEX_SITE=false` is the safe preview default. Change it only after a
  custom canonical domain is bound and verified. Preview pages emit noindex in both
  robots and googlebot meta while `robots.txt` stays `Allow: /`, so crawlers can
  observe the page-level directive.
- Production uses the product-owned Treadmill Lab GA4 stream through
  `NEXT_PUBLIC_GA_MEASUREMENT_ID`. Analytics is `analytics-consent-gated`: no
  Google Analytics script or request is loaded until the visitor chooses
  **Allow analytics**; runtime requests and Realtime/DebugView still require
  production verification.
- Calculator form values must never be sent to analytics.

Editable brand sources live at `public/favicon-source.svg` and
`public/og-image-source.svg`. Regenerate the favicon, Apple/Android icons, ICO,
and 1200×630 social card with `npm run generate:brand`.

## Calculation boundaries

Unit conversion uses exactly 1 mile = 1.609344 km. Distance is speed multiplied
by time. The user selects Walking or Running, and that explicit choice controls
the oxygen-demand equation without a speed-based switch. The walking equation is
intended for speeds up to 6 km/h; the running equation is intended for speeds at
or above 8 km/h. An out-of-range selection produces a scope warning, not an input
error. Calorie output displays an illustrative ±10% band. These are general
estimates, not medical advice or individual training guidance.

Supported inputs are 0.1–40 km/h (0.06–24.85 mph), 20–500 kg (44–1,102 lb),
0–30% incline, and 0.1–1,440 minutes. Values outside those operational bounds
return a readable error instead of an infinite or otherwise unusable result.

Formula coefficients are documented in *ACSM's Guidelines for Exercise Testing
and Prescription*, 12th edition, Appendices C and D. The linked ACSM exam
reference identifies those appendices as the source of the metabolic equations.

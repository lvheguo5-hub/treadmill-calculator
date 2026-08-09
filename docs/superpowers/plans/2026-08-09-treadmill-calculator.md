# Treadmill Lab Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a production-verifiable static treadmill calculator with three differentiated search pages and a noindex Vercel preview.

**Architecture:** Copy the approved static SEO template, keep math in a dependency-free ESM module, and have one React calculator component accept a page mode. The site exports static HTML; all calculations and analytics gating remain browser-local.

**Tech Stack:** Next.js 16.3.0 Active LTS, React 18, TypeScript, Node test runner, ESLint 9 flat config, CSS, Vercel static deployment. The pin follows the [Next.js support policy](https://nextjs.org/support-policy), the [July 2026 security release](https://nextjs.org/blog/july-2026-security-release), and the official npm production audit gate.

---

### Task 1: Scaffold the independent product

**Files:**
- Create: all template files copied from `/Users/dazhilv/Downloads/web出海工作区/web-chuhai-ops/templates/static-seo-site/`
- Create: `.gitignore`
- Modify: `package.json`

- [ ] Copy the tracked template into the repository without copying `.git` or generated `out`/`node_modules` directories.
- [ ] Set package name to `treadmill-calculator`, keep static export, and add `.gitignore` entries for `node_modules`, `.next`, `out`, `.vercel`, `.env*`, and macOS metadata.
- [ ] Run `npm ci`; confirm the untouched template verification fails only on launch placeholders.
- [ ] Commit with `chore: scaffold treadmill calculator`.

### Task 2: Implement calculation behavior with RED/GREEN tests

**Files:**
- Create: `tests/treadmill-calculations.test.mjs`
- Create: `lib/treadmill-calculations.mjs`
- Create: `lib/treadmill-calculations.d.ts`

- [ ] Write failing tests that import `calculateTreadmillMetrics`, `paceFromSpeed`, `parsePaceMinutes`, and `speedFromPace` and assert: 10 km/h equals 6:00 min/km; `6:30` min/km and `10:00` min/mile parse correctly; decimal pace remains supported; 30 minutes at 10 km/h equals 5 km; imperial and metric weight give equivalent calories; invalid pace, duration, speed, weight, incline, and activity type throw readable errors.
- [ ] Run `node --test tests/treadmill-calculations.test.mjs` and confirm the module-not-found failure.
- [ ] Implement conversions with exact `1 mile = 1.609344 km`; calculate distance from speed and time; make explicit Walking/Running selection control the ACSM equation, with walking above 6 km/h and running below 8 km/h returned as scope warnings rather than errors. Cover 5.9/6/7.99/8/8.01 continuity under each selected type. Enforce finite operational bounds for speed, weight, and duration, then assert finite outputs before formatting. Return rounded display values plus the unrounded values used by callers.
- [ ] Run the focused test and then `npm test`; confirm green.
- [ ] Commit with `feat: add verified treadmill calculations`.

### Task 3: Build the calculator and differentiated routes

**Files:**
- Create: `components/TreadmillCalculator.tsx`
- Create: `tests/treadmill-site-contract.test.mjs`
- Modify: `app/page.tsx`
- Create: `app/treadmill-calorie-calculator/page.tsx`
- Create: `app/treadmill-pace-calculator/page.tsx`
- Create: `app/treadmill-incline-calculator/page.tsx`
- Modify: `app/globals.css`

- [ ] Write a failing static contract test asserting all four routes exist, import `TreadmillCalculator`, and contain distinct H1/metadata intent; assert the component includes speed/pace, unit, incline, weight, duration, calculate/reset controls, result region, and validation message.
- [ ] Run the focused test and confirm it fails because the routes/component are absent.
- [ ] Build an accessible calculator with explicit activity selection, M:SS or decimal pace, metric/imperial switching, dual-unit belt speed, inline errors, non-error scope warnings, an `aria-live` result, reset, and mode-specific emphasis. Add a rendered component interaction contract; never send entered values to analytics.
- [ ] Make the homepage the complete calculator. Each long-tail route must expose the same engine but lead with a unique task explanation, preset focus, formula section, examples, FAQ, and links back to the other tools.
- [ ] Run tests and confirm green.
- [ ] Commit with `feat: build treadmill calculator experience`.

### Task 4: Complete SEO, trust, brand, and preview indexing gates

**Files:**
- Modify: `lib/site.ts`
- Modify: `app/layout.tsx`
- Modify: `app/robots.ts`
- Modify: `app/sitemap.ts`
- Create: `app/disclaimer/page.tsx`
- Modify: `app/about/page.tsx`, `app/contact/page.tsx`, `app/privacy/page.tsx`, `app/terms/page.tsx`
- Modify: `public/favicon-source.svg`, `public/og-image-source.svg`
- Modify: `docs/launch-checklist.md`

- [ ] First extend the contract test to fail unless the site name is `Treadmill Lab`, every public route is in the sitemap, disclaimer language says estimates are not medical advice, and preview pages emit exact robots/googlebot noindex meta while `robots.txt` remains `Allow: /`.
- [ ] Replace every template placeholder, write truthful local-processing/privacy copy, define canonical URLs from `NEXT_PUBLIC_SITE_URL`, and add visible calculation-method citations without claiming medical accuracy.
- [ ] Create a simple running-belt brand mark and social card source, then run `npm run generate:brand`.
- [ ] Leave GA4 disabled without a real Measurement ID and record `analytics-pending` plus consent decision in the launch checklist.
- [ ] Run tests and commit with `feat: complete treadmill launch contract`.

### Task 5: Verify and hand off for deployment

**Files:**
- Modify: `docs/launch-checklist.md`

- [ ] Pin Next.js and `eslint-config-next` to 16.3.0 with ESLint 9 flat config, force metadata routes static, run the official-registry production audit, and run `npm run verify`; expected result is exit 0 with no high-severity production finding.
- [ ] Run `git diff --check` and a secret/placeholder scan for `REPLACE_BEFORE_LAUNCH`, template domains, other product names, Google IDs, tokens, and email addresses.
- [ ] Start the production build locally and verify homepage plus three tool routes at desktop/mobile widths, one valid calculation, one invalid calculation, robots, sitemap, icons, and OG image.
- [ ] Record the verified source commit and unresolved external states without inventing a deployment ID or URL.
- [ ] Commit with `docs: record treadmill launch readiness` and report `DONE`, test evidence, source commit, and any blocker. Do not deploy, push, buy, or edit the central ops repository.

import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

const calculatorRoutes = [
  {
    file: "app/page.tsx",
    h1: "Treadmill Calculator",
    title: "Treadmill Calculator: Pace, Distance, Incline & Calories",
  },
  {
    file: "app/treadmill-calorie-calculator/page.tsx",
    h1: "Treadmill Calorie Calculator",
    title: "Treadmill Calorie Calculator",
  },
  {
    file: "app/treadmill-pace-calculator/page.tsx",
    h1: "Treadmill Pace Calculator",
    title: "Treadmill Pace Calculator",
  },
  {
    file: "app/treadmill-incline-calculator/page.tsx",
    h1: "Treadmill Incline Calculator",
    title: "Treadmill Incline Calculator",
  },
];

test("all calculator routes use the shared engine with distinct metadata and H1 intent", async () => {
  const sources = await Promise.all(calculatorRoutes.map(({ file }) => read(file)));

  for (const [index, source] of sources.entries()) {
    const route = calculatorRoutes[index];
    assert.match(source, /import \{ TreadmillCalculator \}/);
    assert.ok(source.includes(`<h1>${route.h1}</h1>`));
    assert.ok(source.includes(`title: "${route.title}"`));
    assert.match(source, /<TreadmillCalculator mode=/);
  }

  assert.equal(new Set(calculatorRoutes.map(({ h1 }) => h1)).size, 4);
  assert.equal(new Set(calculatorRoutes.map(({ title }) => title)).size, 4);
});

test("the calculator exposes accessible inputs, controls, results, and validation", async () => {
  const component = await read("components/TreadmillCalculator.tsx");

  for (const contract of [
    "Speed or pace",
    "Speed",
    "Pace",
    "Unit system",
    "Incline",
    "Weight",
    "Duration",
    "Calculate",
    "Reset",
    'aria-live="polite"',
    'role="alert"',
  ]) {
    assert.ok(component.includes(contract), `missing calculator contract: ${contract}`);
  }

  assert.match(component, /type="number"/);
  assert.match(component, /calculateTreadmillMetrics/);
  assert.match(component, /speedFromPace/);
  assert.match(component, /TREADMILL_LIMITS\.inclinePercent\.min/);
  assert.match(component, /TREADMILL_LIMITS\.inclinePercent\.max/);
  assert.match(component, /onSubmit/);
});

test("each long-tail page supplies task-specific guidance and cross-links", async () => {
  const sources = await Promise.all(
    calculatorRoutes.slice(1).map(({ file }) => read(file)),
  );

  for (const source of sources) {
    for (const section of ["How it works", "Formula", "Example", "FAQ", "Other treadmill tools"]) {
      assert.ok(source.includes(section), `missing differentiated section: ${section}`);
    }
    for (const href of [
      "/treadmill-calorie-calculator",
      "/treadmill-pace-calculator",
      "/treadmill-incline-calculator",
    ]) {
      assert.ok(source.includes(href), `missing tool cross-link: ${href}`);
    }
  }

  assert.ok(sources[0].includes('mode="calories"'));
  assert.ok(sources[1].includes('mode="pace"'));
  assert.ok(sources[2].includes('mode="incline"'));
});

test("brand, public routes, and preview indexing are fail-closed", async () => {
  const [site, releaseConfig, sitemap, robots, layout, env, disclaimer, verifier] = await Promise.all([
    read("lib/site.ts"),
    read("lib/release-config.mjs"),
    read("app/sitemap.ts"),
    read("app/robots.ts"),
    read("app/layout.tsx"),
    read(".env.example"),
    read("app/disclaimer/page.tsx"),
    read("scripts/verify-static-output.mjs"),
  ]);

  assert.match(site, /name:\s*"Treadmill Lab"/);
  assert.match(site, /resolveSiteUrl/);
  assert.match(releaseConfig, /\.vercel\.app/);
  assert.match(releaseConfig, /NEXT_PUBLIC_INDEX_SITE/);
  for (const route of [
    "/",
    "/treadmill-calorie-calculator",
    "/treadmill-pace-calculator",
    "/treadmill-incline-calculator",
    "/about",
    "/contact",
    "/privacy",
    "/terms",
    "/disclaimer",
  ]) {
    assert.ok(site.includes(`href: "${route}"`), `missing public route: ${route}`);
  }
  assert.match(sitemap, /\.\.\.productRoutes, \.\.\.trustRoutes/);
  assert.match(
    sitemap,
    /url:\s*route\.href === "\/"\s*\?\s*siteConfig\.url\s*:\s*new URL/,
  );
  assert.doesNotMatch(robots, /NEXT_PUBLIC_INDEX_SITE/);
  assert.match(robots, /allow:\s*"\/"/);
  assert.doesNotMatch(robots, /disallow:/);
  assert.match(layout, /robots:\s*\{/);
  assert.match(layout, /index:\s*indexSite/);
  assert.match(layout, /googleBot:\s*\{/);
  assert.match(verifier, /expectedRobotsText/);
  assert.match(verifier, /expectedGooglebotMeta/);
  assert.match(verifier, /resolveSiteUrl/);
  assert.match(env, /NEXT_PUBLIC_INDEX_SITE=false/);
  assert.match(disclaimer, /estimates are not medical advice/i);
  assert.match(verifier, /Expected 10 unique sitemap URLs/);
});

test("SEO pages expose page-specific social metadata and visible method sources", async () => {
  const sources = await Promise.all(calculatorRoutes.map(({ file }) => read(file)));

  for (const source of sources) {
    assert.match(source, /openGraph:/);
    assert.match(source, /twitter:/);
    assert.match(source, /alternates:\s*\{ canonical:/);
  }

  const publicCopy = sources.join("\n");
  assert.match(publicCopy, /American College of Sports Medicine/);
  assert.match(publicCopy, /1 mile = 1\.609344 kilometers/);
  assert.match(publicCopy, /href="https:\/\//);
  assert.doesNotMatch(publicCopy, /medically accurate|medical accuracy/i);
});

test("public formula copy follows explicit activity selection without a speed switch", async () => {
  const sources = await Promise.all([
    read("app/treadmill-calorie-calculator/page.tsx"),
    read("app/treadmill-incline-calculator/page.tsx"),
    read("app/disclaimer/page.tsx"),
    read("README.md"),
  ]);
  const publicCopy = sources.join("\n");

  assert.match(publicCopy, /select(?:ion)? Walking or Running|select Walking or Running/i);
  assert.match(publicCopy, /walking equation.*up to 6 km\/h/is);
  assert.match(publicCopy, /running equation.*at or above\s+8 km\/h/is);
  assert.match(publicCopy, /6 km\/h \(approximately 3\.73 mph\)/i);
  assert.match(publicCopy, /8 km\/h \(approximately 4\.97 mph\)/i);
  assert.doesNotMatch(publicCopy, /walking equation (?:is used )?below 8 km\/h/i);
});

test("product-owned brand sources and consent-gated analytics decision are recorded", async () => {
  const [icon, social, checklist, readme, env] = await Promise.all([
    read("public/favicon-source.svg"),
    read("public/og-image-source.svg"),
    read("docs/launch-checklist.md"),
    read("README.md"),
    read(".env.example"),
  ]);

  assert.match(icon, /Treadmill Lab/);
  assert.match(social, /Treadmill Lab/);
  assert.match(social, /Treadmill Calculator/);
  assert.match(checklist, /Analytics status: analytics-consent-gated/);
  assert.match(checklist, /Consent decision:/);
  assert.match(checklist, /Business-event allowlist: none/i);
  assert.match(readme, /Treadmill Lab/);
  assert.doesNotMatch([checklist, readme, env].join("\n"), /Example SEO Site|https:\/\/example\.com|REPLACE_BEFORE_LAUNCH/);
  assert.doesNotMatch(env, /G-[A-Z0-9]{6,}/);
});

test("records the exact verified public noindex preview deployment", async () => {
  const checklist = await read("docs/launch-checklist.md");

  for (const receipt of [
    "Launch status: public noindex preview verified",
    "prj_1MmaeIYGzF0iSNDSIRtOnwQxp80U",
    "735bd796d3950a7c862626401363f8e6942241a2",
    "dpl_2MbuaCAdz16AoxHN1yDu7hzmXaM4",
    "https://treadmill-calculator-free-5q1fd7y91-lvheguo5-3483s-projects.vercel.app",
    "https://treadmill-calculator-free.vercel.app",
    "public preview is intentionally noindex",
  ]) {
    assert.ok(checklist.includes(receipt), `missing public deployment receipt: ${receipt}`);
  }
});

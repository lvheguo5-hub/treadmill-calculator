import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import {
  mkdir,
  mkdtemp,
  readFile,
  rm,
  stat,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");
const run = promisify(execFile);
const brandGenerator = fileURLToPath(
  new URL("../scripts/generate-brand-assets.mjs", import.meta.url),
);

function relativeLuminance(hex) {
  const channels = hex
    .slice(1)
    .match(/.{2}/g)
    .map((value) => Number.parseInt(value, 16) / 255)
    .map((value) =>
      value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4,
    );
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrastRatio(left, right) {
  const leftLuminance = relativeLuminance(left);
  const rightLuminance = relativeLuminance(right);
  return (
    (Math.max(leftLuminance, rightLuminance) + 0.05) /
    (Math.min(leftLuminance, rightLuminance) + 0.05)
  );
}

test("pins the current supported Next.js 16 release and flat ESLint config", async () => {
  const packageJson = await read("package.json").then(JSON.parse);
  const eslintConfig = await read("eslint.config.mjs");

  assert.equal(packageJson.dependencies.next, "16.3.0");
  assert.equal(packageJson.devDependencies["eslint-config-next"], "16.3.0");
  assert.equal(packageJson.devDependencies.eslint, "9.39.5");
  assert.equal(packageJson.dependencies.react, "18.3.1");
  assert.equal(packageJson.dependencies["react-dom"], "18.3.1");
  assert.equal(packageJson.scripts.lint, "eslint . --max-warnings=0");
  assert.doesNotMatch(packageJson.scripts.lint, /next lint/);
  assert.match(eslintConfig, /defineConfig/);
  assert.match(eslintConfig, /eslint-config-next\/core-web-vitals/);
  assert.match(eslintConfig, /eslint-config-next\/typescript/);
  assert.match(eslintConfig, /globalIgnores/);
  await assert.rejects(read(".eslintrc.json"), /ENOENT/);
});

test("release verification uses only the official registry and includes the dependency audit", async () => {
  const [packageJson, lockfileSource] = await Promise.all([
    read("package.json").then(JSON.parse),
    read("package-lock.json"),
  ]);
  const lockfile = JSON.parse(lockfileSource);

  assert.equal(
    packageJson.scripts["verify:deps"],
    "npm audit --omit=dev --registry=https://registry.npmjs.org",
  );
  assert.equal(packageJson.scripts["verify:release"], "npm run verify && npm run verify:deps");
  assert.equal(lockfile.name, packageJson.name);
  assert.equal(lockfile.version, packageJson.version);
  assert.equal(lockfile.lockfileVersion, 3);
  assert.equal(lockfile.packages[""].name, packageJson.name);
  assert.equal(lockfile.packages[""].version, packageJson.version);

  for (const [packagePath, metadata] of Object.entries(lockfile.packages)) {
    if (packagePath === "") continue;

    assert.match(
      packagePath,
      /^node_modules\//,
      `lock package path must be project-relative: ${packagePath}`,
    );
    if (metadata.resolved) {
      assert.match(
        metadata.resolved,
        /^https:\/\/registry\.npmjs\.org\//,
        `lock dependency must use the official registry: ${metadata.resolved}`,
      );
    }
  }
});

test("small brand-green text meets WCAG AA contrast on both light surfaces", async () => {
  const styles = await read("app/globals.css");
  const foreground = styles.match(/--lime-dark:\s*(#[0-9a-f]{6})/i)?.[1];
  assert.ok(foreground, "missing --lime-dark color token");

  assert.ok(
    contrastRatio(foreground, "#ffffff") >= 4.5,
    `${foreground} must reach 4.5:1 on white`,
  );
  assert.ok(
    contrastRatio(foreground, "#f5f6ed") >= 4.5,
    `${foreground} must reach 4.5:1 on paper`,
  );
});

test("keyboard focus indicator reaches 3:1 on light and dark surfaces", async () => {
  const styles = await read("app/globals.css");
  const focus = styles.match(/--focus:\s*(#[0-9a-f]{6})/i)?.[1];
  assert.ok(focus, "missing --focus color token");

  for (const background of ["#ffffff", "#f5f6ed", "#1c3028"]) {
    assert.ok(
      contrastRatio(focus, background) >= 3,
      `${focus} must reach 3:1 against ${background}`,
    );
  }
  assert.match(styles, /outline:\s*3px solid var\(--focus\)/);
});

test("approved design records the supported framework and crawl contract", async () => {
  const [spec, plan, readme] = await Promise.all([
    read("docs/superpowers/specs/2026-08-09-treadmill-calculator-design.md"),
    read("docs/superpowers/plans/2026-08-09-treadmill-calculator.md"),
    read("README.md"),
  ]);

  for (const document of [spec, plan, readme]) {
    assert.match(document, /Next\.js 16\.3\.0/);
  }
  assert.match(spec, /noindex.*robots.*Allow:\s*\//is);
  assert.match(plan, /noindex.*robots.*Allow:\s*\//is);
});

test("exports static HTML with crawl controls", async () => {
  const [config, robots, sitemap, manifest] = await Promise.all([
    read("next.config.mjs"),
    read("app/robots.ts"),
    read("app/sitemap.ts"),
    read("app/manifest.ts"),
  ]);

  assert.match(config, /output:\s*["']export["']/);
  assert.match(config, /images:\s*\{[^}]*unoptimized:\s*true/s);
  assert.match(config, /outputFileTracingRoot:\s*projectRoot/);
  assert.match(config, /agentRules:\s*false/);
  assert.match(robots, /sitemap\.xml/);
  assert.match(sitemap, /route\.href === "\/" \? 1 : 0\.4/);
  assert.doesNotMatch(sitemap, /lastModified|new Date/);
  for (const metadataRoute of [robots, sitemap, manifest]) {
    assert.match(metadataRoute, /export const dynamic = "force-static"/);
  }
});

test("uses the owned product brand without a release placeholder", async () => {
  const files = await Promise.all([
    read("app/page.tsx"),
    read("app/layout.tsx"),
    read("lib/site.ts"),
  ]);
  const source = files.join("\n");

  assert.match(source, /Treadmill Lab/);
  assert.doesNotMatch(source, /Example SEO Site|REPLACE_BEFORE_LAUNCH/i);
});

test("provides a guarded GA4 hook without a baked-in product ID", async () => {
  const [layout, analytics, env] = await Promise.all([
    read("app/layout.tsx"),
    read("components/GoogleAnalytics.tsx"),
    read(".env.example"),
  ]);

  assert.match(layout, /GoogleAnalytics/);
  assert.match(layout, /NEXT_PUBLIC_GA_MEASUREMENT_ID/);
  assert.ok(
    analytics.includes("const measurementIdPattern = /^G-[A-Z0-9]+$/;"),
  );
  assert.ok(analytics.includes("allow_google_signals: false"));
  assert.ok(
    analytics.includes("allow_ad_personalization_signals: false"),
  );
  assert.ok(analytics.includes("_internal=1"));
  assert.ok(analytics.includes("traffic_type: 'internal'"));
  assert.ok(analytics.startsWith('"use client";'));
  assert.ok(analytics.includes('const consentStorageKey = "analytics-consent-v1";'));
  assert.ok(analytics.includes('consent !== "granted"'));
  assert.ok(analytics.includes('document.createElement("script")'));
  assert.ok(analytics.includes("localStorage.setItem(consentStorageKey"));
  assert.match(analytics, /Allow analytics/);
  assert.match(analytics, /No thanks/);
  assert.match(analytics, /Analytics settings/);
  assert.doesNotMatch(analytics, /import Script from "next\/script"/);
  assert.ok(
    analytics.indexOf('consent !== "granted"') <
      analytics.indexOf('document.createElement("script")'),
  );
  assert.ok(
    analytics.indexOf("gtag('set'") < analytics.indexOf("gtag('config'"),
  );
  assert.doesNotMatch(analytics, /(fcg_internal_traffic|prk_internal)/);
  assert.match(env, /NEXT_PUBLIC_GA_MEASUREMENT_ID=/);
  const source = [layout, analytics, env].join("");
  assert.deepEqual(source.match(/G-[A-Z0-9]{6,}/g) ?? [], []);
});

test("target-platform headers are declared and parsed by the static gate", async () => {
  const [vercel, verifier] = await Promise.all([
    read("vercel.json").then(JSON.parse),
    read("scripts/verify-static-output.mjs"),
  ]);
  const route = vercel.headers.find((entry) => entry.source === "/(.*)");
  const headers = Object.fromEntries(
    route.headers.map(({ key, value }) => [key, value]),
  );

  assert.deepEqual(headers, {
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
    "X-Frame-Options": "SAMEORIGIN",
  });
  assert.match(verifier, /readFile\("vercel\.json"/);
  assert.match(verifier, /JSON\.parse/);
  assert.match(verifier, /Missing Vercel header/);
});

test("formula guidance and result disclaimer remain readable", async () => {
  const [disclaimer, readme, home, calorie, incline, styles] = await Promise.all([
    read("app/disclaimer/page.tsx"),
    read("README.md"),
    read("app/page.tsx"),
    read("app/treadmill-calorie-calculator/page.tsx"),
    read("app/treadmill-incline-calculator/page.tsx"),
    read("app/globals.css"),
  ]);

  assert.match(disclaimer, /select Walking or Running/i);
  assert.match(disclaimer, /walking equation.*up to 6 km\/h/is);
  assert.match(disclaimer, /running equation.*at or above\s+8 km\/h/is);
  assert.match(readme, /0\.1.{0,3}40 km\/h/s);
  assert.match(readme, /20.{0,3}500 kg/s);
  assert.match(readme, /0\.1.{0,5}1,440 minutes/s);
  for (const source of [home, calorie, incline]) {
    assert.match(source, /12th edition.*Appendices C and D/is);
  }
  assert.match(styles, /\.calculator__note\s*\{[^}]*color:\s*#dce6df;[^}]*font-size:\s*0\.9rem;/s);
});

test("provides deterministic brand generation and launch evidence hooks", async () => {
  const [generator, checklist, layout, manifest, readme, packageJson] =
    await Promise.all([
      read("scripts/generate-brand-assets.mjs"),
      read("docs/launch-checklist.md"),
      read("app/layout.tsx"),
      read("app/manifest.ts"),
      read("README.md"),
      read("package.json").then(JSON.parse),
    ]);

  for (const asset of [
    "favicon-16x16.png",
    "favicon-32x32.png",
    "apple-touch-icon.png",
    "android-chrome-192x192.png",
    "android-chrome-512x512.png",
    "favicon.ico",
    "og-image.png",
  ]) {
    assert.ok(generator.includes(asset));
  }

  assert.equal(
    packageJson.scripts["generate:brand"],
    "node scripts/generate-brand-assets.mjs",
  );
  assert.equal(
    packageJson.scripts["generate:favicons"],
    "npm run generate:brand",
  );
  assert.ok(packageJson.devDependencies.sharp);

  for (const evidence of [
    "Deployed source commit",
    "Deployment ID",
    "Brand assets",
    "analytics-consent-gated",
    "Realtime/DebugView",
    "DNS and mail",
    "Google Search Console",
    "Internal-traffic marker",
    "business-event allowlist",
  ]) {
    assert.match(checklist, new RegExp(evidence));
  }

  assert.ok(readme.includes("public/favicon-source.svg"));
  assert.ok(readme.includes("public/og-image-source.svg"));
  assert.ok(layout.includes('manifest: "/manifest.webmanifest"'));
  assert.ok(layout.includes('url: "/og-image.png"'));
  assert.ok(layout.includes('card: "summary_large_image"'));
  assert.ok(manifest.includes("android-chrome-192x192.png"));
  assert.ok(manifest.includes("android-chrome-512x512.png"));
  assert.match(readme, /Privacy Policy/);
  assert.ok(readme.includes("Realtime/DebugView"));
});

test("generates every required brand asset from product SVG sources", async (t) => {
  const taskDirectory = await mkdtemp(join(tmpdir(), "static-seo-brand-"));
  t.after(() => rm(taskDirectory, { recursive: true, force: true }));

  const publicDirectory = join(taskDirectory, "public");
  await mkdir(publicDirectory);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"><rect width="1200" height="630" fill="#0f172a"/><circle cx="600" cy="315" r="180" fill="#38bdf8"/></svg>`;
  await Promise.all([
    writeFile(join(publicDirectory, "favicon-source.svg"), svg),
    writeFile(join(publicDirectory, "og-image-source.svg"), svg),
  ]);

  await run(process.execPath, [brandGenerator], { cwd: taskDirectory });

  for (const asset of [
    "favicon-16x16.png",
    "favicon-32x32.png",
    "apple-touch-icon.png",
    "android-chrome-192x192.png",
    "android-chrome-512x512.png",
    "favicon.ico",
    "og-image.png",
  ]) {
    const generated = await stat(join(publicDirectory, asset));
    assert.ok(generated.size > 0, `${asset} should not be empty`);
  }
});

test("provides a shared shell and all required trust pages", async () => {
  const [
    layout,
    sitemap,
    site,
    header,
    footer,
    about,
    contact,
    privacy,
    terms,
    disclaimer,
  ] = await Promise.all([
    read("app/layout.tsx"),
    read("app/sitemap.ts"),
    read("lib/site.ts"),
    read("components/SiteHeader.tsx"),
    read("components/SiteFooter.tsx"),
    read("app/about/page.tsx"),
    read("app/contact/page.tsx"),
    read("app/privacy/page.tsx"),
    read("app/terms/page.tsx"),
    read("app/disclaimer/page.tsx"),
  ]);

  assert.match(layout, /<SiteHeader \/>/);
  assert.match(layout, /<SiteFooter \/>/);
  assert.match(site, /productRoutes/);
  assert.match(site, /trustRoutes/);
  assert.match(sitemap, /productRoutes/);
  assert.match(sitemap, /trustRoutes/);
  for (const route of ["about", "contact", "privacy", "terms", "disclaimer"]) {
    assert.ok(site.includes(`/${route}`));
  }
  assert.match(header, /productRoutes/);
  assert.match(footer, /trustRoutes/);
  assert.match(about, /<h1>About/);
  assert.match(contact, /contactEmail/);
  assert.doesNotMatch([site, about, contact, privacy, terms, disclaimer].join("\n"), /REPLACE_BEFORE_LAUNCH/);
  assert.match(privacy, /browser/i);
  assert.match(disclaimer, /not medical advice/i);
});

test("provides one-command verification with a release placeholder gate", async () => {
  const [packageJson, verifier, readme] = await Promise.all([
    read("package.json").then(JSON.parse),
    read("scripts/verify-static-output.mjs"),
    read("README.md"),
  ]);

  assert.equal(
    packageJson.scripts["verify:static"],
    "node scripts/verify-static-output.mjs",
  );
  assert.equal(
    packageJson.scripts.verify,
    "npm run typecheck && npm run lint && npm test && npm run build && npm run verify:static",
  );
  for (const required of [
    "sitemap.xml",
    "robots.txt",
    "REPLACE_BEFORE_LAUNCH",
    "X-Content-Type-Options",
  ]) {
    assert.ok(verifier.includes(required));
  }
  assert.match(readme, /Treadmill Lab/);
});

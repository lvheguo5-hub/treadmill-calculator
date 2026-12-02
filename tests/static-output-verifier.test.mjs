import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import {
  copyFile,
  mkdir,
  mkdtemp,
  readFile,
  rm,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const run = promisify(execFile);
const projectRoot = fileURLToPath(new URL("../", import.meta.url));
const siteUrl = "https://treadmilllab.com";
const routes = [
  "/",
  "/treadmill-calorie-calculator",
  "/treadmill-pace-calculator",
  "/treadmill-pace-conversion-chart",
  "/treadmill-incline-calculator",
  "/treadmill-steps-calculator",
  "/about",
  "/contact",
  "/privacy",
  "/terms",
  "/disclaimer",
];

function routeLocation(route) {
  return new URL(route, `${siteUrl}/`).toString();
}

function routeOutputPath(directory, route) {
  return route === "/" ? join(directory, "out/index.html") : join(directory, `out${route}.html`);
}

function pageHtml(route) {
  const location = routeLocation(route);
  return [
    "<!doctype html>",
    `<html><head><title>Treadmill Lab ${route}</title>`,
    `<link rel="canonical" href="${location}"/>`,
    `<meta property="og:title" content="Treadmill Lab ${route}"/>`,
    `<meta property="og:url" content="${location}"/>`,
    '<meta name="twitter:card" content="summary_large_image"/>',
    '<meta name="robots" content="noindex, nofollow"/>',
    '<meta name="googlebot" content="noindex, nofollow, noimageindex"/>',
    `</head><body><h1>Treadmill Lab ${route}</h1></body></html>`,
  ].join("");
}

async function createStaticFixture(t) {
  const directory = await mkdtemp(join(tmpdir(), "treadmill-static-verifier-"));
  t.after(() => rm(directory, { recursive: true, force: true }));

  await Promise.all([
    mkdir(join(directory, "scripts"), { recursive: true }),
    mkdir(join(directory, "lib"), { recursive: true }),
    mkdir(join(directory, "out"), { recursive: true }),
  ]);
  await Promise.all([
    copyFile(
      join(projectRoot, "scripts/verify-static-output.mjs"),
      join(directory, "scripts/verify-static-output.mjs"),
    ),
    copyFile(
      join(projectRoot, "lib/release-config.mjs"),
      join(directory, "lib/release-config.mjs"),
    ),
    copyFile(join(projectRoot, "vercel.json"), join(directory, "vercel.json")),
  ]);

  const sitemap = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    "<urlset>",
    ...routes.map((route) => `<url><loc>${routeLocation(route)}</loc></url>`),
    "</urlset>",
  ].join("");
  const robots = [
    "User-Agent: *",
    "Allow: /",
    "",
    `Sitemap: ${siteUrl}/sitemap.xml`,
  ].join("\n");
  const headers = [
    "/*",
    "  X-Content-Type-Options: nosniff",
    "  Referrer-Policy: strict-origin-when-cross-origin",
    "  Permissions-Policy: camera=(), microphone=(), geolocation=()",
    "  X-Frame-Options: SAMEORIGIN",
  ].join("\n");

  await Promise.all([
    writeFile(join(directory, "out/sitemap.xml"), sitemap),
    writeFile(join(directory, "out/robots.txt"), robots),
    writeFile(join(directory, "out/_headers"), headers),
    ...[
      "manifest.webmanifest",
      "favicon.ico",
      "favicon-16x16.png",
      "favicon-32x32.png",
      "apple-touch-icon.png",
      "android-chrome-192x192.png",
      "android-chrome-512x512.png",
      "og-image.png",
    ].map((file) => writeFile(join(directory, "out", file), file)),
    ...routes.map((route) => writeFile(routeOutputPath(directory, route), pageHtml(route))),
  ]);

  return directory;
}

function runVerifier(directory) {
  return run(process.execPath, ["scripts/verify-static-output.mjs"], {
    cwd: directory,
    env: {
      ...process.env,
      NEXT_PUBLIC_INDEX_SITE: "false",
      NEXT_PUBLIC_SITE_URL: siteUrl,
    },
  });
}

test("the static verifier rejects a canonical mutated away from its sitemap URL", async (t) => {
  const directory = await createStaticFixture(t);
  const initial = await runVerifier(directory);
  assert.match(initial.stdout, /Verified 11 exported pages/);

  const aboutPage = routeOutputPath(directory, "/about");
  const html = await readFile(aboutPage, "utf8");
  await writeFile(
    aboutPage,
    html.replace(
      `href="${routeLocation("/about")}"`,
      `href="${siteUrl}/mutated-about"`,
    ),
  );

  await assert.rejects(runVerifier(directory), (error) => {
    assert.equal(error.code, 1);
    assert.match(error.stderr, /canonical.*sitemap URL/i);
    return true;
  });
});

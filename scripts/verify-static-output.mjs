import { readFile, stat } from "node:fs/promises";

const failures = [];

async function exists(path) {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
}

function outputCandidates(url) {
  const pathname = new URL(url).pathname.replace(/\/$/, "");
  if (!pathname) return ["out/index.html"];
  return [`out${pathname}.html`, `out${pathname}/index.html`];
}

for (const requiredFile of ["out/robots.txt", "out/sitemap.xml", "out/_headers"]) {
  if (!(await exists(requiredFile))) failures.push(`Missing static output: ${requiredFile}`);
}

let locations = [];
if (await exists("out/sitemap.xml")) {
  const sitemap = await readFile("out/sitemap.xml", "utf8");
  locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  if (locations.length !== 5 || new Set(locations).size !== 5) {
    failures.push(`Expected 5 unique sitemap URLs, found ${locations.length}`);
  }
}

for (const location of locations) {
  const candidates = outputCandidates(location);
  const file = (await Promise.all(candidates.map(exists))).findIndex(Boolean);
  if (file < 0) {
    failures.push(`Missing exported page for ${location}`);
    continue;
  }
  const html = await readFile(candidates[file], "utf8");
  if (!/<title>[^<]+<\/title>/.test(html)) failures.push(`Missing title: ${location}`);
  if (!/<h1[^>]*>/.test(html)) failures.push(`Missing H1: ${location}`);
  if (!html.includes(`rel="canonical"`)) failures.push(`Missing canonical: ${location}`);
  if (/Example SEO Site|https:\/\/example\.com|REPLACE_BEFORE_LAUNCH/i.test(html)) {
    failures.push(`Unreplaced release placeholder: ${location}`);
  }
}

if (await exists("out/robots.txt")) {
  const robots = await readFile("out/robots.txt", "utf8");
  if (!robots.includes("sitemap.xml")) failures.push("robots.txt lacks sitemap.xml");
}

if (await exists("out/_headers")) {
  const headers = await readFile("out/_headers", "utf8");
  for (const header of [
    "X-Content-Type-Options: nosniff",
    "Referrer-Policy: strict-origin-when-cross-origin",
    "Permissions-Policy: camera=(), microphone=(), geolocation=()",
    "X-Frame-Options: SAMEORIGIN",
  ]) {
    if (!headers.includes(header)) failures.push(`Missing Cloudflare header: ${header}`);
  }
}

if (failures.length) {
  console.error(failures.map((failure) => `- ${failure}`).join("\n"));
  process.exitCode = 1;
} else {
  console.log(`Verified ${locations.length} exported pages and crawl/security contracts.`);
}

import { readFile, stat } from "node:fs/promises";
import { resolveSiteUrl } from "../lib/release-config.mjs";

const failures = [];
const indexSite = process.env.NEXT_PUBLIC_INDEX_SITE === "true";
let expectedSiteUrl;
try {
  expectedSiteUrl = resolveSiteUrl();
} catch (error) {
  console.error(error instanceof Error ? error.message : "Invalid release configuration.");
  process.exit(1);
}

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

for (const requiredFile of [
  "out/robots.txt",
  "out/sitemap.xml",
  "out/manifest.webmanifest",
  "out/_headers",
  "out/favicon.ico",
  "out/favicon-16x16.png",
  "out/favicon-32x32.png",
  "out/apple-touch-icon.png",
  "out/android-chrome-192x192.png",
  "out/android-chrome-512x512.png",
  "out/og-image.png",
]) {
  if (!(await exists(requiredFile))) failures.push(`Missing static output: ${requiredFile}`);
}

let locations = [];
if (await exists("out/sitemap.xml")) {
  const sitemap = await readFile("out/sitemap.xml", "utf8");
  locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  if (locations.length !== 10 || new Set(locations).size !== 10) {
    failures.push(`Expected 10 unique sitemap URLs, found ${locations.length}`);
  }
  for (const location of locations) {
    if (!location.startsWith(`${expectedSiteUrl}/`) && location !== expectedSiteUrl) {
      failures.push(`Sitemap URL does not use configured site URL: ${location}`);
    }
  }
}

const titles = new Set();
const canonicals = new Set();

for (const location of locations) {
  const candidates = outputCandidates(location);
  const file = (await Promise.all(candidates.map(exists))).findIndex(Boolean);
  if (file < 0) {
    failures.push(`Missing exported page for ${location}`);
    continue;
  }

  const html = await readFile(candidates[file], "utf8");
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];

  if (!title) failures.push(`Missing title: ${location}`);
  else if (titles.has(title)) failures.push(`Duplicate title: ${title}`);
  else titles.add(title);

  if (!/<h1[^>]*>/.test(html)) failures.push(`Missing H1: ${location}`);
  if (!canonical) failures.push(`Missing canonical: ${location}`);
  else if (canonical !== location) {
    failures.push(
      `Canonical must match sitemap URL for ${location}: found ${canonical}`,
    );
  } else if (canonicals.has(canonical)) failures.push(`Duplicate canonical: ${canonical}`);
  else canonicals.add(canonical);

  if (!html.includes('property="og:title"')) failures.push(`Missing Open Graph title: ${location}`);
  if (!html.includes('property="og:url"')) failures.push(`Missing Open Graph URL: ${location}`);
  if (!html.includes('name="twitter:card"')) failures.push(`Missing Twitter card: ${location}`);
  if (!html.includes("Treadmill Lab")) failures.push(`Missing product brand: ${location}`);
  if (/Example SEO Site|https:\/\/example\.com|REPLACE_BEFORE_LAUNCH/i.test(html)) {
    failures.push(`Unreplaced release placeholder: ${location}`);
  }

  const expectedRobotsMeta = indexSite ? "index, follow" : "noindex, nofollow";
  const expectedGooglebotMeta = indexSite
    ? "index, follow"
    : "noindex, nofollow, noimageindex";
  const robotsMeta = html.match(/<meta name="robots" content="([^"]+)"/)?.[1];
  const googlebotMeta = html.match(/<meta name="googlebot" content="([^"]+)"/)?.[1];

  if (robotsMeta !== expectedRobotsMeta) {
    failures.push(
      `Incorrect robots meta for ${location}: expected "${expectedRobotsMeta}", found "${robotsMeta ?? "missing"}"`,
    );
  }
  if (googlebotMeta !== expectedGooglebotMeta) {
    failures.push(
      `Incorrect googlebot meta for ${location}: expected "${expectedGooglebotMeta}", found "${googlebotMeta ?? "missing"}"`,
    );
  }
}

if (await exists("out/robots.txt")) {
  const robots = await readFile("out/robots.txt", "utf8");
  const expectedRobotsText = [
    "User-Agent: *",
    "Allow: /",
    "",
    `Sitemap: ${expectedSiteUrl}/sitemap.xml`,
  ].join("\n");
  if (robots.trim() !== expectedRobotsText) {
    failures.push("robots.txt must allow crawling so page-level noindex can be observed");
  }
}

if (await exists("out/_headers")) {
  const headers = await readFile("out/_headers", "utf8");
  for (const header of [
    "X-Content-Type-Options: nosniff",
    "Referrer-Policy: strict-origin-when-cross-origin",
    "Permissions-Policy: camera=(), microphone=(), geolocation=()",
    "X-Frame-Options: SAMEORIGIN",
  ]) {
    if (!headers.includes(header)) failures.push(`Missing static header: ${header}`);
  }
}

if (!(await exists("vercel.json"))) {
  failures.push("Missing target-platform configuration: vercel.json");
} else {
  try {
    const vercelConfig = JSON.parse(await readFile("vercel.json", "utf8"));
    const catchAll = vercelConfig.headers?.find((entry) => entry.source === "/(.*)");
    const configuredHeaders = new Map(
      (catchAll?.headers ?? []).map(({ key, value }) => [key, value]),
    );

    for (const [key, value] of [
      ["X-Content-Type-Options", "nosniff"],
      ["Referrer-Policy", "strict-origin-when-cross-origin"],
      ["Permissions-Policy", "camera=(), microphone=(), geolocation=()"],
      ["X-Frame-Options", "SAMEORIGIN"],
    ]) {
      if (configuredHeaders.get(key) !== value) {
        failures.push(`Missing Vercel header: ${key}: ${value}`);
      }
    }
  } catch (error) {
    failures.push(
      `Invalid target-platform configuration: ${error instanceof Error ? error.message : "unknown error"}`,
    );
  }
}

if (failures.length) {
  console.error(failures.map((failure) => `- ${failure}`).join("\n"));
  process.exitCode = 1;
} else {
  console.log(
    `Verified ${locations.length} exported pages, unique metadata, ${indexSite ? "index" : "noindex"} crawl rules, brand assets, and static plus Vercel security contracts.`,
  );
}

import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { renderToStaticMarkup } from "react-dom/server";
import { JSDOM } from "jsdom";
import Page, { metadata } from "../app/treadmill-steps-calculator/page";
import sitemap from "../app/sitemap";
import { productRoutes } from "../lib/site";
import { estimateTreadmillSteps } from "../lib/treadmill-calculations.mjs";

const route = "/treadmill-steps-calculator";

function stepsAt(mph: number, minutes: number, height: number, activityType: "walking" | "running") {
  return estimateTreadmillSteps({ speed: mph, speedUnit: "mph", durationMinutes: minutes, activityType, height }).steps;
}

test("steps page metadata matches the page contract", () => {
  assert.equal(metadata.title, "Treadmill Steps Calculator – Steps per Minute by Speed");
  assert.equal(
    metadata.description,
    "Enter your treadmill speed and time to estimate how many steps you take. Includes a steps-per-minute chart for every speed from 2.0 to 6.0 mph, in mph or km/h.",
  );
  assert.equal(metadata.alternates?.canonical, route);
  assert.equal(metadata.openGraph?.url, route);
  assert.equal(metadata.openGraph?.title, metadata.title);
  assert.equal((metadata.twitter as { card: string }).card, "summary_large_image");
});

test("steps page renders H1, calculator, four static tables and a derived FAQ", () => {
  const document = new JSDOM(renderToStaticMarkup(<Page />)).window.document;

  assert.equal(document.querySelector("h1")!.textContent, "Treadmill Steps Calculator");
  assert.ok(document.querySelector("form"));
  assert.ok(document.querySelector('script[type="application/ld+json"]'));

  const tables = [...document.querySelectorAll("table")];
  assert.equal(tables.length, 4);
  const rows = (index: number) =>
    [...tables[index].querySelectorAll("tbody tr")].map((row) => [...row.children].map((cell) => cell.textContent));

  const walkPerMinute = rows(0);
  assert.equal(walkPerMinute.length, 9);
  assert.equal(walkPerMinute[0][0], "2.0");
  assert.equal(walkPerMinute[8][0], "6.0");
  assert.equal(walkPerMinute[0][1], "3.2");
  // 3.0 mph row: 160 / 170 / 180 cm, walking
  assert.deepEqual(walkPerMinute[2], [
    "3.0",
    "4.8",
    ...[160, 170, 180].map((height) => String(stepsAt(3, 1, height, "walking"))),
  ]);

  const runPerMinute = rows(1);
  assert.deepEqual(runPerMinute[8].slice(2), [160, 170, 180].map((height) => String(stepsAt(6, 1, height, "running"))));

  const walkTotals = rows(2);
  assert.deepEqual(
    walkTotals[2].slice(2),
    [10, 20, 30, 60].map((minutes) => stepsAt(3, minutes, 170, "walking").toLocaleString("en-US")),
  );
  assert.equal(tables[2].querySelectorAll("thead th").length, 6);

  const text = document.body.textContent ?? "";
  assert.ok(text.includes(stepsAt(3, 16, 170, "walking").toLocaleString("en-US")), "FAQ shows the derived 16 minute figure");
  assert.match(text, /It is an estimate/);
  assert.match(text, /not medical advice/);
  assert.doesNotMatch(text, /NaN|Infinity|undefined/);
});

test("steps page is linked from navigation, sitemap, home, and the pace pages, and links back", async () => {
  assert.ok(productRoutes.some((entry) => entry.href === route));
  assert.ok(sitemap().some((entry) => new URL(entry.url).pathname === route));

  for (const file of ["app/page.tsx", "app/treadmill-pace-calculator/page.tsx", "app/treadmill-pace-conversion-chart/page.tsx"]) {
    const source = await readFile(file, "utf8");
    assert.ok(source.includes(`href="${route}"`), `${file} must link to ${route}`);
  }

  const document = new JSDOM(renderToStaticMarkup(<Page />)).window.document;
  assert.ok(document.querySelector('a[href="/"]'));
  assert.ok(document.querySelector('a[href="/treadmill-pace-calculator"]'));
});

test("home page metadata uses the updated title and description and keeps its H1", async () => {
  const source = await readFile("app/page.tsx", "utf8");

  assert.ok(source.includes('title: "Treadmill Calculator – Pace, Speed, Steps & Calories"'));
  assert.ok(
    source.includes(
      "Calculate treadmill pace, speed, distance, steps and calories in mph or km/h. Free, no sign-up, with focused calculators for pace, incline and steps.",
    ),
  );
  assert.ok(source.includes("<h1>Treadmill Calculator</h1>"));
});

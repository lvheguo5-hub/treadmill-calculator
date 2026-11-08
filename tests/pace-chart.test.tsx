import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { renderToStaticMarkup } from "react-dom/server";
import { JSDOM } from "jsdom";
import Page, { metadata } from "../app/treadmill-pace-conversion-chart/page";
import sitemap from "../app/sitemap";
import { productRoutes } from "../lib/site";

const route = "/treadmill-pace-conversion-chart";

test("chart renders complete static tables with independently checked conversions", () => {
  const document = new JSDOM(renderToStaticMarkup(<Page />)).window.document;
  const tables = document.querySelectorAll("table");
  assert.equal(tables.length, 2);
  const rows = (index: number) => [...tables[index].querySelectorAll("tbody tr")].map(row => [...row.children].map(cell => cell.textContent));
  const mph = rows(0);
  assert.equal(mph.length, 111);
  mph.forEach((row, index) => assert.equal(row[0], ((10 + index) / 10).toFixed(1)));
  assert.deepEqual(mph[0], ["1.0", "1.6", "60:00", "37:17"]);
  assert.deepEqual(mph[50], ["6.0", "9.7", "10:00", "6:13"]);
  assert.deepEqual(mph[60], ["7.0", "11.3", "8:34", "5:20"]);
  assert.deepEqual(mph[110], ["12.0", "19.3", "5:00", "3:06"]);
  const metric = rows(1);
  assert.equal(metric.length, 16);
  metric.forEach((row, index) => assert.equal(row[0], (5 + index).toFixed(1)));
  assert.deepEqual(metric[5], ["10.0", "6.2", "6:00", "9:39"]);
  assert.deepEqual(metric[15], ["20.0", "12.4", "3:00", "4:50"]);
  assert.equal(document.querySelectorAll("input, form").length, 0);
  assert.match(document.querySelector("h1")!.textContent!, /^Treadmill Pace Conversion Chart/);
  assert.ok(document.querySelector('a[href="/treadmill-pace-calculator"]'));
});

test("chart metadata, navigation, sitemap and reciprocal links preserve separate intent", async () => {
  assert.match(String(metadata.title), /^Treadmill Pace Conversion Chart/);
  assert.equal(metadata.alternates?.canonical, route);
  assert.ok(sitemap().some(entry => new URL(entry.url).pathname === route));
  assert.ok(productRoutes.some(entry => entry.href === route));
  const header = await readFile("components/SiteHeader.tsx", "utf8");
  assert.match(header, /productRoutes.map/);
  for (const file of ["app/page.tsx", "app/treadmill-pace-calculator/page.tsx"]) {
    const source = await readFile(file, "utf8");
    assert.ok(source.includes(`href="${route}"`));
    if (file.includes("pace-calculator")) {
      assert.match(source, /title: "Treadmill Pace Calculator"/);
      assert.match(source, /<h1>Treadmill Pace Calculator<\/h1>/);
      assert.match(source, /<PaceConversionTable \/>/);
    }
  }
});

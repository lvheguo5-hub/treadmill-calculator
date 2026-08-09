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


import assert from "node:assert/strict";
import test from "node:test";

import { JSDOM } from "jsdom";
import React from "react";

const dom = new JSDOM("<!doctype html><html><body></body></html>", {
  url: "https://treadmilllab.com/",
});

Object.defineProperties(globalThis, {
  window: { configurable: true, value: dom.window },
  document: { configurable: true, value: dom.window.document },
  navigator: { configurable: true, value: dom.window.navigator },
  HTMLElement: { configurable: true, value: dom.window.HTMLElement },
  Event: { configurable: true, value: dom.window.Event },
  MouseEvent: { configurable: true, value: dom.window.MouseEvent },
  Node: { configurable: true, value: dom.window.Node },
  getComputedStyle: { configurable: true, value: dom.window.getComputedStyle },
});

const { cleanup, fireEvent, render, screen } = await import("@testing-library/react");
const { StepsCalculator } = await import("../components/StepsCalculator");

test.afterEach(() => cleanup());

const value = (label: string | RegExp) => (screen.getByLabelText(label) as HTMLInputElement).value;

test("defaults calculate to the estimate for 3 mph, 30 minutes, 67 in walking", () => {
  const { container } = render(<StepsCalculator />);

  assert.match(container.textContent ?? "", /Enter your speed and time/);
  fireEvent.click(screen.getByRole("button", { name: "Calculate" }));

  assert.equal(screen.queryByRole("alert"), null);
  assert.match(container.querySelector(".result-heading__value")?.textContent ?? "", /^[\d,]+ steps$/);
  const results = container.querySelector(".result-grid")?.textContent ?? "";
  assert.match(results, /Steps per minute/);
  assert.match(results, /1\.5 miles/);
  assert.match(results, /27\.7 in/); // 67 in x 0.413
  assert.match(container.textContent ?? "", /This is an estimate/);
});

test("metric entry matches the 170 cm / 3 mph / 16 minute example", () => {
  const { container } = render(<StepsCalculator />);

  fireEvent.change(screen.getByLabelText("Unit system"), { target: { value: "metric" } });
  fireEvent.change(screen.getByLabelText(/^Speed /), { target: { value: "4.83" } });
  fireEvent.change(screen.getByLabelText(/^Time /), { target: { value: "16" } });
  fireEvent.change(screen.getByLabelText(/^Height /), { target: { value: "170" } });
  fireEvent.click(screen.getByRole("button", { name: "Calculate" }));

  const heading = container.querySelector(".result-heading__value")?.textContent ?? "";
  assert.ok(["1,835 steps", "1,834 steps", "1,836 steps"].includes(heading), heading);
  assert.match(container.querySelector(".result-grid")?.textContent ?? "", /70\.2 cm/);
});

test("unit switching converts speed and height and clamps to supported limits", () => {
  render(<StepsCalculator />);

  fireEvent.change(screen.getByLabelText("Unit system"), { target: { value: "metric" } });
  assert.equal(value(/^Speed /), "4.83");
  assert.equal(value(/^Height /), "170.18");

  fireEvent.change(screen.getByLabelText(/^Height /), { target: { value: "250" } });
  fireEvent.change(screen.getByLabelText("Unit system"), { target: { value: "imperial" } });
  assert.equal(value(/^Height /), "98");
});

test("entering a known step length overrides height and is reported as such", () => {
  const { container } = render(<StepsCalculator />);

  assert.equal(screen.queryByLabelText(/^Step length /), null);
  fireEvent.change(screen.getByLabelText("I know my step length"), { target: { value: "yes" } });
  assert.equal((screen.getByLabelText(/^Height /) as HTMLInputElement).disabled, true);

  fireEvent.click(screen.getByRole("button", { name: "Calculate" }));
  assert.match(screen.getByRole("alert").textContent ?? "", /step length/i);

  fireEvent.change(screen.getByLabelText(/^Step length /), { target: { value: "30" } });
  fireEvent.change(screen.getByLabelText(/^Time /), { target: { value: "20" } });
  fireEvent.click(screen.getByRole("button", { name: "Calculate" }));

  // 3 mph x 20 min = 1 mile = 1609.344 m; 30 in = 0.762 m -> 2112 steps
  assert.equal(screen.queryByRole("alert"), null);
  assert.equal(container.querySelector(".result-heading__value")?.textContent, "2,112 steps");
  assert.match(container.querySelector(".result-grid")?.textContent ?? "", /Your own step length/);
});

test("validation errors are shown and cleared by editing, and Reset restores defaults", () => {
  const { container } = render(<StepsCalculator />);

  fireEvent.change(screen.getByLabelText(/^Time /), { target: { value: "" } });
  fireEvent.click(screen.getByRole("button", { name: "Calculate" }));
  assert.match(screen.getByRole("alert").textContent ?? "", /speed, time, and height/);

  fireEvent.change(screen.getByLabelText(/^Height /), { target: { value: "20" } });
  fireEvent.change(screen.getByLabelText(/^Time /), { target: { value: "30" } });
  fireEvent.click(screen.getByRole("button", { name: "Calculate" }));
  assert.match(screen.getByRole("alert").textContent ?? "", /Height must be between/);

  fireEvent.click(screen.getByRole("button", { name: "Reset" }));
  assert.equal(screen.queryByRole("alert"), null);
  assert.equal(value(/^Height /), "67");
  assert.doesNotMatch(container.textContent ?? "", /NaN|Infinity/);
});

test("numeric inputs publish the supported ranges", () => {
  render(<StepsCalculator />);

  const speed = screen.getByLabelText(/^Speed /) as HTMLInputElement;
  const duration = screen.getByLabelText(/^Time /) as HTMLInputElement;
  const height = screen.getByLabelText(/^Height /) as HTMLInputElement;
  assert.equal(speed.max, "24.85");
  assert.equal(duration.max, "1440");
  assert.equal(height.min, "39");
  assert.equal(height.max, "98");
});

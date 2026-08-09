import assert from "node:assert/strict";
import test from "node:test";

import { JSDOM } from "jsdom";
import React from "react";

const dom = new JSDOM("<!doctype html><html><body></body></html>", {
  url: "https://treadmill-calculator-free.vercel.app/",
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
const { TreadmillCalculator } = await import("../components/TreadmillCalculator");

test.afterEach(() => cleanup());

test("a user can calculate from M:SS pace with an explicit activity type", () => {
  const { container } = render(<TreadmillCalculator />);

  fireEvent.change(screen.getByLabelText("Speed or pace"), {
    target: { value: "pace" },
  });
  const paceInput = screen.getByLabelText(/^Pace /) as HTMLInputElement;
  assert.equal(paceInput.value, "7:30");

  fireEvent.change(screen.getByLabelText("Activity type"), {
    target: { value: "walking" },
  });
  fireEvent.change(paceInput, { target: { value: "6:30" } });
  fireEvent.click(screen.getByRole("button", { name: "Calculate" }));

  assert.equal(screen.queryByRole("alert"), null);
  assert.match(screen.getByRole("status").textContent ?? "", /walking equation.*up to 6 km\/h/i);
  assert.match(screen.getByText("Belt speed").parentElement?.textContent ?? "", /9\.23 km\/h/);
  assert.match(screen.getByText("Belt speed").parentElement?.textContent ?? "", /5\.74 mph/);
  assert.equal(container.querySelector(".result-heading__value")?.textContent, "4.62 km");
});

test("the primary distance follows the selected unit system", () => {
  const { container } = render(<TreadmillCalculator />);

  fireEvent.change(screen.getByLabelText("Unit system"), {
    target: { value: "imperial" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Calculate" }));

  assert.equal(container.querySelector(".result-heading__value")?.textContent, "2.49 miles");
  assert.match(screen.getByText("Belt speed").parentElement?.textContent ?? "", /4\.97 mph/);
});

test("invalid pace seconds produce a validation error, not a scope warning", () => {
  render(<TreadmillCalculator />);

  fireEvent.change(screen.getByLabelText("Speed or pace"), {
    target: { value: "pace" },
  });
  fireEvent.change(screen.getByLabelText(/^Pace /), {
    target: { value: "6:60" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Calculate" }));

  assert.match(screen.getByRole("alert").textContent ?? "", /seconds must be between 00 and 59/i);
  assert.equal(screen.queryByRole("status"), null);
});

test("numeric inputs publish the same supported ranges enforced by the engine", () => {
  render(<TreadmillCalculator />);

  const speed = screen.getByLabelText(/^Speed \(/) as HTMLInputElement;
  const weight = screen.getByLabelText(/^Weight /) as HTMLInputElement;
  const duration = screen.getByLabelText(/^Duration /) as HTMLInputElement;

  assert.equal(speed.min, "0.1");
  assert.equal(speed.max, "40");
  assert.equal(weight.min, "20");
  assert.equal(weight.max, "500");
  assert.equal(duration.min, "0.1");
  assert.equal(duration.max, "1440");
});

test("an out-of-range error can be corrected and Reset restores a clean default", () => {
  const { container } = render(<TreadmillCalculator />);

  const duration = screen.getByLabelText(/^Duration /) as HTMLInputElement;
  fireEvent.change(duration, { target: { value: "1441" } });
  fireEvent.click(screen.getByRole("button", { name: "Calculate" }));
  assert.match(screen.getByRole("alert").textContent ?? "", /Duration must be between/i);

  fireEvent.change(duration, { target: { value: "30" } });
  fireEvent.click(screen.getByRole("button", { name: "Calculate" }));
  assert.equal(screen.queryByRole("alert"), null);
  assert.ok(container.querySelector(".result-heading__value"));

  fireEvent.click(screen.getByRole("button", { name: "Reset" }));
  assert.equal((screen.getByLabelText(/^Speed \(/) as HTMLInputElement).value, "8");
  assert.equal((screen.getByLabelText(/^Weight /) as HTMLInputElement).value, "70");
  assert.equal((screen.getByLabelText(/^Duration /) as HTMLInputElement).value, "30");
  assert.equal(screen.queryByRole("alert"), null);
  assert.equal(screen.queryByRole("status"), null);
  assert.equal(container.querySelector(".result-heading__value"), null);
});

test("changing activity type clears an obsolete range warning", () => {
  render(<TreadmillCalculator />);

  fireEvent.change(screen.getByLabelText("Activity type"), {
    target: { value: "walking" },
  });
  fireEvent.change(screen.getByLabelText(/^Speed \(/), { target: { value: "8" } });
  fireEvent.click(screen.getByRole("button", { name: "Calculate" }));
  assert.match(screen.getByRole("status").textContent ?? "", /walking equation/i);

  fireEvent.change(screen.getByLabelText("Activity type"), {
    target: { value: "running" },
  });
  assert.equal(screen.queryByRole("status"), null);
});

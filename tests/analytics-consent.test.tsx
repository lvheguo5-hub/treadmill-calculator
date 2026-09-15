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
  Node: { configurable: true, value: dom.window.Node },
});
const { cleanup, fireEvent, render, screen } = await import("@testing-library/react");
const { GoogleAnalytics } = await import("../components/GoogleAnalytics");

test.afterEach(() => {
  cleanup();
  window.localStorage.clear();
  window.dataLayer = [];
  delete window.gtag;
  document.cookie = "_internal=; Max-Age=0; path=/";
});

test("consent emits the Google command protocol, not plain arrays, with internal traffic before config", () => {
  document.cookie = "_internal=1; path=/";
  render(<GoogleAnalytics measurementId="G-N8299S9GXJ" />);
  assert.equal(document.querySelector('script[src*="googletagmanager"]'), null);
  assert.equal(window.dataLayer, undefined);
  fireEvent.click(screen.getByRole("button", { name: "Allow analytics" }));
  const queue = window.dataLayer as IArguments[] | undefined;
  assert.ok(queue && queue.length === 4);
  for (const command of queue) {
    assert.equal(Object.prototype.toString.call(command), "[object Arguments]");
    assert.equal(Array.isArray(command), false);
  }
  assert.equal(queue[0][0], "consent");
  assert.equal(queue[0][2].analytics_storage, "granted");
  assert.equal(queue[2][0], "set");
  assert.equal(queue[2][1].traffic_type, "internal");
  assert.equal(queue[3][0], "config");
  assert.equal(queue[3][1], "G-N8299S9GXJ");
  assert.equal(queue[3][2].traffic_type, "internal");
  assert.ok(document.querySelector('script[src*="googletagmanager"]'));
  fireEvent.click(screen.getByRole("button", { name: "Analytics settings" }));
  assert.equal(document.querySelector('script[src*="googletagmanager"]'), null);
  fireEvent.click(screen.getByRole("button", { name: "No thanks" }));
  assert.equal(document.querySelector('script[src*="googletagmanager"]'), null);
  const last = (window.dataLayer as unknown as IArguments[]).at(-1)!;
  assert.equal(last[2].analytics_storage, "denied");
});

test("ordinary visitors are not marked internal and an invalid ID does not load analytics", () => {
  const first = render(<GoogleAnalytics measurementId="invalid" />);
  assert.equal(screen.queryByRole("region", { name: "Analytics choices" }), null);
  first.unmount();
  render(<GoogleAnalytics measurementId="G-N8299S9GXJ" />);
  fireEvent.click(screen.getByRole("button", { name: "Allow analytics" }));
  const config = (window.dataLayer as IArguments[]).find(command => command[0] === "config");
  assert.equal(config?.[2].traffic_type, undefined);
});

import assert from "node:assert/strict";
import test from "node:test";

import { resolveSiteUrl } from "../lib/release-config.mjs";

test("preview builds may use the planned Vercel URL while remaining noindex", () => {
  assert.equal(
    resolveSiteUrl({
      NEXT_PUBLIC_INDEX_SITE: "false",
      NEXT_PUBLIC_SITE_URL: "https://treadmill-calculator-free.vercel.app/",
    }),
    "https://treadmill-calculator-free.vercel.app",
  );
});

test("indexing requires an explicit custom HTTPS canonical", () => {
  assert.throws(
    () => resolveSiteUrl({ NEXT_PUBLIC_INDEX_SITE: "true" }),
    /explicit NEXT_PUBLIC_SITE_URL/i,
  );
  assert.throws(
    () =>
      resolveSiteUrl({
        NEXT_PUBLIC_INDEX_SITE: "true",
        NEXT_PUBLIC_SITE_URL: "https://treadmill-calculator-free.vercel.app",
      }),
    /custom domain/i,
  );
  assert.throws(
    () =>
      resolveSiteUrl({
        NEXT_PUBLIC_INDEX_SITE: "true",
        NEXT_PUBLIC_SITE_URL: "http://treadmilllab.com",
      }),
    /HTTPS/i,
  );
  assert.equal(
    resolveSiteUrl({
      NEXT_PUBLIC_INDEX_SITE: "true",
      NEXT_PUBLIC_SITE_URL: "https://treadmilllab.com/",
    }),
    "https://treadmilllab.com",
  );
});

test("indexing rejects Vercel preview hostnames with a trailing dot", () => {
  for (const siteUrl of [
    "https://vercel.app.",
    "https://treadmill-calculator-free.vercel.app.",
  ]) {
    assert.throws(
      () =>
        resolveSiteUrl({
          NEXT_PUBLIC_INDEX_SITE: "true",
          NEXT_PUBLIC_SITE_URL: siteUrl,
        }),
      /custom domain/i,
    );
  }
});

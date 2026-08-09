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

test("indexing rejects hosted previews, local and IP hosts, and reserved domains", () => {
  for (const siteUrl of [
    "https://vercel.app",
    "https://treadmill-calculator-free.vercel.app",
    "https://treadmill-calculator-free.vercel.app.",
    "https://treadmill-lab.netlify.app",
    "https://treadmill-lab.pages.dev",
    "https://treadmill-lab.github.io",
    "https://localhost",
    "https://preview.localhost",
    "https://127.0.0.1",
    "https://127.1",
    "https://192.168.1.4",
    "https://[::1]",
    "https://[2001:db8::1]",
    "https://example.com",
    "https://preview.example.net",
    "https://treadmill.example",
    "https://treadmill.invalid",
    "https://treadmill.test",
    "https://intranet",
  ]) {
    assert.throws(
      () =>
        resolveSiteUrl({
          NEXT_PUBLIC_INDEX_SITE: "true",
          NEXT_PUBLIC_SITE_URL: siteUrl,
        }),
      /custom domain/i,
      siteUrl,
    );
  }
});

test("indexing accepts only a component-free HTTPS origin", () => {
  for (const siteUrl of [
    "http://treadmilllab.com",
    "ftp://treadmilllab.com",
    "https://user:secret@treadmilllab.com",
    "https://@treadmilllab.com",
    "https://treadmilllab.com:443",
    "https://treadmilllab.com:8443",
    "https://treadmilllab.com/path",
    "https://treadmilllab.com?",
    "https://treadmilllab.com/?campaign=launch",
    "https://treadmilllab.com#",
    "https://treadmilllab.com/#launch",
    "https://treadmilllab.com.",
    "not-a-url",
  ]) {
    assert.throws(
      () =>
        resolveSiteUrl({
          NEXT_PUBLIC_INDEX_SITE: "true",
          NEXT_PUBLIC_SITE_URL: siteUrl,
        }),
      /(custom domain|HTTPS|origin)/i,
      siteUrl,
    );
  }

  assert.equal(
    resolveSiteUrl({
      NEXT_PUBLIC_INDEX_SITE: "true",
      NEXT_PUBLIC_SITE_URL: "https://www.treadmilllab.com/",
    }),
    "https://www.treadmilllab.com",
  );
});

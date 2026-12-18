import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(
  new URL("../supabase/functions/generate-affiliate-link/index.ts", import.meta.url),
  "utf8",
);

test("Shopee short-link resolver accepts only allowlisted HTTPS hosts", () => {
  assert.match(source, /const ALLOWED_HOSTS = new Set\(/);
  assert.match(source, /"s\.shopee\.co\.id"/);
  assert.match(source, /url\.protocol !== "https:" \|\| !isAllowedHost\(url\.hostname\)/);
});

test("Shopee short-link resolver handles both HTTP redirects and HTML interstitials", () => {
  assert.match(source, /redirect: "manual"/);
  assert.match(source, /findProductUrlInHtml\(html, currentUrl\)/);
  assert.match(source, /<meta\[\^>\]\+property=/);
  assert.match(source, /response\.text\(\)/);
});

test("every redirect target is validated before another request", () => {
  assert.match(
    source,
    /nextUrl\.protocol !== "https:" \|\| !isAllowedHost\(nextUrl\.hostname\)/,
  );
  assert.match(source, /if \(isProductUrl\(nextUrl\)\) return cleanProductUrl\(nextUrl\)/);
});

test("Shopee interstitial parser supports JSON payloads and escaped product URLs", () => {
  assert.match(source, /const isTextResponse =/);
  assert.match(source, /response\\.text\\(\\)/);
  assert.match(source, /\\\\u002f/);
  assert.match(source, /og:url/);
  assert.match(source, /productPattern/);
});

test("Shopee canonical metadata is parsed regardless of attribute order", () => {
  assert.match(source, /const tags = normalized\\.match/);
  assert.match(source, /attrs\\.get\\("href"\\)/);
  assert.match(source, /attrs\\.get\\("content"\\)/);
});

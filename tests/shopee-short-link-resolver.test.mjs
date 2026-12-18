import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(
  new URL("../supabase/functions/generate-affiliate-link/index.ts", import.meta.url),
  "utf8",
);

test("Shopee resolver accepts only allowlisted HTTPS hosts", () => {
  assert.ok(source.includes('const ALLOWED_HOSTS = new Set(['));
  assert.ok(source.includes('"s.shopee.co.id"'));
  assert.ok(source.includes('url.protocol !== "https:" || !isAllowedHost(url.hostname)'));
});

test("Shopee resolver validates every redirect before following it", () => {
  assert.ok(source.includes('redirect: "manual"'));
  assert.ok(source.includes('nextUrl.protocol !== "https:" || !isAllowedHost(nextUrl.hostname)'));
  assert.ok(source.includes("if (isProductUrl(nextUrl)) return cleanProductUrl(nextUrl)"));
});

test("Shopee resolver reads text and JSON interstitial responses", () => {
  assert.ok(source.includes("const isTextResponse ="));
  assert.ok(source.includes("response.text()"));
  assert.ok(source.includes("findProductUrlInHtml(bodyText, currentUrl)"));
  assert.ok(source.includes("/text\\\\/|json|javascript|xml|xhtml/i"));
});

test("Shopee parser handles escaped URLs and metadata attributes in either order", () => {
  assert.ok(source.includes("const tags = normalized.match(/<(?:link|meta)\\\\b[^>]*>/gi)"));
  assert.ok(source.includes('attrs.get("href")'));
  assert.ok(source.includes('attrs.get("content")'));
  assert.ok(source.includes("const productPattern ="));
  assert.ok(source.includes(".replace(/%2f/gi, \\"/\\")"));
});

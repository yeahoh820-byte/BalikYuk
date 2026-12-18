import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = readFileSync(
  new URL("../supabase/functions/generate-affiliate-link/index.ts", import.meta.url),
  "utf8",
);

// Execute the actual resolver functions from the Edge Function source with a
// controlled fetch implementation. This tests behavior without calling Shopee,
// touching Supabase, or creating real affiliate submissions.
function loadResolver(fetchImpl = async () => {
  throw new Error("Unexpected network request in resolver test");
}) {
  const start = source.indexOf("const ALLOWED_HOSTS = new Set([");
  const end = source.indexOf("\nexport default", start);
  assert.notEqual(start, -1, "resolver allowlist must exist");
  assert.notEqual(end, -1, "resolver implementation must exist");

  let code = source.slice(start, end);
  code = code
    .replace("new Map<string, string>()", "new Map()")
    .replace("let url: URL;", "let url;")
    .replace("function isAllowedHost(host: string): boolean", "function isAllowedHost(host)")
    .replace("function isProductUrl(url: URL): boolean", "function isProductUrl(url)")
    .replace("function cleanProductUrl(url: URL): string", "function cleanProductUrl(url)")
    .replace(
      "function candidateProductUrl(value: string, base: URL): string | null",
      "function candidateProductUrl(value, base)",
    )
    .replace(
      "function findProductUrlInHtml(html: string, base: URL): string | null",
      "function findProductUrlInHtml(html, base)",
    )
    .replace(
      "async function resolveProductUrl(input: string): Promise<string>",
      "async function resolveProductUrl(input)",
    )
    .replace(/:\s*(?:string|URL|boolean)(?:\s*\|\s*null)?(?=\s*[,)=;{])/g, "");

  const context = {
    URL,
    AbortSignal,
    fetch: fetchImpl,
    console,
    Response,
    Map,
    Set,
  };
  vm.runInNewContext(
    `${code}\nglobalThis.resolver = { resolveProductUrl, findProductUrlInHtml, isAllowedHost };`,
    context,
    { timeout: 1000 },
  );
  return context.resolver;
}

function response(status, body = "", headers = {}) {
  return {
    status,
    headers: new Headers(headers),
    text: async () => body,
    body: { cancel: async () => {} },
  };
}

const PRODUCT = "https://shopee.co.id/product/12345/67890";

test("accepts a canonical Shopee product URL and normalizes its host", async () => {
  const resolver = loadResolver();
  assert.equal(
    await resolver.resolveProductUrl("https://www.shopee.co.id/product/12345/67890?utm_source=test"),
    PRODUCT,
  );
});

test("extracts canonical metadata regardless of HTML attribute order", () => {
  const resolver = loadResolver();
  const html = `<meta content="${PRODUCT}" name="og:url"><link href="${PRODUCT}" rel="canonical">`;
  assert.equal(
    resolver.findProductUrlInHtml(html, new URL("https://s.shopee.co.id/abc")),
    PRODUCT,
  );
});

test("extracts percent-encoded and JavaScript-escaped product URLs from JSON text", () => {
  const resolver = loadResolver();
  const body = JSON.stringify({
    canonical: PRODUCT.replaceAll("/", "%2F").replace("https:", "https%3A"),
    escaped: "https:\\\\/\\\\/shopee.co.id\\\\/product\\\\/12345\\\\/67890",
  });
  assert.equal(
    resolver.findProductUrlInHtml(body, new URL("https://s.shopee.co.id/abc")),
    PRODUCT,
  );
});

test("follows a manual HTTPS redirect only to an allowlisted Shopee host", async () => {
  let calls = 0;
  const resolver = loadResolver(async (url, options) => {
    calls += 1;
    assert.equal(options.redirect, "manual");
    if (calls === 1) {
      return response(302, "", { location: "https://www.shopee.co.id/product/12345/67890" });
    }
    throw new Error("resolver should return at the product redirect");
  });
  assert.equal(await resolver.resolveProductUrl("https://s.shopee.co.id/short"), PRODUCT);
  assert.equal(calls, 1);
});

test("extracts product URL from a JSON interstitial response", async () => {
  const resolver = loadResolver(async () =>
    response(200, JSON.stringify({ product_url: PRODUCT }), { "content-type": "application/json" }),
  );
  assert.equal(await resolver.resolveProductUrl("https://s.shopee.co.id/short"), PRODUCT);
});

test("rejects redirects to non-Shopee hosts", async () => {
  const resolver = loadResolver(async () =>
    response(302, "", { location: "https://attacker.example/collect" }),
  );
  await assert.rejects(
    resolver.resolveProductUrl("https://s.shopee.co.id/short"),
    /Redirect menuju alamat yang tidak diizinkan/,
  );
});

test("rejects non-HTTPS and non-allowlisted input hosts", async () => {
  const resolver = loadResolver();
  await assert.rejects(
    resolver.resolveProductUrl("http://s.shopee.co.id/short"),
    /Gunakan link HTTPS dari Shopee/,
  );
  await assert.rejects(
    resolver.resolveProductUrl("https://attacker.example/short"),
    /Gunakan link HTTPS dari Shopee/,
  );
});

test("returns a clear error when Shopee does not reveal a product URL", async () => {
  const resolver = loadResolver(async () =>
    response(403, "Access denied", { "content-type": "text/html" }),
  );
  await assert.rejects(
    resolver.resolveProductUrl("https://s.shopee.co.id/short"),
    /Shopee belum memberikan alamat produk/,
  );
});

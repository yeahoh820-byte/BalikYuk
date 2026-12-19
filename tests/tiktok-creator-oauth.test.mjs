import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const helperPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../functions/api/tiktok/_oauth.js");
const helperSource = fs.readFileSync(helperPath, "utf8");
const oauth = await import("data:text/javascript;base64," + Buffer.from(helperSource).toString("base64"));
const { createState, verifyState, readCookie, stateCookie, clearStateCookie, STATE_COOKIE } = oauth;

const secret = "test-only-secret-that-is-not-a-real-app-secret";
const now = 1_800_000_000_000;

test("creates a signed state accepted only with matching callback state and cookie", async () => {
  const state = await createState(secret, now);
  assert.equal(await verifyState(state, state, secret, now + 1000), true);
  assert.equal(await verifyState(state, "", secret, now + 1000), false);
  assert.equal(await verifyState(state + "x", state, secret, now + 1000), false);
  assert.equal(await verifyState(state, state, "wrong-secret", now + 1000), false);
});

test("rejects expired, malformed, and tampered OAuth state", async () => {
  const state = await createState(secret, now);
  assert.equal(await verifyState(state, state, secret, now + 11 * 60 * 1000), false);
  assert.equal(await verifyState("not-a-state", "not-a-state", secret, now), false);
  const [payload, signature] = state.split(".");
  assert.equal(await verifyState(payload + "." + signature.slice(0, -1) + "A", state, secret, now), false);
});

test("state cookie is secure, HTTP-only, scoped and short-lived", async () => {
  const state = await createState(secret, now);
  const cookie = stateCookie(state);
  assert.ok(cookie.startsWith(STATE_COOKIE + "="));
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /Secure/);
  assert.match(cookie, /SameSite=Lax/);
  assert.match(cookie, /Max-Age=600/);
  assert.match(clearStateCookie(), /Max-Age=0/);
});

test("reads only the named cookie from a request", () => {
  const request = new Request("https://fixkembalian.pages.dev/api/tiktok/callback", {
    headers: { Cookie: "other=abc; __Secure-fk_tiktok_creator_state=state-value; x=y" }
  });
  assert.equal(readCookie(request, STATE_COOKIE), "state-value");
  assert.equal(readCookie(request, "missing"), "");
});

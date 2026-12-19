import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { webcrypto } from "node:crypto";

globalThis.crypto ||= webcrypto;
const sourcePath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../functions/api/tiktok/_tokens.js");
const source = fs.readFileSync(sourcePath, "utf8");
const tokens = await import("data:text/javascript;base64," + Buffer.from(source).toString("base64"));

class MemoryKV {
  values = new Map();
  async put(key, value) { this.values.set(key, value); }
  async get(key) { return this.values.get(key) || null; }
  async delete(key) { this.values.delete(key); }
}

function env() {
  const key = webcrypto.getRandomValues(new Uint8Array(32));
  let binary = "";
  for (const byte of key) binary += String.fromCharCode(byte);
  return {
    TIKTOK_APP_KEY: "test-app-key",
    TIKTOK_APP_SECRET: "test-app-secret",
    TIKTOK_TOKEN_ENCRYPTION_KEY: btoa(binary),
    TIKTOK_CREATOR_TOKENS: new MemoryKV()
  };
}

test("Creator tokens are encrypted at rest and can be loaded", async () => {
  const e = env();
  await tokens.saveCreatorTokens(e, {
    open_id: "creator-123", user_type: 1, access_token: "access-secret",
    refresh_token: "refresh-secret", access_token_expire_in: Math.floor(Date.now()/1000)+3600,
    refresh_token_expire_in: Math.floor(Date.now()/1000)+86400, granted_scopes: ["creator.affiliate_collaboration.read"]
  });
  const raw = await e.TIKTOK_CREATOR_TOKENS.get("creator-token:creator-123");
  assert.ok(raw);
  assert.equal(raw.includes("access-secret"), false);
  assert.equal(raw.includes("refresh-secret"), false);
  const loaded = await tokens.loadCreatorTokens(e, "creator-123");
  assert.equal(loaded.access_token, "access-secret");
  assert.equal(loaded.refresh_token, "refresh-secret");
  assert.equal(loaded.user_type, 1);
});

test("refresh rotates and persists both tokens without exposing them", async () => {
  const e = env();
  await tokens.saveCreatorTokens(e, {
    open_id: "creator-456", user_type: 1, access_token: "old-access",
    refresh_token: "old-refresh", access_token_expire_in: Math.floor(Date.now()/1000)-1,
    refresh_token_expire_in: Math.floor(Date.now()/1000)+86400, granted_scopes: ["creator.test"]
  });
  let requested;
  const refreshed = await tokens.refreshCreatorTokens(e, "creator-456", {
    fetchImpl: async url => {
      requested = new URL(url);
      return new Response(JSON.stringify({ code: 0, data: {
        access_token: "new-access", refresh_token: "new-refresh",
        access_token_expire_in: Math.floor(Date.now()/1000)+3600,
        refresh_token_expire_in: Math.floor(Date.now()/1000)+86400
      }}), { status: 200, headers: { "Content-Type": "application/json" } });
    }
  });
  assert.equal(requested.searchParams.get("grant_type"), "refresh_token");
  assert.equal(refreshed.access_token, "new-access");
  assert.equal(refreshed.refresh_token, "new-refresh");
  const stored = await tokens.loadCreatorTokens(e, "creator-456");
  assert.equal(stored.access_token, "new-access");
  assert.equal(stored.refresh_token, "new-refresh");
});

test("refresh is skipped while access token is still valid", async () => {
  const e = env();
  await tokens.saveCreatorTokens(e, {
    open_id: "creator-789", user_type: 1, access_token: "valid-access",
    refresh_token: "valid-refresh", access_token_expire_in: Math.floor(Date.now()/1000)+3600,
    refresh_token_expire_in: Math.floor(Date.now()/1000)+86400
  });
  let called = false;
  const current = await tokens.refreshCreatorTokens(e, "creator-789", {
    fetchImpl: async () => { called = true; throw new Error("should not fetch"); }
  });
  assert.equal(called, false);
  assert.equal(current.access_token, "valid-access");
});

test("expired refresh token requires reconnect and delete removes stored record", async () => {
  const e = env();
  await tokens.saveCreatorTokens(e, {
    open_id: "creator-expired", user_type: 1, access_token: "expired-access",
    refresh_token: "expired-refresh", access_token_expire_in: Math.floor(Date.now()/1000)-10,
    refresh_token_expire_in: Math.floor(Date.now()/1000)-1
  });
  await assert.rejects(tokens.refreshCreatorTokens(e, "creator-expired"), /refresh token has expired/);
  await tokens.deleteCreatorTokens(e, "creator-expired");
  assert.equal(await tokens.loadCreatorTokens(e, "creator-expired"), null);
});

test("missing encryption key and malformed encrypted record fail closed", async () => {
  const e = env();
  await assert.rejects(tokens.saveCreatorTokens({...e, TIKTOK_TOKEN_ENCRYPTION_KEY: ""}, {
    open_id:"bad",access_token:"x",refresh_token:"y"
  }), /not configured/);
  await e.TIKTOK_CREATOR_TOKENS.put("creator-token:broken", "not-json");
  await assert.rejects(tokens.loadCreatorTokens(e, "broken"));
});

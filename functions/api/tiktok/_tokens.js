const TOKEN_KEY_PREFIX = "creator-token:";
const TOKEN_REFRESH_ENDPOINT = "https://auth.tiktok-shops.com/api/v2/token/refresh";

function decodeBase64(value) {
  const binary = atob(value);
  return Uint8Array.from(binary, char => char.charCodeAt(0));
}

function encodeBase64(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

async function encryptionKey(env) {
  if (!env.TIKTOK_TOKEN_ENCRYPTION_KEY) throw new Error("Token encryption is not configured.");
  const raw = decodeBase64(env.TIKTOK_TOKEN_ENCRYPTION_KEY);
  if (raw.byteLength !== 32) throw new Error("Token encryption key must be 32 bytes.");
  return crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]);
}

async function encryptJson(value, env) {
  const key = await encryptionKey(env);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const plaintext = new TextEncoder().encode(JSON.stringify(value));
  const ciphertext = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, plaintext);
  return JSON.stringify({ v: 1, alg: "A256GCM", iv: encodeBase64(iv), data: encodeBase64(new Uint8Array(ciphertext)) });
}

async function decryptJson(serialized, env) {
  const record = JSON.parse(serialized);
  if (record.v !== 1 || record.alg !== "A256GCM" || !record.iv || !record.data) {
    throw new Error("Stored token record has an unsupported format.");
  }
  const key = await encryptionKey(env);
  const plaintext = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: decodeBase64(record.iv) },
    key,
    decodeBase64(record.data)
  );
  return JSON.parse(new TextDecoder().decode(plaintext));
}

function tokenKey(openId) {
  if (!openId || typeof openId !== "string" || openId.length > 256) throw new Error("Invalid Creator identity.");
  return TOKEN_KEY_PREFIX + encodeURIComponent(openId);
}

export async function saveCreatorTokens(env, tokenData) {
  if (!env.TIKTOK_CREATOR_TOKENS) throw new Error("Creator token KV binding is missing.");
  if (!tokenData?.open_id || !tokenData.access_token || !tokenData.refresh_token) {
    throw new Error("TikTok token response is incomplete.");
  }
  const now = Math.floor(Date.now() / 1000);
  const record = {
    open_id: tokenData.open_id,
    user_type: Number(tokenData.user_type),
    access_token: tokenData.access_token,
    refresh_token: tokenData.refresh_token,
    access_token_expire_at: Number(tokenData.access_token_expire_in || now + 86400),
    refresh_token_expire_at: Number(tokenData.refresh_token_expire_in || now + 86400 * 30),
    granted_scopes: Array.isArray(tokenData.granted_scopes) ? tokenData.granted_scopes : [],
    updated_at: now
  };
  await env.TIKTOK_CREATOR_TOKENS.put(tokenKey(record.open_id), await encryptJson(record, env));
  return { open_id: record.open_id, granted_scopes: record.granted_scopes, access_token_expire_at: record.access_token_expire_at };
}

export async function loadCreatorTokens(env, openId) {
  if (!env.TIKTOK_CREATOR_TOKENS) throw new Error("Creator token KV binding is missing.");
  const serialized = await env.TIKTOK_CREATOR_TOKENS.get(tokenKey(openId));
  return serialized ? decryptJson(serialized, env) : null;
}

export async function refreshCreatorTokens(env, openId, options = {}) {
  const current = await loadCreatorTokens(env, openId);
  if (!current) throw new Error("No stored Creator authorization was found.");
  const now = Math.floor(Date.now() / 1000);
  if (current.refresh_token_expire_at <= now) throw new Error("Creator refresh token has expired; reconnect the Creator account.");
  if (current.access_token_expire_at > now + 300) return current;

  const { TIKTOK_APP_KEY: appKey, TIKTOK_APP_SECRET: appSecret } = env;
  if (!appKey || !appSecret) throw new Error("TikTok app credentials are not configured.");
  const endpoint = new URL(TOKEN_REFRESH_ENDPOINT);
  endpoint.searchParams.set("app_key", appKey);
  endpoint.searchParams.set("app_secret", appSecret);
  endpoint.searchParams.set("refresh_token", current.refresh_token);
  endpoint.searchParams.set("grant_type", "refresh_token");

  const fetchImpl = options.fetchImpl || fetch;
  const result = await fetchImpl(endpoint.toString(), {
    method: "GET",
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(10000)
  });
  if (!result.ok) throw new Error("TikTok token refresh request failed.");
  const payload = await result.json();
  if (Number(payload?.code) !== 0 || !payload?.data?.access_token || !payload?.data?.refresh_token) {
    throw new Error("TikTok rejected the Creator token refresh.");
  }

  const updated = {
    ...current,
    access_token: payload.data.access_token,
    refresh_token: payload.data.refresh_token,
    access_token_expire_at: Number(payload.data.access_token_expire_in || now + 86400),
    refresh_token_expire_at: Number(payload.data.refresh_token_expire_in || current.refresh_token_expire_at),
    granted_scopes: Array.isArray(payload.data.granted_scopes) ? payload.data.granted_scopes : current.granted_scopes,
    updated_at: now
  };
  await env.TIKTOK_CREATOR_TOKENS.put(tokenKey(openId), await encryptJson(updated, env));
  return updated;
}

export async function deleteCreatorTokens(env, openId) {
  if (!env.TIKTOK_CREATOR_TOKENS) throw new Error("Creator token KV binding is missing.");
  await env.TIKTOK_CREATOR_TOKENS.delete(tokenKey(openId));
}

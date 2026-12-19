const STATE_COOKIE = "__Secure-fk_tiktok_creator_state";
const STATE_TTL_SECONDS = 10 * 60;

function base64url(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64url(value) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(normalized + "=".repeat((4 - normalized.length % 4) % 4));
  return Uint8Array.from(binary, char => char.charCodeAt(0));
}

async function hmac(value, secret) {
  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
  return base64url(new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value))));
}

export async function createState(secret, now = Date.now()) {
  const nonce = new Uint8Array(32);
  crypto.getRandomValues(nonce);
  const payload = base64url(new TextEncoder().encode(JSON.stringify({
    nonce: base64url(nonce),
    exp: Math.floor(now / 1000) + STATE_TTL_SECONDS
  })));
  return payload + "." + await hmac(payload, secret);
}

export async function verifyState(state, cookieValue, secret, now = Date.now()) {
  if (!state || !cookieValue || state.length > 2048 || cookieValue.length > 2048) return false;
  const [payload, signature, extra] = state.split(".");
  const [cookiePayload, cookieSignature, cookieExtra] = cookieValue.split(".");
  if (!payload || !signature || extra || payload !== cookiePayload || signature !== cookieSignature || cookieExtra) return false;
  const expected = await hmac(payload, secret);
  if (signature !== expected) return false;
  try {
    const decoded = new TextDecoder().decode(fromBase64url(payload));
    const parsed = JSON.parse(decoded);
    return typeof parsed.nonce === "string" &&
      Number.isInteger(parsed.exp) &&
      parsed.exp >= Math.floor(now / 1000) &&
      parsed.exp <= Math.floor(now / 1000) + STATE_TTL_SECONDS;
  } catch {
    return false;
  }
}

export function readCookie(request, name) {
  const cookie = request.headers.get("Cookie") || "";
  for (const part of cookie.split(";")) {
    const index = part.indexOf("=");
    if (index < 0) continue;
    if (part.slice(0, index).trim() === name) return part.slice(index + 1).trim();
  }
  return "";
}

export function stateCookie(value, maxAge = STATE_TTL_SECONDS) {
  return `${STATE_COOKIE}=${value}; Max-Age=${maxAge}; Path=/api/tiktok; HttpOnly; Secure; SameSite=Lax`;
}

export function clearStateCookie() {
  return stateCookie("", 0);
}

export { STATE_COOKIE, STATE_TTL_SECONDS };

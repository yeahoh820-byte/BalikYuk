import { clearStateCookie, readCookie, verifyState, STATE_COOKIE } from "./_oauth.js";
import { saveCreatorTokens } from "./_tokens.js";

const TOKEN_ENDPOINT = "https://auth.tiktok-shops.com/api/v2/token/get";

function response(message, status, cookie = clearStateCookie()) {
  return new Response(message, {
    status,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "Set-Cookie": cookie,
      "X-Content-Type-Options": "nosniff"
    }
  });
}

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const { TIKTOK_APP_KEY: appKey, TIKTOK_APP_SECRET: appSecret } = context.env;
  const state = url.searchParams.get("state") || "";
  const code = url.searchParams.get("code") || "";
  const error = url.searchParams.get("error");

  if (error) return response("Otorisasi TikTok Creator dibatalkan atau ditolak.");
  if (!appKey || !appSecret) return response("Konfigurasi TikTok belum lengkap di Cloudflare.", 503);
  if (!await verifyState(state, readCookie(context.request, STATE_COOKIE), appSecret)) {
    return response("State OAuth tidak valid atau sudah kedaluwarsa. Silakan mulai ulang koneksi.", 400);
  }
  if (!code || code.length > 4096) return response("Kode otorisasi tidak valid.", 400);

  const tokenUrl = new URL(TOKEN_ENDPOINT);
  tokenUrl.searchParams.set("app_key", appKey);
  tokenUrl.searchParams.set("app_secret", appSecret);
  tokenUrl.searchParams.set("auth_code", code);
  tokenUrl.searchParams.set("grant_type", "authorized_code");

  let tokenResult;
  try {
    const tokenResponse = await fetch(tokenUrl.toString(), {
      method: "GET",
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(10000)
    });
    if (!tokenResponse.ok) return response("TikTok gagal memproses pertukaran token. Coba ulangi koneksi.", 502);
    tokenResult = await tokenResponse.json();
  } catch {
    return response("Tidak dapat menghubungi layanan token TikTok. Coba lagi nanti.", 502);
  }

  if (!tokenResult || Number(tokenResult.code) !== 0 || !tokenResult.data) {
    return response("TikTok menolak pertukaran kode. Periksa App Key, redirect URL, dan akses aplikasi.", 502);
  }

  const data = tokenResult.data;
  if (Number(data.user_type) !== 1 || !data.access_token || !data.refresh_token || !data.open_id) {
    return response("Identitas yang diotorisasi bukan Creator yang valid. Token tidak digunakan.", 403);
  }

  const grantedScopes = Array.isArray(data.granted_scopes) ? data.granted_scopes : [];
  const requiredScopes = (context.env.TIKTOK_CREATOR_REQUIRED_SCOPES || "")
    .split(",").map(scope => scope.trim()).filter(Boolean);
  const missingScopes = requiredScopes.filter(scope => !grantedScopes.includes(scope));
  if (missingScopes.length) {
    return response("Creator berhasil diotorisasi, tetapi scope belum lengkap. Aktifkan scope yang dibutuhkan lalu otorisasi ulang.", 403);
  }

  try {
    await saveCreatorTokens(context.env, data);
  } catch {
    return response("Creator terverifikasi, tetapi penyimpanan token aman belum tersedia. Tidak ada token yang dikirim ke browser.", 503);
  }

  return response(
    "Akun TikTok Creator berhasil dihubungkan. Token disimpan secara terenkripsi di server.",
    200
  );
}

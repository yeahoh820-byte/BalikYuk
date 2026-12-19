import { createState, stateCookie } from "./_oauth.js";

export async function onRequestGet(context) {
  const { TIKTOK_APP_KEY: appKey, TIKTOK_APP_SECRET: appSecret } = context.env;
  if (!appKey || !appSecret) {
    return new Response("Konfigurasi TikTok belum lengkap di Cloudflare.", { status: 503 });
  }

  const state = await createState(appSecret);
  const authorizeUrl = new URL("https://shop.tiktok.com/alliance/creator/auth");
  authorizeUrl.searchParams.set("app_key", appKey);
  authorizeUrl.searchParams.set("state", state);

  return new Response(null, {
    status: 302,
    headers: {
      Location: authorizeUrl.toString(),
      "Cache-Control": "no-store",
      "Set-Cookie": stateCookie(state)
    }
  });
}

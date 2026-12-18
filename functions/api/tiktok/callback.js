export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const code = url.searchParams.get("code");
  const error = url.searchParams.get("error");

  if (error) {
    return new Response(`Otorisasi gagal: ${error}`, { status: 400 });
  }

  if (!code) {
    return new Response("Parameter code tidak ditemukan.", { status: 400 });
  }

  const appKey = context.env.TIKTOK_APP_KEY;
  const appSecret = context.env.TIKTOK_APP_SECRET;

  if (!appKey || !appSecret) {
    return new Response("Env TikTok belum lengkap di Cloudflare.", { status: 500 });
  }

  return new Response(
    JSON.stringify({
      status: "callback_received",
      has_code: true,
      app_key_loaded: true,
    }),
    {
      status: 200,
      headers: { "Content-Type": "application/json" },
    }
  );
}

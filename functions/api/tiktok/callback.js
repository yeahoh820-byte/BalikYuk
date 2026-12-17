/**
 * TikTok Shop Affiliate OAuth callback placeholder.
 *
 * This route deliberately does not exchange or persist authorization codes yet.
 * It is safe to register as the redirect URI while the app credentials and
 * server-side token storage are being configured. Never log or echo OAuth codes.
 */
export async function onRequestGet({ request }) {
  const url = new URL(request.url);
  const hasOAuthResponse =
    url.searchParams.has("code") ||
    url.searchParams.has("state") ||
    url.searchParams.has("error");

  const headers = {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store, max-age=0",
    "x-content-type-options": "nosniff",
    "referrer-policy": "no-referrer",
  };

  if (!hasOAuthResponse) {
    return new Response(
      JSON.stringify({
        service: "FixKembalian TikTok Shop OAuth",
        endpoint: "callback",
        status: "reachable",
        oauth_exchange: "not_configured",
        message: "Callback endpoint is deployed. OAuth exchange is not enabled yet.",
      }),
      { status: 200, headers }
    );
  }

  // Until state storage, app credentials, token exchange, and secure token
  // persistence are configured, fail closed and do not consume the code.
  return new Response(
    JSON.stringify({
      service: "FixKembalian TikTok Shop OAuth",
      status: "setup_required",
      message: "OAuth callback processing is not enabled yet. Please contact the FixKembalian administrator.",
    }),
    { status: 503, headers }
  );
}

export async function onRequest(context) {
  if (context.request.method !== "GET") {
    return new Response("Method Not Allowed", {
      status: 405,
      headers: { allow: "GET", "cache-control": "no-store" },
    });
  }
  return onRequestGet(context);
}

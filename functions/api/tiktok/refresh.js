import { refreshCreatorTokens } from "./_tokens.js";

export async function onRequestPost(context) {
  const secret = context.env.TIKTOK_CREATOR_MAINTENANCE_KEY;
  const authorization = context.request.headers.get("Authorization") || "";
  if (!secret || authorization !== "Bearer " + secret) {
    return new Response("Unauthorized", { status: 401, headers: { "Cache-Control": "no-store" } });
  }

  let body;
  try {
    body = await context.request.json();
  } catch {
    return new Response("Invalid request body.", { status: 400 });
  }
  if (!body?.open_id || typeof body.open_id !== "string") {
    return new Response("Creator identity is required.", { status: 400 });
  }

  try {
    const token = await refreshCreatorTokens(context.env, body.open_id);
    return Response.json({
      status: "refreshed",
      open_id: token.open_id,
      access_token_expire_at: token.access_token_expire_at
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Token refresh failed.";
    const status = /expired|No stored/.test(message) ? 409 : 502;
    return new Response(message, { status, headers: { "Cache-Control": "no-store" } });
  }
}

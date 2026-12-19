# TikTok Shop Creator OAuth (FixKembalian)

## Endpoints

- Start creator authorization: `GET /api/tiktok/authorize`
- Callback: `GET /api/tiktok/callback`

Register the callback URL in TikTok Partner Center exactly as:
`https://fixkembalian.pages.dev/api/tiktok/callback`
Use the preview deployment callback while testing, and register that exact preview URL separately if TikTok permits it.

## Cloudflare Pages secrets / variables

Set these in the preview environment first:

- `TIKTOK_APP_KEY` — TikTok app key.
- `TIKTOK_APP_SECRET` — TikTok app secret (secret, never expose to browser).
- `TIKTOK_CREATOR_REQUIRED_SCOPES` — optional comma-separated list of exact Creator scope keys required by the feature.

Do not paste the App Secret or tokens into chat, source control, client-side HTML, or logs.

## Security implemented

- Server-generated cryptographically random state, signed with HMAC-SHA-256.
- State is bound to a Secure, HttpOnly, SameSite=Lax cookie with a 10-minute lifetime.
- Callback validates state and expiry before exchanging the authorization code.
- Authorization code is exchanged server-side only.
- The callback verifies TikTok response code, Creator identity (`user_type=1`), and configured granted scopes.
- Tokens are never returned to the browser or written to logs.

## Deliberate activation gate

This implementation does **not** persist access or refresh tokens. Do not call Creator APIs or declare the account connected until encrypted server-side token storage, access control, refresh rotation, revocation handling, and operational tests are implemented. No database schema or production secrets were changed as part of this code change.

A persistent one-time state store (for example, Cloudflare KV with TTL) should replace the short-lived signed cookie before public production use, so a valid callback cannot be replayed from a copied browser cookie.

## TikTok prerequisites outside the repository

- Creator API scopes must be enabled/approved for the app.
- TikTok may require the Affiliate partner registration path and creator API allowlisting.
- The authorizing TikTok account must be an eligible TikTok Shop Creator.
- Creator authorization is separate from Seller authorization; do not use seller tokens or seller authorization URLs here.

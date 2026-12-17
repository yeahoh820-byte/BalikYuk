# TikTok Shop OAuth callback — setup notes

## Reserved redirect URI

`https://feature-fixkembalian-catalog.fixkembalian.pages.dev/api/tiktok/callback`

Use this preview URL only while developing the FixKembalian TikTok Shop integration. Do not use the production hostname until the production deployment and OAuth configuration have been separately approved and tested.

## Current implementation status

- Cloudflare Pages Function route: `functions/api/tiktok/callback.js`
- A plain GET request returns a non-sensitive reachability response.
- Requests containing OAuth response parameters fail closed with HTTP 503.
- The route does not echo, log, exchange, or persist authorization codes.
- No TikTok credentials or tokens are stored in source control.

This is intentionally a callback endpoint placeholder, not a completed OAuth integration. Do not authorize a real seller or creator through it yet.

## Required before live authorization

1. Confirm the exact TikTok Shop Affiliate authorization flow and required account type (creator, seller, or affiliate partner).
2. Implement server-generated, unpredictable, single-use `state` values and validate them on callback.
3. Add server-side token exchange using the TikTok Shop endpoint and parameters for the approved authorization flow.
4. Persist access and refresh tokens securely in a server-side store; never return them to the browser.
5. Implement refresh, revocation/disconnect, least-privilege scopes, and audit-safe error handling.
6. Configure secrets and storage bindings in the preview environment, then test with an authorized development account.
7. Only after preview tests pass, separately configure production.

## Security rules

- Never commit app secrets, access tokens, refresh tokens, or authorization codes.
- Never log full callback query strings.
- Reject missing, expired, reused, or mismatched state.
- Do not assume creator tokens and seller tokens are interchangeable.

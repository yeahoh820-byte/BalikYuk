# TikTok Shop Creator OAuth (FixKembalian)

## Endpoints

- Start Creator authorization: `GET /api/tiktok/authorize`
- OAuth callback: `GET /api/tiktok/callback`
- Protected refresh operation: `POST /api/tiktok/refresh`

The callback URL must be registered exactly in TikTok Partner Center. For preview testing, use the exact stable branch-preview hostname Cloudflare assigns to this branch; do not use a one-off deployment hash unless that exact URL is registered and remains the callback.

## Preview-only Cloudflare setup

The preview environment has a dedicated KV namespace binding named `TIKTOK_CREATOR_TOKENS` and two generated secrets:

- `TIKTOK_TOKEN_ENCRYPTION_KEY` — random 256-bit AES-GCM key, stored as a Cloudflare secret.
- `TIKTOK_CREATOR_MAINTENANCE_KEY` — random internal key protecting the refresh endpoint.

These preview-only values were generated and configured in Cloudflare. They are not in GitHub and were not copied to production.

Add the TikTok app credentials to the **Preview** environment only:

- `TIKTOK_APP_KEY` — TikTok app key.
- `TIKTOK_APP_SECRET` — TikTok app secret.
- `TIKTOK_CREATOR_REQUIRED_SCOPES` — optional comma-separated exact Creator scope names required by the product.

Do not paste App Secret, encryption key, maintenance key, or OAuth tokens into chat or source control. Do not copy preview credentials into Production as part of this test.

## Token security

- Tokens are stored in Cloudflare KV as AES-256-GCM authenticated ciphertext with a fresh 96-bit IV per write.
- The encryption key is a separate Cloudflare secret and never stored alongside token records.
- The callback validates signed OAuth state and expiry before exchanging the authorization code server-side.
- TikTok response code, Creator identity (`user_type=1`), and configured granted scopes are verified before token persistence.
- Access and refresh tokens are never returned to the browser or written to application logs.
- Refresh requests rotate and persist both access and refresh tokens; if the refresh token has expired, the Creator must reconnect.
- The refresh endpoint requires the separate `TIKTOK_CREATOR_MAINTENANCE_KEY` bearer secret and returns only the Creator ID and access-token expiry.

## Refresh endpoint invocation

Call from a trusted server-side operator only:

```http
POST /api/tiktok/refresh
Authorization: Bearer <TIKTOK_CREATOR_MAINTENANCE_KEY>
Content-Type: application/json

{"open_id":"<verified_creator_open_id>"}
```

Never expose the maintenance key in browser JavaScript or a public client.

## TikTok prerequisites and limitations

- Creator API scopes must be enabled/approved for the app; the account must be an eligible TikTok Shop Creator.
- TikTok may require Affiliate partner registration and Creator API allowlisting.
- Creator authorization is separate from Seller authorization; do not use Seller tokens or Seller authorization URLs.
- KV is eventually consistent. The current refresh helper rotates tokens on demand; do not run concurrent refreshes for the same Creator. Before production, add a serialized refresh coordinator (for example Durable Objects) and a one-time server-side OAuth state store.
- No production KV binding, secrets, database schema, or deployment was changed for this preview implementation.

# Partner API demonstration pack

**Status:** proposal / contract draft only. No public API host, partner credentials, live catalogue feed, or attribution connection has been activated.

## What this proves

- FixKembalian has a defined integration contract for approved partner offer feeds.
- Shopping, food, travel, and digital offers use one transport envelope but retain vertical-specific identity and comparison rules.
- Updates are idempotent; partner events are signed and reconciled.
- Pending, approved, rejected, refunded, and reversed conversions are distinct.
- The platform can demonstrate a clear technical plan without asking a marketplace to expose private endpoints.

## OpenAPI contract

See [fixkembalian-partner-api-openapi.yaml](./fixkembalian-partner-api-openapi.yaml). It describes a proposed partner push interface and capability/health checks. The hostname is illustrative and must not be called until infrastructure, authentication, monitoring, and partner onboarding are implemented.

## Example partner offer payload

```json
{
  "partner_id": "partner-demo",
  "vertical": "shopping",
  "source_type": "approved_feed",
  "observed_at": "2026-12-18T10:00:00+07:00",
  "offers": [{
    "partner_offer_id": "SKU-123",
    "title": "Contoh produk — data ilustrasi",
    "currency": "IDR",
    "price": 199000,
    "stock_status": "unknown",
    "destination_url": "https://partner.example/item/SKU-123",
    "identity": {
      "vertical": "shopping",
      "confidence": "unverified",
      "brand": "Contoh",
      "model": "Model A",
      "variant": "Warna hitam"
    }
  }]
}
```

The example URL and item are placeholders, not a real listing. The sample intentionally omits commission because commission must only be supplied when permitted by partner terms and reporting.

## Security model

- Partner credentials are issued per partner and stored server-side in a secret manager.
- Never commit API keys, client secrets, signing secrets, or access tokens to Git.
- Verify request signatures, timestamps, replay windows, and idempotency.
- Apply per-partner scopes, rate limits, audit logs, data minimization, and retention limits.
- Reject unknown partner IDs, unapproved verticals, and fields not covered by the partner agreement.
- Do not expose raw partner credentials to browsers or users.

## What a marketplace reviewer should be able to verify

1. Product discovery and comparison prototype.
2. Exact-variant matching and freshness rules.
3. This OpenAPI contract and sample payload.
4. Data-use and security safeguards.
5. A limited-scope pilot proposal with clear expected traffic, use cases, and measurable outcomes.

## Important distinction

The public ShopeeFood OpenAPI documentation currently surfaced in research is a vendor/merchant integration flow for menu synchronization and order operations. It is not evidence of an open restaurant-search or affiliate-catalog API for third-party comparison websites. FixKembalian must request the correct partner/affiliate product and permissions rather than assume those scopes exist.

## Suggested pilot

Start with one approved vertical and a narrow field set: item/menu identifier, title, price, availability, approved destination link, timestamp, and eligible attribution status if available. Run a time-limited pilot, report clicks and validated conversions, then request broader access based on measured value.

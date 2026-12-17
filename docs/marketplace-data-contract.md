# FixKembalian marketplace data contract (draft)

This contract is the proposed normalized boundary between marketplace-specific integrations and the comparison UI. It is documentation only: no marketplace API, affiliate account, database, or production service is connected by this change.

## Core records

### Product
- `id`: internal stable identifier.
- `canonical_group_id`: internal identifier for a product model/variant believed to be equivalent across stores.
- `title`, `brand`, `model`, `variant`: normalized identity fields.
- `category`, `attributes`: searchable category and structured specifications.
- `identity_confidence`: `verified`, `probable`, or `unmatched`. Do not merge offers solely because their titles look similar.

### Offer
- `id`, `product_id`, `marketplace`, `seller_id`, `seller_name`.
- `source_product_id`, `source_url`: source identifiers and canonical product URL.
- `price_amount`, `currency`, `stock_status`, `condition`.
- `rating`, `review_count`: optional source-reported values, with retrieval metadata.
- `affiliate_url`: server-generated/tracked destination only after the program and media are approved. Never fabricate this URL.
- `observed_at`, `expires_at`, `source_type`: freshness and provenance.

### Delivery quote
- `offer_id`, `destination_postal_code`, `service`.
- `shipping_amount`, `currency`, `quoted_at`, `expires_at`, `status`.
- `status` is one of `quoted`, `unavailable`, `unknown`, or `expired`.

A delivery quote is address- and service-dependent. Do not store or expose a full street address when a postal code or provider token is sufficient. Treat postal codes and quote tokens as personal data.

### Cashback (primary value proposition)
- `offer_id`, `rate_or_amount`, `currency`, `eligibility_notes`, `estimated_at`.
- Present the estimated cashback prominently in search cards and offer comparisons; it is a core reason to use FixKembalian, not a footnote.
- Clearly label it as an estimate, disclose important eligibility conditions, and show whether it is calculated from a rate or fixed amount.
- Do not imply guaranteed payout or an immediate discount. Keep checkout total and cashback visually distinct.
- `status`: `estimate`, `pending_attribution`, `tracked`, `validated`, `rejected`, or `reversed`.
- Keep estimated cashback separate from checkout total and from the user's withdrawable balance. Only validated, payable commission may enter a cashback ledger.

## Comparison rules

1. Search results are mixed across marketplaces and sorted by relevance by default.
2. A price-only offer is not a cheapest-total candidate.
3. Compute comparable total only when both product price and a current delivery quote are known: `total = price + shipping`.
4. Expired or missing shipping quotes display as unavailable/unknown, never as zero.
5. Do not apply account-specific vouchers or membership discounts unless eligibility is known and clearly disclosed.
6. Compare offers only within a confidently matched model and variant. Show uncertainty rather than implying equivalence.
7. Show source and last-updated time. Mark stale data and stop using it for cheapest-total ranking.
8. Cashback is a primary, prominent value proposition in the UI, but is displayed separately and must not be subtracted from checkout total. Clearly distinguish estimated cashback from tracked, validated, payable balance.

## Adapter boundary

Each marketplace adapter should implement the same conceptual operations:
- `search(query, filters)` — returns normalized product/offer candidates.
- `getOffer(sourceProductId)` — refreshes offer details when permitted.
- `getDeliveryQuote(offerId, destination)` — returns a quote or an explicit unknown/unavailable state, if the program/API supports it.
- `buildAffiliateDestination(offerId, approvedMediaId)` — creates a compliant tracked link only when authorized.

Adapters must document the actual permission, rate limits, attribution window, allowed media, data retention, and refresh policy. Do not scrape marketplace pages or bypass access controls. If an official feed/API is not available, keep that marketplace disconnected until an approved method exists.

## Trust and security requirements

- Keep API keys, affiliate credentials, and signing secrets server-side.
- Validate and normalize all third-party data before rendering it.
- Escape untrusted strings and use safe DOM APIs; never concatenate marketplace/user data into executable HTML or inline event handlers.
- Use allow-listed outbound hosts and validate redirect destinations server-side.
- Log provenance and ingestion errors without logging secrets or unnecessary personal data.
- Rate-limit search and protect affiliate redirect endpoints against open redirects and parameter tampering.

## Prototype boundary

`catalog-demo.html` is an isolated, static UI demonstration with hard-coded sample offers. It does not call a marketplace, calculate live shipping, issue affiliate links, authenticate users, or create cashback balances. The labels and sample amounts must not be represented as live data.

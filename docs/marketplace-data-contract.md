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
- Marketplace shop/profile URLs (for example, a branded Shopee profile) are publisher identity or navigation links, not substitutes for an offer's `affiliate_url`. Attach a buy destination only to the exact product offer it represents; keep it absent until a product-specific tracked link is verified.
- `observed_at`, `expires_at`, `source_type`: freshness and provenance.

### Delivery quote
- `offer_id`, `destination_postal_code`, `service`.
- `shipping_amount`, `currency`, `quoted_at`, `expires_at`, `status`.
- `status` is one of `quoted`, `unavailable`, `unknown`, or `expired`.

A delivery quote is address- and service-dependent. Do not store or expose a full street address when a postal code or provider token is sufficient. Treat postal codes and quote tokens as personal data.

### Affiliate commission and cashback (primary value proposition)
- `offer_id`, `commission_amount`, `currency`, `commission_basis`, `eligibility_notes`, `estimated_at`.
- Displayed cashback is calculated from expected affiliate commission, not product price: `estimated_cashback = round(commission_amount * cashback_share)`.
- Initial cashback share is 30% of affiliate commission, subject to actual affiliate program terms and the platform's approved policy. Never calculate 30% of the product price.
- Present estimated cashback prominently in search cards and offer comparisons; it is a core reason to use FixKembalian, not a footnote. An optional percentage label is a separate derived ratio: `estimated_cashback / price_amount * 100`, formatted to two decimal places (for example, Rp1,217 / Rp113,900 = 1.07%). Never confuse this ratio with the cashback share of affiliate commission.
- Clearly label it as an estimate, disclose eligibility conditions, and distinguish estimated commission from final approved commission.
- Show marketplace product price as the listed product price. Do not present combined price-plus-shipping total as the primary card price.
- `status`: `estimate`, `pending_attribution`, `tracked`, `validated`, `rejected`, or `reversed`.
- Keep estimated cashback separate from product price and withdrawable balance. Only validated, payable commission may enter a cashback ledger.

## Comparison rules

1. Search results are mixed across marketplaces and sorted by relevance by default.
2. Show marketplace-reported product price as the product price; do not label it as a checkout total.
3. Do not show combined product-plus-shipping total in product cards or claim an offer is cheapest overall unless a future, explicit comparison view has reliable destination-specific shipping data.
4. Compare offers only within a confidently matched model and variant. Show uncertainty rather than implying equivalence.
5. Show source and last-updated time. Mark stale product prices clearly and avoid presenting them as current.
6. Calculate cashback estimate from affiliate commission using the configured cashback share (initially 30%); never derive cashback from product price.
7. Cashback is a primary, prominent value proposition, displayed separately from product price and clearly marked as estimated until attribution and commission are validated. If a percentage is shown, calculate it per offer as `estimated_cashback / price_amount * 100`; it describes cashback as a share of listing price, not the affiliate commission rate.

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

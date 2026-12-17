# FixKembalian — vertical data and comparison contract

Updated: 18 December 2026

This contract defines what the product must know before presenting an offer as comparable. It is an engineering requirement, not a claim that partner integrations are active.

## Shared offer envelope
- partnerId, vertical, sourceType (live_api, approved_feed, affiliate_link, illustrative).
- Partner/source item identifier and canonical destination.
- observedAt, expiresAt, availability status, and source attribution.
- Currency, displayed price, known mandatory fees, and an explicit unknown state for missing values.
- Affiliate destination and commission eligibility only when explicitly authorized.
- Terms/version reference, exclusions, cancellation/refund/reversal state where relevant.

Never infer missing values, manufacture timestamps, or call illustrative data live.

## Food offers
Required identity: restaurant, branch/location or delivery zone, menu item, size/portion, variant/add-ons, and merchant identifier where available.

Comparison rules:
- Compare like-for-like menu items and portion sizes.
- Keep menu price, voucher discount, minimum spend, delivery fee, service fee, and estimated checkout total as separate fields.
- Calculate estimated total only when all required components are known; otherwise show which components are unavailable.
- Show voucher eligibility and expiration only from a permitted current source.
- Affiliate commission is not the same as customer discount. Cashback can be estimated only from an approved eligible commission basis and valid attribution rules.

## Travel and transport offers
Required identity: origin, destination, departure date/time, passenger count and type, transport mode, operator, cabin/class, baggage, fare family, currency, mandatory taxes/fees, and cancellation/change conditions.

Comparison rules:
- Compare only offers with matching route, date, passenger inputs, and materially equivalent class/fare conditions.
- Display total payable price, not a base fare alone, when the provider supplies mandatory fees.
- Show baggage, refund, and reschedule restrictions adjacent to price.
- Treat availability and price as volatile; timestamp every quote and expire it conservatively according to partner terms.
- Never promise the lowest fare across providers without complete, current comparable inventory.

## Digital top-ups and vouchers
Required identity: operator/brand, denomination or package ID, data quota, validity, region/eligibility, fulfillment channel, admin fee, total price, and refund/failure policy.

Comparison rules:
- Compare identical denominations or packages, not merely similar price points.
- Show total payable amount and validity.
- Do not describe a product as delivered until provider status confirms fulfillment.
- Treat failed, pending, reversed, and refunded transactions distinctly.

## Cashback and accounting controls
- Commission rate and eligibility must come from current approved partner rules or reporting.
- Separate estimated, pending, approved, reversed, and payable amounts.
- A click or outbound redirect is not proof of a completed transaction.
- Customer cashback must never exceed validated eligible commission after applicable reserves/fees and partner restrictions.
- No cashback promise for programs whose terms do not permit the proposed publisher/media placement.

## Rollout gates
1. Written approval of FixKembalian as a website/media property.
2. Approved API/feed/deep-link method and brand/content permissions.
3. Data-field, caching, refresh, retention, and rate-limit documentation.
4. Attribution and reporting access, including cancellations/refunds/reversals.
5. Sandbox or controlled test transaction and reconciliation.
6. Legal/disclosure review and support process.
7. Feature flag remains off until all gates pass.

## First implementation priorities
1. Food discovery and voucher transparency (ShopeeFood candidate; website-placement permission must be confirmed).
2. Travel search comparison (Blibli Tiket/tiket.com and Traveloka candidates; partner approval and live quote access required).
3. Digital top-ups (only after an approved provider supplies product/price/status data).
4. Keep shopping catalog and exact-variant matching rules intact.
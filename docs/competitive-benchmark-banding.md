# Competitive benchmark: Banding and FixKembalian

Research snapshot: 18 December 2026. This is a public-information benchmark, not a claim about private integrations, actual transaction volume, or independently tested app behavior.

## Publicly visible Banding proposition

Banding's official website describes:
- Comparing the same product across Shopee, Tokopedia, Lazada, and TikTok Shop.
- A broader set of 12 platforms, including travel, grocery, and food services.
- A catalog claim of 41,550 products.
- Guest access for price comparison.
- Cashback estimates derived from affiliate commission, followed by order submission and manual verification.
- A user flow that asks customers to enter an order number and upload purchase evidence; final cashback depends on the affiliate report and order completion.
- Withdrawal after verification, with processing described as taking about two business days.

Public sources:
- https://www.bandingofficial.id/
- https://www.bandingofficial.id/faq
- https://www.bandingofficial.id/cashback
- https://www.bandingofficial.id/syarat-ketentuan
- https://play.google.com/store/apps/details?id=com.carirekber.masterharga

These are statements from Banding's own public materials and Google Play listing. They are not independently verified performance claims.

## Strategic implications

Banding validates the combined proposition of marketplace comparison plus affiliate-funded cashback. FixKembalian should not compete by copying its screens or unsupported platform-count claims.

Potential differentiation:
1. Make the distinction between listing price, estimated cashback, and effective item price unmistakable.
2. Show price freshness and source marketplace for each offer.
3. Match variants carefully; never compare different sizes, colors, bundles, or models as identical.
4. Explain cashback eligibility, pending/approved/reversed states, and rejection reasons in plain Indonesian.
5. Reduce manual order submission only when an affiliate partner supplies an authorized transaction feed or API. Until then, do not promise automatic tracking.
6. Keep comparison useful without requiring sign-in; require an account only for order tracking, wallet, and withdrawal features.
7. Show shipping and voucher exclusions clearly; do not call an offer the cheapest total checkout price without reliable landed-cost data.

## Product rules for FixKembalian

- Consumer cashback is a share of actual eligible affiliate commission, not a fixed percentage of product price.
- Keep estimates visibly labeled as estimates.
- Credit withdrawable wallet balance only after a partner-attributed commission is received and validated under documented rules.
- Use immutable, idempotent commission events with unique partner transaction identifiers.
- Handle reversals explicitly; never silently edit a settled ledger entry.
- Do not scrape marketplace pages or use private endpoints. Use partner-authorized APIs, feeds, or reports only.
- Do not imply endorsement, ownership, or partnership without written approval.

## Next implementation sequence

1. Finish a read-only inventory of live Supabase tables, RLS policies, constraints, triggers, and wallet/commission RPCs.
2. Write migrations and tests in GitHub without applying them to production.
3. Obtain approval for an isolated development database before creating any potentially billable Supabase branch.
4. Build an authorized commission-ingestion path with idempotency and reversal handling.
5. Test wallet credit, withdrawal, rejection, and audit trails in isolation.
6. Only then connect the user interface to live wallet data.

## Known constraints

As of this research snapshot, FixKembalian has no confirmed marketplace product API, affiliate transaction feed, or permission to use complete marketplace catalogs. A Shopee affiliate ID alone does not establish those permissions. No live database migration or production deployment is authorized by this document.

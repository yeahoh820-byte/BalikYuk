# FixKembalian

**Cari Sekali, Bandingkan Otomatis, Cashback Kembali.**

FixKembalian is an independent product discovery and comparison platform concept. It is designed to help users search for products across participating marketplaces, compare offers for equivalent models and variants, and understand estimated affiliate cashback where commission information is available.

## Review preview

The current branch preview is available at:

- Preview home: https://f415b0a5.fixkembalian.pages.dev/
- Catalog prototype: https://f415b0a5.fixkembalian.pages.dev/catalog-demo.html
- Generate Link prototype: available at `/generate-link.html` on the current branch preview
- Partner/API information: https://feature-fixkembalian-catalog.fixkembalian.pages.dev/mitra.html
- About: https://feature-fixkembalian-catalog.fixkembalian.pages.dev/tentang-kami.html
- Privacy: https://feature-fixkembalian-catalog.fixkembalian.pages.dev/kebijakan-privasi.html
- Terms: https://feature-fixkembalian-catalog.fixkembalian.pages.dev/syarat-ketentuan.html
- Affiliate disclosure: https://feature-fixkembalian-catalog.fixkembalian.pages.dev/disclosure-affiliate.html
- Contact: https://feature-fixkembalian-catalog.fixkembalian.pages.dev/kontak.html

The intended public domain is https://fixkembalian.pages.dev/; production has not been deployed.

## Technical and partner-readiness documents

- [Competitive benchmark: Banding and FixKembalian strategy](docs/competitive-benchmark-banding.md)
- [Financial ledger gap analysis](docs/financial-ledger-gap-analysis.md) — read-only review of idempotency, reversals, wallet reconciliation, and withdrawal safety.
- [Marketplace API application brief](docs/marketplace-api-application-brief.md)
- [Marketplace data contract](docs/marketplace-data-contract.md)
- [Marketplace onboarding checklist](docs/marketplace-onboarding-checklist.md)
- [Security readiness audit](docs/security-readiness-audit.md) — read-only review; findings and launch gates, not a penetration-test certification.
- [Database baseline and security testing runbook](docs/database-baseline-and-security-testing.md) — safe schema capture and isolated pgTAP test instructions.
- [RPC authorization test](supabase/tests/security_rpc_authorization.test.sql) — 16 negative/privilege assertions; not yet run against a development database.
- [Shopee affiliate provider configuration](docs/affiliate-provider-configuration.md) — owner-confirmed ID and safe migration design; not yet applied.

## Current product status

The public catalog is a static prototype using illustrative sample data. It does not currently connect to live marketplace catalogs, retrieve real-time prices or stock, generate product-specific affiliate links, process checkout, or validate commission in real time. The demo catalog currently contains 54 illustrative offers across nine categories: electronics, clothing, footwear, automotive, home, beauty, sports, mother & child, and daily essentials. Category, category-aware subcategory, and marketplace filters are available; the subcategory selector updates to show only relevant choices for the selected category. A separate Generate Link prototype recognizes supported marketplace URL domains but does not create affiliate links. All sample prices and cashback values remain clearly marked as non-live illustrations.

Marketplace integrations will remain disabled until the relevant affiliate program, promotional media property, official API/feed access, and tracking/attribution tests are approved and completed.

## Product principles

- Search results can be mixed across marketplace sources.
- Comparisons should match the same product model and variant; uncertain matches must be disclosed.
- Product listing price is shown separately from shipping and other checkout costs.
- Estimated cashback is derived from estimated affiliate commission, not from a fixed percentage of product price.
- Cashback is not guaranteed at click or checkout. It becomes payable only after eligible attribution and commission validation.
- Marketplace names are source labels only; FixKembalian does not imply endorsement or partnership without explicit approval.

## Development

The repository contains a public PWA entry point, a standalone catalog prototype, and documentation for normalized marketplace data, onboarding gates, privacy, and partner integration boundaries.

Production deployments and live marketplace connections are intentionally kept separate from prototype development.

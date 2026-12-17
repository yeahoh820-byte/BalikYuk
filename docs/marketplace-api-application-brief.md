# Marketplace API application brief

## Platform overview

FixKembalian is an independent product discovery and comparison platform. A user searches once, reviews mixed offers from participating marketplaces, compares equivalent product models/variants, and may follow a product-specific affiliate destination to the relevant marketplace.

## Intended use of partner data

If access is approved, the platform intends to use official partner APIs or feeds to:
- Retrieve product identifiers, titles, images (only where permitted), category, current listing price, stock/availability, and canonical product URLs.
- Refresh data according to the partner's rate limits and freshness requirements.
- Generate or retrieve product-specific affiliate tracking destinations through approved methods.
- Read eligible commission or attribution reporting, where the partner explicitly permits it, to calculate cashback estimates and validate payable cashback.

Only fields and uses expressly authorized by the partner will be implemented. If commission data cannot be exposed or used for customer cashback calculations, the platform will not infer or fabricate it.

## User experience and attribution

- Search results from participating sources may be mixed and identified with source labels.
- The comparison view is intended to compare the same model and variant.
- Listing price is distinguished from shipping and final checkout costs.
- Cashback is an estimate based on eligible affiliate commission, not a fixed percentage of product price.
- Cashback remains pending until partner attribution and commission are validated; cancellations, returns, exclusions, and reversals are respected.
- Each outbound buy action must use the product-specific tracked destination approved for that offer.

## Compliance and safeguards

- No scraping, private endpoint reverse engineering, access-control bypass, or unauthorized collection.
- API credentials and signing secrets remain server-side and are never committed to source code or exposed to browsers.
- Requests will follow approved rate limits, caching, retention, and attribution requirements.
- Marketplace branding will be used only as permitted.
- Affiliate relationships and the independent nature of the service will be disclosed to users.
- Catalog sync remains disabled until approval, integration testing, and partner terms review are complete.

## Prototype evidence

The current review preview includes a catalog prototype at https://feature-fixkembalian-catalog.fixkembalian.pages.dev/catalog-demo.html and partner information at https://feature-fixkembalian-catalog.fixkembalian.pages.dev/mitra.html. These pages are explicitly labeled as demo/prototype content and do not claim live marketplace access or an existing partnership. The intended production domain is https://fixkembalian.pages.dev/, but production has not been deployed.

## Approval requested

Please advise which API/feed product, scopes, media property registration, technical review, and compliance documents are required for this use case. FixKembalian will implement only the access and data uses explicitly approved by the partner.

# Marketplace API application brief

## Platform overview

FixKembalian is an independent, multi-platform product discovery and comparison platform. A user searches once, reviews authorized offers from participating marketplaces, compares equivalent product models/variants, and may follow a product-specific affiliate destination to the relevant marketplace. The initial target ecosystem includes Shopee, Tokopedia/TikTok Shop, Lazada, Blibli and additional partners subject to approval.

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

## Additional verticals under consideration

FixKembalian may also support food discovery, travel/transport bookings, and digital top-ups. These are separate verticals with distinct comparison rules; they must not be forced into the physical-product schema.

### Food / restaurant offers

If a partner approves website use and supplies permitted data, requested fields include restaurant/branch, menu identifier, portion/variant, delivery coverage, listed menu price, voucher rules, minimum spend, delivery/service fees where available, quote timestamp/expiry, and approved tracking destination. Menu price, discount, fees, and estimated checkout total must remain distinct. Compare equivalent portions and branches only.

### Travel / transport

Requested fields include origin/destination, departure date/time, passenger inputs, operator, cabin/class, baggage, fare family, mandatory fees/taxes, cancellation/change rules, currency, availability, quote timestamp/expiry, and approved booking deep link. Only compare materially equivalent itineraries and fare conditions. A base fare must not be presented as total payable price.

### Digital top-ups

Requested fields include operator, denomination/package ID, quota, validity, eligibility/region, admin fee, total price, fulfillment status, refund/failure policy, and approved tracked destination. Compare identical packages and do not imply successful delivery before provider confirmation.

### Partner and launch gates

Each vertical requires written approval of FixKembalian as a website/media property, documented rights to display data and brand assets, approved API/feed/deep-link methods, cache/refresh rules, attribution/reporting access, reversal/refund events, and a tested reconciliation flow. Until those gates pass, pages remain clearly labeled roadmap/demo and no live price or cashback is claimed.

## Technical evidence for API access review

A draft OpenAPI 3.1 contract and partner integration demo pack are available in:
- `docs/fixkembalian-partner-api-openapi.yaml`
- `docs/partner-api-demo-pack.md`

These documents demonstrate the proposed partner feed contract, vertical normalization, idempotent updates, signed attribution/refund events, and server-side credential safeguards. They are draft evidence only: the proposed API host is not provisioned and no partner credentials or live feeds are active.

The requested access is a limited, approved read/feed and affiliate attribution integration for FixKembalian's website property. Please identify the correct developer/affiliate program, app category, scopes, sandbox process, media-property approval, and commercial requirements for this use case.

## Application focus and first pilot

The first technical application is **Shopee Affiliate Open API Indonesia for an individual FixKembalian website publisher**, focused on product discovery and affiliate tracking. In parallel, FixKembalian intends to request website-publisher onboarding and approved data-access documentation from Lazada and Blibli, and publisher-specific guidance from TikTok Shop/Tokopedia. Each partner receives a separate application and data-use review; no access is presumed. The official Shopee Affiliate Open API Explorer lists operations including `productOfferV2`, `shopOfferV2`, `generateShortLink`, `conversionReport`, and `validatedReport`. FixKembalian requests confirmation whether individual publishers are eligible for App ID/Secret and which of these scopes may be granted. The presence of an operation in the explorer is not a guarantee that it is available to this applicant.

### ShopeeFood secondary pilot question

FixKembalian also has a separate ShopeeFood discovery demo concept for restaurant/menu offers and promotional savings. Shopee's Help Center currently describes ShopeeFood Affiliate promotion through social-media accounts and affiliate links; this does not by itself confirm permission for independent website placement or API/feed access.

The application therefore asks Shopee to confirm:
- Whether ShopeeFood Affiliate links may be placed on the FixKembalian website.
- Whether an official restaurant/menu data feed, API, or other approved integration is available to website publishers.
- Which approved method should be used if a feed/API is not available.

Until Shopee confirms the website use and data method, the ShopeeFood experience remains a labeled demo and will not scrape or represent illustrative data as live.

### Applicant contact information supplied

- Applicant type: **Individual publisher**.
- PIC/operator label: **RakitTeam**.
- Contact email: **rakitlabs.co@gmail.com**.
- NIB excerpt supplied: registered business actor ERLAN MAULANA; scale Usaha Mikro; KBLI 47739. The NIB number and personal address/phone are intentionally omitted from this brief. The excerpt does not explicitly show the OSS “Jenis Pelaku Usaha” field, which remains to be verified. This does not establish PT/CV status.
- Legal applicant name and phone number: to be completed from official identity/contact details before submission.

Shopee's individual affiliate terms state that an individual who registers as not representing a company/legal entity cannot change that declaration after the application is submitted and the participant is confirmed. This is a deliberate applicant-route selection.

Supporting application materials:
- `docs/fixkembalian-partner-application-onepager.md`
- `docs/shopee-affiliate-openapi-outreach-draft.md`
- `docs/partner-application-checklist.md`

No partner application has been sent from this repository.


## Multi-marketplace partner access requests

The platform's long-term scope is not limited to Shopee. The initial partner discovery list is:
- **Shopee:** Affiliate Open API eligibility, product/shop offers, approved short links, conversion and validated reports.
- **Lazada:** website publisher approval, affiliate link generation, approved product feed/API, product image/price display rights, caching and reporting.
- **Blibli:** approved website media registration, affiliate deep links, product feed/API availability and reporting rights.
- **TikTok Shop / Tokopedia:** publisher-specific affiliate link and catalog/data access process for independent comparison websites. Seller-side API access is not assumed to authorize a consumer-facing comparison feed.
- **Other partners:** evaluated only when official program rules and a permitted technical access route can be established.

Each partner's data remains isolated by source, terms, refresh rules and attribution. No cross-platform catalog is populated through scraping, private endpoints or reuse of seller-only APIs.

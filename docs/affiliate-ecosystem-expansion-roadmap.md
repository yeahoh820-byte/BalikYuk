# FixKembalian — affiliate ecosystem expansion roadmap

Updated: 18 December 2026

## Product direction

FixKembalian can grow beyond physical marketplace products into a broader savings and discovery platform. Keep the experience understandable by separating **shopping**, **food**, **travel & transport**, and **digital top-ups/services** rather than mixing every offer into one undifferentiated catalog.

Suggested top-level navigation:
- Belanja
- Makanan
- Travel & Transportasi
- Pulsa & Digital
- Generate Link

Search can eventually span all verticals, while filters and comparison fields remain vertical-specific.

## Multi-platform marketplace strategy

The product direction is **multi-platform from the beginning**, but integration will be staged by approval and technical readiness. The platform must not be marketed as having live access to every marketplace before partner approval.

### Shopping marketplace partner matrix

| Platform | Publicly visible opportunity | API / data-access caution | Proposed next action |
|---|---|---|---|
| Shopee | Affiliate program and Affiliate Open API explorer are documented. | API credentials/scopes and website publisher eligibility require Shopee approval; explorer operations do not guarantee access. | First technical application: website/media approval, product offers, approved short links, conversion reports. |
| Tokopedia / TikTok Shop | TikTok Shop affiliate program is documented for creators and sellers; TikTok Shop and Tokopedia seller flows are connected. | Do not assume creator affiliate access grants a public publisher product feed. The seller API terms found describe seller-side/internal ERP use, not a general comparison-site affiliate feed. | Ask the official affiliate/partner team for approved external website publisher workflow and catalog/API rights. |
| Lazada | Official Lazada Affiliate program supports product promotion through affiliate links; official materials mention website/app inventory and link conversion. | Confirm current Indonesia publisher onboarding, website property approval, feed/API availability, caching and image/price display rights. | Apply as a website publisher and request approved product feed/API and reporting documentation. |
| Blibli | Official Blibli Affiliate materials recognize approved affiliate media including websites and social media. | Public affiliate link access is not the same as a product feed/API entitlement. | Register FixKembalian as a website media property; request catalog feed/API and reporting access separately. |
| Other marketplaces | Add only after a named partner publishes an eligible affiliate or publisher program. | Avoid unofficial data vendors or scraping unless rights and terms are explicit. | Maintain a partner-by-partner approval register. |

## Partner opportunity register

| Partner / program | Opportunity | Publicly documented status | What FixKembalian must request / verify |
|---|---|---|---|
| Shopee Affiliate | Physical products; ShopeeFood restaurant/menu promotions | Shopee confirms its affiliate program and a separate ShopeeFood Affiliate flow. Food commission varies by restaurant/menu and is shown in the affiliate interface. | Publisher/media property approval, permitted link creation, deep-link rules, transaction reporting, cashback eligibility, and permission for a comparison website. |
| Blibli Affiliate | Physical products and selected retail categories | Official Blibli Tiket Affiliate page promotes one affiliate program covering Blibli and tiket.com. | Product feeds/API, image and price display rights, deep-link generation, reporting, allowed cache duration, and cashback attribution rules. |
| tiket.com Affiliate | Flights, trains, hotels, villas/apartments, activities / To Do | Official B2B affiliate page describes a partner service for legal entities with website/apps, commission on successful transactions, API connection, and partner transaction tracking. | Entity eligibility, technical onboarding, available inventory/API, booking deep links, cancellation/refund events, commission reporting, and commercial requirements. |
| Traveloka Affiliate | Flights, hotels, activities and other travel/lifestyle services | Official affiliate page invites websites and cashback platforms; tracking via Partnerize; commissions for completed, non-cancelled bookings. | Cashback-platform approval, permitted comparison placement, deep-link/API/widget access, excluded products, attribution window, reporting and reversal events. |
| Toco | New and pre-owned marketplace listings | No public confirmation yet of a transaction-based affiliate program or open product API in the research completed so far. | Ask whether official affiliate/referral, publisher program, API/feed, listing display and outbound linking are supported. Do not count as affiliate revenue until confirmed. |
| Pulsa / data / digital services | Mobile credit, data packages and digital vouchers | Potential category; Blibli/Tiket ecosystem affiliate materials mention pulsa and data among possible affiliate offerings, but exact availability and attribution must be verified in the current dashboard/partner terms. | Confirm eligible SKUs, partner source, tracking links/API, commission visibility, fulfillment status and refund/reversal handling. |

## ShopeeFood vertical

Shopee's Help Center confirms a dedicated ShopeeFood Affiliate program:
- Affiliate can choose a restaurant or menu in the Shopee Affiliate platform.
- Links are shared using the program's share flow.
- Commission is a variable percentage of the amount paid at checkout and varies by restaurant/menu.
- Current rates must be checked inside the affiliate interface.

### Proposed FixKembalian experience
- Dedicated **Makanan** landing/filter, not mixed blindly with physical products.
- Discovery cards can show restaurant, menu, location/coverage, displayed price and promotion details only where permitted.
- Display affiliate commission/cashback only when a valid eligible amount is available and partner terms allow it.
- Do not promise a universal cashback percentage.
- If the affiliate program only supports creator-generated share links and not publisher/API use, keep it as a curated outbound-link feature only if the terms allow a website placement; otherwise do not integrate.

## Vertical-specific comparison model

### Shopping
Compare exact model/variant, condition, seller, listing price, stock, source, freshness, and tracked product destination. Separate new vs pre-owned.

### Food
Compare restaurant/menu identity, portion/variant, location/delivery coverage, listed menu price, promotion eligibility, delivery fee only if reliably available, and link source. Never call two differently sized menu items equivalent.

### Travel & transport
Compare route/destination, dates, passenger count, cabin/class, baggage, cancellation/refund rules, hotel room/occupancy, taxes/fees, and booking currency. Prices are highly date- and availability-dependent; no static “cheapest” claim without matching inputs and fresh data.

### Pulsa & digital
Compare operator, denomination/quota, validity, region/eligibility, total price, fees, fulfillment state and refund rules. Avoid comparing bundles that have different quota or validity.

## Non-negotiable implementation rules

1. No scraping, private endpoint reverse engineering, or unapproved catalog ingestion.
2. Do not infer affiliate status from an ordinary referral/invite-friend feature.
3. Do not display a cashback estimate unless commission eligibility and the applicable calculation basis are known and partner terms allow it.
4. Track reversals, cancellations, refunds and excluded transactions; only validated commission can fund withdrawable cashback.
5. Keep partner credentials server-side; never put keys in frontend code or Git.
6. Each partner must explicitly approve website/media-property use, catalog display, price caching, images/logos, deep links, reporting and data retention.
7. Keep demo data labeled illustrative. Never imply live inventory or partner approval before it exists.

## Recommended rollout order

1. **Shopee** — primary API application because the official Affiliate Open API Explorer documents product/shop offers, short-link generation and commission reports. Ask whether an individual website publisher can receive credentials/scopes.
2. **Lazada** — parallel website-publisher affiliate application; request permitted website placement, product feed/API, link generation and reporting.
3. **Blibli** — register the website as approved affiliate media; separately request a product feed/API because ordinary affiliate links do not imply feed access.
4. **TikTok Shop / Tokopedia** — request written guidance for independent comparison websites. Do not repurpose seller APIs or creator-only flows as a public product feed.
5. **ShopeeFood and other food services** — separate vertical and explicit permission for website links/menu data.
6. **Traveloka / tiket.com** — apply for travel inventory, booking deep links and reporting after the shopping MVP is stable; verify entity requirements.
7. **Pulsa/data and other partners** — add only through approved feeds/affiliate partners.

This is a parallel outreach plan, not a promise that all partners will approve the same applicant type or API access.

## Official references checked

- Shopee Affiliate overview: https://help.shopee.co.id/portal/4/article/72053
- ShopeeFood Affiliate overview: https://help.shopee.co.id/portal/10/article/158534
- Blibli Tiket Affiliate: https://affiliate.bliblitiket.com/p/info?appsWebview=true
- tiket.com Affiliate (business/platform): https://www.tiket.com/en-id/affiliate
- Traveloka Affiliate: https://www.traveloka.com/en-id/p/affiliate

Public program descriptions are not equivalent to approval for FixKembalian. Partner terms, current commission rates, media-property approval, API access and cashback use must be confirmed directly with each partner.


## Official references for current partner discovery

- Shopee Affiliate Indonesia overview: https://help.shopee.co.id/portal/4/article/72053
- Shopee Affiliate Open API Explorer Indonesia: https://open-api.affiliate.shopee.co.id/explorer/v2
- Lazada Affiliate Indonesia: https://www.lazada.co.id/lazada-affiliate-program/
- Lazada affiliate how-it-works (website/app publisher materials): https://pages.lazada.co.id/wow/i/id/corp/affiliate-howitworks
- Blibli Affiliate Help Center: https://www.blibli.com/faq/topic/blibli-affiliate/
- TikTok Shop Affiliate Indonesia: https://shop.tiktok.com/business/id/affiliate
- TikTok Shop/Tokopedia seller terms and API scope: https://seller-id.tiktok.com/university/article/agreement?identity=1&knowledge_id=10001020

The TikTok Shop/Tokopedia seller API terms surfaced in research describe API use in a seller's internal ERP workflow. This is not evidence of a public affiliate catalog API for independent comparison publishers. Ask for written publisher-specific authorization.

# FixKembalian — parallel partner application tracker

Updated: 18 December 2026

## Objective

Submit parallel, partner-specific requests for approved affiliate publisher access, product feeds, APIs, deep links, and attribution reports. Integrate the first partner that grants usable written authorization and credentials. Do not wait for one partner before approaching another.

Applicant identity must remain truthful: FixKembalian is an independent project operated by an individual applicant (RakitTeam), not a registered PT/CV. Contact: rakitlabs.co@gmail.com. Website preview: https://feature-fixkembalian-catalog.fixkembalian.pages.dev/. The preview is a prototype with illustrative demo offers, not live marketplace inventory.

## Priority queue

| Priority | Partner | Official route | Request | Readiness / caveat | Status |
|---|---|---|---|---|---|
| P0 | Shopee Affiliate Indonesia | https://open-api.affiliate.shopee.co.id/explorer/v2 ; https://help.shopee.co.id/portal/4/article/72053 ; contact route affiliates.id@shopee.com | Individual website media approval; Affiliate Open API App ID/Secret eligibility; product/shop offers; approved product feed; short links; conversion and validated reports; caching/image/price rules | Strongest documented product API path. Must verify account eligibility and OSS applicant classification before committing to individual route. | Prepare request; not sent |
| P0 | Lazada Affiliate Indonesia | https://www.lazada.co.id/lazada-affiliate-program/ ; publisher how-to: https://pages.lazada.co.id/wow/i/id/corp/affiliate-howitworks | Register website publisher; request approved product feed/API, deep links, image/price display, cache rules, reporting | Affiliate program and product-feed language exist in official terms; exact Indonesia publisher feed access must be confirmed. | Application route identified; not submitted |
| P0 | Blibli Affiliate / Blibli Tiket Affiliate | https://affiliate.bliblitiket.com/p/info?appsWebview=true ; https://www.blibli.com/faq/topic/blibli-affiliate/ | Register website media; request catalog feed/API, product deep links, tracking/reporting, data display rules | Website is an eligible media type subject to approval; feed/API access is separate and unconfirmed. | Application route identified; not submitted |
| P0 | TikTok Shop Partner Center | https://partner.tiktokshop.com/ ; Affiliate API guide: https://partner.tiktokshop.com/docv2/page/affiliate-integration | Ask/register as app developer / ISV in Affiliate category; confirm Indonesia eligibility for independent comparison / cashback publisher and product discovery APIs | Official Affiliate API exists, but partner onboarding and seller/creator authorization scopes apply. Not automatically a public catalog feed. | Registration route identified; not submitted |
| P1 | Tokopedia / TikTok Shop mapping | TikTok Shop Partner Center and official partner support | Ask specifically for approved Tokopedia-to-TikTok Shop product mapping and affiliate publisher rights for independent comparison websites | Do not assume seller API access permits consumer-facing catalog redistribution. | Included in TikTok request |
| P1 | Traveloka Affiliate / Partners Network | https://www.traveloka.com/id-id/p/affiliate ; https://travelokapartnersnetwork.com ; partnership@traveloka.com | Website/cashback publisher approval; deep-link/tracking; ask whether approved feed/API/inventory integration is available | Official affiliate page explicitly welcomes website owners and cashback platforms. General affiliate access does not guarantee inventory API. | Email draft prepared; not sent |
| P1 | tiket.com Affiliate / B2B | https://www.tiket.com/en-id/affiliate | Affiliate publisher onboarding; API access and inventory/deep-link/booking-report requirements; ask if individual applicant can apply | Official affiliate terms contain API rules for users who receive API access; commercial eligibility and access must be confirmed. | Route identified; not submitted |
| P2 | ShopeeFood Affiliate | https://help.shopee.co.id/portal/10/article/158534 | Separate written permission for website placement; restaurant/menu feed/API or other approved method; link tracking | Social/affiliate link program does not itself prove website/API rights. Keep demo until confirmed. | Include as separate question to Shopee |
| P2 | Digital top-up / vouchers | Partner selection pending | Approved API/feed, denominations, fulfillment status, commission and reversal reporting | Select specific official provider before applying. | Discovery |
| P2 | Other food delivery services | Partner selection pending | Website publisher and menu/deep-link API/feed permission | Do not scrape restaurant menus. | Discovery |

## Standard request package

Use the partner-specific one-pager and API brief:
- https://github.com/yeahoh820-byte/BalikYuk/blob/feature/fixkembalian-catalog-demo/docs/fixkembalian-partner-application-onepager.md
- https://github.com/yeahoh820-byte/BalikYuk/blob/feature/fixkembalian-catalog-demo/docs/marketplace-api-application-brief.md

Always state:
1. FixKembalian is an independent comparison/discovery website prototype.
2. Applicant is an individual operator; do not claim PT/CV or an existing corporate partnership.
3. The preview currently uses illustrative demo offers, not live partner catalog data.
4. The requested permission is for website/media property use, approved catalog/product data, affiliate deep links, and eligible attribution reporting.
5. Ask which product, scopes, feed/API, sandbox, rate limits, cache, image/price display, and commercial terms are approved.
6. No buyer personal data, seller fulfillment/order management, or unrestricted access is requested.
7. No scraping, private endpoints, or unauthorized catalog ingestion.

## Submission blockers to resolve per partner

- Applicant legal name and identity/contact details exactly as required by that partner.
- Applicant type accepted: individual / sole proprietor / business entity.
- Website property review and whether a public preview URL is accepted.
- Required phone number, affiliate account ID, NIB/NPWP or tax documents.
- Whether the partner permits cashback/rebate presentation and how commission is validated.
- Written approval for catalog images, price display, caching, refresh, and deep links.

Do not place personal NIK, home address, bank account, or private NIB number in public docs. Supply sensitive documents only through verified official partner portals when required.

## Response and integration operating rule

- Record every submission date, recipient/channel, ticket/reference ID, requested scopes, response, blockers, and next follow-up date.
- Follow up once after 5 business days unless the partner specifies a different SLA.
- The first partner to provide written approval plus usable access can become the first live integration.
- Implement only permitted fields and flows. Keep other partners as clearly labeled demo/roadmap.
- Never display estimated cashback unless the partner's eligible commission and calculation basis are known and permitted.
- Never commit API keys/secrets to Git or expose them to browser clients.

## Status definitions

- Not started: official route identified, no submission.
- Draft prepared: partner-specific request drafted, not sent.
- Submitted: application actually submitted or email actually sent and confirmed.
- Waiting: acknowledgement received; partner review pending.
- Approved: written approval received; access may still be pending.
- Credentials received: keys/feed access delivered securely.
- Integrated: tested production-authorized data and tracking are live.

Current global status: **No new partner application has been submitted or sent by this tracker update.**

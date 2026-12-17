# FixKembalian — parallel partner application tracker

Updated: 18 December 2026

## Objective

Submit parallel, partner-specific requests for approved affiliate publisher access, product feeds, APIs, deep links, and attribution reports. Integrate the first partner that grants usable written authorization and credentials. Do not wait for one partner before approaching another.

Applicant identity must remain truthful: FixKembalian is an independent project operated by an individual applicant (RakitTeam), not a registered PT/CV. Contact: rakitlabs.co@gmail.com. Website preview: https://feature-fixkembalian-catalog.fixkembalian.pages.dev/. The preview is a prototype with illustrative demo offers, not live marketplace inventory.

## Priority queue

| Priority | Partner | Official route | Request | Readiness / caveat | Status |
|---|---|---|---|---|---|
| P0 | Shopee Affiliate Indonesia | https://open-api.affiliate.shopee.co.id/explorer/v2 ; https://help.shopee.co.id/portal/4/article/72053 ; contact route affiliates.id@shopee.com | Individual website media approval; Affiliate Open API App ID/Secret eligibility; product/shop offers; approved product feed; short links; conversion and validated reports; caching/image/price rules | Strongest documented product API path. Must verify account eligibility and OSS applicant classification before committing to individual route. | Prepare request; not sent |
| P0 | Lazada Affiliate Indonesia | https://www.lazada.co.id/lazada-affiliate-program/ ; publisher how-to: https://pages.lazada.co.id/wow/i/id/corp/affiliate-howitworks ; contact affiliate@lazada.co.id | Register website publisher; request approved product feed/API, deep links, image/price display, cache rules, reporting | Official publisher materials describe website/app placements, Deeplink Generator and Datafeed Manager. Confirm current eligibility and datafeed terms for this applicant. | Email draft prepared; not sent |
| P0 | Blibli Affiliate / Blibli Tiket Affiliate | https://affiliate.bliblitiket.com/p/info?appsWebview=true ; https://www.blibli.com/faq/topic/blibli-affiliate/ ; official proposal route: https://www.blibli.com/faq/topic/kerja-sama/ | Register website media; request catalog feed/API, product deep links, tracking/reporting, data display rules | Blibli Affiliate consumer signup currently requests KTP, personal bank account, phone, email, affiliate media list and domicile; website/API rights need separate written approval. Official cooperation proposals may be routed via Customer Care. | Proposal inquiry email sent to customer.care@blibli.com; awaiting routing/response |
| P0 | TikTok Shop Partner Center | https://partner.tiktokshop.com/ ; Affiliate API guide: https://partner.tiktokshop.com/docv2/page/affiliate-integration ; contact form: https://partner.tiktokshop.com/contact-us/create | Ask/register as app developer / ISV in Affiliate category; confirm Indonesia eligibility for independent comparison / cashback publisher and product discovery APIs | Indonesia ISV registration requires official NIB document and business scope matching the service category; user's current KBLI is retail of other new goods, so ask Partner Center whether eligible before formal ISV submission. Product APIs may require seller/creator authorization. | Contact form text prepared; not submitted pending user portal interaction/eligibility clarification |
| P1 | Tokopedia / TikTok Shop mapping | TikTok Shop Partner Center and official partner support | Ask specifically for approved Tokopedia-to-TikTok Shop product mapping and affiliate publisher rights for independent comparison websites | Do not assume seller API access permits consumer-facing catalog redistribution. | Included in TikTok request |
| P1 | Traveloka Affiliate / Partners Network | https://www.traveloka.com/id-id/p/affiliate ; https://travelokapartnersnetwork.com ; partnership@traveloka.com | Website/cashback publisher approval; deep-link/tracking; ask whether approved feed/API/inventory integration is available | Official affiliate page explicitly welcomes website owners and cashback platforms. General affiliate access does not guarantee inventory API. | Email draft prepared; not sent |
| P1 | tiket.com Affiliate / B2B | https://www.tiket.com/en-id/affiliate ; https://www.tiket.com/id-id/business-partner ; partner@tiket.com | Ask about affiliate publisher onboarding, API access and inventory/deep-link/booking-report requirements; ask whether individual applicant can apply | Official page says Business Partner is for legal entities owning online platforms. Need written confirmation whether a separate individual affiliate route exists. | Eligibility inquiry draft prepared; not sent |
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

Current global status: **Five partner inquiries have been sent (Shopee, Lazada, Traveloka, tiket.com, and Blibli Customer Care). No API/affiliate access approval has been received yet. TikTok Partner Center contact form is prepared but not submitted.**


## Draft status as of 18 December 2026

The following email drafts were created in the RakitLabs Gmail account and are awaiting the user's review/send:
- Shopee Affiliate: affiliates.id@shopee.com — request correct routing and individual Open API/media eligibility.
- Lazada Affiliate: affiliate@lazada.co.id — website publisher and Datafeed Manager/API access.
- Traveloka: partnership@traveloka.com — website/cashback publisher and approved integration options.
- tiket.com: partner@tiket.com — ask whether an individual route exists because the public Business Partner criteria specify legal entities.

No email has been sent. Drafts are not submissions.

Blibli should be submitted through its official Blibli Tiket Affiliate portal after confirming the website media registration fields. TikTok Shop should be approached through Partner Center registration/contact form; the Affiliate API guide identifies the ISV category as App developer > Customer Engagement > Affiliate. Do not claim that this developer API provides unrestricted consumer product-feed access: seller authorization is part of the documented product API workflow.

Official source checks:
- Lazada Datafeed Manager and affiliate contact: https://pages.lazada.co.id/wow/i/id/corp/affiliate-advertising
- Lazada affiliate support: https://pages.lazada.co.id/wow/i/id/corp/affiliate-support
- TikTok Shop Affiliate API Solution Guide: https://partner.tiktokshop.com/docv2/page/affiliate-integration
- TikTok Shop Partner Center contact: https://partner.tiktokshop.com/contact-us/create
- tiket.com Business Partner eligibility/contact: https://www.tiket.com/id-id/business-partner


## Confirmed sends and next actions — 18 December 2026

Sent from rakitlabs.co@gmail.com:
- Shopee Affiliate — affiliates.id@shopee.com — sent successfully.
- Lazada Affiliate — affiliate@lazada.co.id — sent successfully.
- Traveloka — partnership@traveloka.com — sent successfully.
- tiket.com — partner@tiket.com — sent successfully.
- Blibli Customer Care — customer.care@blibli.com — sent successfully, requesting routing to affiliate/technology partnership team.

Gmail returned successful send responses for all five. This confirms dispatch, not delivery/read/approval.

Blibli's official cooperation FAQ says proposals may be sent through Customer Care chat/email and reviewed by the relevant team; its stated review window is up to 14 business days. The official affiliate help center describes individual signup and asks for KTP, personal bank account, phone, email, affiliate media list and domicile. Website/API data redistribution permission remains a separate question.

TikTok:
- Official Partner Center contact form: https://partner.tiktokshop.com/contact-us/create
- Form fields: contact email, optional company name, issue description, and consent checkbox.
- Official ISV registration guide says Indonesia applicants submit the NIB document and the business scope must match the service category.
- User's previously supplied NIB business activity is KBLI 47739 (retail of other new goods), not clearly software/technology integration. Do not submit an ISV registration claiming a software business category without confirming the allowed path with Partner Center.
- Contact-form text is available in docs/blibli-tiktok-partner-portal-copy.md; user must submit it through the official page because this session has no authenticated browser form interaction.

Follow-up:
- Follow up with each email recipient after 5 business days if no response, except Blibli's FAQ states up to 14 business days for proposal review.
- Keep all current preview data labeled illustrative until written authorization and live feed/API credentials are received.

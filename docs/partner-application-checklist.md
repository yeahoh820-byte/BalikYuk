# Partner application checklist — submit-ready gate

Goal: reduce review friction and avoid sending incomplete or misleading applications.

## First target: Shopee Affiliate Open API

Official references:
- Affiliate Open API Explorer: https://open-api.affiliate.shopee.co.id/explorer/v2
- Shopee affiliate terms for companies: https://help.shopee.co.id/portal/4/article/71219-Syarat-dan-Ketentuan-Program-Afiliasi-Shopee-untuk-Perusahaan
- Shopee affiliate terms for individuals: https://help.shopee.co.id/portal/4/article/71217-Syarat-dan-Ketentuan-Program-Afiliasi-Shopee-untuk-Individu
- ShopeeFood Affiliate Help Center: https://help.shopee.co.id/portal/10/article/158534-%5BProgram-Shopee-Affiliate%5D-Apa-itu-Program-ShopeeFood-Affiliate

The explorer currently lists productOfferV2, shopOfferV2, generateShortLink, conversionReport, validatedReport, listItemFeeds, and getItemFeedData. The explorer itself asks for App ID and Secret; it does not mean credentials are automatically available to every affiliate account. Request the official eligibility and credential-issuance process.

Shopee's company affiliate terms explicitly define affiliates as companies marketing Shopee inventory on their own inventory, including websites, and define affiliate media to include websites/apps. The individual and company route must be checked against the applicant's actual legal status. Do not claim company status unless the applicant actually represents a legal entity.

## Applicant details currently provided

- Applicant type: **Undecided** — request Shopee's guidance on the correct eligible route; do not select or claim a legal status prematurely.
- PIC / operator label: **RakitTeam**
- Contact email: **RakitLabs@gmail.com**
- Legal applicant identity: still to be confirmed as required by Shopee.
- Phone number: still to be supplied if required.
- Affiliate account / publisher ID and website approval status: still to be confirmed.

## Submission package

- [ ] Applicant legal identity and applicant type are accurate and accepted for the selected route.
- [x] PIC/operator label supplied: RakitTeam.
- [x] Contact email supplied: RakitLabs@gmail.com.
- [ ] Phone number supplied if required.
- [ ] Website preview is accessible and does not impersonate Shopee.
- [ ] Production domain status is accurately described.
- [x] One-page product / use-case summary prepared.
- [x] OpenAPI draft and security safeguards available as technical evidence.
- [x] Requested API operations are specific and limited.
- [ ] Traffic, users, transactions, and revenue are not fabricated.
- [ ] Ask for minimum requirements if early-stage publishers are eligible.
- [ ] Ask for approved image, caching, price display, and affiliate-link rules.

## What to request — and what not to request

Request:
- Website/media property review.
- Correct affiliate publisher route (individual or company).
- Affiliate Open API App ID/Secret eligibility and issuance process.
- Product/shop offer scopes and affiliate short-link generation.
- Conversion/validated report access if permitted.
- Approved data fields, rate limits, refresh, cache, image, and attribution rules.

Do not request:
- Buyer personal data.
- Seller order-management or fulfillment scopes.
- Unrestricted marketplace access.
- Private endpoints or scraping permission.
- Guaranteed commission or cashback rates.

## ShopeeFood as a secondary pilot question

Shopee's current Help Center describes ShopeeFood Affiliate as a way for Shopee Affiliates to promote restaurants or food through social-media accounts and earn commission through ShopeeFood Affiliate links. That does not establish that website placement or a public restaurant/menu API is permitted.

Ask Shopee explicitly:
- Whether independent website placement of ShopeeFood Affiliate links is allowed.
- Whether an official restaurant/menu feed, API, or other approved website integration is available.
- If no feed/API is available, which website-safe link presentation is permitted.

Keep the ShopeeFood page labeled as demo until written approval and approved data access/method are confirmed. Do not scrape menu/catalog data or present illustrative offers as live.

## Secondary target: Traveloka

Traveloka's official partnership page directs strategic partnership proposals to partnership@traveloka.com and asks for company background, proposed objective/scheme, desired period, and PIC contact details. Its affiliate page explicitly mentions websites and cashback platforms. For the first approach, use the affiliate program/Partners Network route; ask separately whether any product feed or API is available to an approved publisher. Do not imply that the general affiliate program automatically grants inventory API access.

## Keep out of the first submission

Travel and digital top-ups remain future roadmap items. Mention them only as future possibilities if relevant; do not ask each partner for every category at once. Start with the Shopee product integration and ask a separate, clearly scoped ShopeeFood eligibility/data-access question.

## Remaining items before sending

- Legal applicant identity and eligibility route (Shopee guidance requested).
- Phone number, if required.
- Whether the Shopee publisher account is approved for website placement.
- Affiliate account/publisher ID, if requested.
- Confirm the preview links are still accessible and match the latest branch build.
- Confirm production domain status; do not imply production is live if it is not.

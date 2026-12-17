# Partner application checklist — submit-ready gate

Goal: reduce review friction and avoid sending incomplete or misleading applications.

## First target: Shopee Affiliate Open API

Official references:
- Affiliate Open API Explorer: https://open-api.affiliate.shopee.co.id/explorer/v2
- Shopee affiliate terms for companies: https://help.shopee.co.id/portal/4/article/71219-Syarat-dan-Ketentuan-Program-Afiliasi-Shopee-untuk-Perusahaan
- Shopee affiliate terms for individuals: https://help.shopee.co.id/portal/4/article/71217-Syarat-dan-Ketentuan-Program-Afiliasi-Shopee-untuk-Individu

The explorer currently lists productOfferV2, shopOfferV2, generateShortLink, conversionReport, validatedReport, listItemFeeds, and getItemFeedData. The explorer itself asks for App ID and Secret; it does not mean credentials are automatically available to every affiliate account. Request the official eligibility and credential-issuance process.

Shopee's company affiliate terms explicitly define affiliates as companies marketing Shopee inventory on their own inventory, including websites, and define affiliate media to include websites/apps. They also require accurate registration information and Shopee approval of the media property. Do not claim company status unless the applicant actually represents a legal entity.

## Submission package

- [ ] Applicant legal name and applicant type are accurate.
- [ ] PIC, role, business email, and phone are supplied.
- [ ] Website preview is accessible and does not impersonate Shopee.
- [ ] Production domain status is accurately described.
- [ ] One-page product / use-case summary attached.
- [ ] OpenAPI draft and security safeguards attached as technical evidence.
- [ ] Requested API operations are specific and limited.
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

## Secondary target: Traveloka

Traveloka's official partnership page directs strategic partnership proposals to partnership@traveloka.com and asks for company background, proposed objective/scheme, desired period, and PIC contact details. Its affiliate page explicitly mentions websites and cashback platforms. For the first approach, use the affiliate program/Partners Network route; ask separately whether any product feed or API is available to an approved publisher. Do not imply that the general affiliate program automatically grants inventory API access.

## Keep out of the first submission

Food, travel, digital top-ups, and broader product roadmap can be mentioned in one sentence as future possibilities, but do not ask each partner for every category at once. Start with the one integration the partner can approve fastest: Shopee product affiliate discovery and tracking.

## Remaining items before sending

The following information is not known and must be filled by the applicant:
- Legal applicant identity and type.
- PIC name/role.
- Dedicated contact email and phone.
- Whether the Shopee publisher account is already approved for website placement.
- Current domain/media property status and any required registration evidence.

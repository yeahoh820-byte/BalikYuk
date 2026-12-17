# Partner application checklist — submit-ready gate

Goal: reduce review friction and avoid sending incomplete or misleading applications.

## First target: Shopee Affiliate Open API — individual publisher route

Official references:
- Affiliate Open API Explorer: https://open-api.affiliate.shopee.co.id/explorer/v2
- Shopee affiliate terms for individuals: https://help.shopee.co.id/portal/4/article/71217-Syarat-dan-Ketentuan-Program-Afiliasi-Shopee-untuk-Individu
- Shopee affiliate terms for companies: https://help.shopee.co.id/portal/4/article/71219-Syarat-dan-Ketentuan-Program-Afiliasi-Shopee-untuk-Perusahaan
- ShopeeFood Affiliate Help Center: https://help.shopee.co.id/portal/10/article/158534-%5BProgram-Shopee-Affiliate%5D-Apa-itu-Program-ShopeeFood-Affiliate

The explorer currently lists productOfferV2, shopOfferV2, generateShortLink, conversionReport, validatedReport, listItemFeeds, and getItemFeedData. The explorer itself asks for App ID and Secret; it does not mean credentials are automatically available to every affiliate account. Request the official eligibility and credential-issuance process.

Shopee's individual affiliate terms expressly recognize websites as eligible media after Shopee approval. They also state that a participant who registers as an individual and not on behalf of a company/legal entity cannot change that declaration after submitting the application and being confirmed. Treat the individual route as a deliberate choice, not a temporary placeholder.

## Applicant details currently provided

- Applicant type: **Individual publisher**.
- PIC / operator label: **RakitTeam**.
- Contact email: **rakitlabs.co@gmail.com**.
- NIB excerpt reviewed: holder ERLAN MAULANA; scale Usaha Mikro; KBLI 47739. NIB number and personal address/phone are excluded from this working/public checklist.
- The excerpt does not explicitly display OSS “Jenis Pelaku Usaha”; verify the exact field in OSS before submission. Do not use the NIB to claim PT/CV status.
- Applicant legal name: ERLAN MAULANA per supplied NIB; verify exact match to identity document before submission.
- Phone number: still to be supplied if required.
- Affiliate account / publisher ID and website approval status: still to be confirmed.

## Submission package

- [x] Applicant route selected: individual publisher.
- [ ] Applicant legal name and identity details match official documents.
- [x] PIC/operator label supplied: RakitTeam.
- [x] Contact email supplied: rakitlabs.co@gmail.com.
- [ ] Phone number supplied if required.
- [x] NIB excerpt reviewed: named holder, micro-business scale, and KBLI recorded.
- [ ] Confirm the exact OSS “Jenis Pelaku Usaha” field and whether Shopee needs the NIB for individual registration.
- [x] Cloudflare Pages preview deployment completed successfully for latest reviewed commit `3ee108983fda3a718effc5e3eca6325313118f2a`; stable branch preview URL is `https://feature-fixkembalian-catalog.fixkembalian.pages.dev`. External access should still be manually opened once before sending.
- [ ] Website preview is reviewed in a normal browser and does not impersonate Shopee.
- [ ] Production domain status is accurately described.
- [x] One-page product / use-case summary prepared.
- [x] OpenAPI draft and security safeguards available as technical evidence.
- [x] Requested API operations are specific and limited.
- [ ] Traffic, users, transactions, and revenue are not fabricated.
- [ ] Ask Shopee to confirm whether individual publishers can receive Open API credentials and which scopes.
- [ ] Ask for approved image, caching, price display, and affiliate-link rules.

## What to request — and what not to request

Request:
- Website/media property review under the individual publisher route.
- Confirmation whether individual publishers can receive Affiliate Open API App ID/Secret.
- Product/shop offer scopes and affiliate short-link generation, if eligible.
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

- Applicant legal name and identity details (match official documents).
- Confirm NIB holder/classification and whether it is relevant to the individual application.
- Phone number, if required.
- Whether the Shopee publisher account is approved for website placement.
- Affiliate account/publisher ID, if requested.
- Confirm the preview links are still accessible and match the latest branch build.
- Confirm production domain status; do not imply production is live if it is not.


## Official first-contact route

Shopee Help Center's account-security article lists `affiliates.id@shopee.com` as an official Shopee Affiliate email. Use it only to ask for the correct Open API application channel / routing. Do not assume it is the API credential issuance team, and do not send OTP, PIN, passwords, or API secrets.

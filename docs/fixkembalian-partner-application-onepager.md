# FixKembalian — Partner & Open API Application Snapshot

**Version:** 1.2  
**Status:** Early-stage prototype seeking website/media review and an approved pilot  
**Website preview:** https://feature-fixkembalian-catalog.fixkembalian.pages.dev/  
**Shopping catalog demo:** https://feature-fixkembalian-catalog.fixkembalian.pages.dev/catalog-demo.html  
**Savings hub concept:** https://feature-fixkembalian-catalog.fixkembalian.pages.dev/berburu-hemat.html  
**Source repository:** https://github.com/yeahoh820-byte/BalikYuk

## 1. What FixKembalian does

FixKembalian is an independent Indonesian savings-discovery prototype. It is intended to help users find and compare relevant offers, understand listed prices and potential savings, and continue to an approved partner destination.

The initial partner pilot is organized into two clearly separated experiences:
- **Shopee product offers:** product/shop discovery, comparable product variants, and approved affiliate links.
- **ShopeeFood discovery:** a clearly labeled demo for restaurant/menu discovery and promotional savings, pending written confirmation that website placement is allowed and any official data/feed/API access is available.

The ShopeeFood demo is not represented as a live integration. No restaurant/menu feed, live promotion, or ShopeeFood API access is currently claimed.

## 2. Why we are requesting access

We are seeking the correct Shopee Affiliate publisher and Open API access path for the FixKembalian website property, so the platform can use authorized data and tracking links rather than manually maintained or scraped listings.

### Requested Shopee product capabilities, subject to eligibility and approval
- Product and shop offer discovery (for example, documented `productOfferV2` and `shopOfferV2` operations).
- Approved affiliate deep-link generation (for example, `generateShortLink`).
- Conversion and validated commission reporting (for example, `conversionReport` and `validatedReport`), only if granted to the publisher account.
- Rules for permitted fields, image use, refresh frequency, caching, attribution, and display.

### ShopeeFood questions for the partner team
- Does ShopeeFood Affiliate permit promotion and affiliate-link placement on an independent website, in addition to the social-media flow described in the current Help Center?
- Is an official restaurant/menu offer feed, API, or other approved data integration available to website publishers?
- If not, what website-safe method is permitted for presenting ShopeeFood Affiliate links without copying or redistributing restricted menu/catalog data?

We are not assuming that ShopeeFood Affiliate participation automatically grants API or catalog-feed access.

We are **not** requesting seller order-management, buyer personal data, private endpoints, or unrestricted access to Shopee systems.

## 3. Pilot scope

1. Review and approve FixKembalian as a website/media property under the **individual publisher** route.
2. Pilot Shopee product offers using only approved fields and official affiliate links.
3. Present source attribution and freshness information where supplied.
4. Keep ShopeeFood as a separate, clearly labeled demo until website promotion and data rights are confirmed.
5. Send users to Shopee for checkout; FixKembalian will not process Shopee orders or payments.
6. Review clicks and eligible conversion reporting using Shopee-authorized reporting.
7. Expand only after compliance and performance review.

## 4. User and commercial value

Product comparisons are designed to match equivalent models/variants before comparing offers. Listing price is separated from shipping and final checkout costs. Estimated cashback is not guaranteed and would be activated only if permitted by the partner agreement and supported by validated eligible commission reporting.

Food comparisons, if approved, would distinguish menu price, discounts, minimum spend, delivery/service fees, and estimated checkout total. Only equivalent menu portions and eligible branches would be compared.

We do not claim current traffic, sales volume, conversion rate, or an existing Shopee partnership. The preview is an early prototype for publisher-fit and technical review.

## 5. Security and compliance

- API credentials and signing secrets remain server-side.
- No scraping, private endpoint reverse engineering, access-control bypass, or unauthorized collection.
- Requests follow partner-approved rate limits, caching, retention, and attribution rules.
- Only approved media properties, data fields, product/menu images, trademarks, and links are displayed.
- Affiliate disclosures are shown to users.
- Pending, rejected, cancelled, refunded, and reversed conversions are not treated as payable commission.
- Demo or illustrative data is labeled and is not presented as live Shopee inventory or pricing.

## 6. Specific guidance requested from Shopee

1. Please confirm the eligibility of the **individual publisher** route for FixKembalian and whether that route can be considered for Shopee Affiliate Open API access.
2. Which registration path is required to approve a website as an affiliate media property?
3. What is the current process to obtain an Affiliate Open API App ID and Secret for Indonesia for an individual publisher?
4. Which API scopes/operations are available to an approved individual website publisher (product offers, shop offers, short-link generation, conversion and validated reports)?
5. Are there minimum traffic, identity, content, or performance requirements?
6. What are the rules for product images, titles, price display, caching, refresh frequency, and comparison websites?
7. Does ShopeeFood Affiliate permit independent website promotion, and is an official feed/API or another approved data method available?
8. What technical/compliance review is required before the pilot?

## 7. Applicant contact details

- Applicant type: **Individual publisher**
- Applicant legal name: **ERLAN MAULANA** (as shown on the supplied NIB excerpt; confirm exact match to identity document before submission)
- PIC / operator label: **RakitTeam**
- Contact email: **rakitlabs.co@gmail.com**
- NIB: **A supplied NIB excerpt names ERLAN MAULANA as the business actor, lists the scale as Usaha Mikro, and shows KBLI 47739 (retail trade in other new goods). The NIB number and personal contact/address details are intentionally omitted from this public application pack. The excerpt does not explicitly show the OSS “Jenis Pelaku Usaha” field, so confirm that field in OSS before submission. This NIB is not evidence of PT/CV status.**
- Mobile number: **To be supplied if required**
- Approved affiliate account / publisher ID: **To be supplied if required**
- Website/media property proposed for review: **https://fixkembalian.pages.dev/** (intended production domain; prototype preview is currently available)

**Important:** Shopee's individual affiliate terms state that an applicant who registers as an individual and not on behalf of a company/legal entity cannot change that declaration after the application is submitted and the participant is confirmed. The applicant must review the selected route before submitting.

Do not submit invented company details, traffic figures, registrations, or credentials. If a field is not applicable, state that clearly and ask Shopee what alternative is accepted.

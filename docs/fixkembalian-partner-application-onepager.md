# FixKembalian — Partner & Open API Application Snapshot

**Version:** 1.0  
**Status:** Early-stage prototype seeking an approved pilot and API access  
**Website preview:** https://920aaa95.fixkembalian.pages.dev/  
**Shopping catalog demo:** https://920aaa95.fixkembalian.pages.dev/catalog-demo.html  
**Savings hub concept:** https://920aaa95.fixkembalian.pages.dev/berburu-hemat.html  
**Source repository:** https://github.com/yeahoh820-byte/BalikYuk

## 1. What FixKembalian does

FixKembalian is an independent Indonesian product-discovery and comparison prototype. It helps users search once, compare equivalent offers, understand the difference between listed price and potential savings, and continue to a partner through an approved affiliate destination.

The first pilot is deliberately narrow: **Shopee product discovery and affiliate linking**. Additional verticals such as food, travel, and digital top-ups are future roadmap items, not part of the initial API request.

## 2. Why we are requesting access

We are seeking the correct Shopee Affiliate Open API / developer access path for an approved website publisher, so FixKembalian can use authorized product-offer data and tracking links rather than manually maintained or scraped listings.

Requested capabilities, subject to Shopee's eligibility and approval:
- Product and shop offer discovery (for example, the documented `productOfferV2` and `shopOfferV2` operations).
- Approved affiliate deep-link generation (for example, `generateShortLink`).
- Conversion and validated commission reporting (for example, `conversionReport` and `validatedReport`), only if the publisher account is eligible and these scopes are granted.
- Documentation for permitted fields, image use, refresh frequency, caching, attribution, and display requirements.

We are **not** requesting seller order-management, buyer personal data, private endpoints, or unrestricted access to Shopee systems.

## 3. Pilot scope

A small, measurable pilot:
1. Register and obtain approval for the FixKembalian website/media property.
2. Use only approved product fields and official affiliate links.
3. Display source attribution and update/freshness information where provided.
4. Send users to Shopee for checkout; FixKembalian will not process Shopee orders or payments.
5. Review clicks and eligible conversion reporting using Shopee-authorized reporting.
6. Expand only after compliance and performance review.

## 4. User and commercial value

The product is designed to make comparison easier by matching product model/variant before comparing offers. It separates listing price from shipping/checkout charges and does not present estimated cashback as guaranteed. A future cashback feature would be activated only if permitted by the partner agreement and supported by validated eligible commission reporting.

We do not claim current traffic, sales volume, conversion rate, or an existing Shopee partnership. The attached preview is an early prototype intended for technical and publisher-fit review.

## 5. Security and compliance

- API credentials and signing secrets remain server-side.
- No scraping, private endpoint reverse engineering, access-control bypass, or unauthorized collection.
- Requests follow partner-approved rate limits, caching, retention, and attribution rules.
- Only approved media properties, data fields, product images, trademarks, and links are displayed.
- Affiliate disclosures are shown to users.
- Pending, rejected, cancelled, refunded, and reversed conversions are not treated as payable commission.

## 6. Specific guidance requested from Shopee

Please advise:
1. Is FixKembalian eligible to register as an individual publisher, company affiliate, or another publisher type?
2. Which registration path is required to approve a website as an affiliate media property?
3. What is the current process to obtain an Affiliate Open API App ID and Secret for Indonesia?
4. Which API scopes/operations are available to an approved website publisher (product offers, shop offers, short-link generation, conversion and validated reports)?
5. Are there minimum traffic, legal-entity, content, or performance requirements?
6. What are the rules for product images, titles, price display, caching, refresh frequency, and comparison websites?
7. Is the proposed limited pilot acceptable, and what technical/compliance review is required?

## 7. Applicant details to complete truthfully before submission

- Applicant / operator legal name: **[complete with real legal identity]**
- Applicant type: **[individual / registered business — confirm eligibility]**
- PIC name and role: **[complete]**
- Contact email: **[dedicated business email]**
- Mobile number: **[contact number]**
- Registered business details (if applicable): **[only if applicable]**
- Approved affiliate account / publisher ID: **[if already issued]**
- Website/media property to review: **https://fixkembalian.pages.dev/** (production domain intended; currently prototype preview is available)

Do not submit invented company details, traffic figures, registrations, or credentials. If a field is not applicable, state that clearly and ask Shopee what alternative is accepted.

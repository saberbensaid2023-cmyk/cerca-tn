# Cerca.tn advertising and revenue plan

Status: product and engineering specification; no ad network, advertiser, payment flow, or revenue is currently active.

## Business objective

Target: 2,000 TND in recurring monthly advertising revenue. This is a target, not a forecast or guarantee. Report gross billings, refunds, taxes/fees where applicable, and net revenue separately.

The launch strategy should prioritize direct local and national sponsorships, then add a contextual ad network only when the site has sufficient original content, traffic, consent controls, and policy readiness.

## Revenue streams

1. **Direct sponsorships**: clearly labelled placements sold to a business for a fixed period. Suitable for dealers, agencies, retailers, training providers, service businesses and other legitimate advertisers.
2. **Sponsored category placements**: clearly labelled advertiser placements within a relevant category. They must never be confused with ordinary user listings.
3. **Sponsored listings / featured ads**: optional paid visibility for a seller's own listing. The seller must retain control of the listing; payment does not bypass moderation or ranking safeguards.
4. **Contextual display advertising**: a third-party network may be tested later. Do not make it the core revenue assumption before approval and real traffic data.

## Illustrative monthly sales mix

This is a pricing hypothesis to test with advertisers, not validated market pricing:

| Product | Quantity | Test price / month | Gross target |
|---|---:|---:|---:|
| Homepage/category sponsor | 2 | 400 TND | 800 TND |
| Relevant category sponsor | 4 | 200 TND | 800 TND |
| Governorate/local sponsor | 4 | 100 TND | 400 TND |
| **Total** | **10** | | **2,000 TND** |

Do not publish these as fixed public prices until interviews and sales tests establish willingness to pay. Offer introductory pilots with clear start/end dates and reporting, not indefinite free placements.

## Placement principles

- Label paid placements visibly as “إعلان” / “Publicité” / “Sponsored”.
- Keep ads contextually relevant to the page/category and geography.
- Never style ads to imitate navigation, system messages, or ordinary organic listings.
- Set frequency caps and avoid intrusive overlays, forced redirects, autoplay audio, or deceptive close controls.
- Preserve page speed, mobile usability, keyboard access, and readable contrast.
- Do not sell personal data or expose private user contact details to advertisers.
- Do not let payment bypass moderation, prohibited-item rules, or fraud checks.
- Do not promise impressions, leads, sales, or rankings that are not measured and contractually defined.

## Advertiser product definition

Each campaign should have:
- advertiser account and verified business contact;
- campaign name, objective, destination URL and approved creative;
- placement type, eligible category and optional governorate targeting;
- start/end timestamps, status and budget/price;
- moderation decision and change history;
- impression and click counts with bot filtering and deduplication rules;
- a campaign report showing period, placement, measured impressions, clicks, CTR and any limitations.

Campaign statuses: draft, submitted, approved, scheduled, active, paused, completed, rejected, cancelled.

Only trusted server-side logic may activate campaigns. Advertiser-supplied URLs and creative must be validated and moderated. Never render arbitrary HTML or JavaScript supplied by an advertiser.

## Measurement and sales discipline

Track at minimum:
- active listings by category and governorate;
- weekly active visitors and returning visitors;
- search usage and zero-result searches;
- advertiser leads, proposals, paid campaigns, renewals and churn;
- campaign delivery, viewability where available, invalid traffic and clicks;
- gross billings, refunds, payment fees and net revenue.

Use a simple funnel:
qualified advertiser leads -> meetings/contact -> proposals -> paid pilots -> renewals.

Do not claim 2,000 TND revenue until payments have actually cleared. Keep forecast, signed contract value, invoiced amount and collected cash as separate figures.

## Launch sequence

1. Make listing publication, moderation, search and location useful before selling audience reach.
2. Create a small advertiser prospect list by category and governorate; interview businesses about their customer acquisition needs and willingness to pay.
3. Test one or two manually managed sponsorship pilots only after traffic and inventory can be truthfully described.
4. Build campaign management and reporting once the pilot proves demand.
5. Apply for an ad network only when the site meets its current content, policy, privacy and traffic requirements.
6. Review revenue, advertiser retention, user complaints, page speed and ad density monthly.

## Legal, privacy and operational checks

Before launch, obtain appropriate Tunisian legal/accounting advice on advertising contracts, invoicing, taxes, consumer protection, prohibited products/services, privacy and cookie/consent requirements. If using a third-party ad network, follow its current publisher policies and consent requirements for the actual audience and jurisdictions. Do not assume one consent banner or one legal template covers every case.

## Current implementation boundary

Cerca currently has a frontend prototype, category discovery, client-side draft validation and local draft storage. It does not yet have production accounts, a database, published listings, advertiser accounts, campaign delivery, analytics, billing or verified traffic. This document does not create any of those systems and does not imply any revenue has been earned.

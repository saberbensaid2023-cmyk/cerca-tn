# Multi-site advertising control

## Decision
Cerca and AgroDías remain independent products with separate repositories, databases, user accounts, listings, settings, and deployments. A future central advertising console may manage campaign metadata for both sites, but it must not merge their operational data.

## Campaign isolation
- Every campaign explicitly lists one or more registered target site IDs.
- The operator must select the target site(s); there is no implicit publish-to-all behavior.
- Site-scoped authorization is checked on every read and write.
- A campaign assigned to Cerca must never appear on AgroDías, and vice versa, unless the operator explicitly selected both.
- Each site integration uses its own adapter and separately scoped credentials.
- Approval, activation, pause, and end states are recorded per campaign and site.
- Ads must be labelled clearly as advertising/sponsored content.
- Reports separate impressions, clicks, invoiced amounts, collected amounts, refunds, and net revenue. Forecasts are not revenue.

## Current implementation
The repository now contains pure campaign validation and site-scoping helpers in `lib/control-plane/advertising.mjs`, with automated tests. These helpers are not a live dashboard, database, billing system, ad server, or connected integration.

## Free-first delivery
Start with a self-hostable control panel and free-tier infrastructure only after verifying limits. Do not create paid services or reuse AgroDías credentials/database for Cerca. Do not change AgroDías to add an adapter; any AgroDías integration must be an optional, separately deployed connector and requires a separately approved deployment step.

## Reuse review: AgroDías
The existing `public/community.js` is coupled to AgroDías' own Supabase project URL, authentication/session behavior, community tables, and DOM IDs. It is not safe to copy wholesale into Cerca. Its moderation workflow and report UX can inform a fresh Cerca implementation, but the original file and AgroDías project remain untouched. Reusable code is copied byte-for-byte only when it has no project-specific credentials, schema assumptions, or UI coupling; any adaptation belongs in new Cerca files.

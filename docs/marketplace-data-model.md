# Cerca marketplace data model (design, not deployed)

## Purpose

This document defines the first production data model for the Tunisia-wide marketplace. It is an architecture proposal only: no Cerca database, tables, policies, Storage bucket, or authentication provider have been created by this document.

The data model must support individuals, shops, companies, service providers, and job publishers without making the platform a single-owner shop.

## Extensible taxonomy (important)

The category catalogue is open-ended. The initial categories are only a launch seed, never a permanent limit. New domains, nested categories and subcategories must be addable as data without changing listing, search, moderation or page components.

Use stable IDs/slugs independent of translated labels. Store Arabic and French labels separately; adding another interface language must not require changing category IDs. Categories need parent-child relationships, active/draft status, display order and optional aliases/synonyms.

Do not encode category-specific fields as columns on the main listings table. Use a metadata-driven field definition and value model:

| Entity | Purpose | Important fields and rules |
|---|---|---|
| `category_attributes` | Defines the fields shown for a category | Category FK, stable key, localized labels, input type (text, number, boolean, select, date), required flag, validation rules, localized options, filterable/searchable flags, sort order and schema version. |
| `listing_attribute_values` | Stores values entered for a listing | Listing FK, attribute FK/key, typed value or validated JSON value. Enforce that the attribute belongs to the listing's category or an inherited parent category. |

Field definitions must support inheritance from parent categories and category-specific overrides. A new domain should be created by adding category and attribute records, not by adding a new database column or a new conditional branch to the frontend. Validate values on the server against the active field definition; never trust browser validation alone. Preserve the field schema version used when a listing was submitted so later taxonomy edits do not silently corrupt existing ads.

A category may optionally use a broad listing kind such as product, service or job to select shared baseline behavior. That kind must not restrict the number or depth of categories, and category-specific attributes must remain extensible beyond those three initial kinds.

## Core entities

| Entity | Purpose | Important fields and rules |
|---|---|---|
| `profiles` | Public profile metadata linked 1:1 to Neon Managed Better Auth | `id = neon_auth.user.id` (verified server-side), display name, avatar path, preferred language, created timestamp. Phone/email are private and must not be exposed in public profile reads. |
| `governorates` | Fixed Tunisia-wide location catalogue | Stable slug, Arabic/French names, sort order. Seed all 24 governorates; do not infer location from browser IP. |
| `cities` | Cities/localities within a governorate | Stable slug, localized names, FK to governorate. Allow a listing to select a governorate even when its city is not in the catalogue yet. |

### Initial governorate seed catalogue

The first location seed must contain all 24 governorates, with stable slugs independent of translated labels:

| Arabic | Français | Slug |
|---|---|---|
| تونس | Tunis | tunis |
| أريانة | Ariana | ariana |
| بن عروس | Ben Arous | ben-arous |
| منوبة | Manouba | manouba |
| نابل | Nabeul | nabeul |
| زغوان | Zaghouan | zaghouan |
| بنزرت | Bizerte | bizerte |
| باجة | Béja | beja |
| جندوبة | Jendouba | jendouba |
| الكاف | Le Kef | kef |
| سليانة | Siliana | siliana |
| سوسة | Sousse | sousse |
| المنستير | Monastir | monastir |
| المهدية | Mahdia | mahdia |
| صفاقس | Sfax | sfax |
| القيروان | Kairouan | kairouan |
| القصرين | Kasserine | kasserine |
| سيدي بوزيد | Sidi Bouzid | sidi-bouzid |
| قابس | Gabès | gabes |
| مدنين | Médenine | medenine |
| تطاوين | Tataouine | tataouine |
| قفصة | Gafsa | gafsa |
| توزر | Tozeur | tozeur |
| قبلي | Kébili | kebili |

This is a planned seed list, not yet inserted into a database.

### Core marketplace tables

| Entity | Purpose | Important fields and rules |
|---|---|---|
| `categories` | Hierarchical categories | Stable slug, Arabic/French labels, optional parent category, active flag, sort order. This catalogue must remain open to unlimited additions. |
| `listings` | Main marketplace object | Owner, category, broad listing kind (product/service/job where relevant), title, description, price in TND when relevant, condition when relevant, governorate, optional city text, moderation status, taxonomy schema version, timestamps and expiry. |
| `listing_images` | Image metadata for a listing | Listing FK, owner, private Storage object path, order, dimensions and moderation state. Never store service-role credentials or trust a client-supplied public URL. |
| `listing_contact_preferences` | Per-listing contact choices | Listing FK, owner, enabled methods (`internal`, `whatsapp`, `phone_call`), private normalized phone, explicit phone visibility and timestamps. Do not expose the private phone column in public listing queries. |
| `favorites` | Saved listings | Composite unique key of user and listing. |
| `reports` | User reports for scams, prohibited items, misleading content or abuse | Reporter, listing, reason, optional details, moderation status and timestamps. |
| `listing_moderation_events` | Private moderation history | Listing, moderator, action, reason and timestamp. Not readable by ordinary users. |

### Moderation and report field contract

The `reports` entity should use this minimum field set:
- `id`, `listing_id`, `reporter_id`: stable identifiers and foreign keys.
- `reason`: one of `fraud`, `duplicate`, `misleading`, `prohibited`, `spam`, `other`.
- `details`: optional text, capped at 1000 characters.
- `evidence_refs`: up to five references to separately stored private evidence; never embed file bytes or public URLs.
- `status`: `open`, `triaged`, `resolved`, `dismissed`.
- `assigned_reviewer_id`, `created_at`, `updated_at`, and optional `resolved_at`.

Add a database uniqueness/active-report rule preventing the same reporter from creating duplicate active reports for the same listing and reason. Enforce report submission rate limits at the trusted API boundary as well; an application-level duplicate check alone is not concurrency-safe.

The `listing_moderation_events` entity is append-only and records `id`, `listing_id`, `actor_id`, `actor_role`, `action`, `previous_status`, `next_status`, `reason`, and `created_at`. Ordinary owners must not read or write this history. A moderator action and its audit event must commit atomically.

The canonical listing states and role-based transitions are specified in [marketplace-moderation.md](./marketplace-moderation.md). These constraints are design requirements until implemented and tested in the dedicated Cerca backend.

### Job-specific details

Use a one-to-one `job_details` table for fields that do not apply to ordinary products: contract type, schedule, salary range, salary period, experience level and application instructions. Keep the main listing title, description, location, owner and moderation lifecycle in `listings`.

### Listing lifecycle

- `draft`: private to the owner.
- `pending_review`: submitted and awaiting moderation.
- `published`: visible in public search.
- `paused`: owner temporarily hides it.
- `rejected`: rejected by moderation; visible only to the owner and moderators.
- `archived`: no longer active.

A normal user must never be able to set a listing directly to `published`.

## Access and privacy rules

1. Enable Row Level Security on every table in the exposed `public` schema.
2. Anonymous visitors may read only published listings and the public fields needed to render them.
3. An authenticated owner may read their own drafts, pending, rejected, paused and archived listings.
4. Listing creation must set `owner_id` from the verified auth identity, never from a browser-supplied user ID.
5. Owner updates must preserve ownership and must not permit self-publication or moderator-only fields to be changed.
6. Favorites and reports are private to their creator, except that moderators can access reports for review.
7. Profiles expose only explicitly public fields. Contact details remain private and are shared only through a deliberate contact workflow.
7a. Listing contact preferences are owner-managed. Public responses expose only explicitly enabled contact actions; never return the private phone value by default. WhatsApp requires explicit opt-in; a public phone-call link additionally requires explicit public phone visibility.
8. Moderation events and internal risk signals belong in a private schema or tightly restricted tables.
9. Do not use editable user metadata as an authorization source. Do not expose a service-role or secret key in browser code.
10. Neon Object Storage does not provide per-user bucket policies. Keep the bucket private; authorize every upload, read and delete in the trusted server using the verified session and the `listing_images` ownership record. Never expose storage credentials to the browser; issue short-lived presigned URLs only after authorization. Public listing images may be served through an explicit server-controlled delivery path.
11. Category and attribute definitions may be publicly readable when active, but only authorized administrators may create, edit, deactivate or reorder them.
12. Attribute values must be validated server-side against the current category schema and must not permit users to inject arbitrary keys or oversized JSON payloads.

## Search and location

- Start with PostgreSQL full-text search over title and description, plus normalized Arabic/French text and a curated Tunisian Darija synonym catalogue.
- Add typo-tolerant search only after measuring real query patterns.
- Filter by governorate first; city is an optional refinement.
- Index public listing status, category, governorate, creation/expiry timestamps and search vectors.
- Make filter generation read the category's active attribute definitions; do not hardcode a fixed list of category filters.
- Never claim a result count until it comes from the database.

## Abuse and operational safeguards

- Rate-limit account creation, listing submission, image upload and reports.
- Enforce file type, file size, image dimension and per-listing image-count limits on the server.
- Keep moderation state transitions server-controlled.
- Record audit events for moderation and sensitive account actions.
- Provide report, block and takedown workflows before opening public publishing.
- Expire or archive old listings through a scheduled server-side job, with a clear renewal flow.

## Implementation order

1. Create a dedicated Cerca project on Neon's Free plan only. Never reuse the unrelated AgroDías project or its database.
2. Apply the schema and RLS policies; inspect them with Neon security checks and test as anonymous, owner and moderator identities.
3. Enable Neon Managed Better Auth and integrate its Next.js 16 SDK. Verify sessions on the server and derive every owner ID from the verified session; never trust browser-supplied identity or roles.
4. Implement profiles and listing drafts.
5. Add private image uploads and moderation.
6. Publish listings and enable database-backed search and governorate filtering.
7. Add messaging, favorites and AI-assisted listing quality checks.

## Explicit non-goals for the first release

- No escrow, payments or delivery promises.
- No public exposure of phone numbers by default.
- No AI auto-publication.
- No scraping or importing third-party ads without permission.
- No cross-site management dependencies in the marketplace database.

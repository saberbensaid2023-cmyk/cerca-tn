# Cerca marketplace data model (design, not deployed)

## Purpose

This document defines the first production data model for the Tunisia-wide marketplace. It is an architecture proposal only: no Cerca database, tables, policies, Storage bucket, or authentication provider have been created by this document.

The data model must support individuals, shops, companies, service providers, and job publishers without making the platform a single-owner shop.

## Core entities

| Entity | Purpose | Important fields and rules |
|---|---|---|
| `profiles` | Public profile metadata linked 1:1 to Supabase Auth | `id = auth.users.id`, display name, avatar path, preferred language, created timestamp. Phone/email are private and must not be exposed in public profile reads. |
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
| `categories` | Hierarchical categories | Stable slug, Arabic/French labels, optional parent category, active flag, sort order. |
| `listings` | Main marketplace object | Owner, category, listing type (product/service/job), title, description, price in TND when relevant, condition when relevant, governorate, optional city text, moderation status, timestamps and expiry. |
| `listing_images` | Image metadata for a listing | Listing FK, owner, private Storage object path, order, dimensions and moderation state. Never store service-role credentials or trust a client-supplied public URL. |
| `favorites` | Saved listings | Composite unique key of user and listing. |
| `reports` | User reports for scams, prohibited items, misleading content or abuse | Reporter, listing, reason, optional details, moderation status and timestamps. |
| `listing_moderation_events` | Private moderation history | Listing, moderator, action, reason and timestamp. Not readable by ordinary users. |

### Job-specific details

Use a one-to-one `job_details` table for fields that do not apply to ordinary products: contract type, schedule, salary range, salary period, experience level and application instructions. Keep the main listing title, description, location, owner and moderation lifecycle in `listings`.

### Listing lifecycle

- `draft`: private to the owner.
- `pending_review`: submitted and awaiting moderation.
- `published`: visible in public search.
- `paused`: owner temporarily hides it.
- `rejected`: rejected by moderation; visible only to the owner and moderators.
- `archived`: no longer active.

A normal user must never be able to set a listing directly to `published`. Publication is a trusted moderation action.

## Access and privacy rules

1. Enable Row Level Security on every table in the exposed `public` schema.
2. Anonymous visitors may read only published listings and the public fields needed to render them.
3. An authenticated owner may read their own drafts, pending, rejected, paused and archived listings.
4. Listing creation must set `owner_id` from the verified auth identity, never from a browser-supplied user ID.
5. Owner updates must preserve ownership and must not permit self-publication or moderator-only fields to be changed.
6. Favorites and reports are private to their creator, except that moderators can access reports for review.
7. Profiles expose only explicitly public fields. Contact details remain private and are shared only through a deliberate contact workflow.
8. Moderation events and internal risk signals belong in a private schema or tightly restricted tables.
9. Do not use editable user metadata as an authorization source. Do not expose a service-role or secret key in browser code.
10. Storage access must be governed by policies on `storage.objects`. Prefer private uploads and permit public reads only for images attached to published listings. Upload paths must be scoped to the authenticated owner.

## Search and location

- Start with PostgreSQL full-text search over title and description, plus normalized Arabic/French text and a curated Tunisian Darija synonym catalogue.
- Add typo-tolerant search only after measuring real query patterns.
- Filter by governorate first; city is an optional refinement.
- Index public listing status, category, governorate, creation/expiry timestamps and search vectors.
- Never claim a result count until it comes from the database.

## Abuse and operational safeguards

- Rate-limit account creation, listing submission, image upload and reports.
- Enforce file type, file size, image dimension and per-listing image-count limits on the server.
- Keep moderation state transitions server-controlled.
- Record audit events for moderation and sensitive account actions.
- Provide report, block and takedown workflows before opening public publishing.
- Expire or archive old listings through a scheduled server-side job, with a clear renewal flow.

## Implementation order

1. Create a dedicated Cerca Supabase project after confirming the organization and any quoted cost. Never reuse the unrelated AgroDías project.
2. Apply the schema and RLS policies; inspect them with Supabase security checks and test as anonymous, owner and moderator identities.
3. Add cookie-based SSR authentication using `@supabase/ssr`; verify server identity with `getClaims()`, not by trusting cookie contents or `getSession()` in server authorization.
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

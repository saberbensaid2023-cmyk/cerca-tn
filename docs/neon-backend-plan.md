# Cerca.tn — Neon Free backend decision and rollout

## Decision

Use a dedicated Neon project on the **Free plan only** for Cerca.tn. Do not create or connect a paid plan, enable usage-based billing, or accept an upgrade. If the Console presents a paid choice, stop.


## Verified Free allowances (checked against Neon documentation on 2027-01-01)

- PostgreSQL: 1 GB per project.
- Compute: 100 CU-hours per project per month; Free compute scales to zero after 5 minutes. At 0.25 CU, the allowance corresponds to up to 400 running hours, not 100 wall-clock hours.
- Public network transfer: 5 GB per project per month, shared by Postgres, Object Storage and Neon Functions.
- Neon Object Storage: 5 GB per project.
- Managed Better Auth: up to 60,000 monthly active users per project.
- 10 branches per project; one manual snapshot; 6-hour instant-restore history (up to 1 GB changes).

Free-plan limits are hard limits, not permission to incur overages. If compute or transfer is exhausted, the project is suspended/restricted until the monthly reset or an explicitly approved plan change. Storage writes fail at the storage cap. No automatic upgrade is permitted by this project policy.

References:
- https://neon.com/docs/introduction/plans
- https://neon.com/docs/auth/quick-start/nextjs-api-only
- https://neon.com/docs/storage/overview

## Important constraints and trade-offs

1. Free compute scales to zero after 5 minutes, so the first database request after idle may be slower.
2. The 5 GB monthly transfer cap is shared by database traffic and object storage egress; monitor it carefully.
3. Neon Object Storage is S3-compatible but does not provide per-user storage policies. Keep credentials server-side, store object ownership in PostgreSQL, authorize each request on the server, and issue short-lived presigned URLs.
4. Object Storage is available only in selected regions. Frankfurt (AWS Europe, `aws-eu-central-1`) is the preferred initial region for Tunisia/Europe if available for the new project.
5. The Free plan is appropriate for development and an early pilot, but is not a promise of uninterrupted production capacity at meaningful traffic.

## Application architecture

- Next.js 16 App Router remains the web application.
- PostgreSQL access is isolated behind the server-only `lib/db/server.ts` adapter using the official `@neondatabase/serverless` 1.2.2 driver. No UI component imports a Neon driver directly.
- Authentication is isolated behind `lib/auth`; use Neon Managed Better Auth and verify the session on the server.
- File access is isolated behind `lib/storage`; private bucket by default, server-side ownership checks, short-lived presigned URLs.
- Listing validation remains domain logic and is not authorization or persistence. The authenticated `/api/listings` endpoint creates private `draft` rows only, stores job salary/contract details and validated category attributes, and exposes a per-user draft list; the item route supports owner-only atomic draft edits and draft deletion. The account UI exposes deletion. A separate public `/api/search` endpoint returns published listings only with bounded category, governorate, type and text filters; the homepage now queries this endpoint and renders published results when the backend is configured.
- The listing API derives owner identity only from a server-verified Better Auth session. The server sets transaction-local `app.current_user_id` only after checking that session. The Neon HTTP driver `sql.transaction()` accepts a non-async callback that returns an array of tagged queries and executes them in one non-interactive transaction; this is the mechanism used to keep `set_config(..., true)` and the protected queries in the same transaction ([Neon driver documentation](https://neon.com/docs/serverless/serverless-driver)). Migrations `0004_seed_category_attributes.sql`, `0005_force_owner_scoped_rls.sql`, and `0006_create_app_role.sql` have now all been applied successfully by the user in Neon SQL Editor on 2027-01-01. Neon reported successful `COMMIT` for 0005 (including policy creation) and 0006 (including role creation and grants). Migration 0006 creates a dedicated login role without `BYPASSRLS` or inherited role memberships and grants only the current route permissions. The production app must use this role, never `neondb_owner`, because Neon admin roles bypass RLS even when tables use FORCE ROW LEVEL SECURITY. **Threat-model limitation:** the current custom session setting is trusted server context, not a cryptographically verified database identity. It protects normal HTTP requests and guards against accidental unscoped queries, but anyone who obtains `NEON_DATABASE_URL` or can execute arbitrary SQL as `cerca_app` could set another user ID. Keep the credential strictly server-side; before claiming RLS protects against compromised database credentials, migrate to Neon Data API / JWK-validated `auth.user_id()` or another database-verified identity mechanism. Public publication and moderator transitions remain disabled. Search currently uses parameterized `ILIKE` matching; add and benchmark full-text/trigram indexes before expecting large-scale search traffic.
- Never put database URLs, auth secrets, or object-storage credentials in client bundles, Git, logs, or public issue reports.

## Rollout sequence

1. Prepare and review this provider-neutral application boundary in GitHub.
2. User signs in to Neon Console and creates a new Cerca project on Free only, selecting Frankfurt if offered. Do not reuse any existing project.
3. Link the repository to the new Neon project using the Neon CLI after the user completes browser authentication. Do not print or commit credentials.
4. Enable Managed Better Auth and configure the production origin only after the actual deployment domain is confirmed.
5. Create schema/migrations and indexes; seed the 24 governorates and open-ended category taxonomy.
6. Implement and test anonymous, owner, moderator and administrator access boundaries.
7. Create a private Object Storage bucket; test upload, authorization, read-back and deletion with a non-sensitive test file.
8. Add server-backed listing drafts and submissions. Keep public publishing disabled until moderation and access-control tests pass.
9. Add usage monitoring and a hard operational rule: never upgrade automatically; stop or degrade safely before any paid plan is needed.

## Portability

Use standard PostgreSQL types, SQL migrations and `pg_dump`-compatible schema/data. Keep provider-specific auth and storage behind adapters. Maintain a documented export/restore procedure and avoid Neon-only SQL features in core marketplace tables.

## Current status (verified 2027-01-01)

- Provider selected: Neon Free.
- Dedicated Neon project: created by the user; project name `cerca-tn`, project ID `small-glitter-21449284`.
- Primary branch: `production` (`br-fragrant-mud-bg8qkmx4`).
- Region: AWS Europe Central 1 (Frankfurt).
- Compute: Free plan, 0.25–2 CU autoscaling.
- Database migration `0001_marketplace_core.sql`: applied successfully by the user in Neon SQL Editor on 2027-01-01; Neon reported 19 successful statements, including 24 governorates and COMMIT.
- Database migration `0002_seed_marketplace_categories.sql`: applied successfully by the user in Neon SQL Editor on 2027-01-01; Neon reported `INSERT 12` and `COMMIT`.
- Database migration `0003_align_identity_ids_with_neon_auth.sql`: applied successfully by the user in Neon SQL Editor on 2027-01-01; Neon reported seven successful `ALTER TABLE` statements and `COMMIT`. The user-ID columns now use `text` to match Better Auth's opaque string IDs.
- Database migration `0004_seed_category_attributes.sql`: applied successfully by the user in Neon SQL Editor on 2027-01-01; Neon reported `INSERT 20` and `COMMIT`. It seeds 20 localized category field definitions.
- Better Auth: Neon settings page shows Auth URL/JWKS URL and the user added `https://cerca-tn.onrender.com` to trusted domains. The Next.js integration uses `@neon/auth` 0.10.1 (the maintained package; `@neondatabase/auth` is deprecated): server/client adapters, API proxy, and Arabic/French sign-in and sign-up pages are committed. GitHub Actions run 201 passed the initial auth integration build. A later full CI run for commit `210dfe9e6ab0af7ca59cb5200b7be86c85aaeea3` passed all 108 tests and `next build`; this is code/CI evidence only, not a live authentication or PostgreSQL migration test. Render environment variables `NEON_AUTH_BASE_URL` and `NEON_AUTH_COOKIE_SECRET` are not configured; a Render environment-variable audit returned no keys. The cookie secret must be at least 32 characters.
- Listing API: committed at `/api/listings` (GET own listings, POST authenticated private draft). `/api/listings/[id]` supports PATCH and DELETE for the authenticated owner's draft only; edits to the listing and its job/attribute records are performed in one transaction. The account page lists drafts and offers deletion. Database access uses parameterized SQL and does not trust a submitted owner ID. The endpoint remains unavailable until `NEON_DATABASE_URL` and Neon Auth secrets are configured in Render. Migrations 0001–0006 have been applied, but no live database write has been tested.
- RLS migration 0005: applied successfully by the user on 2027-01-01. Neon reported `DO`, policy creation statements, and `COMMIT` successful. It defines owner-scoped policies and forces RLS, but this alone is insufficient with the default Neon admin role because that role has BYPASSRLS.
- Application-role migration 0006: applied successfully by the user on 2027-01-01. Neon reported the role-creation `DO` block, all `REVOKE`/`GRANT` statements, and `COMMIT` successful. It creates `cerca_app` with LOGIN, NOINHERIT, NOBYPASSRLS, NOSUPERUSER, NOCREATEDB, NOCREATEROLE and NOREPLICATION, and fails closed if that role has any inherited role memberships. The role has no password yet; the user must reset/generate it through Neon securely and store its connection string only in Render `NEON_DATABASE_URL`. The server adapter rejects any database connection string whose username is not exactly `cerca_app`. Never configure the app with `neondb_owner`.
- Category attributes migration 0004: applied successfully by the user. It seeds 20 localized field definitions (vehicles, property, electronics, furniture, services, jobs, fashion and agriculture).
- Object Storage: not provisioned.
- Listing persistence: server-side private-draft implementation is committed but not live-tested. The older `/api/listings/validate` route remains validation-only; the homepage form posts to `/api/listings`. The homepage also calls `/api/search` and displays published listings, but will show a clear unavailable message until the database connection and required migrations are live.
- Render deployment: the service has an older live deployment at https://cerca-tn.onrender.com (commit `cf5c0df031287e07c8da9ff8712727fbf1396d8c`). Current authentication and database API commits are not deployed. The last Render environment-variable audit returned no keys; `NEON_AUTH_BASE_URL`, `NEON_AUTH_COOKIE_SECRET`, and `NEON_DATABASE_URL` still need to be added securely by the user after code checks. No live auth or database test has occurred.
- Paid services: none intentionally selected for Cerca. Never upgrade or add billing credentials.

The server-side private-draft path, owner-only atomic draft edit/delete endpoints, account draft management, homepage published-search integration, and owner-scoped RLS migrations are implemented in GitHub. Latest verified CI run `53158113442` (run 325, commit `18d18f96260b9f746498d9b2c09b260a49f18507`) completed successfully: 122 tests passed, zero failed, and the Next.js production build succeeded. This run includes partial-draft update checks, category-aware attribute handling, dedicated non-BYPASSRLS application-role checks, and server-side rejection of privileged database connection strings. This is code/CI evidence only; these functions are not yet usable on the live site. Remaining gates are: reset the password for `cerca_app` and configure Render with that role's connection string; configure the three server-side Render secrets; deploy only when free build capacity is confirmed; then test sign-up/sign-in, draft create/edit/delete, and public search against Neon. Keep all secrets out of Git and chat; configure them only through the provider's secure environment-variable interface.

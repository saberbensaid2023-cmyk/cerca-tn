# Cerca.tn — Neon Free backend decision and rollout

## Decision

Use a dedicated Neon project on the **Free plan only** for Cerca.tn. Do not create or connect a paid plan, enable usage-based billing, or accept an upgrade. If the Console presents a paid choice, stop.

This is a provider decision for Cerca only. AgroDías remains completely untouched and has no shared database, credentials, users, storage, deployment, or runtime dependency.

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
- PostgreSQL access is isolated behind `lib/db` repository modules. No UI component imports a Neon driver directly.
- Authentication is isolated behind `lib/auth`; use Neon Managed Better Auth and verify the session on the server.
- File access is isolated behind `lib/storage`; private bucket by default, server-side ownership checks, short-lived presigned URLs.
- Listing validation remains domain logic and is not authorization or persistence.
- All ownership, moderation state, role checks and publication transitions are enforced server-side and transactionally.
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
- Better Auth: Neon settings page shows Auth URL/JWKS URL and the user added `https://cerca-tn.onrender.com` to trusted domains. The Next.js integration uses `@neon/auth` 0.10.1 (the maintained package; `@neondatabase/auth` is deprecated): server/client adapters, API proxy, and Arabic/French sign-in and sign-up pages are committed. GitHub Actions run 201 passed dependency installation, marketplace tests, and `next build`. This is CI evidence only; it is not a live authentication test. Render environment variables `NEON_AUTH_BASE_URL` and `NEON_AUTH_COOKIE_SECRET` are not configured; a Render environment-variable audit returned no keys. The cookie secret must be at least 32 characters.
- Object Storage: not provisioned.
- Listing persistence: not implemented; the current validation endpoint explicitly returns `validated_not_saved`.
- Render deployment: the service has an older live deployment at https://cerca-tn.onrender.com (commit `cf5c0df031287e07c8da9ff8712727fbf1396d8c`). The latest auth integration commit `f9cd4531693fc7a24a65000f21e33cb493bf9a6e` is not deployed. No Render environment-variable keys or database credentials are configured.
- Paid services: none intentionally selected for Cerca. Never upgrade or add billing credentials.

The Neon project and schema exist, but the application is not yet connected to PostgreSQL for listing persistence. Managed Better Auth is separately being wired through its official SDK; no secrets are committed. Keep all secrets out of Git and chat; configure them only through the provider's secure environment-variable interface when the database integration is ready.

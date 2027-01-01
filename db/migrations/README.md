# Database migrations

Cerca uses plain PostgreSQL migrations in this directory.

## Migration history

The project owner confirmed that migrations `0001` through `0006` were applied successfully in the Neon production branch on 2027-01-01. Do not ask the owner to rerun them.

- `0001_marketplace_core.sql` creates marketplace tables and seeds Tunisia's 24 governorates.
- `0002_seed_marketplace_categories.sql` seeds the 12 top-level marketplace categories.
- `0003_align_identity_ids_with_neon_auth.sql` changes identity columns to text for Neon Managed Better Auth opaque IDs.
- `0004_seed_category_attributes.sql` seeds localized, category-specific field definitions used by listing validation.
- `0005_force_owner_scoped_rls.sql` forces RLS on application tables and adds public catalogue reads plus owner-only draft access.
- `0006_create_app_role.sql` creates the dedicated login role `cerca_app` with `NOBYPASSRLS` and only the table grants needed by current server routes. It deliberately contains no password.

## Security model

The server verifies the Better Auth session, derives the user ID from that session (never from submitted JSON), and sets `app.current_user_id` inside the same parameterized SQL transaction. Migration 0005 uses that transaction-local value in RLS policies. The application must connect as `cerca_app`, never as the privileged `neondb_owner` role. The server-side connection string must never be exposed to browser code.

The database client fails closed unless `NEON_DATABASE_URL` is a PostgreSQL URL whose username is exactly `cerca_app`.

## Current application limitations

Public listing publication is intentionally not implemented. New submissions are saved only with status `draft`; no user-facing endpoint can set `published`. Moderator/admin workflows remain unavailable. Image upload, private messaging and public listing media remain future work.

## Safe operational rules

1. Do not rerun migrations 0001–0006 on the live database.
2. Keep the `cerca_app` role non-superuser and `NOBYPASSRLS`, with no inherited role memberships.
3. Store the database URL and auth cookie secret only in the hosting provider's secret environment interface. Never paste secrets into chat or commit them.
4. Test anonymous denial, owner draft creation/read and cross-account denial before enabling broader functionality.
5. Never use credentials or databases from another project. Do not upgrade or enable paid usage.

## Rollback

Do not drop tables or policies casually. Any rollback must be a separately reviewed migration that preserves user data.

## Migration 0007 — owner review submission

`0007_allow_owner_listing_submission.sql` adds one narrowly scoped RLS policy: the authenticated owner may change their own listing from `draft` to `pending_review`. It does not grant owners the ability to publish, reject, archive or modify a listing after submission.

The matching `POST /api/listings/:id/submit` endpoint derives the owner ID from the verified Neon Auth session and changes only the status field. It cannot accept a caller-supplied owner or target status.

**Production activation status:** migration 0007 is committed but has not been applied to the Neon production branch. The account-page submission control is feature-flagged and stays disabled while `NEXT_PUBLIC_LISTING_SUBMISSION_ENABLED` is unset or not `true`. Apply migration 0007, verify owner submission and cross-account denial against the live database, then enable that Render environment variable. Migrations 0001–0006 remain applied; do not rerun them.

# Database migrations

Cerca uses plain PostgreSQL migrations in this directory.

## Migration history

- `0001_marketplace_core.sql` creates the marketplace tables and seeds Tunisia's 24 governorates. Applied successfully by the user in Neon on 2027-01-01 (19 successful statements and COMMIT).
- `0002_seed_marketplace_categories.sql` idempotently seeds the 12 top-level categories. Applied successfully by the user in Neon on 2027-01-01 (`INSERT 12` and COMMIT).
- `0003_align_identity_ids_with_neon_auth.sql` changes user identity columns to text for Neon Managed Better Auth opaque IDs. Applied successfully by the user in Neon on 2027-01-01 (seven ALTER statements and COMMIT).
- `0004_seed_category_attributes.sql` seeds 20 localized, category-specific field definitions used by the listing form. **Committed but not yet applied in Neon.**
- `0005_force_owner_scoped_rls.sql` forces RLS on all application tables and adds public catalogue reads plus owner-only draft access. **Committed but not yet applied in Neon.**
- `0006_create_app_role.sql` creates a dedicated login role with `NOBYPASSRLS` and only the table grants needed by current server routes. It deliberately contains no password. **Committed but not yet applied in Neon.**

## Security model

The server verifies the Better Auth session, derives the user ID from that session (never from submitted JSON), and sets `app.current_user_id` inside the same parameterized SQL transaction. Migration 0005 uses that transaction-local value in RLS policies. The application must connect as `cerca_app`, never as the privileged `neondb_owner` role. The connection string is server-only and must never be exposed to browser code.

Public listing publication is intentionally not implemented. New submissions are saved only with status `draft`; no user-facing endpoint can set `published`. Moderator/admin workflows remain unavailable.

## Safe application procedure

1. Confirm the target is Cerca project `small-glitter-21449284`, branch `production`, Frankfurt, Neon Free.
2. Do not rerun 0001–0003; they are already applied.
3. Apply the remaining migrations in numeric order: 0004, then 0005, then 0006. Run each file once and wait for its successful COMMIT before moving to the next.
4. Migration 0006 creates the SQL role `cerca_app` without a password. Only after it succeeds, set/reset that role's password through Neon Console and store its connection string as Render `NEON_DATABASE_URL`. Never paste secrets into chat or commit them.
5. Test anonymous denial, owner draft creation/read, and cross-account denial before enabling any broader functionality.

Never use credentials or databases from any other project. Do not upgrade or enable paid usage.

## Rollback

Do not drop tables or policies casually. Any rollback must be a separately reviewed migration that preserves user data.

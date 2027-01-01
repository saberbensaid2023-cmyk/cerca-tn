# Database migrations

Cerca uses plain PostgreSQL migrations in this directory.

## Migration history

- `0001_marketplace_core.sql` creates the marketplace tables and seeds Tunisia's 24 governorates. Applied successfully by the user in Neon on 2027-01-01 (19 successful statements and COMMIT).
- `0002_seed_marketplace_categories.sql` idempotently seeds the 12 top-level categories. Applied successfully by the user in Neon on 2027-01-01 (`INSERT 12` and COMMIT).
- `0003_align_identity_ids_with_neon_auth.sql` changes user identity columns to text for Neon Managed Better Auth opaque IDs. Applied successfully by the user in Neon on 2027-01-01 (seven ALTER statements and COMMIT).
- `0004_seed_category_attributes.sql` seeds 20 localized, category-specific field definitions used by the listing form. **Committed but not yet applied in Neon.** Apply before forcing RLS so the migration owner can seed these definitions.
- `0005_force_owner_scoped_rls.sql` forces RLS even for the table owner and adds public catalogue reads plus owner-only draft access. **Committed but not yet applied in Neon.** Apply last; it is required before the new listing API can read/write application tables. Review and apply only to Cerca's production branch.

## Security model

The server verifies the Better Auth session, derives the user ID from that session (never from submitted JSON), and sets `app.current_user_id` inside the same parameterized SQL statement. Migration 0004 uses that transaction-local value in RLS policies. The Neon connection string is server-only and must never be exposed to browser code.

Public listing publication is intentionally not implemented. New submissions are saved only with status `draft`; no user-facing endpoint can set `published`. Moderator/admin workflows remain unavailable.

## Safe application procedure

1. Confirm the target is Cerca project `small-glitter-21449284`, branch `production`, Frankfurt, Neon Free.
2. Apply only unapplied migrations, in numeric order. Migration 0005 is intentionally last because it forces RLS and closes table-owner access. Do not rerun 0001–0003; they are already applied.
3. Apply 0004 to seed category fields. Then apply 0005 to force RLS and install owner-scoped policies. Review that both target only Cerca and preserve owner isolation.
4. Configure secrets only in Render's secure Environment interface. Never commit or paste connection strings/auth secrets into chat.
5. Test anonymous denial, owner draft creation/read, and cross-account denial before enabling any broader functionality.

Never use AgroDías credentials or database. Do not upgrade or enable paid usage.

## Rollback

Do not drop tables or policies casually. Any rollback must be a separately reviewed migration that preserves user data.

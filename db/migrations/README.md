# Database migrations

Cerca uses plain PostgreSQL migrations in this directory.

## Current migration

- `0001_marketplace_core.sql` creates the first marketplace tables and seeds Tunisia's 24 governorates.
- `0002_seed_marketplace_categories.sql` idempotently seeds the 12 current top-level marketplace categories. It was applied successfully in Neon on 2027-01-01 (`INSERT 12`, `COMMIT`).
- `0003_align_identity_ids_with_neon_auth.sql` changes user identity columns to `text`, matching Neon Managed Better Auth's opaque string user IDs while preserving any existing UUID values as text. It was applied successfully in Neon on 2027-01-01 (seven `ALTER TABLE` statements and `COMMIT`).
- `0001_marketplace_core.sql` enables Row Level Security (RLS) on every application table and intentionally creates **no permissive policies**. Application reads/writes remain blocked until Managed Better Auth is integrated and matching owner/moderator policies are added and tested.
- It does not create users, credentials, Neon Auth, Object Storage, or Render environment variables.
- It does not publish listings. New listings default to `draft`; the public state must only be assigned by a trusted moderation workflow.

## Safe application procedure

1. Confirm the target is the dedicated Cerca project `small-glitter-21449284`, primary branch `production`, Frankfurt, Neon Free. Never use AgroDías credentials or database.
2. Review each new SQL file before execution. Apply it once, in numeric order, using the Neon SQL Editor while connected to the Cerca project and its intended database.
3. Verify that the 12 tables exist, RLS is enabled on all of them, no unintended policies exist, and exactly 24 governorates are present.
4. The Next.js Better Auth client/server adapters and bilingual sign-in/sign-up screens are now implemented and pass GitHub CI build checks, but they are not yet deployed or live-tested. Before connecting listing data, implement and test the server-verified session boundary and explicit RLS policies for anonymous, owner, moderator and administrator access.
5. Keep the Render service unchanged until the backend adapter is ready and tested. Never commit connection strings or auth secrets.

## Rollback

This initial migration is additive. If it must be rolled back before any data is created, use a separately reviewed rollback script; do not casually drop tables from a live database.

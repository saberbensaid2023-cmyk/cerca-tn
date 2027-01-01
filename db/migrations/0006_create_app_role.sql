-- Dedicated least-privilege login role for normal Cerca application traffic.
-- Apply after migrations 0001-0005.
-- The role is intentionally created without a password. Reset/generate its
-- password through Neon Console/API, never by putting a plaintext password here.
-- Do not use neondb_owner for application requests: it has BYPASSRLS.

BEGIN;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'cerca_app') THEN
    EXECUTE 'CREATE ROLE cerca_app LOGIN NOINHERIT NOBYPASSRLS NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION';
  ELSE
    EXECUTE 'ALTER ROLE cerca_app WITH LOGIN NOINHERIT NOBYPASSRLS NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION';
  END IF;

  -- Fail closed if this role has any memberships. A role created in the Neon
  -- Console/API can carry neon_superuser membership that SQL cannot revoke.
  IF EXISTS (
    SELECT 1
    FROM pg_auth_members membership
    JOIN pg_roles child ON child.oid = membership.member
    WHERE child.rolname = 'cerca_app'
  ) THEN
    RAISE EXCEPTION 'cerca_app has inherited role memberships; recreate it with SQL before applying this migration';
  END IF;
END;
$$;

-- Start from no direct object privileges, then grant only what the current
-- server routes require. RLS policies remain the row-level authorization layer.
REVOKE ALL PRIVILEGES ON ALL TABLES IN SCHEMA public FROM cerca_app;
REVOKE ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public FROM cerca_app;
REVOKE ALL PRIVILEGES ON SCHEMA public FROM cerca_app;
GRANT CONNECT ON DATABASE neondb TO cerca_app;
GRANT USAGE ON SCHEMA public TO cerca_app;

GRANT SELECT ON
  public.governorates,
  public.categories,
  public.category_attributes,
  public.listings,
  public.job_details
TO cerca_app;

GRANT SELECT, INSERT, UPDATE ON public.profiles TO cerca_app;
GRANT INSERT, UPDATE, DELETE ON
  public.listings,
  public.job_details,
  public.listing_attribute_values
TO cerca_app;
GRANT SELECT ON public.listing_attribute_values TO cerca_app;

COMMIT;

-- After applying:
-- 1. In Neon Console, reset/generate the password for role cerca_app.
-- 2. Copy its connection string for the production branch/database.
-- 3. Store that connection string as Render NEON_DATABASE_URL.
-- Never use the neondb_owner connection string in Render.

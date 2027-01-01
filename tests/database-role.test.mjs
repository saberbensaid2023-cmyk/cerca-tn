import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const roleMigration = await readFile(new URL("../db/migrations/0006_create_app_role.sql", import.meta.url), "utf8");

test("application database role cannot bypass RLS or inherit elevated role privileges", () => {
  assert.ok(roleMigration.includes("DO $$"));
  assert.ok(roleMigration.includes("END;" + String.fromCharCode(10) + "$$;"));
  assert.match(roleMigration, /CREATE ROLE cerca_app LOGIN NOINHERIT NOBYPASSRLS/);
  assert.match(roleMigration, /ALTER ROLE cerca_app WITH LOGIN NOINHERIT NOBYPASSRLS/);
  assert.match(roleMigration, /IF EXISTS \([\s\S]*pg_auth_members[\s\S]*RAISE EXCEPTION/);
  assert.match(roleMigration, /NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION/);
  assert.doesNotMatch(roleMigration, /BYPASSRLS\s*;\s*--?\s*grant/i);
});

test("application role receives only the table grants needed by current routes", () => {
  assert.match(roleMigration, /GRANT CONNECT ON DATABASE neondb TO cerca_app/);
  assert.match(roleMigration, /GRANT USAGE ON SCHEMA public TO cerca_app/);
  assert.match(roleMigration, /GRANT SELECT, INSERT, UPDATE ON public\.profiles TO cerca_app/);
  assert.match(roleMigration, /public\.listings,\s*public\.job_details,\s*public\.listing_attribute_values\s*TO cerca_app/);
  assert.doesNotMatch(roleMigration, /GRANT ALL PRIVILEGES ON ALL TABLES/i);
  assert.doesNotMatch(roleMigration, /PASSWORD\s*['"]/i);
});

test("server database adapter refuses privileged database users", async () => {
  const adapter = await readFile(new URL("../lib/db/server.ts", import.meta.url), "utf8");
  assert.match(adapter, /decodeURIComponent\(parsed\.username\) !== "cerca_app"/);
  assert.match(adapter, /must use the dedicated cerca_app role/);
});

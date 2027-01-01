import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const migration = await readFile(new URL("../db/migrations/0004_force_owner_scoped_rls.sql", import.meta.url), "utf8");
const attributes = await readFile(new URL("../db/migrations/0005_seed_category_attributes.sql", import.meta.url), "utf8");
const route = await readFile(new URL("../app/api/listings/route.ts", import.meta.url), "utf8");

test("owner-scoped RLS is forced for the application tables", () => {
  assert.match(migration, /FORCE ROW LEVEL SECURITY/);
  for (const table of ["profiles", "listings", "job_details", "listing_attribute_values", "listing_images", "listing_contact_preferences", "favorites", "reports", "listing_moderation_events"]) {
    assert.match(migration, new RegExp(`ALTER TABLE public\\.${table} FORCE ROW LEVEL SECURITY`));
  }
});

test("normal users can insert only their own private draft listings", () => {
  assert.match(migration, /owner_id = NULLIF\\(current_setting\\('app\\.current_user_id', true\\), ''\\)[\\s\\S]*?AND status = 'draft'/);
  assert.match(migration, /CREATE POLICY listings_owner_insert_draft/);
  assert.doesNotMatch(migration, /CREATE POLICY listings_owner_insert_draft[\\s\\S]*?status = 'published'/);
});

test("moderation events remain closed to ordinary accounts", () => {
  assert.match(migration, /Moderation events remain inaccessible to ordinary users/);
  assert.doesNotMatch(migration, /CREATE POLICY[^;]*ON public\\.listing_moderation_events/);
});

test("listing API sets trusted session identity in the same Neon transaction", () => {
  assert.match(route, /getAuth\\(\\)\\.getSession\\(\\)/);
  assert.match(route, /sql\\.transaction/);
  assert.match(route, /set_config\\('app\\.current_user_id'/);
  assert.match(route, /owner_id, category_slug, kind/);
  assert.doesNotMatch(route, /ownerId|owner_id\\s*:/);
});

test("category attribute migration seeds twenty validated form fields idempotently", () => {
  assert.match(attributes, /ON CONFLICT \\(category_slug, attribute_key\\) DO UPDATE/);
  const rows = attributes.match(/^  \\('[^']+','[^']+'/gm) || [];
  assert.equal(rows.length, 20);
});

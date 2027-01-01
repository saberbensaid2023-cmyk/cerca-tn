import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const migration = await readFile(new URL("../db/migrations/0004_force_owner_scoped_rls.sql", import.meta.url), "utf8");
const attributes = await readFile(new URL("../db/migrations/0005_seed_category_attributes.sql", import.meta.url), "utf8");
const route = await readFile(new URL("../app/api/listings/route.ts", import.meta.url), "utf8");

test("owner-scoped RLS is forced for the application tables", () => {
  assert.ok(migration.includes("ALTER TABLE public.%I FORCE ROW LEVEL SECURITY"));
  for (const table of ["profiles", "listings", "job_details", "listing_attribute_values", "listing_images", "listing_contact_preferences", "favorites", "reports", "listing_moderation_events"]) {
    assert.ok(migration.includes(`'${table}'`), `missing RLS table: ${table}`);
  }
});

test("normal users can insert only their own private draft listings", () => {
  const insertPolicy = migration.split("CREATE POLICY listings_owner_insert_draft")[1]?.split("CREATE POLICY listings_owner_update_draft")[0] || "";
  assert.ok(insertPolicy.includes("current_setting('app.current_user_id', true)"));
  assert.ok(insertPolicy.includes("status = 'draft'"));
  assert.ok(!insertPolicy.includes("published"));
});

test("moderation events remain closed to ordinary accounts", () => {
  assert.ok(migration.includes("Moderation events remain inaccessible to ordinary users"));
  assert.ok(!migration.includes("CREATE POLICY") || !migration.includes("ON public.listing_moderation_events"));
});

test("listing API sets trusted session identity in the same Neon transaction", () => {
  assert.ok(route.includes("getAuth().getSession()"));
  assert.ok(route.includes("sql.transaction"));
  assert.ok(route.includes("set_config('app.current_user_id'"));
  assert.ok(route.includes("owner_id, category_slug, kind"));
  assert.ok(!route.includes("ownerId"));
});

test("category attribute migration seeds twenty validated form fields idempotently", () => {
  assert.ok(attributes.includes("ON CONFLICT (category_slug, attribute_key) DO UPDATE"));
  const rows = attributes.match(/^  \\('[^']+','[^']+'/gm) || [];
  assert.equal(rows.length, 20);
});

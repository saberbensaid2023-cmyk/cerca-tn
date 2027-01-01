import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const migration = await readFile(new URL("../db/migrations/0007_allow_owner_listing_submission.sql", import.meta.url), "utf8");
const route = await readFile(new URL("../app/api/listings/[id]/submit/route.ts", import.meta.url), "utf8");

test("owner submission migration permits only the owner's draft to enter review", () => {
  assert.ok(migration.includes("CREATE POLICY listings_owner_submit_for_review ON public.listings"));
  assert.ok(migration.includes("owner_id = NULLIF(current_setting('app.current_user_id', true), '')"));
  assert.ok(migration.includes("status = 'draft'"));
  assert.ok(migration.includes("status = 'pending_review'"));
  assert.ok(!migration.includes("status = 'published'"));
});

test("submission endpoint derives owner from authenticated session and never accepts a status", () => {
  assert.ok(route.includes("getAuth().getSession()"));
  assert.ok(route.includes("owner_id = ${userId}"));
  assert.ok(route.includes("SET status = 'pending_review'"));
  assert.ok(!route.includes("request.json()"));
  assert.ok(!route.includes("SET status = 'published'"));
});

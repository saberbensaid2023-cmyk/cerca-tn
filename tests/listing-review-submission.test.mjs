import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const migration = await readFile(new URL("../db/migrations/0007_allow_owner_listing_submission.sql", import.meta.url), "utf8");
const route = await readFile(new URL("../app/api/listings/[id]/submit/route.ts", import.meta.url), "utf8");

test("owner submission migration permits only the owner's draft to enter review", () => {
  assert.match(migration, /CREATE POLICY listings_owner_submit_for_review ON public\\.listings/);
  assert.match(migration, /owner_id = NULLIF\\(current_setting\\('app\\.current_user_id', true\\), ''\\)/);
  assert.match(migration, /status = 'draft'/);
  assert.match(migration, /status = 'pending_review'/);
  assert.doesNotMatch(migration, /status = 'published'/);
});

test("submission endpoint derives owner from authenticated session and never accepts a status", () => {
  assert.match(route, /getAuth\\(\\)\\.getSession\\(\\)/);
  assert.match(route, /owner_id = \\$\\{userId\\}/);
  assert.match(route, /SET status = 'pending_review'/);
  assert.doesNotMatch(route, /request\\.json\\(\\)/);
  assert.doesNotMatch(route, /SET status = 'published'/);
});

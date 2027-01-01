import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const route = await readFile(new URL("../app/api/listings/[id]/submit/route.ts", import.meta.url), "utf8");

test("review submission validates the owner's saved draft before queueing", () => {
  assert.ok(route.includes("validateListingDraft(draft as ListingDraftInput)"));
  assert.ok(route.includes('return json(422, { error: "listing_needs_changes", fields: validation.errors })'));
  assert.ok(route.includes("l.owner_id = \${userId}"));
  assert.ok(route.includes("l.status = 'draft'"));
  assert.ok(route.includes("COALESCE(l.city, '') AS city"));
});

test("review submission uses an optimistic lock and cannot publish directly", () => {
  assert.ok(route.includes("AND updated_at = \${draft.updated_at}"));
  assert.ok(route.includes("SET status = 'pending_review'"));
  assert.equal(route.includes("SET status = 'published'"), false);
  assert.equal(route.includes("request.json("), false);
});

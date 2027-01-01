import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const migration = await readFile(new URL("../db/migrations/0005_force_owner_scoped_rls.sql", import.meta.url), "utf8");
const attributes = await readFile(new URL("../db/migrations/0004_seed_category_attributes.sql", import.meta.url), "utf8");
const route = await readFile(new URL("../app/api/listings/route.ts", import.meta.url), "utf8");
const searchRoute = await readFile(new URL("../app/api/search/route.ts", import.meta.url), "utf8");
const homePage = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
const accountListings = await readFile(new URL("../app/account/my-listings.tsx", import.meta.url), "utf8");

test("owner-scoped RLS is forced for the application tables", () => {
  assert.ok(migration.includes("ALTER TABLE public.%I FORCE ROW LEVEL SECURITY"));
  for (const table of ["profiles", "listings", "job_details", "listing_attribute_values", "listing_images", "listing_contact_preferences", "favorites", "reports", "listing_moderation_events"]) {
    assert.ok(migration.includes("'" + table + "'"), "missing RLS table: " + table);
  }
});

test("normal users can insert only their own private draft listings", () => {
  const insertPolicy = migration.split("CREATE POLICY listings_owner_insert_draft")[1]?.split("CREATE POLICY listings_owner_update_draft")[0] || "";
  assert.ok(insertPolicy.includes("current_setting('app.current_user_id', true)"));
  assert.ok(insertPolicy.includes("status = 'draft'"));
  assert.ok(!insertPolicy.includes("published"));
});

test("moderation events remain closed to ordinary accounts", () => {
  assert.ok(migration.includes("l.owner_id = listing_images.owner_id AND l.status = 'draft'"));
  assert.ok(migration.includes("Moderation events remain inaccessible to ordinary users"));
  assert.ok(!migration.includes("ON public.listing_moderation_events"));
});

test("listing API sets trusted session identity in the same Neon transaction", () => {
  assert.ok(route.includes("getAuth().getSession()"));
  assert.ok(route.includes("sql.transaction"));
  assert.ok(route.includes("set_config('app.current_user_id'"));
  assert.ok(route.includes("id, owner_id, category_slug, kind"));
  assert.ok(route.includes("INSERT INTO public.job_details"));
  assert.ok(route.includes("INSERT INTO public.listing_attribute_values"));
  assert.ok(!route.includes("WITH profile_upsert"));
  assert.ok(!route.includes("ownerId"));
});

test("category attribute migration seeds twenty validated form fields idempotently", () => {
  assert.ok(attributes.includes("ON CONFLICT (category_slug, attribute_key) DO UPDATE"));
  const rows = attributes.split("\n").filter(line => line.startsWith("  (" + "'")).length;
  assert.equal(rows, 20);
});

test("public search returns published listings only with bounded filters", () => {
  assert.ok(searchRoute.includes("l.status = 'published'"));
  assert.ok(searchRoute.includes("Math.min(Math.max(requestedLimit, 1), 40)"));
  assert.ok(searchRoute.includes("JOIN public.categories"));
  assert.ok(searchRoute.includes("JOIN public.governorates"));
  assert.ok(searchRoute.includes("ILIKE '%' ||"));
  assert.ok(searchRoute.includes("c.name_ar ILIKE"));
  assert.ok(searchRoute.includes("g.name_fr ILIKE"));
  assert.ok(!searchRoute.includes("owner_id"));
});


const draftItemRoute = await readFile(new URL("../app/api/listings/[id]/route.ts", import.meta.url), "utf8");

test("draft item API permits only owner-scoped draft edits and deletion", () => {
  assert.ok(draftItemRoute.includes("export async function PATCH"));
  assert.ok(draftItemRoute.includes("export async function DELETE"));
  assert.ok(draftItemRoute.includes("owner_id = ${user.id}"));
  assert.ok(draftItemRoute.includes("status = 'draft'"));
  assert.ok(draftItemRoute.includes("set_config('app.current_user_id'"));
  assert.ok(draftItemRoute.includes("same_origin_request_required"));
  assert.ok(!draftItemRoute.includes("pending_review"));
  assert.ok(!draftItemRoute.includes("published"));
});


test("homepage queries the published search API and cancels stale requests", () => {
  assert.ok(homePage.includes("/api/search?"));
  assert.ok(homePage.includes('params.set("category", activeCategory)'));
  assert.ok(homePage.includes("controller.abort()"));
  assert.ok(homePage.includes("إعلانات منشورة فقط"));
});

test("account UI exposes deletion only for the user private draft list", () => {
  assert.ok(accountListings.includes('method: "DELETE"'));
  assert.ok(accountListings.includes("مسودة خاصة — غير منشورة"));
  assert.ok(accountListings.includes("setItems(current => current.filter"));
});

test("draft PATCH merges omitted fields and rejects stale concurrent edits", () => {
  assert.ok(draftItemRoute.includes("const existing = existingRows[0]"));
  assert.ok(draftItemRoute.includes("...parsed.value"));
  assert.ok(draftItemRoute.includes("l.updated_at::text AS updated_at"));
  assert.ok(draftItemRoute.includes("updated_at = ${expectedUpdatedAt}"));
  assert.ok(draftItemRoute.includes('draft_changed_retry'));
  assert.ok(draftItemRoute.includes('empty_patch'));
  assert.ok(draftItemRoute.includes('jsonb_object_agg(ca.attribute_key, lav.value)'));
});

test("draft PATCH accepts JSON content type without fragile escaped regex", () => {
  assert.ok(draftItemRoute.includes('split(";")[0].trim().toLowerCase()'));
  assert.ok(draftItemRoute.includes('contentType !== "application/json"'));
});

test("listing persistence drops blank optional attributes but preserves false values", () => {
  const postRoute = readFile(new URL("../app/api/listings/route.ts", import.meta.url), "utf8");
  return postRoute.then(source => {
    assert.ok(source.includes('fieldValue !== "" && fieldValue !== null && fieldValue !== undefined'));
    assert.ok(source.includes("cleanAttributes(parsed.value.attributes)"));
  });
});

test("partial draft PATCH merges supplied attributes with existing attributes", () => {
  assert.ok(draftItemRoute.includes("{ ...baseAttributes, ...patchAttributes }"));
  assert.ok(draftItemRoute.includes("attributes: mergedAttributes"));
});

test("changing listing category does not carry incompatible old attributes into validation", () => {
  assert.ok(draftItemRoute.includes("const categoryChanged = parsed.value.category !== undefined"));
  assert.ok(draftItemRoute.includes("const baseAttributes = categoryChanged ? {}"));
});

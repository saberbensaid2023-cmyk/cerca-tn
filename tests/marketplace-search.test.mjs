import test from "node:test";
import assert from "node:assert/strict";
import { categories, normalizeSearchText, searchCategories } from "../lib/marketplace/search.mjs";

const slugsFor = (query) => searchCategories(categories, query).map((category) => category.ar);

test("returns every category for an empty query", () => {
  assert.equal(searchCategories(categories, " ").length, 8);
});

test("matches French accents without requiring accents", () => {
  assert.ok(slugsFor("telephones").includes("هواتف وإلكترونيات"));
  assert.ok(slugsFor("materiel agricole").includes("فلاحة ومعدات"));
});

test("matches Tunisian Arabic and Darija synonyms", () => {
  assert.ok(slugsFor("كرهبة").includes("سيارات"));
  assert.ok(slugsFor("طوموبيل").includes("سيارات"));
  assert.ok(slugsFor("شغل").includes("وظائف"));
});

test("removes Arabic diacritics and tatweel", () => {
  assert.equal(normalizeSearchText("السَّيَّارَاتـ"), "السيارات");
});

test("supports multi-word searches independent of word order", () => {
  assert.ok(slugsFor("agricole materiel").includes("فلاحة ومعدات"));
});

test("does not return unrelated categories", () => {
  assert.deepEqual(slugsFor("zzqv-unmatched"), []);
});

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

import { validateListingDraft, governorates } from "../lib/marketplace/listing-draft.mjs";

const validProductDraft = {
  type: "product",
  category: "vehicles",
  title: "Voiture économique à vendre",
  description: "Voiture en bon état, entretien suivi et papiers disponibles.",
  governorate: "medenine",
  price: "18500"
};

test("accepts a valid product draft without claiming it is published", () => {
  assert.deepEqual(validateListingDraft(validProductDraft), { valid: true, errors: {} });
});

test("rejects invalid listing type, category and incomplete text", () => {
  const result = validateListingDraft({ ...validProductDraft, type: "other", category: "unknown", title: "car", description: "short" });
  assert.equal(result.valid, false);
  assert.ok(result.errors.type);
  assert.ok(result.errors.category);
  assert.ok(result.errors.title);
  assert.ok(result.errors.description);
});

test("accepts all 24 governorates and rejects unknown locations", () => {
  assert.equal(governorates.length, 24);
  for (const governorate of governorates) {
    assert.equal(validateListingDraft({ ...validProductDraft, governorate }).valid, true);
  }
  assert.ok(validateListingDraft({ ...validProductDraft, governorate: "not-a-governorate" }).errors.governorate);
});

test("rejects negative prices and invalid job salary ranges", () => {
  assert.ok(validateListingDraft({ ...validProductDraft, price: "-1" }).errors.price);
  const job = validateListingDraft({
    ...validProductDraft,
    type: "job",
    category: "jobs",
    contractType: "CDI",
    salaryMin: "1800",
    salaryMax: "1200"
  });
  assert.ok(job.errors.salaryMax);
});

test("requires a contract type for job drafts", () => {
  const job = validateListingDraft({ ...validProductDraft, type: "job", category: "jobs" });
  assert.ok(job.errors.contractType);
});

test("finds a parent category from an Arabic subcategory", () => {
  assert.ok(slugsFor("شاحنات").includes("سيارات"));
  assert.ok(slugsFor("جرارات").includes("فلاحة ومعدات"));
});

test("finds a parent category from a French subcategory without accents", () => {
  assert.ok(slugsFor("pieces detachees").includes("سيارات"));
  assert.ok(slugsFor("locations de vacances").includes("عقارات"));
});

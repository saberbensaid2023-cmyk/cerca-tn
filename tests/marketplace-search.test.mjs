import test from "node:test";
import assert from "node:assert/strict";
import { categories, normalizeSearchText, searchCategories } from "../lib/marketplace/search.mjs";
import { categoryAliases } from "../lib/marketplace/taxonomy.mjs";

const slugsFor = (query) => searchCategories(categories, query).map((category) => category.ar);

test("returns every category for an empty query", () => {
  assert.equal(searchCategories(categories, " ").length, categories.length);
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


test("requires listing type and category to agree", () => {
  assert.ok(validateListingDraft({ ...validProductDraft, type: "job", category: "vehicles", contractType: "CDI" }).errors.category);
  assert.ok(validateListingDraft({ ...validProductDraft, type: "service", category: "jobs" }).errors.category);
  assert.ok(validateListingDraft({ ...validProductDraft, type: "product", category: "services" }).errors.category);
  assert.equal(validateListingDraft({ ...validProductDraft, type: "service", category: "services" }).valid, true);
});

test("rejects malformed or whitespace-only monetary values", () => {
  assert.ok(validateListingDraft({ ...validProductDraft, price: " " }).errors.price);
  assert.ok(validateListingDraft({ ...validProductDraft, price: "0x10" }).errors.price);
  assert.ok(validateListingDraft({ ...validProductDraft, price: "-0.01" }).errors.price);
  const job = validateListingDraft({ ...validProductDraft, type: "job", category: "jobs", contractType: "CDD", salaryMin: "  " });
  assert.ok(job.errors.salaryMin);
});

test("accepts zero and decimal TND amounts", () => {
  assert.equal(validateListingDraft({ ...validProductDraft, price: "0" }).valid, true);
  assert.equal(validateListingDraft({ ...validProductDraft, price: "125.50" }).valid, true);
});


test("handles malformed draft input without throwing", () => {
  assert.equal(validateListingDraft(null).valid, false);
  assert.equal(validateListingDraft([]).valid, false);
  assert.equal(validateListingDraft("not-an-object").valid, false);
});

test("validates decimal-comma salary ranges and amount limits", () => {
  const validJob = {
    ...validProductDraft,
    type: "job",
    category: "jobs",
    contractType: "CDD",
    salaryMin: "1 200"
  };
  assert.ok(validateListingDraft({ ...validJob, salaryMin: "1200,50", salaryMax: "1200,40" }).errors.salaryMax);
  assert.equal(validateListingDraft({ ...validJob, salaryMin: "1200,40", salaryMax: "1200,50" }).valid, true);
  assert.ok(validateListingDraft({ ...validProductDraft, price: "100000000.01" }).errors.price);
  assert.ok(validateListingDraft({ ...validProductDraft, price: 100000001 }).errors.price);
});


test("gives every subcategory a stable unique ID and localized labels", () => {
  for (const category of categories) {
    const ids = category.subcategories.map(({ id }) => id);
    assert.equal(new Set(ids).size, ids.length, `Subcategory IDs must be unique in ${category.id}`);
    for (const item of category.subcategories) {
      assert.ok(item.id && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.id));
      assert.ok(item.ar.length > 0 && item.fr.length > 0);
    }
  }
});

test("uses one extensible category registry for discovery and listing types", () => {
  const ids = categories.map(({ id }) => id);
  assert.equal(new Set(ids).size, ids.length);
  for (const category of categories) {
    assert.ok(["product", "service", "job"].includes(category.type));
    assert.ok(category.id.length > 0);
    assert.ok(category.ar.length > 0 && category.fr.length > 0);
  }
  assert.equal(categories.find(({ id }) => id === "services").type, "service");
  assert.equal(categories.find(({ id }) => id === "jobs").type, "job");
});


test("validates every registered category using its declared listing type", () => {
  for (const category of categories) {
    const draft = {
      type: category.type,
      category: category.id,
      title: "Annonce de test complète",
      description: "Description suffisamment longue pour valider cette annonce.",
      governorate: "tunis",
      ...(category.type === "job" ? { contractType: "CDD" } : {})
    };
    assert.equal(
      validateListingDraft(draft).valid,
      true,
      `Registered category ${category.id} should accept its declared type`
    );

    const wrongType = category.type === "product" ? "service" : "product";
    assert.ok(
      validateListingDraft({ ...draft, type: wrongType }).errors.category,
      `Registered category ${category.id} should reject a mismatched listing type`
    );
  }
});


test("normalizes common Arabic alef and ya variants", () => {
  assert.equal(normalizeSearchText("إلكترونيّات وآلات"), "الكترونيات والات");
});

test("finds categories when a search word has one simple typo", () => {
  assert.ok(slugsFor("telphone").includes("هواتف وإلكترونيات"));
  assert.ok(slugsFor("tractuer").includes("فلاحة ومعدات"));
});

test("matches Arabic searches with common alef spelling variants", () => {
  assert.ok(slugsFor("الكترونيات").includes("هواتف وإلكترونيات"));
});

test("does not use fuzzy matching for very short words", () => {
  assert.deepEqual(slugsFor("xyz"), []);
});


test("search uses aliases from the standalone taxonomy registry", () => {
  assert.ok(categoryAliases.vehicles.includes("كرهبة"));
  assert.ok(slugsFor("كرهبة").includes("سيارات"));
  assert.ok(categoryAliases.agriculture.includes("tracteur"));
  assert.ok(slugsFor("tracteur").includes("فلاحة ومعدات"));
});

test("includes important Tunisia marketplace categories and their local search aliases", () => {
  const byId = new Map(categories.map((category) => [category.id, category]));
  for (const id of ["pets", "sports-leisure", "baby-kids", "business-equipment"]) {
    assert.ok(byId.has(id), `Missing category: ${id}`);
  }
  assert.ok(slugsFor("قطط").includes("حيوانات أليفة"));
  assert.ok(slugsFor("velo").includes("رياضة وترفيه"));
  assert.ok(slugsFor("poussette").includes("أطفال ورضّع"));
  assert.ok(slugsFor("materiel professionnel").includes("معدات مهنية وتجارية"));
});

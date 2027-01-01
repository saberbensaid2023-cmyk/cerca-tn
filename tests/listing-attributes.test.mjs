import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { validateListingDraft } from "../lib/marketplace/listing-draft.mjs";
import { categoryAttributeDefinitions } from "../lib/marketplace/taxonomy.mjs";

const categoryAttributeMigration = await readFile(new URL("../db/migrations/0004_seed_category_attributes.sql", import.meta.url), "utf8");

const base = {
  type: "product",
  category: "vehicles",
  title: "Voiture économique à vendre",
  description: "Voiture en bon état, entretien suivi et papiers disponibles.",
  governorate: "medenine",
  price: "18500"
};

test("category fields are defined as extensible taxonomy data", () => {
  assert.ok(categoryAttributeDefinitions.vehicles.some((field) => field.key === "mileage_km"));
  assert.ok(categoryAttributeDefinitions["real-estate"].some((field) => field.key === "area_m2"));
  assert.ok(categoryAttributeDefinitions.electronics.some((field) => field.key === "storage_gb"));
});


test("database category attribute seed matches every application form field", () => {
  const seeded = categoryAttributeMigration.split("\n")
    .filter((line) => line.startsWith("  ('"))
    .map((line) => {
      const [category, keyPart] = line.slice(3).split("','");
      return `${category.slice(1)}:${keyPart.split("'")[0]}`;
    })
    .sort();
    .map((match) => `${match[1]}:${match[2]}`)
    .sort();
  const configured = Object.entries(categoryAttributeDefinitions)
    .flatMap(([category, fields]) => fields.map((field) => `${category}:${field.key}`))
    .sort();
  assert.deepEqual(seeded, configured);
});

test("validates category-specific numeric and select attributes", () => {
  const result = validateListingDraft({
    ...base,
    attributes: { year: 2018, mileage_km: 85000, fuel: "diesel" }
  });
  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, {});
});

test("rejects unknown attributes and values outside the category schema", () => {
  const result = validateListingDraft({
    ...base,
    attributes: { year: 1800, fuel: "nuclear", random_field: "unexpected" }
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors["attributes.year"]);
  assert.ok(result.errors["attributes.fuel"]);
  assert.ok(result.errors["attributes.random_field"]);
});

test("rejects malformed attribute payloads without throwing", () => {
  assert.equal(validateListingDraft({ ...base, attributes: [] }).valid, false);
  assert.equal(validateListingDraft({ ...base, attributes: "not-an-object" }).valid, false);
});

test("does not accept another category's fields", () => {
  const result = validateListingDraft({
    ...base,
    attributes: { area_m2: 120 }
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors["attributes.area_m2"]);
});


test("every configured select option has Arabic and French labels", () => {
  for (const fields of Object.values(categoryAttributeDefinitions)) {
    for (const field of fields) {
      if (field.type !== "select") continue;
      for (const option of field.options || []) {
        assert.ok(field.optionLabels?.[option]?.ar);
        assert.ok(field.optionLabels?.[option]?.fr);
      }
    }
  }
});


test("rejects malformed numeric strings instead of coercing JavaScript number syntax", () => {
  for (const value of ["0x10", "1e3", "  ", "12abc", "Infinity"]) {
    const result = validateListingDraft({ ...base, attributes: { mileage_km: value } });
    assert.equal(result.valid, false, `Expected ${JSON.stringify(value)} to be rejected`);
    assert.ok(result.errors["attributes.mileage_km"]);
  }
});

test("accepts ordinary decimal numeric strings", () => {
  const result = validateListingDraft({
    ...base,
    attributes: { mileage_km: "85000", year: "2018" }
  });
  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, {});
});

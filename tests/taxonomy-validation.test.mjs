import test from "node:test";
import assert from "node:assert/strict";
import { categories, categoryAliases } from "../lib/marketplace/taxonomy/categories.mjs";
import { categoryAttributeDefinitions } from "../lib/marketplace/taxonomy/attributes.mjs";
import { validateTaxonomy } from "../lib/marketplace/taxonomy/validate.mjs";

test("the complete Cerca taxonomy satisfies its structural and localization rules", () => {
  const result = validateTaxonomy({ categories, categoryAttributeDefinitions, categoryAliases });
  assert.deepEqual(result, { valid: true, errors: [] });
});

test("rejects duplicate category and subcategory identifiers", () => {
  const invalidCategories = [
    { id: "cars", type: "product", ar: "سيارات", fr: "Voitures", subcategories: [
      { id: "sedans", ar: "سيدان", fr: "Berlines" },
      { id: "sedans", ar: "سيارات", fr: "Autos" }
    ] },
    { id: "cars", type: "product", ar: "سيارات", fr: "Voitures", subcategories: [] }
  ];
  const result = validateTaxonomy({ categories: invalidCategories, categoryAttributeDefinitions: {} });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.includes("Duplicate category id")));
  assert.ok(result.errors.some((error) => error.includes("duplicate subcategory id")));
});

test("rejects missing localized labels and invalid select options", () => {
  const invalidFields = {
    cars: [
      { key: "fuel", type: "select", required: false, ar: "الوقود", fr: "Carburant",
        options: ["petrol", "diesel"], optionLabels: { petrol: { ar: "بنزين", fr: "Essence" } } }
    ]
  };
  const result = validateTaxonomy({
    categories: [{ id: "cars", type: "product", ar: "سيارات", fr: "Voitures", subcategories: [] }],
    categoryAttributeDefinitions: invalidFields
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.includes("diesel") && error.includes("French")));
});

test("rejects fields attached to unknown categories and invalid numeric ranges", () => {
  const result = validateTaxonomy({
    categories: [{ id: "cars", type: "product", ar: "سيارات", fr: "Voitures", subcategories: [] }],
    categoryAttributeDefinitions: {
      unknown: [],
      cars: [{ key: "year", type: "number", required: false, ar: "السنة", fr: "Année", min: 2030, max: 2000 }]
    }
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.includes("unknown category")));
  assert.ok(result.errors.some((error) => error.includes("minimum greater than its maximum")));
});


test("rejects non-boolean filterable and searchable metadata flags", () => {
  const result = validateTaxonomy({
    categories: [{ id: "cars", type: "product", ar: "سيارات", fr: "Voitures", subcategories: [] }],
    categoryAttributeDefinitions: {
      cars: [{ key: "make", type: "text", required: false, filterable: "yes", searchable: 1, ar: "الماركة", fr: "Marque" }]
    }
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.includes("filterable")));
  assert.ok(result.errors.some((error) => error.includes("searchable")));
});


test("rejects aliases attached to unknown categories or containing empty values", () => {
  const result = validateTaxonomy({
    categories: [{ id: "cars", type: "product", ar: "سيارات", fr: "Voitures", subcategories: [] }],
    categoryAliases: { missing: ["auto"], cars: ["", 42] },
    categoryAttributeDefinitions: {}
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.includes("unknown category")));
  assert.ok(result.errors.some((error) => error.includes("invalid alias")));
});

export const governorates = [
  "tunis", "ariana", "ben-arous", "manouba", "nabeul", "zaghouan",
  "bizerte", "beja", "jendouba", "kef", "siliana", "sousse",
  "monastir", "mahdia", "sfax", "kairouan", "kasserine", "sidi-bouzid",
  "gabes", "medenine", "tataouine", "gafsa", "tozeur", "kebili"
];

export const listingTypes = ["product", "service", "job"];

import { categories, categoryAttributeDefinitions } from "./taxonomy.mjs";

const categoryTypes = new Map(categories.map(({ id, type }) => [id, type]));

const textLength = (value) => [...value.trim()].length;
const isNonNegativeAmount = (value) => {
  if (typeof value === "number") return Number.isFinite(value) && value >= 0 && value <= 100000000;
  if (typeof value !== "string" || !/^\d+(?:[.,]\d{1,2})?$/.test(value.trim())) return false;
  return Number(value.replace(",", ".")) <= 100000000;
};
const categoryMatchesType = (type, category) => categoryTypes.get(category) === type ||
  (type === "product" && categoryTypes.get(category) === "product");

function validateCategoryAttributes(category, input, errors) {
  if (input === undefined) return;
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    errors.attributes = "Category attributes must be an object.";
    return;
  }

  const definitions = categoryAttributeDefinitions[category] || [];
  const byKey = new Map(definitions.map((field) => [field.key, field]));

  for (const key of Object.keys(input)) {
    if (!byKey.has(key)) {
      errors[`attributes.${key}`] = "This field is not defined for the selected category.";
    }
  }

  for (const field of definitions) {
    const value = input[field.key];
    if (value === undefined || value === null || value === "") {
      if (field.required) errors[`attributes.${field.key}`] = "This field is required.";
      continue;
    }

    let valid = true;
    if (field.type === "text") {
      valid = typeof value === "string" && value.trim().length > 0 && value.length <= 500;
    } else if (field.type === "number") {
      const numericString = typeof value === "string" && /^-?\\d+(?:[.,]\\d+)?$/.test(value.trim());
      const number = typeof value === "number" ? value : numericString ? Number(value.trim().replace(",", ".")) : Number.NaN;
      valid = (typeof value === "number" || numericString) &&
        Number.isFinite(number) &&
        (field.min === undefined || number >= field.min) &&
        (field.max === undefined || number <= field.max);
    } else if (field.type === "boolean") {
      valid = typeof value === "boolean";
    } else if (field.type === "select") {
      valid = Array.isArray(field.options) && field.options.includes(value);
    } else {
      valid = false;
    }

    if (!valid) errors[`attributes.${field.key}`] = "Enter a valid value for this category field.";
  }
}

export function validateListingDraft(input) {
  const errors = {};
  const value = input && typeof input === "object" && !Array.isArray(input) ? input : {};

  if (!listingTypes.includes(value.type)) {
    errors.type = "Choose a valid listing type.";
  }
  if (typeof value.category !== "string" || !categoryTypes.has(value.category)) {
    errors.category = "Choose a valid category.";
  } else if (listingTypes.includes(value.type) && !categoryMatchesType(value.type, value.category)) {
    errors.category = "Choose a category that matches the listing type.";
  }
  if (typeof value.title !== "string" || textLength(value.title) < 5 || textLength(value.title) > 80) {
    errors.title = "Title must contain between 5 and 80 characters.";
  }
  if (typeof value.description !== "string" || textLength(value.description) < 20 || textLength(value.description) > 5000) {
    errors.description = "Description must contain between 20 and 5000 characters.";
  }
  if (!governorates.includes(value.governorate)) {
    errors.governorate = "Choose one of Tunisia's 24 governorates.";
  }
  if (value.city !== undefined && (typeof value.city !== "string" || textLength(value.city) > 80)) {
    errors.city = "City must be 80 characters or fewer.";
  }
  if (value.price !== undefined && value.price !== null && value.price !== "") {
    if (!isNonNegativeAmount(value.price)) {
      errors.price = "Enter a valid non-negative price in TND.";
    }
  }
  if (typeof value.category === "string" && categoryTypes.has(value.category)) {
    validateCategoryAttributes(value.category, value.attributes, errors);
  }
  if (value.type === "job") {
    if (typeof value.contractType !== "string" || !value.contractType.trim()) {
      errors.contractType = "Add the job contract type.";
    }
    if (value.salaryMin !== undefined && value.salaryMin !== "" && !isNonNegativeAmount(value.salaryMin)) {
      errors.salaryMin = "Enter a valid minimum salary.";
    }
    if (value.salaryMax !== undefined && value.salaryMax !== "" && !isNonNegativeAmount(value.salaryMax)) {
      errors.salaryMax = "Enter a valid maximum salary.";
    }
    if (
      value.salaryMin !== undefined && value.salaryMax !== undefined &&
      value.salaryMin !== "" && value.salaryMax !== "" &&
      isNonNegativeAmount(value.salaryMin) && isNonNegativeAmount(value.salaryMax) &&
      Number(String(value.salaryMin).replace(",", ".")) > Number(String(value.salaryMax).replace(",", "."))
    ) {
      errors.salaryMax = "Maximum salary must be at least the minimum salary.";
    }
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

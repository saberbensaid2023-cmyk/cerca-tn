const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const listingTypes = new Set(["product", "service", "job"]);
const attributeTypes = new Set(["text", "number", "boolean", "select"]);

export function validateTaxonomy({
  categories = [],
  categoryAttributeDefinitions = {},
  categoryAliases = {}
} = {}) {
  const errors = [];
  const categoryIds = new Set();

  if (!Array.isArray(categories)) {
    return { valid: false, errors: ["Categories must be an array."] };
  }
  if (!categoryAttributeDefinitions || typeof categoryAttributeDefinitions !== "object" || Array.isArray(categoryAttributeDefinitions)) {
    return { valid: false, errors: ["Category attribute definitions must be an object."] };
  }

  for (const category of categories) {
    if (!category || typeof category !== "object" || Array.isArray(category)) {
      errors.push("Each category must be an object.");
      continue;
    }

    const { id, type, ar, fr, subcategories } = category;
    if (typeof id !== "string" || !slugPattern.test(id)) {
      errors.push(`Invalid category id: ${String(id)}.`);
    } else if (categoryIds.has(id)) {
      errors.push(`Duplicate category id: ${id}.`);
    } else {
      categoryIds.add(id);
    }
    if (!listingTypes.has(type)) errors.push(`Category ${id ?? "(unknown)"} has an invalid listing type.`);
    if (typeof ar !== "string" || !ar.trim()) errors.push(`Category ${id ?? "(unknown)"} is missing its Arabic label.`);
    if (typeof fr !== "string" || !fr.trim()) errors.push(`Category ${id ?? "(unknown)"} is missing its French label.`);

    if (!Array.isArray(subcategories)) {
      errors.push(`Category ${id ?? "(unknown)"} must define a subcategory array.`);
      continue;
    }
    const subcategoryIds = new Set();
    for (const subcategory of subcategories) {
      if (!subcategory || typeof subcategory !== "object" || Array.isArray(subcategory)) {
        errors.push(`Category ${id ?? "(unknown)"} contains an invalid subcategory.`);
        continue;
      }
      const subId = subcategory.id;
      if (typeof subId !== "string" || !slugPattern.test(subId)) {
        errors.push(`Category ${id ?? "(unknown)"} has an invalid subcategory id.`);
      } else if (subcategoryIds.has(subId)) {
        errors.push(`Category ${id ?? "(unknown)"} has duplicate subcategory id: ${subId}.`);
      } else {
        subcategoryIds.add(subId);
      }
      if (typeof subcategory.ar !== "string" || !subcategory.ar.trim()) {
        errors.push(`Subcategory ${subId ?? "(unknown)"} in ${id ?? "(unknown)"} is missing its Arabic label.`);
      }
      if (typeof subcategory.fr !== "string" || !subcategory.fr.trim()) {
        errors.push(`Subcategory ${subId ?? "(unknown)"} in ${id ?? "(unknown)"} is missing its French label.`);
      }
    }
  }

  if (!categoryAliases || typeof categoryAliases !== "object" || Array.isArray(categoryAliases)) {
    errors.push("Category aliases must be an object.");
  } else {
    for (const [categoryId, aliases] of Object.entries(categoryAliases)) {
      if (!categoryIds.has(categoryId)) errors.push(`Aliases reference unknown category: ${categoryId}.`);
      if (!Array.isArray(aliases)) {
        errors.push(`Aliases for ${categoryId} must be an array.`);
        continue;
      }
      for (const alias of aliases) {
        if (typeof alias !== "string" || !alias.trim()) {
          errors.push(`Category ${categoryId} contains an invalid alias.`);
        }
      }
    }
  }

  for (const categoryId of Object.keys(categoryAttributeDefinitions)) {
    if (!categoryIds.has(categoryId)) errors.push(`Attributes reference unknown category: ${categoryId}.`);
  }

  for (const [categoryId, fields] of Object.entries(categoryAttributeDefinitions)) {
    if (!Array.isArray(fields)) {
      errors.push(`Attributes for ${categoryId} must be an array.`);
      continue;
    }
    const fieldIds = new Set();
    for (const field of fields) {
      if (!field || typeof field !== "object" || Array.isArray(field)) {
        errors.push(`Category ${categoryId} contains an invalid attribute definition.`);
        continue;
      }
      const { key, type, required, ar, fr, min, max, options, optionLabels } = field;
      if (typeof key !== "string" || !slugPattern.test(key.replaceAll("_", "-"))) {
        errors.push(`Category ${categoryId} has an invalid attribute key.`);
      } else if (fieldIds.has(key)) {
        errors.push(`Category ${categoryId} has duplicate attribute key: ${key}.`);
      } else {
        fieldIds.add(key);
      }
      if (!attributeTypes.has(type)) errors.push(`Attribute ${categoryId}.${key ?? "(unknown)"} has an invalid type.`);
      if (typeof required !== "boolean") errors.push(`Attribute ${categoryId}.${key ?? "(unknown)"} must declare required as boolean.`);
      for (const flag of ["filterable", "searchable"]) {
        if (field[flag] !== undefined && typeof field[flag] !== "boolean") {
          errors.push(`Attribute ${categoryId}.${key ?? "(unknown)"} has an invalid ${flag} flag.`);
        }
      }
      if (typeof ar !== "string" || !ar.trim()) errors.push(`Attribute ${categoryId}.${key ?? "(unknown)"} is missing its Arabic label.`);
      if (typeof fr !== "string" || !fr.trim()) errors.push(`Attribute ${categoryId}.${key ?? "(unknown)"} is missing its French label.`);

      if (type === "number") {
        if (min !== undefined && !Number.isFinite(min)) errors.push(`Attribute ${categoryId}.${key} has an invalid minimum.`);
        if (max !== undefined && !Number.isFinite(max)) errors.push(`Attribute ${categoryId}.${key} has an invalid maximum.`);
        if (Number.isFinite(min) && Number.isFinite(max) && min > max) {
          errors.push(`Attribute ${categoryId}.${key} has a minimum greater than its maximum.`);
        }
      }

      if (type === "select") {
        if (!Array.isArray(options) || options.length === 0) {
          errors.push(`Select attribute ${categoryId}.${key} must define options.`);
          continue;
        }
        const optionIds = new Set();
        for (const option of options) {
          if (typeof option !== "string" || !option.trim()) {
            errors.push(`Select attribute ${categoryId}.${key} contains an invalid option.`);
            continue;
          }
          if (optionIds.has(option)) errors.push(`Select attribute ${categoryId}.${key} has duplicate option: ${option}.`);
          optionIds.add(option);
          const labels = optionLabels?.[option];
          if (typeof labels?.ar !== "string" || !labels.ar.trim()) {
            errors.push(`Option ${categoryId}.${key}.${option} is missing its Arabic label.`);
          }
          if (typeof labels?.fr !== "string" || !labels.fr.trim()) {
            errors.push(`Option ${categoryId}.${key}.${option} is missing its French label.`);
          }
        }
        for (const labelKey of Object.keys(optionLabels || {})) {
          if (!optionIds.has(labelKey)) errors.push(`Select attribute ${categoryId}.${key} has labels for unknown option: ${labelKey}.`);
        }
      } else if (options !== undefined || optionLabels !== undefined) {
        errors.push(`Non-select attribute ${categoryId}.${key} must not define select options.`);
      }
    }
  }

  return { valid: errors.length === 0, errors };
}

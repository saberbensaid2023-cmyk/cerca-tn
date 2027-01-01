export const governorates = [
  "tunis", "ariana", "ben-arous", "manouba", "nabeul", "zaghouan",
  "bizerte", "beja", "jendouba", "kef", "siliana", "sousse",
  "monastir", "mahdia", "sfax", "kairouan", "kasserine", "sidi-bouzid",
  "gabes", "medenine", "tataouine", "gafsa", "tozeur", "kebili"
];

export const listingTypes = ["product", "service", "job"];

const categorySlugs = new Set([
  "vehicles", "real-estate", "electronics", "home-furniture",
  "services", "jobs", "fashion", "agriculture"
]);

const textLength = (value) => [...value.trim()].length;
const isNonNegativeAmount = (value) => {
  if (typeof value === "number") return Number.isFinite(value) && value >= 0;
  if (typeof value !== "string" || !/^\\d+(?:[.,]\\d{1,2})?$/.test(value.trim())) return false;
  return Number(value.replace(",", ".")) <= 100000000;
};
const categoryMatchesType = (type, category) => {
  if (type === "job") return category === "jobs";
  if (type === "service") return category === "services";
  if (type === "product") return category !== "jobs" && category !== "services";
  return true;
};

export function validateListingDraft(input) {
  const errors = {};
  const value = input && typeof input === "object" ? input : {};

  if (!listingTypes.includes(value.type)) {
    errors.type = "Choose a valid listing type.";
  }
  if (typeof value.category !== "string" || !categorySlugs.has(value.category)) {
    errors.category = "Choose a valid category.";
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
    const price = Number(value.price);
    if (!Number.isFinite(price) || price < 0 || price > 100000000) {
      errors.price = "Enter a valid non-negative price in TND.";
    }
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
    if (value.salaryMin !== undefined && value.salaryMax !== undefined && value.salaryMin !== "" && value.salaryMax !== "" && Number(value.salaryMin) > Number(value.salaryMax)) {
      errors.salaryMax = "Maximum salary must be at least the minimum salary.";
    }
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

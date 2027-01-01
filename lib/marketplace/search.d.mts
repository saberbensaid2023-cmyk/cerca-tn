export interface MarketplaceSubcategory {
  id: string;
  ar: string;
  fr: string;
}

export interface MarketplaceCategory {
  id: string;
  type: "product" | "service" | "job";
  icon: string;
  ar: string;
  fr: string;
  countAr: string;
  countFr: string;
  keywords: string[];
  subcategories: MarketplaceSubcategory[];
}

export { categories, categoryAliases } from "./taxonomy.mjs";
export function normalizeSearchText(value: string): string;
export function searchCategories(
  items: MarketplaceCategory[],
  query: string
): MarketplaceCategory[];

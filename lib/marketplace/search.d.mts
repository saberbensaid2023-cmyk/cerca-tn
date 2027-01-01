export interface MarketplaceCategory {
  icon: string;
  ar: string;
  fr: string;
  countAr: string;
  countFr: string;
  keywords: string[];
}

export const categories: MarketplaceCategory[];
export function normalizeSearchText(value: string): string;
export function searchCategories(
  items: MarketplaceCategory[],
  query: string
): MarketplaceCategory[];

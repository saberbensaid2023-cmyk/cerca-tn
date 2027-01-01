import type { MarketplaceCategory } from "./search.mjs";

export const categories: MarketplaceCategory[];
export const categoryAliases: Record<string, string[]>;
export interface CategoryAttributeDefinition {
  key: string;
  type: "text" | "number" | "boolean" | "select";
  required: boolean;
  filterable?: boolean;
  searchable?: boolean;
  ar: string;
  fr: string;
  min?: number;
  max?: number;
  options?: string[];
  optionLabels?: Record<string, { ar: string; fr: string }>;
}
export const categoryAttributeDefinitions: Record<string, CategoryAttributeDefinition[]>;

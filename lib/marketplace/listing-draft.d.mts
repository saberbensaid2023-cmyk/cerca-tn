export const governorates: string[];
export const listingTypes: readonly string[];
export interface ListingDraftInput {
  type: "product" | "service" | "job";
  category: string;
  title: string;
  description: string;
  governorate: string;
  city?: string;
  price?: number | string | null;
  contractType?: string;
  salaryMin?: number | string;
  salaryMax?: number | string;
  attributes?: Record<string, string | number | boolean | null>;
}
export function validateListingDraft(input: ListingDraftInput): {
  valid: boolean;
  errors: Record<string, string>;
};

import type { ListingDraftInput } from "./listing-draft.mjs";

export const LISTING_DRAFT_STORAGE_KEY: string;
export const LISTING_DRAFT_SCHEMA_VERSION: number;
export function loadListingDraft(storage: Pick<Storage, "getItem">): {
  status: "missing" | "restored" | "invalid" | "unavailable";
  draft: ListingDraftInput | null;
};
export function saveListingDraft(storage: Pick<Storage, "setItem">, draft: ListingDraftInput): {
  saved: boolean;
  reason?: "invalid" | "unavailable";
  errors: Record<string, string>;
};
export function removeListingDraft(storage: Pick<Storage, "removeItem">): { removed: boolean };

import { validateListingDraft } from "./listing-draft.mjs";

export const LISTING_DRAFT_STORAGE_KEY = "cerca:list-draft:v1";
export const LISTING_DRAFT_SCHEMA_VERSION = 1;

export function loadListingDraft(storage) {
  try {
    const raw = storage.getItem(LISTING_DRAFT_STORAGE_KEY);
    if (!raw) return { status: "missing", draft: null };
    const parsed = JSON.parse(raw);
    // Keep compatibility with drafts saved by the first version, which stored
    // the draft object directly rather than inside a versioned envelope.
    const draft = parsed && parsed.schemaVersion === LISTING_DRAFT_SCHEMA_VERSION
      ? parsed.draft
      : parsed && typeof parsed === "object" && !Array.isArray(parsed) && !("schemaVersion" in parsed)
        ? parsed
        : null;
    if (!draft || !validateListingDraft(draft).valid) {
      return { status: "invalid", draft: null };
    }
    return { status: "restored", draft };
  } catch {
    return { status: "unavailable", draft: null };
  }
}

export function saveListingDraft(storage, draft) {
  const validation = validateListingDraft(draft);
  if (!validation.valid) return { saved: false, reason: "invalid", errors: validation.errors };
  try {
    storage.setItem(LISTING_DRAFT_STORAGE_KEY, JSON.stringify({
      schemaVersion: LISTING_DRAFT_SCHEMA_VERSION,
      draft
    }));
    return { saved: true, errors: {} };
  } catch {
    return { saved: false, reason: "unavailable", errors: {} };
  }
}

export function removeListingDraft(storage) {
  try {
    storage.removeItem(LISTING_DRAFT_STORAGE_KEY);
    return { removed: true };
  } catch {
    return { removed: false };
  }
}

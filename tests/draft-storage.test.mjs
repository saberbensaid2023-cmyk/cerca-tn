import test from "node:test";
import assert from "node:assert/strict";
import {
  LISTING_DRAFT_SCHEMA_VERSION,
  LISTING_DRAFT_STORAGE_KEY,
  loadListingDraft,
  removeListingDraft,
  saveListingDraft
} from "../lib/marketplace/draft-storage.mjs";

const validDraft = {
  type: "product",
  category: "vehicles",
  title: "Voiture économique à vendre",
  description: "Voiture en bon état, entretien suivi et papiers disponibles.",
  governorate: "medenine",
  price: "18500"
};

function memoryStorage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem: key => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: key => values.delete(key)
  };
}

test("saves a validated draft in a versioned envelope and restores it", () => {
  const storage = memoryStorage();
  assert.equal(saveListingDraft(storage, validDraft).saved, true);
  const stored = JSON.parse(storage.getItem(LISTING_DRAFT_STORAGE_KEY));
  assert.equal(stored.schemaVersion, LISTING_DRAFT_SCHEMA_VERSION);
  assert.deepEqual(stored.draft, validDraft);
  assert.deepEqual(loadListingDraft(storage), { status: "restored", draft: validDraft });
});

test("restores legacy unversioned drafts without losing existing user data", () => {
  const storage = memoryStorage({ [LISTING_DRAFT_STORAGE_KEY]: JSON.stringify(validDraft) });
  assert.deepEqual(loadListingDraft(storage), { status: "restored", draft: validDraft });
});

test("rejects invalid and unsupported future-version drafts", () => {
  const invalid = memoryStorage({ [LISTING_DRAFT_STORAGE_KEY]: JSON.stringify({ ...validDraft, title: "bad" }) });
  assert.deepEqual(loadListingDraft(invalid), { status: "invalid", draft: null });
  const future = memoryStorage({ [LISTING_DRAFT_STORAGE_KEY]: JSON.stringify({ schemaVersion: 99, draft: validDraft }) });
  assert.deepEqual(loadListingDraft(future), { status: "invalid", draft: null });
});

test("reports malformed JSON and unavailable storage without throwing", () => {
  const malformed = memoryStorage({ [LISTING_DRAFT_STORAGE_KEY]: "{" });
  assert.equal(loadListingDraft(malformed).status, "unavailable");
  const blocked = { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("blocked"); }, removeItem() { throw new Error("blocked"); } };
  assert.equal(loadListingDraft(blocked).status, "unavailable");
  assert.equal(saveListingDraft(blocked, validDraft).reason, "unavailable");
  assert.equal(removeListingDraft(blocked).removed, false);
  const inaccessible = Object.defineProperty({}, "getItem", {
    get() { throw new Error("storage accessor blocked"); }
  });
  assert.equal(loadListingDraft(inaccessible).status, "unavailable");
});

test("does not save invalid drafts and removes a saved draft", () => {
  const storage = memoryStorage();
  assert.equal(saveListingDraft(storage, { ...validDraft, title: "x" }).reason, "invalid");
  assert.equal(storage.getItem(LISTING_DRAFT_STORAGE_KEY), null);
  saveListingDraft(storage, validDraft);
  assert.deepEqual(removeListingDraft(storage), { removed: true });
  assert.deepEqual(loadListingDraft(storage), { status: "missing", draft: null });
});

import assert from "node:assert/strict";
import test from "node:test";
import {
  MAX_SAVED_SEARCHES,
  SAVED_SEARCHES_SCHEMA_VERSION,
  SAVED_SEARCHES_STORAGE_KEY,
  findNewListingMatches,
  loadSavedSearches,
  removeSavedSearch,
  saveSearch,
  updateSavedSearchResults
} from "../lib/marketplace/saved-searches.mjs";

function memoryStorage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem: key => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: key => values.delete(key)
  };
}

const sample = {
  id: "search-vehicles-tunis",
  name: "سيارات في تونس",
  filters: { category: "vehicles", governorate: "tunis", keyword: "Toyota", minPrice: 10000 },
  seenListingIds: ["listing-1"]
};

test("saves and restores versioned searches with flexible marketplace filters", () => {
  const storage = memoryStorage();
  const result = saveSearch(storage, sample);
  assert.equal(result.saved, true);
  const raw = JSON.parse(storage.getItem(SAVED_SEARCHES_STORAGE_KEY));
  assert.equal(raw.schemaVersion, SAVED_SEARCHES_SCHEMA_VERSION);
  assert.deepEqual(loadSavedSearches(storage).searches[0].filters, sample.filters);
});

test("supports updates without resetting the original creation timestamp", () => {
  const storage = memoryStorage();
  saveSearch(storage, sample);
  const createdAt = loadSavedSearches(storage).searches[0].createdAt;
  const updated = saveSearch(storage, { ...sample, name: "Toyota à Tunis", filters: { ...sample.filters, maxPrice: 25000 } });
  assert.equal(updated.saved, true);
  assert.equal(updated.search.createdAt, createdAt);
  assert.equal(loadSavedSearches(storage).searches.length, 1);
});

test("detects unseen listings once and ignores duplicate IDs in the same batch", () => {
  const result = findNewListingMatches(sample, [
    { id: "listing-1", title: "Already seen" },
    { id: "listing-2", title: "New car" },
    { id: "listing-2", title: "Duplicate result" },
    { url: "https://example.test/listing/3", title: "New listing" },
    { title: "Missing ID" }
  ]);
  assert.equal(result.valid, true);
  assert.deepEqual(result.newListings.map(item => item.title), ["New car", "New listing"]);
  assert.deepEqual(result.updatedSeenListingIds, [
    "listing-1", "listing-2", "https://example.test/listing/3"
  ]);
});

test("persists seen listing IDs so the same results are not reported twice", () => {
  const storage = memoryStorage();
  saveSearch(storage, sample);
  const first = updateSavedSearchResults(storage, sample.id, [
    { id: "listing-2", title: "New car" }
  ]);
  const second = updateSavedSearchResults(storage, sample.id, [
    { id: "listing-2", title: "New car" }
  ]);
  assert.equal(first.updated, true);
  assert.equal(first.newListings.length, 1);
  assert.equal(second.newListings.length, 0);
});

test("rejects malformed search data and unsupported storage versions", () => {
  const storage = memoryStorage();
  assert.equal(saveSearch(storage, { ...sample, filters: "not-an-object" }).reason, "invalid");
  const future = memoryStorage({
    [SAVED_SEARCHES_STORAGE_KEY]: JSON.stringify({ schemaVersion: 999, searches: [sample] })
  });
  assert.equal(loadSavedSearches(future).status, "invalid");
});

test("enforces the saved-search limit and supports removal", () => {
  const storage = memoryStorage();
  for (let index = 0; index < MAX_SAVED_SEARCHES; index += 1) {
    assert.equal(saveSearch(storage, { ...sample, id: "s" + index }).saved, true);
  }
  assert.equal(saveSearch(storage, { ...sample, id: "one-too-many" }).reason, "limit");
  assert.equal(removeSavedSearch(storage, "s0").removed, true);
  assert.equal(loadSavedSearches(storage).searches.length, MAX_SAVED_SEARCHES - 1);
});

test("handles blocked browser storage without throwing", () => {
  const blocked = {
    getItem() { throw new Error("blocked"); },
    setItem() { throw new Error("blocked"); }
  };
  assert.equal(loadSavedSearches(blocked).status, "unavailable");
  assert.equal(saveSearch(blocked, sample).reason, "unavailable");
});

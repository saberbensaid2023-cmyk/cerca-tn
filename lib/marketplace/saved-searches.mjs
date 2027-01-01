export const SAVED_SEARCHES_STORAGE_KEY = "cerca:saved-searches:v1";
export const SAVED_SEARCHES_SCHEMA_VERSION = 1;
export const MAX_SAVED_SEARCHES = 20;
export const MAX_SEEN_LISTING_IDS = 1500;

function isPlainObject(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function sanitizeFilters(value, depth = 0) {
  if (depth > 3) return null;
  if (value === null || typeof value === "boolean") return value;
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value === "string") return value.trim().slice(0, 160);
  if (Array.isArray(value)) {
    if (value.length > 30) return null;
    const items = value.map(item => sanitizeFilters(item, depth + 1));
    return items.some(item => item === undefined) ? null : items;
  }
  if (!isPlainObject(value)) return undefined;
  const entries = Object.entries(value);
  if (entries.length > 40) return null;
  const result = {};
  for (const [key, item] of entries) {
    if (!/^[a-zA-Z][a-zA-Z0-9_-]{0,63}$/.test(key)) return null;
    const clean = sanitizeFilters(item, depth + 1);
    if (clean === undefined) return null;
    result[key] = clean;
  }
  return result;
}

function normalizeSearch(search) {
  if (!isPlainObject(search)) return null;
  const { id, name, filters, seenListingIds = [], createdAt, updatedAt } = search;
  if (typeof id !== "string" || !/^[a-zA-Z0-9_-]{1,80}$/.test(id)) return null;
  if (typeof name !== "string" || !name.trim() || name.trim().length > 80) return null;
  const cleanFilters = sanitizeFilters(filters);
  if (!isPlainObject(cleanFilters)) return null;
  if (!Array.isArray(seenListingIds) || seenListingIds.length > MAX_SEEN_LISTING_IDS) return null;
  const seen = [...new Set(seenListingIds.filter(value =>
    typeof value === "string" && value.trim() && value.length <= 240
  ))].slice(-MAX_SEEN_LISTING_IDS);
  const now = new Date().toISOString();
  return {
    id,
    name: name.trim(),
    filters: cleanFilters,
    seenListingIds: seen,
    createdAt: typeof createdAt === "string" ? createdAt : now,
    updatedAt: typeof updatedAt === "string" ? updatedAt : now
  };
}

export function loadSavedSearches(storage) {
  try {
    const raw = storage.getItem(SAVED_SEARCHES_STORAGE_KEY);
    if (!raw) return { status: "missing", searches: [] };
    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      parsed.schemaVersion !== SAVED_SEARCHES_SCHEMA_VERSION ||
      !Array.isArray(parsed.searches)
    ) return { status: "invalid", searches: [] };
    const searches = parsed.searches.map(normalizeSearch);
    if (searches.some(search => !search)) return { status: "invalid", searches: [] };
    const ids = searches.map(search => search.id);
    if (new Set(ids).size !== ids.length || searches.length > MAX_SAVED_SEARCHES) {
      return { status: "invalid", searches: [] };
    }
    return { status: "restored", searches };
  } catch {
    return { status: "unavailable", searches: [] };
  }
}

export function saveSearch(storage, input) {
  const search = normalizeSearch(input);
  if (!search) return { saved: false, reason: "invalid" };
  const loaded = loadSavedSearches(storage);
  if (loaded.status === "unavailable" || loaded.status === "invalid") {
    return { saved: false, reason: loaded.status };
  }
  const searches = loaded.searches.filter(item => item.id !== search.id);
  if (searches.length >= MAX_SAVED_SEARCHES) {
    return { saved: false, reason: "limit" };
  }
  const existing = loaded.searches.find(item => item.id === search.id);
  const next = {
    ...search,
    createdAt: existing?.createdAt || search.createdAt,
    updatedAt: new Date().toISOString()
  };
  try {
    storage.setItem(SAVED_SEARCHES_STORAGE_KEY, JSON.stringify({
      schemaVersion: SAVED_SEARCHES_SCHEMA_VERSION,
      searches: [...searches, next]
    }));
    return { saved: true, search: next };
  } catch {
    return { saved: false, reason: "unavailable" };
  }
}

export function removeSavedSearch(storage, id) {
  if (typeof id !== "string" || !id) return { removed: false, reason: "invalid" };
  const loaded = loadSavedSearches(storage);
  if (loaded.status === "unavailable" || loaded.status === "invalid") {
    return { removed: false, reason: loaded.status };
  }
  const searches = loaded.searches.filter(search => search.id !== id);
  try {
    storage.setItem(SAVED_SEARCHES_STORAGE_KEY, JSON.stringify({
      schemaVersion: SAVED_SEARCHES_SCHEMA_VERSION,
      searches
    }));
    return { removed: searches.length !== loaded.searches.length };
  } catch {
    return { removed: false, reason: "unavailable" };
  }
}

// Compares an incoming result batch with the IDs already seen for this search.
// It does not send notifications or claim that a server-side alert is active.
export function findNewListingMatches(search, incomingListings) {
  const normalized = normalizeSearch(search);
  if (!normalized || !Array.isArray(incomingListings)) {
    return { valid: false, newListings: [], updatedSeenListingIds: [] };
  }
  const seen = new Set(normalized.seenListingIds);
  const batch = new Map();
  for (const listing of incomingListings) {
    if (!isPlainObject(listing)) continue;
    const rawId = listing.id ?? listing.url;
    if (typeof rawId !== "string" && typeof rawId !== "number") continue;
    const id = String(rawId).trim();
    if (!id || id.length > 240) continue;
    if (!batch.has(id)) batch.set(id, listing);
  }
  const newListings = [...batch.entries()]
    .filter(([id]) => !seen.has(id))
    .map(([, listing]) => listing);
  const updatedSeenListingIds = [...new Set([
    ...normalized.seenListingIds,
    ...batch.keys()
  ])].slice(-MAX_SEEN_LISTING_IDS);
  return { valid: true, newListings, updatedSeenListingIds };
}

export function updateSavedSearchResults(storage, searchId, incomingListings) {
  const loaded = loadSavedSearches(storage);
  if (loaded.status !== "restored") {
    return { updated: false, reason: loaded.status, newListings: [] };
  }
  const index = loaded.searches.findIndex(search => search.id === searchId);
  if (index < 0) return { updated: false, reason: "missing", newListings: [] };
  const comparison = findNewListingMatches(loaded.searches[index], incomingListings);
  if (!comparison.valid) return { updated: false, reason: "invalid", newListings: [] };
  const searches = [...loaded.searches];
  searches[index] = {
    ...searches[index],
    seenListingIds: comparison.updatedSeenListingIds,
    updatedAt: new Date().toISOString()
  };
  try {
    storage.setItem(SAVED_SEARCHES_STORAGE_KEY, JSON.stringify({
      schemaVersion: SAVED_SEARCHES_SCHEMA_VERSION,
      searches
    }));
    return { updated: true, newListings: comparison.newListings };
  } catch {
    return { updated: false, reason: "unavailable", newListings: [] };
  }
}

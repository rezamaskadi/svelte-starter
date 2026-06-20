/*
 * Generic CRUD helpers for browser localStorage with dynamic keys.
 * These functions treat the value stored at a key as an array of items (T[]).
 * All operations are SSR-safe and will no-op when localStorage is unavailable.
 */

// SSR-safe environment check
const isBrowser =
  typeof window !== "undefined" && typeof localStorage !== "undefined";

// Safely parse JSON; return fallback on errors
function safeJSONParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

// Safely get item string from localStorage
function safeGetItem(key: string): string | null {
  if (!isBrowser) return null;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

// Safely set item string to localStorage
function safeSetItem(key: string, value: string): void {
  if (!isBrowser) return;
  try {
    localStorage.setItem(key, value);
  } catch {
    // ignore quota exceeded and other errors
  }
}

/**
 * Create: Append a new item to the array stored under the given key.
 * If the key does not exist or does not contain an array, it will be initialized.
 */
export function createLocalStorageItem<T>(key: string, item: T): T[] {
  const existing = safeJSONParse<T[]>(safeGetItem(key), []);
  const next = Array.isArray(existing) ? [...existing, item] : [item];
  safeSetItem(key, JSON.stringify(next));
  return next;
}

/**
 * Read: Return all items stored under the given key as an array.
 * If the key does not exist or contains invalid JSON, an empty array is returned.
 */
export function readLocalStorageItems<T>(key: string): T[] {
  const existing = safeJSONParse<T[]>(safeGetItem(key), []);
  return Array.isArray(existing) ? existing : [];
}

/**
 * Update: Update items that match the predicate using the updater function.
 * Returns the updated array saved back to localStorage.
 */
export function updateLocalStorageItems<T>(
  key: string,
  predicate: (item: T) => boolean,
  updater: (item: T) => T,
): T[] {
  const existing = readLocalStorageItems<T>(key);
  const next = existing.map((item) => (predicate(item) ? updater(item) : item));
  safeSetItem(key, JSON.stringify(next));
  return next;
}

/**
 * Delete: Remove items that match the predicate.
 * Returns the updated array saved back to localStorage.
 */
export function deleteLocalStorageItems<T>(
  key: string,
  predicate: (item: T) => boolean,
): T[] {
  const existing = readLocalStorageItems<T>(key);
  const next = existing.filter((item) => !predicate(item));
  safeSetItem(key, JSON.stringify(next));
  return next;
}

import '@testing-library/jest-dom/vitest';

// jsdom does not implement scrolling, but components call it on navigation.
window.scrollTo = (() => undefined) as typeof window.scrollTo;

// Node 26 ships an experimental localStorage that is disabled without a
// --localstorage-file flag. Vitest's jsdom environment can therefore expose an
// undefined window.localStorage. Use a tiny in-memory implementation in tests.
function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(String(key))! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(String(key));
    },
    setItem(key: string, value: string) {
      store.set(String(key), String(value));
    },
  } as Storage;
}

if (!window.localStorage) {
  const storage = createMemoryStorage();
  Object.defineProperty(window, 'localStorage', { value: storage, configurable: true });
  try {
    Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true });
  } catch {
    // Some runtimes make the global property non-configurable; the window
    // property above is what the application actually reads.
  }
}

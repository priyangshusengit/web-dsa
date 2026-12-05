import type { RunHistoryEntry } from './types';

const STORAGE_KEY = 'codelearn.compiler.history.v1';
const MAX_HISTORY = 10;

export function loadHistory(): RunHistoryEntry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((entry): entry is RunHistoryEntry => {
        if (!entry || typeof entry !== 'object') return false;
        const value = entry as Partial<RunHistoryEntry>;
        return (
          typeof value.id === 'string' &&
          typeof value.language === 'string' &&
          typeof value.languageName === 'string' &&
          typeof value.status === 'string' &&
          typeof value.source === 'string' &&
          typeof value.at === 'number'
        );
      })
      .slice(0, MAX_HISTORY);
  } catch {
    return [];
  }
}

export function addHistoryEntry(
  current: RunHistoryEntry[],
  entry: RunHistoryEntry,
): RunHistoryEntry[] {
  const next = [entry, ...current.filter((item) => item.id !== entry.id)].slice(0, MAX_HISTORY);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage can be unavailable or full; history is a convenience, not critical.
  }
  return next;
}

export function clearHistory(): RunHistoryEntry[] {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage failures.
  }
  return [];
}

export { MAX_HISTORY, STORAGE_KEY };

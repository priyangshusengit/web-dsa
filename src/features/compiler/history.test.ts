import { beforeEach, describe, expect, it } from 'vitest';
import { addHistoryEntry, clearHistory, loadHistory, MAX_HISTORY, STORAGE_KEY } from './history';
import type { RunHistoryEntry } from './types';

function entry(index: number): RunHistoryEntry {
  return {
    id: `run-${index}`,
    at: 1_700_000_000_000 + index,
    language: 'python',
    languageName: 'Python',
    status: 'Success',
    time: 0.01,
    memory: 512,
    source: `print(${index})`,
    stdin: '',
    stdout: `${index}\n`,
  };
}

describe('run history', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('keeps only the newest ten runs', () => {
    let history: RunHistoryEntry[] = [];
    for (let index = 0; index < 12; index += 1) {
      history = addHistoryEntry(history, entry(index));
    }
    expect(history).toHaveLength(MAX_HISTORY);
    expect(history[0].id).toBe('run-11');
    expect(history[9].id).toBe('run-2');
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]')).toHaveLength(10);
  });

  it('ignores invalid stored JSON', () => {
    window.localStorage.setItem(STORAGE_KEY, '{not json');
    expect(loadHistory()).toEqual([]);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([{ bad: true }]));
    expect(loadHistory()).toEqual([]);
  });

  it('clears history', () => {
    const history = addHistoryEntry([], entry(1));
    expect(history).toHaveLength(1);
    expect(clearHistory()).toEqual([]);
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
  });
});

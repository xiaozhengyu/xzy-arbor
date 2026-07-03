import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  MAX_RECENT_FILES,
  RECENT_FILES_STORAGE_KEY,
  loadRecentFiles,
  recordRecentFile,
  removeRecentFile,
  saveRecentFiles,
  type RecentFileEntry,
} from './recentFiles';

class MemoryStorage implements Storage {
  private data = new Map<string, string>();

  get length(): number {
    return this.data.size;
  }

  clear(): void {
    this.data.clear();
  }

  getItem(key: string): string | null {
    return this.data.get(key) ?? null;
  }

  key(index: number): string | null {
    return Array.from(this.data.keys())[index] ?? null;
  }

  removeItem(key: string): void {
    this.data.delete(key);
  }

  setItem(key: string, value: string): void {
    this.data.set(key, value);
  }
}

function createEntries(count: number): RecentFileEntry[] {
  return Array.from({ length: count }, (_, index) => ({ path: `C:/maps/${index}.json` }));
}

describe('recent files', () => {
  beforeEach(() => {
    Object.defineProperty(globalThis, 'localStorage', {
      value: new MemoryStorage(),
      configurable: true,
      writable: true,
    });
  });

  afterEach(() => {
    Reflect.deleteProperty(globalThis, 'localStorage');
  });

  it('records a new path at the front', () => {
    const entries = recordRecentFile([{ path: 'C:/maps/old.json' }], 'C:/maps/new.json');

    expect(entries).toEqual([
      { path: 'C:/maps/new.json' },
      { path: 'C:/maps/old.json' },
    ]);
  });

  it('deduplicates an existing path and moves it to the front', () => {
    const entries = recordRecentFile([
      { path: 'C:/maps/one.json' },
      { path: 'C:/maps/two.json' },
      { path: 'C:/maps/three.json' },
    ], 'C:/maps/two.json');

    expect(entries).toEqual([
      { path: 'C:/maps/two.json' },
      { path: 'C:/maps/one.json' },
      { path: 'C:/maps/three.json' },
    ]);
  });

  it('keeps only the latest eight entries', () => {
    const entries = recordRecentFile(createEntries(MAX_RECENT_FILES), 'C:/maps/latest.json');

    expect(entries).toHaveLength(MAX_RECENT_FILES);
    expect(entries[0]).toEqual({ path: 'C:/maps/latest.json' });
    expect(entries.at(-1)).toEqual({ path: 'C:/maps/6.json' });
  });

  it('filters invalid stored data when loading', () => {
    globalThis.localStorage.setItem(RECENT_FILES_STORAGE_KEY, JSON.stringify([
      { path: 'C:/maps/valid.json' },
      { path: '' },
      { nope: true },
      { path: 'C:/maps/valid.json' },
    ]));

    expect(loadRecentFiles()).toEqual([{ path: 'C:/maps/valid.json' }]);
  });

  it('returns an empty list for malformed storage data', () => {
    globalThis.localStorage.setItem(RECENT_FILES_STORAGE_KEY, '{');

    expect(loadRecentFiles()).toEqual([]);
  });

  it('persists sanitized entries', () => {
    saveRecentFiles([
      { path: 'C:/maps/one.json' },
      { path: 'C:/maps/one.json' },
      { path: 'C:/maps/two.json' },
    ]);

    expect(loadRecentFiles()).toEqual([
      { path: 'C:/maps/one.json' },
      { path: 'C:/maps/two.json' },
    ]);
  });

  it('removes a path from the list', () => {
    const entries = removeRecentFile([
      { path: 'C:/maps/one.json' },
      { path: 'C:/maps/two.json' },
    ], 'C:/maps/one.json');

    expect(entries).toEqual([{ path: 'C:/maps/two.json' }]);
  });
});

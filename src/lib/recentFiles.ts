export type RecentFileEntry = {
  path: string;
};

export const RECENT_FILES_STORAGE_KEY = 'xzy-arbor.recent-files';
export const MAX_RECENT_FILES = 8;

export function loadRecentFiles(): RecentFileEntry[] {
  const storage = getStorage();
  if (!storage) {
    return [];
  }

  try {
    const raw = storage.getItem(RECENT_FILES_STORAGE_KEY);
    if (!raw) {
      return [];
    }

    return sanitizeRecentFiles(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function saveRecentFiles(entries: RecentFileEntry[]): void {
  const storage = getStorage();
  if (!storage) {
    return;
  }

  try {
    storage.setItem(RECENT_FILES_STORAGE_KEY, JSON.stringify(sanitizeRecentFiles(entries)));
  } catch {}
}

export function recordRecentFile(entries: RecentFileEntry[], path: string): RecentFileEntry[] {
  return sanitizeRecentFiles([{ path }, ...entries.filter((entry) => entry.path !== path)]);
}

export function removeRecentFile(entries: RecentFileEntry[], path: string): RecentFileEntry[] {
  return entries.filter((entry) => entry.path !== path);
}

function sanitizeRecentFiles(value: unknown): RecentFileEntry[] {
  if (!Array.isArray(value)) {
    return [];
  }

  const seenPaths = new Set<string>();
  const entries: RecentFileEntry[] = [];

  for (const item of value) {
    if (!isRecentFileEntry(item) || seenPaths.has(item.path)) {
      continue;
    }

    seenPaths.add(item.path);
    entries.push({ path: item.path });

    if (entries.length === MAX_RECENT_FILES) {
      break;
    }
  }

  return entries;
}

function isRecentFileEntry(value: unknown): value is RecentFileEntry {
  return typeof value === 'object'
    && value !== null
    && typeof (value as { path?: unknown }).path === 'string'
    && (value as { path: string }).path.trim().length > 0;
}

function getStorage(): Storage | null {
  if (typeof globalThis.localStorage === 'undefined') {
    return null;
  }

  try {
    return globalThis.localStorage;
  } catch {
    return null;
  }
}

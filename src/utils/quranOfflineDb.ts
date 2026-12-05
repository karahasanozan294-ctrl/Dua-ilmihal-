const DB_NAME = 'mihrab_quran_db';
const DB_VERSION = 2;
const STORE_SURAHS = 'surahs';
const STORE_AUDIO_TRACKS = 'audioTracks';
const STORE_WORD_TIMINGS = 'wordTimings';

export interface StoredAudioTrack {
  key: string; // "<reciterId>/<SSSAAA>"
  reciterId: string;
  surahNumber: number;
  ayahNumber: number;
  data: ArrayBuffer;
  size: number;
  updatedAt: number;
}

export interface OfflineAudioDbStats {
  downloadedSurahs: number[];
  partialSurahs: number[];
  surahTrackCounts: Record<number, number>;
  totalTracks: number;
  reciterBytes: number;
  totalBytesAllReciters: number;
}

let dbPromise: Promise<IDBDatabase | null> | null = null;

function openDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve) => {
    try {
      const request = window.indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_SURAHS)) {
          db.createObjectStore(STORE_SURAHS, { keyPath: 'surahNumber' });
        }
        if (!db.objectStoreNames.contains(STORE_AUDIO_TRACKS)) {
          const audioStore = db.createObjectStore(STORE_AUDIO_TRACKS, {
            keyPath: 'key',
          });
          audioStore.createIndex('byReciter', 'reciterId', { unique: false });
          audioStore.createIndex('byReciterSurah', ['reciterId', 'surahNumber'], {
            unique: false,
          });
        }
        if (!db.objectStoreNames.contains(STORE_WORD_TIMINGS)) {
          db.createObjectStore(STORE_WORD_TIMINGS, { keyPath: 'key' });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });

  return dbPromise;
}

export async function getCachedSurahFromDb<T>(
  surahNumber: number
): Promise<T | null> {
  const db = await openDb();
  if (!db) return null;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_SURAHS, 'readonly');
      const store = tx.objectStore(STORE_SURAHS);
      const req = store.get(surahNumber);
      req.onsuccess = () => {
        const record = req.result as
          | { surahNumber: number; content: T; updatedAt: number }
          | undefined;
        resolve(record?.content ?? null);
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function saveSurahToDb<T>(
  surahNumber: number,
  content: T
): Promise<void> {
  const db = await openDb();
  if (!db) return;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_SURAHS, 'readwrite');
      const store = tx.objectStore(STORE_SURAHS);
      store.put({
        surahNumber,
        content,
        updatedAt: Date.now(),
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function getCachedSurahNumbersFromDb(): Promise<number[]> {
  const db = await openDb();
  if (!db) return [];

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_SURAHS, 'readonly');
      const store = tx.objectStore(STORE_SURAHS);
      const req = store.getAllKeys();
      req.onsuccess = () => {
        const keys = Array.isArray(req.result)
          ? req.result.map((k) => Number(k)).filter((n) => Number.isFinite(n))
          : [];
        resolve(keys);
      };
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });
}

export async function getAllCachedSurahsFromDb<T>(): Promise<T[]> {
  const db = await openDb();
  if (!db) return [];

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_SURAHS, 'readonly');
      const store = tx.objectStore(STORE_SURAHS);
      const req = store.getAll();
      req.onsuccess = () => {
        const records = Array.isArray(req.result)
          ? (req.result as { content: T }[]).map((r) => r.content)
          : [];
        resolve(records);
      };
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });
}

export async function getCachedWordTimingsFromDb<T>(
  cacheKey: string
): Promise<T | null> {
  const db = await openDb();
  if (!db) return null;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_WORD_TIMINGS, 'readonly');
      const store = tx.objectStore(STORE_WORD_TIMINGS);
      const req = store.get(cacheKey);
      req.onsuccess = () => {
        const record = req.result as
          | { key: string; timings: T; updatedAt: number }
          | undefined;
        resolve(record?.timings ?? null);
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function saveWordTimingsToDb<T>(
  cacheKey: string,
  timings: T
): Promise<void> {
  const db = await openDb();
  if (!db) return;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_WORD_TIMINGS, 'readwrite');
      const store = tx.objectStore(STORE_WORD_TIMINGS);
      store.put({
        key: cacheKey,
        timings,
        updatedAt: Date.now(),
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function saveAudioTrackToDb(
  track: Omit<StoredAudioTrack, 'size' | 'updatedAt'>
): Promise<void> {
  const db = await openDb();
  if (!db) return;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_AUDIO_TRACKS, 'readwrite');
      const store = tx.objectStore(STORE_AUDIO_TRACKS);
      store.put({
        ...track,
        size: track.data.byteLength,
        updatedAt: Date.now(),
      } satisfies StoredAudioTrack);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function getAudioTrackFromDb(
  key: string
): Promise<Blob | null> {
  const db = await openDb();
  if (!db) return null;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_AUDIO_TRACKS, 'readonly');
      const store = tx.objectStore(STORE_AUDIO_TRACKS);
      const req = store.get(key);
      req.onsuccess = () => {
        const record = req.result as StoredAudioTrack | undefined;
        if (!record || !record.data) {
          resolve(null);
          return;
        }
        if (record.data instanceof ArrayBuffer) {
          resolve(new Blob([record.data], { type: 'audio/mpeg' }));
        } else {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function hasAudioTrackInDb(key: string): Promise<boolean> {
  const db = await openDb();
  if (!db) return false;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_AUDIO_TRACKS, 'readonly');
      const store = tx.objectStore(STORE_AUDIO_TRACKS);
      const req = store.count(key);
      req.onsuccess = () => resolve((req.result ?? 0) > 0);
      req.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

export async function getAudioTrackKeysForReciterFromDb(
  reciterId: string
): Promise<Set<string>> {
  const db = await openDb();
  if (!db) return new Set();

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_AUDIO_TRACKS, 'readonly');
      const store = tx.objectStore(STORE_AUDIO_TRACKS);
      const idx = store.index('byReciter');
      const req = idx.getAllKeys(IDBKeyRange.only(reciterId));
      req.onsuccess = () => {
        const list = Array.isArray(req.result)
          ? req.result.map((k) => String(k))
          : [];
        resolve(new Set(list));
      };
      req.onerror = () => resolve(new Set());
    } catch {
      resolve(new Set());
    }
  });
}

export async function getOfflineAudioStatsFromDb(
  reciterId: string,
  surahAyahCounts: number[]
): Promise<OfflineAudioDbStats> {
  const db = await openDb();
  const empty: OfflineAudioDbStats = {
    downloadedSurahs: [],
    partialSurahs: [],
    surahTrackCounts: {},
    totalTracks: 0,
    reciterBytes: 0,
    totalBytesAllReciters: 0,
  };
  if (!db) return empty;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_AUDIO_TRACKS, 'readonly');
      const store = tx.objectStore(STORE_AUDIO_TRACKS);
      const req = store.openCursor();

      const surahSetMap = new Map<number, Set<number>>();
      let totalTracks = 0;
      let reciterBytes = 0;
      let totalBytesAllReciters = 0;

      req.onsuccess = () => {
        const cursor = req.result;
        if (cursor) {
          const val = cursor.value as Omit<StoredAudioTrack, 'data'> & {
            data?: ArrayBuffer;
          };
          const bytes = val.size ?? val.data?.byteLength ?? 0;
          totalBytesAllReciters += bytes;
          if (val.reciterId === reciterId) {
            reciterBytes += bytes;
            totalTracks += 1;
            let set = surahSetMap.get(val.surahNumber);
            if (!set) {
              set = new Set<number>();
              surahSetMap.set(val.surahNumber, set);
            }
            set.add(val.ayahNumber);
          }
          cursor.continue();
        } else {
          const downloadedSurahs: number[] = [];
          const partialSurahs: number[] = [];
          const surahTrackCounts: Record<number, number> = {};

          for (let s = 1; s <= surahAyahCounts.length; s++) {
            const expected = surahAyahCounts[s - 1] ?? 0;
            const ayahs = surahSetMap.get(s);
            const count = ayahs?.size ?? 0;
            if (count > 0) {
              surahTrackCounts[s] = count;
              if (expected > 0 && count >= expected) {
                downloadedSurahs.push(s);
              } else {
                partialSurahs.push(s);
              }
            }
          }

          resolve({
            downloadedSurahs,
            partialSurahs,
            surahTrackCounts,
            totalTracks,
            reciterBytes,
            totalBytesAllReciters,
          });
        }
      };

      req.onerror = () => resolve(empty);
    } catch {
      resolve(empty);
    }
  });
}

export async function deleteSurahAudioFromDb(
  reciterId: string,
  surahNumber: number
): Promise<void> {
  const db = await openDb();
  if (!db) return;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_AUDIO_TRACKS, 'readwrite');
      const store = tx.objectStore(STORE_AUDIO_TRACKS);
      const idx = store.index('byReciterSurah');
      const req = idx.openCursor(IDBKeyRange.only([reciterId, surahNumber]));
      req.onsuccess = () => {
        const cursor = req.result;
        if (cursor) {
          cursor.delete();
          cursor.continue();
        }
      };
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function deleteReciterAudioFromDb(
  reciterId: string
): Promise<void> {
  const db = await openDb();
  if (!db) return;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_AUDIO_TRACKS, 'readwrite');
      const store = tx.objectStore(STORE_AUDIO_TRACKS);
      if (reciterId === '__ALL__') {
        store.clear();
      } else {
        const idx = store.index('byReciter');
        const req = idx.openCursor(IDBKeyRange.only(reciterId));
        req.onsuccess = () => {
          const cursor = req.result;
          if (cursor) {
            cursor.delete();
            cursor.continue();
          }
        };
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

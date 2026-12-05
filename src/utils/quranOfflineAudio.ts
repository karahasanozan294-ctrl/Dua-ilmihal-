import {
  fetchChapterWordTimings,
  fetchSurahContent,
  getAudioTrackKey,
  getAyahAudioUrl,
  getBesmeleAudioUrl,
  getReciterById,
  SURAH_CATALOG,
} from '../data/quranCatalog';
import {
  cancelNativeQuranAudioDownload,
  deleteNativeQuranOfflineAudio,
  downloadNativeQuranSurahAudio,
  getNativeQuranOfflineAudioStatus,
  isNativeAndroid,
  subscribeNativeQuranDownloadProgress,
} from './notifications';
import {
  deleteReciterAudioFromDb,
  deleteSurahAudioFromDb,
  getAudioTrackFromDb,
  getAudioTrackKeysForReciterFromDb,
  getOfflineAudioStatsFromDb,
  saveAudioTrackToDb,
} from './quranOfflineDb';

export interface OfflineAudioStatus {
  reciterId: string;
  downloadedSurahs: number[];
  partialSurahs: number[];
  surahTrackCounts: Record<number, number>;
  totalTracks: number;
  reciterBytes: number;
  totalBytesAllReciters: number;
}

export interface PlayableAudioSource {
  src: string;
  isOffline: boolean;
  revoke?: () => void;
}

export interface BatchDownloadProgress {
  currentSurahNumber: number;
  currentSurahName: string;
  completedSurahs: number;
  totalSurahs: number;
  trackDone: number;
  trackTotal: number;
  failedSurahs: number[];
}

const SURAH_AYAH_COUNTS = SURAH_CATALOG.map((s) => s.ayahCount);

export function formatStorageBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 MB';
  const mb = bytes / (1024 * 1024);
  if (mb >= 1024) {
    return `${(mb / 1024).toFixed(2)} GB`;
  }
  if (mb < 0.1) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${mb.toFixed(1)} MB`;
}

export async function resolvePlayableAudioSource(
  reciterId: string,
  surahNumber: number,
  ayahNumber: number
): Promise<PlayableAudioSource> {
  const reciter = getReciterById(reciterId);
  const remoteUrl = getAyahAudioUrl(reciter.id, surahNumber, ayahNumber);
  const key = getAudioTrackKey(reciter.id, surahNumber, ayahNumber);

  try {
    const blob = await getAudioTrackFromDb(key);
    if (blob && blob.size > 512) {
      const objectUrl = URL.createObjectURL(blob);
      return {
        src: objectUrl,
        isOffline: true,
        revoke: () => {
          try {
            URL.revokeObjectURL(objectUrl);
          } catch {
            // Ignore revoke failures
          }
        },
      };
    }
  } catch {
    // Fall back to online URL
  }

  return {
    src: remoteUrl,
    isOffline: false,
  };
}

export async function resolveBesmeleAudioSource(
  reciterId: string
): Promise<PlayableAudioSource> {
  return resolvePlayableAudioSource(reciterId, 1, 1);
}

export async function getOfflineAudioStatus(
  reciterId: string
): Promise<OfflineAudioStatus> {
  const reciter = getReciterById(reciterId);
  if (isNativeAndroid()) {
    const nativeStatus = await getNativeQuranOfflineAudioStatus(
      reciter.id,
      SURAH_AYAH_COUNTS
    );
    return {
      reciterId: reciter.id,
      ...nativeStatus,
    };
  }

  const dbStats = await getOfflineAudioStatsFromDb(
    reciter.id,
    SURAH_AYAH_COUNTS
  );
  return {
    reciterId: reciter.id,
    downloadedSurahs: dbStats.downloadedSurahs,
    partialSurahs: dbStats.partialSurahs,
    surahTrackCounts: dbStats.surahTrackCounts,
    totalTracks: dbStats.totalTracks,
    reciterBytes: dbStats.reciterBytes,
    totalBytesAllReciters: dbStats.totalBytesAllReciters,
  };
}

export async function downloadSurahOfflinePackage(
  reciterId: string,
  surahNumber: number,
  options?: {
    onProgress?: (doneTracks: number, totalTracks: number) => void;
    signal?: AbortSignal;
  }
): Promise<{
  completed: boolean;
  cancelled: boolean;
  doneTracks: number;
  totalTracks: number;
  failedTracks: number;
}> {
  const reciter = getReciterById(reciterId);
  const meta =
    SURAH_CATALOG.find((s) => s.number === surahNumber) ?? SURAH_CATALOG[0];
  const signal = options?.signal;

  // 1. Ensure surah text (Arabic + 4 Turkish meals + Türkçe okunuş) & word timings are cached offline
  try {
    await fetchSurahContent(surahNumber, signal);
  } catch {
    // Keep trying audio even if text fetch transiently failed or was already cached
  }
  fetchChapterWordTimings(reciter.id, surahNumber, signal).catch(() => {});
  if (surahNumber !== 9) {
    fetchChapterWordTimings(reciter.id, 1, signal).catch(() => {});
  }

  if (signal?.aborted) {
    return {
      completed: false,
      cancelled: true,
      doneTracks: 0,
      totalTracks: meta.ayahCount,
      failedTracks: 0,
    };
  }

  // 2. Build track list (Besmele if needed + all ayahs in surah)
  const tracks: {
    surahNumber: number;
    ayahNumber: number;
    cacheKey: string;
    url: string;
  }[] = [];

  if (surahNumber !== 1 && surahNumber !== 9) {
    tracks.push({
      surahNumber: 1,
      ayahNumber: 1,
      cacheKey: getAudioTrackKey(reciter.id, 1, 1),
      url: getBesmeleAudioUrl(reciter.id),
    });
  }

  for (let ayah = 1; ayah <= meta.ayahCount; ayah++) {
    tracks.push({
      surahNumber,
      ayahNumber: ayah,
      cacheKey: getAudioTrackKey(reciter.id, surahNumber, ayah),
      url: getAyahAudioUrl(reciter.id, surahNumber, ayah),
    });
  }

  if (isNativeAndroid()) {
    const onAbort = () => {
      cancelNativeQuranAudioDownload().catch(() => {});
    };
    signal?.addEventListener('abort', onAbort, { once: true });
    const unsub = subscribeNativeQuranDownloadProgress((ev) => {
      if (ev.reciterId === reciter.id && ev.surahNumber === surahNumber) {
        options?.onProgress?.(ev.completedTracks, ev.totalTracks);
      }
    });
    try {
      const res = await downloadNativeQuranSurahAudio({
        reciterId: reciter.id,
        surahNumber,
        tracks: tracks.map((t) => ({ cacheKey: t.cacheKey, url: t.url })),
      });
      return {
        completed: res.completed,
        cancelled: res.cancelled,
        doneTracks: res.completedTracks,
        totalTracks: res.totalTracks,
        failedTracks: res.failedTracks,
      };
    } finally {
      unsub();
      signal?.removeEventListener('abort', onAbort);
    }
  }

  // Web / PWA / Windows Electron: download to IndexedDB
  const existingKeys = await getAudioTrackKeysForReciterFromDb(reciter.id);
  let doneTracks = 0;
  let failedTracks = 0;
  const totalTracks = tracks.length;

  const missingTracks: typeof tracks = [];
  for (const t of tracks) {
    if (existingKeys.has(t.cacheKey)) {
      doneTracks += 1;
    } else {
      missingTracks.push(t);
    }
  }
  options?.onProgress?.(doneTracks, totalTracks);

  const CONCURRENCY = 3;
  for (let i = 0; i < missingTracks.length; i += CONCURRENCY) {
    if (signal?.aborted) {
      return {
        completed: false,
        cancelled: true,
        doneTracks,
        totalTracks,
        failedTracks,
      };
    }
    const batch = missingTracks.slice(i, i + CONCURRENCY);
    await Promise.all(
      batch.map(async (track) => {
        if (signal?.aborted) return;
        try {
          const response = await fetch(track.url, { signal });
          if (!response.ok) {
            failedTracks += 1;
            return;
          }
          const buf = await response.arrayBuffer();
          if (buf.byteLength <= 512) {
            failedTracks += 1;
            return;
          }
          await saveAudioTrackToDb({
            key: track.cacheKey,
            reciterId: reciter.id,
            surahNumber: track.surahNumber,
            ayahNumber: track.ayahNumber,
            data: buf,
          });
          doneTracks += 1;
          options?.onProgress?.(Math.min(totalTracks, doneTracks), totalTracks);
        } catch (err) {
          if ((err as Error).name !== 'AbortError') {
            failedTracks += 1;
          }
        }
      })
    );
  }

  return {
    completed: !signal?.aborted && failedTracks === 0,
    cancelled: Boolean(signal?.aborted),
    doneTracks,
    totalTracks,
    failedTracks,
  };
}

export async function downloadSurahBatchOfflinePackage(
  reciterId: string,
  surahNumbers: number[],
  onProgress: (progress: BatchDownloadProgress) => void,
  signal?: AbortSignal
): Promise<{
  completedSurahs: number;
  cancelled: boolean;
  failedSurahs: number[];
}> {
  const uniqueSurahs = Array.from(
    new Set(surahNumbers.filter((n) => n >= 1 && n <= 114))
  );
  const totalSurahs = uniqueSurahs.length;
  let completedSurahs = 0;
  const failedSurahs: number[] = [];

  for (const surahNum of uniqueSurahs) {
    if (signal?.aborted) {
      return { completedSurahs, cancelled: true, failedSurahs };
    }
    const meta =
      SURAH_CATALOG.find((s) => s.number === surahNum) ?? SURAH_CATALOG[0];
    onProgress({
      currentSurahNumber: surahNum,
      currentSurahName: meta.nameTr,
      completedSurahs,
      totalSurahs,
      trackDone: 0,
      trackTotal: meta.ayahCount,
      failedSurahs: [...failedSurahs],
    });

    const result = await downloadSurahOfflinePackage(reciterId, surahNum, {
      signal,
      onProgress: (doneTracks, totalTracks) => {
        onProgress({
          currentSurahNumber: surahNum,
          currentSurahName: meta.nameTr,
          completedSurahs,
          totalSurahs,
          trackDone: doneTracks,
          trackTotal: totalTracks,
          failedSurahs: [...failedSurahs],
        });
      },
    });

    if (result.cancelled || signal?.aborted) {
      return { completedSurahs, cancelled: true, failedSurahs };
    }

    if (result.completed) {
      completedSurahs += 1;
    } else {
      failedSurahs.push(surahNum);
    }

    onProgress({
      currentSurahNumber: surahNum,
      currentSurahName: meta.nameTr,
      completedSurahs,
      totalSurahs,
      trackDone: result.doneTracks,
      trackTotal: result.totalTracks,
      failedSurahs: [...failedSurahs],
    });
  }

  return {
    completedSurahs,
    cancelled: Boolean(signal?.aborted),
    failedSurahs,
  };
}

export async function deleteSurahOfflineAudio(
  reciterId: string,
  surahNumber: number
): Promise<void> {
  const reciter = getReciterById(reciterId);
  if (isNativeAndroid()) {
    await deleteNativeQuranOfflineAudio(reciter.id, surahNumber);
    return;
  }
  await deleteSurahAudioFromDb(reciter.id, surahNumber);
}

export async function deleteReciterOfflineAudio(
  reciterId: string
): Promise<void> {
  const target = reciterId === '__ALL__' ? '__ALL__' : getReciterById(reciterId).id;
  if (isNativeAndroid()) {
    await deleteNativeQuranOfflineAudio(target);
    return;
  }
  await deleteReciterAudioFromDb(target);
}

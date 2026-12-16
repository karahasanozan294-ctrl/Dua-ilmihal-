import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  GraduationCap,
  HardDriveDownload,
  Headphones,
  Heart,
  Loader2,
  Pause,
  Play,
  Repeat,
  Search,
  SkipBack,
  SkipForward,
  Square,
  StickyNote,
  Trash2,
  Volume2,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { normalizeTurkish } from '../data/cities';
import {
  ArabicWordToken,
  BESMELE_ARABIC,
  ChapterWordTimings,
  ESSENTIAL_OFFLINE_SURAH_NUMBERS,
  estimateWordWeights,
  FEATURED_PASSAGES,
  fetchChapterWordTimings,
  fetchSurahContent,
  fetchSurahTranslationEdition,
  getAudioTrackKey,
  getAyahAudioUrl,
  getAyahMealText,
  getBesmeleAudioUrl,
  getBesmeleTranslation,
  getOfflineCachedSurahNumbers,
  getReciterById,
  getRevelationLabel,
  getSurahsForJuz,
  JUZ_CATALOG,
  MEAL_OPTIONS,
  MealSourceId,
  precacheAllSurahs,
  QURAN_RECITERS,
  QuranSearchMatch,
  SAJDA_AYAH_LIST,
  searchQuranText,
  SURAH_CATALOG,
  SurahContent,
  tokenizeArabicAyah,
  WordTimingSegment,
} from '../data/quranCatalog';
import { useLanguage } from '../i18n/LanguageContext';
import {
  getLocalizedFeaturedPassage,
  getLocalizedReciter,
  getLocalizedSurahName,
} from '../i18n/quranCatalogI18n';
import {
  cancelNativeQuranAudioDownload,
  controlNativeQuran,
  isNativeAndroid,
  startNativeQuranQueue,
  stopNativeQuranPlayback,
  subscribeNativeQuranPlaybackState,
  updateNativeQuranConfig,
} from '../utils/notifications';
import {
  BatchDownloadProgress,
  deleteReciterOfflineAudio,
  deleteSurahOfflineAudio,
  downloadSurahBatchOfflinePackage,
  formatStorageBytes,
  getOfflineAudioStatus,
  OfflineAudioStatus,
  resolveBesmeleAudioSource,
  resolvePlayableAudioSource,
} from '../utils/quranOfflineAudio';
import { resolveAyahTurkishReading } from '../utils/turkishTranslit';
import { unlockSharedPrayerAudio } from '../utils/unlockedAudio';
import {
  MushafAyahMedallion,
  MushafCornerSpandrel,
  MushafPageFooter,
  MushafSurahSerlevha,
} from './MushafOrnaments';

type DisplayMode = 'both' | 'mushaf' | 'turkish' | 'arabic';
type MushafViewMode = 'paged' | 'scroll';
type SidebarTab = 'surah' | 'juz' | 'search' | 'saved';
type RevelationFilter = 'all' | 'Mekke' | 'Medine';
type JuzSubTab = 'juz' | 'featured' | 'sajda';
type PlayingTarget = 'besmele' | number | null;
type PlaybackSpeed = 0.75 | 1 | 1.25 | 1.5;
type RepeatMode = 'off' | 'ayah-3' | 'ayah-5' | 'ayah-inf' | 'range';

interface QuranBookmark {
  surahNumber: number;
  ayahNumber: number;
  surahName: string;
}

interface QuranFavorite {
  id: string;
  surahNumber: number;
  ayahNumber: number;
  surahName: string;
  previewText: string;
  createdAt: number;
}

interface QuranReaderProps {
  onOpenTefsir?: (surahNumber: number) => void;
  onOpenLearningStudio?: () => void;
  initialSurah?: number;
}

const ARABIC_SCALE_CLASSES = [
  'text-xl leading-[2.0]',
  'text-2xl leading-[2.05]',
  'text-[1.75rem] leading-[2.1]',
  'text-3xl leading-[2.15]',
  'text-4xl leading-[2.2]',
] as const;

const MUSHAF_SCALE_CLASSES = [
  'text-[1.3rem] leading-[2.5]',
  'text-[1.55rem] leading-[2.55]',
  'text-[1.8rem] leading-[2.6]',
  'text-[2.05rem] leading-[2.68]',
  'text-[2.3rem] leading-[2.75]',
] as const;

const TURKISH_SCALE_CLASSES = [
  'text-sm leading-relaxed',
  'text-[15px] leading-relaxed',
  'text-base leading-relaxed',
  'text-lg leading-relaxed',
  'text-xl leading-relaxed',
] as const;

const TRANSLIT_SCALE_CLASSES = [
  'text-xs leading-relaxed',
  'text-[13px] leading-relaxed',
  'text-sm leading-relaxed',
  'text-base leading-relaxed',
  'text-lg leading-relaxed',
] as const;

interface TrackedArabicLineProps {
  tokens: ArabicWordToken[];
  activeWordIndex: number | null;
  isPlayingLine: boolean;
  scaleIndex: number;
  ayahNumber?: number;
  centered?: boolean;
  variant?: 'default' | 'mushaf';
}

function TrackedArabicLine({
  tokens,
  activeWordIndex,
  isPlayingLine,
  scaleIndex,
  ayahNumber,
  centered = false,
  variant = 'default',
}: TrackedArabicLineProps) {
  const isMushaf = variant === 'mushaf';
  const sizeClass = isMushaf
    ? (MUSHAF_SCALE_CLASSES[scaleIndex] ?? MUSHAF_SCALE_CLASSES[2])
    : (ARABIC_SCALE_CLASSES[scaleIndex] ?? ARABIC_SCALE_CLASSES[2]);

  return (
    <div
      dir="rtl"
      lang="ar"
      className={`${isMushaf ? 'font-mushaf text-[var(--mushaf-ink)]' : 'font-mushaf text-ink'} ${sizeClass} flex flex-wrap items-start gap-x-2.5 gap-y-1.5 ${
        centered ? 'justify-center text-center' : 'justify-start text-right'
      }`}
    >
      {tokens.map((token, idx) => {
        const isWordActive =
          isPlayingLine &&
          token.wordIndex !== null &&
          activeWordIndex === token.wordIndex;

        return (
          <span
            key={`${idx}-${token.text}`}
            className="inline-flex flex-col items-center"
          >
            <span
              className={
                isWordActive
                  ? isMushaf
                    ? 'mushaf-gold-text rounded-md bg-[var(--mushaf-gold-tint)] px-1.5 -mx-1.5 transition-colors duration-100'
                    : 'text-accent-text rounded-md bg-accent/15 px-1.5 -mx-1.5 transition-colors duration-100'
                  : token.wordIndex === null
                    ? 'text-ink-muted'
                    : 'transition-colors duration-100'
              }
            >
              {token.text}
            </span>
            <span
              aria-hidden="true"
              className={`flex h-3.5 items-center justify-center transition-opacity duration-100 ${
                isWordActive ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <svg
                viewBox="0 0 12 10"
                className={`h-2.5 w-2.5 ${isMushaf ? 'mushaf-gold-text' : 'text-accent-text'}`}
                fill="currentColor"
              >
                <path d="M6 1L11 9H1L6 1Z" />
              </svg>
            </span>
          </span>
        );
      })}
      {ayahNumber !== undefined && (
        <span className="inline-flex flex-col items-center self-start font-mono-tabular text-sm text-accent-text pt-2 mx-0.5">
          <span>﴿{ayahNumber}﴾</span>
        </span>
      )}
    </div>
  );
}

function computeActiveWordIndex(
  currentTime: number,
  duration: number,
  wordCount: number,
  weights: number[],
  segments?: WordTimingSegment[]
): number | null {
  if (!Number.isFinite(duration) || duration <= 0 || wordCount <= 0) {
    return null;
  }

  const ratio = Math.min(0.9999, Math.max(0, currentTime / duration));

  if (segments && segments.length > 0) {
    let matchedSeg = segments[0];
    for (let i = segments.length - 1; i >= 0; i--) {
      if (ratio >= segments[i][1]) {
        matchedSeg = segments[i];
        break;
      }
    }
    const maxSegWordIdx = Math.max(...segments.map((s) => s[0]));
    const segWordCount = maxSegWordIdx + 1;
    if (segWordCount === wordCount) {
      return Math.min(wordCount - 1, Math.max(0, matchedSeg[0]));
    }
    return Math.min(
      wordCount - 1,
      Math.max(
        0,
        Math.floor((matchedSeg[0] / Math.max(1, segWordCount)) * wordCount)
      )
    );
  }

  if (weights.length === 0) return 0;
  const adjusted = Math.min(0.9999, Math.max(0, (ratio - 0.025) / 0.94));
  for (let i = 0; i < weights.length; i++) {
    if (adjusted <= weights[i]) return i;
  }
  return wordCount - 1;
}

export function QuranReader({
  onOpenTefsir,
  onOpenLearningStudio,
  initialSurah,
}: QuranReaderProps) {
  const { lang, meta: langMeta, dict, t } = useLanguage();
  const [selectedSurah, setSelectedSurah] = useState<number>(() => {
    if (initialSurah && initialSurah >= 1 && initialSurah <= 114) {
      return initialSurah;
    }
    try {
      const saved = window.localStorage.getItem('mihrab_quran_surah');
      const num = saved ? Number(saved) : 1;
      return num >= 1 && num <= 114 ? num : 1;
    } catch {
      return 1;
    }
  });

  useEffect(() => {
    if (initialSurah && initialSurah >= 1 && initialSurah <= 114) {
      setSelectedSurah(initialSurah);
    }
  }, [initialSurah]);

  const [selectedReciterId, setSelectedReciterId] = useState<string>(() => {
    try {
      const saved = window.localStorage.getItem('mihrab_quran_reciter');
      return saved ? getReciterById(saved).id : 'alafasy';
    } catch {
      return 'alafasy';
    }
  });

  const [bookmark, setBookmark] = useState<QuranBookmark | null>(() => {
    try {
      const raw = window.localStorage.getItem('mihrab_quran_bookmark');
      return raw ? (JSON.parse(raw) as QuranBookmark) : null;
    } catch {
      return null;
    }
  });

  const [favorites, setFavorites] = useState<QuranFavorite[]>(() => {
    try {
      const raw = window.localStorage.getItem('mihrab_quran_favorites');
      return raw ? (JSON.parse(raw) as QuranFavorite[]) : [];
    } catch {
      return [];
    }
  });

  const [ayahNotes, setAyahNotes] = useState<Record<string, string>>(() => {
    try {
      const raw = window.localStorage.getItem('mihrab_quran_notes');
      return raw ? (JSON.parse(raw) as Record<string, string>) : {};
    } catch {
      return {};
    }
  });

  const [completedSurahs, setCompletedSurahs] = useState<number[]>(() => {
    try {
      const raw = window.localStorage.getItem('mihrab_quran_hatim');
      return raw ? (JSON.parse(raw) as number[]) : [];
    } catch {
      return [];
    }
  });

  // Navigation & Reading Preferences
  const [sidebarTab, setSidebarTab] = useState<SidebarTab>('surah');
  const [revelationFilter, setRevelationFilter] =
    useState<RevelationFilter>('all');
  const [juzSubTab, setJuzSubTab] = useState<JuzSubTab>('juz');
  const [surahSearch, setSurahSearch] = useState('');
  const [mobileListOpen, setMobileListOpen] = useState(false);

  const [displayMode, setDisplayMode] = useState<DisplayMode>('both');
  const [mealSource, setMealSource] = useState<MealSourceId | 'localized'>(
    () => (lang !== 'tr' ? 'localized' : 'diyanet')
  );
  const [localizedMeals, setLocalizedMeals] = useState<Record<number, string> | null>(null);
  const [compareMealSource, setCompareMealSource] = useState<
    MealSourceId | 'none'
  >('none');
  const [showTransliteration, setShowTransliteration] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem('mihrab_quran_translit');
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });
  const [tapToRecite, setTapToRecite] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem('mihrab_quran_tap_recite');
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });
  const [scaleIndex, setScaleIndex] = useState<number>(2);

  useEffect(() => {
    if (lang === 'tr') {
      setMealSource((prev) => (prev === 'localized' ? 'diyanet' : prev));
      setLocalizedMeals(null);
    } else {
      setMealSource('localized');
    }
  }, [lang]);

  // Quick Jump & Highlight
  const [jumpAyahInput, setJumpAyahInput] = useState('');
  const [highlightedAyah, setHighlightedAyah] = useState<number | null>(null);
  const [selectedMushafAyah, setSelectedMushafAyah] = useState<number>(1);
  const [mushafViewMode, setMushafViewMode] = useState<MushafViewMode>('paged');
  const [mushafPageIdx, setMushafPageIdx] = useState<number>(0);
  const [editingNoteAyah, setEditingNoteAyah] = useState<number | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  // Full-Quran Text Search
  const [fullSearchQuery, setFullSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<QuranSearchMatch[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  // Offline Precache Progress (Text & Audio)
  const [cachedSurahCount, setCachedSurahCount] = useState<number>(6);
  const [isPrecaching, setIsPrecaching] = useState(false);
  const precacheAbortRef = useRef<AbortController | null>(null);

  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [offlineAudioStatus, setOfflineAudioStatus] =
    useState<OfflineAudioStatus | null>(null);
  const [isAudioManagerOpen, setIsAudioManagerOpen] = useState(false);
  const [selectedDownloadJuz, setSelectedDownloadJuz] = useState<number>(30);
  const [isDownloadingAudio, setIsDownloadingAudio] = useState(false);
  const [audioDownloadProgress, setAudioDownloadProgress] =
    useState<BatchDownloadProgress | null>(null);
  const [audioDownloadError, setAudioDownloadError] = useState<string | null>(
    null
  );
  const [confirmDeleteReciter, setConfirmDeleteReciter] = useState(false);
  const audioDownloadAbortRef = useRef<AbortController | null>(null);

  // Surah Data & Audio
  const [surahData, setSurahData] = useState<SurahContent | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [chapterTimings, setChapterTimings] = useState<ChapterWordTimings>({});
  const [besmeleTimings, setBesmeleTimings] = useState<WordTimingSegment[]>([]);

  const [copiedAyah, setCopiedAyah] = useState<number | null>(null);
  const [playingTarget, setPlayingTarget] = useState<PlayingTarget>(null);
  const [playbackSource, setPlaybackSource] = useState<
    'offline' | 'online' | null
  >(null);
  const [isPaused, setIsPaused] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [activeWordIndex, setActiveWordIndex] = useState<number | null>(null);
  const [audioError, setAudioError] = useState<string | null>(null);

  const [playbackSpeed, setPlaybackSpeed] = useState<PlaybackSpeed>(1);
  const [autoContinue, setAutoContinue] = useState<boolean>(true);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('off');
  const [repeatStartAyah, setRepeatStartAyah] = useState<number>(1);
  const [repeatEndAyah, setRepeatEndAyah] = useState<number>(7);
  const [repeatIteration, setRepeatIteration] = useState<number>(1);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const activeObjectUrlRevokeRef = useRef<(() => void) | null>(null);
  const rafRef = useRef<number | null>(null);
  const playSessionRef = useRef<number>(0);

  const surahDataRef = useRef<SurahContent | null>(null);
  surahDataRef.current = surahData;

  const selectedSurahRef = useRef<number>(selectedSurah);
  selectedSurahRef.current = selectedSurah;

  const selectedReciterRef = useRef<string>(selectedReciterId);
  selectedReciterRef.current = selectedReciterId;

  const autoContinueRef = useRef<boolean>(autoContinue);
  autoContinueRef.current = autoContinue;

  const playbackSpeedRef = useRef<PlaybackSpeed>(playbackSpeed);
  playbackSpeedRef.current = playbackSpeed;

  const repeatModeRef = useRef<RepeatMode>(repeatMode);
  repeatModeRef.current = repeatMode;

  const repeatRangeRef = useRef<{ start: number; end: number }>({
    start: repeatStartAyah,
    end: repeatEndAyah,
  });
  repeatRangeRef.current = { start: repeatStartAyah, end: repeatEndAyah };

  const repeatCountRef = useRef<number>(1);

  const chapterTimingsRef = useRef<ChapterWordTimings>(chapterTimings);
  chapterTimingsRef.current = chapterTimings;

  const besmeleTimingsRef = useRef<WordTimingSegment[]>(besmeleTimings);
  besmeleTimingsRef.current = besmeleTimings;

  const besmeleContainerRef = useRef<HTMLDivElement | null>(null);
  const ayahRefs = useRef<Record<number, HTMLElement | null>>({});
  const activeMushafWordRef = useRef<HTMLSpanElement | null>(null);
  const pendingScrollTargetRef = useRef<{
    surah: number;
    ayah: number;
  } | null>(null);

  const besmeleTokens = useMemo(() => tokenizeArabicAyah(BESMELE_ARABIC), []);
  const besmeleWeights = useMemo(
    () => estimateWordWeights(besmeleTokens),
    [besmeleTokens]
  );

  const tokenizedAyahs = useMemo(() => {
    const map = new Map<
      number,
      { tokens: ArabicWordToken[]; weights: number[]; wordCount: number }
    >();
    if (!surahData) return map;
    for (const ayah of surahData.ayahs) {
      const tokens = tokenizeArabicAyah(ayah.arabic);
      const weights = estimateWordWeights(tokens);
      const wordCount = tokens.filter((t) => t.wordIndex !== null).length;
      map.set(ayah.numberInSurah, { tokens, weights, wordCount });
    }
    return map;
  }, [surahData]);

  const tokenizedAyahsRef = useRef(tokenizedAyahs);
  tokenizedAyahsRef.current = tokenizedAyahs;

  const currentMeta =
    SURAH_CATALOG.find((s) => s.number === selectedSurah) ?? SURAH_CATALOG[0];
  const currentSurahName = getLocalizedSurahName(
    currentMeta.number,
    currentMeta.nameTr,
    currentMeta.nameAr,
    lang
  );
  const activeReciter = getReciterById(selectedReciterId);
  const activeReciterLoc = getLocalizedReciter(activeReciter, lang);

  // Group ayahs by Mushaf page for Mushaf view
  const mushafPages = useMemo(() => {
    if (!surahData) return [];
    const groups: {
      pageNumber: number | null;
      juzNumber: number | null;
      ayahs: typeof surahData.ayahs;
    }[] = [];
    for (const ayah of surahData.ayahs) {
      const pNum = ayah.page ?? null;
      const last = groups[groups.length - 1];
      if (!last || last.pageNumber !== pNum) {
        groups.push({
          pageNumber: pNum,
          juzNumber: ayah.juz ?? null,
          ayahs: [ayah],
        });
      } else {
        last.ayahs.push(ayah);
      }
    }
    return groups;
  }, [surahData]);

  const activeMushafAyahObj = useMemo(() => {
    if (!surahData) return null;
    const targetNum =
      typeof playingTarget === 'number' ? playingTarget : selectedMushafAyah;
    return (
      surahData.ayahs.find((a) => a.numberInSurah === targetNum) ??
      surahData.ayahs[0] ??
      null
    );
  }, [surahData, playingTarget, selectedMushafAyah]);

  useEffect(() => {
    setRepeatStartAyah(1);
    setRepeatEndAyah(Math.min(7, currentMeta.ayahCount));
    setSelectedMushafAyah(1);
    setMushafPageIdx(0);
    setEditingNoteAyah(null);
  }, [selectedSurah, currentMeta.ayahCount]);

  // Refresh offline cached counts & connectivity
  const refreshOfflineCount = useCallback(() => {
    getOfflineCachedSurahNumbers()
      .then((keys) => setCachedSurahCount(keys.length))
      .catch(() => {});
  }, []);

  const refreshAudioOfflineStatus = useCallback((reciterId: string) => {
    getOfflineAudioStatus(reciterId)
      .then((status) => setOfflineAudioStatus(status))
      .catch(() => {});
  }, []);

  useEffect(() => {
    refreshOfflineCount();
  }, [refreshOfflineCount, surahData]);

  useEffect(() => {
    setConfirmDeleteReciter(false);
    refreshAudioOfflineStatus(selectedReciterId);
  }, [selectedReciterId, refreshAudioOfflineStatus]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Persistence effects
  useEffect(() => {
    try {
      window.localStorage.setItem('mihrab_quran_surah', String(selectedSurah));
    } catch {
      // Ignore storage errors
    }
  }, [selectedSurah]);

  useEffect(() => {
    try {
      window.localStorage.setItem('mihrab_quran_reciter', selectedReciterId);
    } catch {
      // Ignore storage errors
    }
  }, [selectedReciterId]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        'mihrab_quran_favorites',
        JSON.stringify(favorites)
      );
    } catch {
      // Ignore storage errors
    }
  }, [favorites]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        'mihrab_quran_notes',
        JSON.stringify(ayahNotes)
      );
    } catch {
      // Ignore storage errors
    }
  }, [ayahNotes]);

  useEffect(() => {
    try {
      window.localStorage.setItem('mihrab_quran_hatim', JSON.stringify(completedSurahs));
      window.localStorage.setItem('mihrab_quran_translit', String(showTransliteration));
      window.localStorage.setItem('mihrab_quran_tap_recite', String(tapToRecite));
    } catch {
      // Ignore storage errors
    }
  }, [completedSurahs, showTransliteration, tapToRecite]);

  const stopTrackingLoop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const ensureAudioElement = useCallback((): HTMLAudioElement => {
    if (!audioRef.current) {
      const audio = new Audio();
      audio.preload = 'auto';
      audio.setAttribute('playsinline', '');
      audioRef.current = audio;
    }
    return audioRef.current;
  }, []);

  const nativeTimingRef = useRef<{
    target: PlayingTarget;
    isPlaying: boolean;
    currentTimeSec: number;
    durationSec: number;
    updatedAtMs: number;
  }>({
    target: null,
    isPlaying: false,
    currentTimeSec: 0,
    durationSec: 0,
    updatedAtMs: 0,
  });

  const startNativeTrackingLoop = useCallback(() => {
    stopTrackingLoop();
    let lastIdx: number | null = null;

    const tick = () => {
      const snap = nativeTimingRef.current;
      if (!snap.isPlaying || snap.target === null) return;
      if (snap.durationSec > 0) {
        const elapsed =
          snap.currentTimeSec +
          ((performance.now() - snap.updatedAtMs) / 1000) *
            playbackSpeedRef.current;
        const clampedPos = Math.min(snap.durationSec, Math.max(0, elapsed));
        let nextIdx: number | null = null;
        if (snap.target === 'besmele') {
          nextIdx = computeActiveWordIndex(
            clampedPos,
            snap.durationSec,
            besmeleWeights.length,
            besmeleWeights,
            besmeleTimingsRef.current
          );
        } else {
          const meta = tokenizedAyahsRef.current.get(snap.target);
          if (meta) {
            nextIdx = computeActiveWordIndex(
              clampedPos,
              snap.durationSec,
              meta.wordCount,
              meta.weights,
              chapterTimingsRef.current[snap.target]
            );
          }
        }
        if (nextIdx !== lastIdx) {
          lastIdx = nextIdx;
          setActiveWordIndex(nextIdx);
        }
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [besmeleWeights, stopTrackingLoop]);

  const stopAudio = useCallback(() => {
    playSessionRef.current += 1;
    stopTrackingLoop();
    nativeTimingRef.current = {
      target: null,
      isPlaying: false,
      currentTimeSec: 0,
      durationSec: 0,
      updatedAtMs: 0,
    };
    if (isNativeAndroid()) {
      stopNativeQuranPlayback();
    }
    if (audioRef.current) {
      const audio = audioRef.current;
      audio.onwaiting = null;
      audio.onplaying = null;
      audio.oncanplay = null;
      audio.onplay = null;
      audio.onpause = null;
      audio.onloadedmetadata = null;
      audio.onended = null;
      audio.onerror = null;
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    }
    if (activeObjectUrlRevokeRef.current) {
      activeObjectUrlRevokeRef.current();
      activeObjectUrlRevokeRef.current = null;
    }
    repeatCountRef.current = 1;
    setRepeatIteration(1);
    setPlayingTarget(null);
    setPlaybackSource(null);
    setIsPaused(false);
    setIsBuffering(false);
    setActiveWordIndex(null);
    setAudioError(null);
  }, [stopTrackingLoop]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackSpeed;
    }
  }, [playbackSpeed]);

  useEffect(() => {
    if (!isNativeAndroid() || playingTarget === null) return;
    const hasBesmele = selectedSurah !== 1 && selectedSurah !== 9;
    const offset = hasBesmele ? 1 : 0;
    const startId = Math.min(repeatStartAyah, repeatEndAyah);
    const endId = Math.max(repeatStartAyah, repeatEndAyah);
    updateNativeQuranConfig({
      autoContinue,
      repeatMode,
      repeatStartIndex: Math.max(0, offset + startId - 1),
      repeatEndIndex: Math.max(0, offset + endId - 1),
      playbackSpeed,
    });
  }, [
    playingTarget,
    selectedSurah,
    autoContinue,
    repeatMode,
    repeatStartAyah,
    repeatEndAyah,
    playbackSpeed,
  ]);

  // Fetch Surah text
  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setLoadError(null);
    stopAudio();

    fetchSurahContent(selectedSurah, controller.signal)
      .then((content) => {
        setSurahData(content);
        setIsLoading(false);
      })
      .catch((err) => {
        if ((err as Error).name === 'AbortError') return;
        setLoadError(dict.quran.loadError);
        setIsLoading(false);
      });

    return () => {
      controller.abort();
    };
  }, [selectedSurah, stopAudio, dict.quran.loadError]);

  // Fetch localized Quran edition when app language is not Turkish
  useEffect(() => {
    if (lang === 'tr') {
      setLocalizedMeals(null);
      return;
    }
    const controller = new AbortController();
    fetchSurahTranslationEdition(
      selectedSurah,
      langMeta.quranEdition,
      controller.signal
    )
      .then((map) => setLocalizedMeals(map))
      .catch(() => {
        if (!controller.signal.aborted) setLocalizedMeals(null);
      });
    return () => controller.abort();
  }, [lang, langMeta.quranEdition, selectedSurah]);

  // Scroll to pending ayah target once surahData finishes rendering
  useEffect(() => {
    const pending = pendingScrollTargetRef.current;
    if (!pending || !surahData || surahData.meta.number !== pending.surah) {
      return;
    }
    const targetAyah = Math.max(
      1,
      Math.min(surahData.meta.ayahCount, pending.ayah)
    );
    pendingScrollTargetRef.current = null;
    setSelectedMushafAyah(targetAyah);

    const targetPageIdx = mushafPages.findIndex((g) =>
      g.ayahs.some((a) => a.numberInSurah === targetAyah)
    );
    if (targetPageIdx >= 0) {
      setMushafPageIdx(targetPageIdx);
    }

    const timer = window.setTimeout(() => {
      const node = ayahRefs.current[targetAyah];
      if (node) {
        node.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      setHighlightedAyah(targetAyah);
      window.setTimeout(() => {
        setHighlightedAyah((prev) => (prev === targetAyah ? null : prev));
      }, 3200);
    }, 100);

    return () => window.clearTimeout(timer);
  }, [surahData, mushafPages]);

  const navigateToSurahAyah = useCallback(
    (surahNumber: number, ayahNumber: number) => {
      setMobileListOpen(false);
      if (surahNumber === selectedSurah && surahData) {
        const clamped = Math.max(
          1,
          Math.min(surahData.meta.ayahCount, ayahNumber)
        );
        setSelectedMushafAyah(clamped);
        const targetPageIdx = mushafPages.findIndex((g) =>
          g.ayahs.some((a) => a.numberInSurah === clamped)
        );
        if (targetPageIdx >= 0) {
          setMushafPageIdx(targetPageIdx);
        }
        window.setTimeout(() => {
          const node = ayahRefs.current[clamped];
          if (node) {
            node.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }, 60);
        setHighlightedAyah(clamped);
        window.setTimeout(() => {
          setHighlightedAyah((prev) => (prev === clamped ? null : prev));
        }, 3200);
      } else {
        pendingScrollTargetRef.current = {
          surah: surahNumber,
          ayah: ayahNumber,
        };
        setSelectedSurah(surahNumber);
      }
    },
    [selectedSurah, surahData, mushafPages]
  );

  // Fetch word-level timings
  useEffect(() => {
    const controller = new AbortController();
    setChapterTimings({});
    setBesmeleTimings([]);

    fetchChapterWordTimings(selectedReciterId, selectedSurah, controller.signal)
      .then((timings) => setChapterTimings(timings))
      .catch(() => {});

    if (selectedSurah !== 9) {
      fetchChapterWordTimings(selectedReciterId, 1, controller.signal)
        .then((timings) => {
          if (timings[1]) setBesmeleTimings(timings[1]);
        })
        .catch(() => {});
    }

    return () => {
      controller.abort();
    };
  }, [selectedReciterId, selectedSurah]);

  useEffect(() => {
    return () => {
      stopTrackingLoop();
      if (audioRef.current) {
        const audio = audioRef.current;
        audio.onwaiting = null;
        audio.onplaying = null;
        audio.oncanplay = null;
        audio.onplay = null;
        audio.onpause = null;
        audio.onloadedmetadata = null;
        audio.onended = null;
        audio.onerror = null;
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
        audioRef.current = null;
      }
      stopNativeQuranPlayback();
      if (activeObjectUrlRevokeRef.current) {
        activeObjectUrlRevokeRef.current();
        activeObjectUrlRevokeRef.current = null;
      }
      if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
        try {
          navigator.mediaSession.metadata = null;
          navigator.mediaSession.playbackState = 'none';
        } catch {
          // Ignore MediaSession cleanup errors
        }
      }
      precacheAbortRef.current?.abort();
      audioDownloadAbortRef.current?.abort();
    };
  }, [stopTrackingLoop]);

  // Smooth auto-scroll & auto-page-flip when active ayah changes
  useEffect(() => {
    if (playingTarget === null) return;
    if (playingTarget === 'besmele') {
      setMushafPageIdx(0);
    } else if (typeof playingTarget === 'number') {
      setSelectedMushafAyah(playingTarget);
      const targetPageIdx = mushafPages.findIndex((g) =>
        g.ayahs.some((a) => a.numberInSurah === playingTarget)
      );
      if (targetPageIdx >= 0) {
        setMushafPageIdx((prev) =>
          prev === targetPageIdx ? prev : targetPageIdx
        );
      }
    }
    const timer = window.setTimeout(() => {
      const node =
        playingTarget === 'besmele'
          ? besmeleContainerRef.current
          : ayahRefs.current[playingTarget];
      if (node) {
        node.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 60);
    return () => window.clearTimeout(timer);
  }, [playingTarget, mushafPages]);

  // Smooth auto-follow active word in long Mushaf ayahs
  useEffect(() => {
    if (
      displayMode !== 'mushaf' ||
      typeof playingTarget !== 'number' ||
      activeWordIndex === null
    ) {
      return;
    }
    const wordEl = activeMushafWordRef.current;
    if (!wordEl) return;
    const rect = wordEl.getBoundingClientRect();
    if (rect.top < 110 || rect.bottom > window.innerHeight - 130) {
      wordEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [displayMode, playingTarget, activeWordIndex]);

  const startTrackingLoop = useCallback(
    (
      audio: HTMLAudioElement,
      target: Exclude<PlayingTarget, null>,
      sessionId: number
    ) => {
      stopTrackingLoop();
      let lastIdx: number | null = null;

      const tick = () => {
        if (playSessionRef.current !== sessionId) return;
        if (!audio.paused && audio.duration > 0) {
          let nextIdx: number | null = null;
          if (target === 'besmele') {
            nextIdx = computeActiveWordIndex(
              audio.currentTime,
              audio.duration,
              besmeleWeights.length,
              besmeleWeights,
              besmeleTimingsRef.current
            );
          } else {
            const meta = tokenizedAyahsRef.current.get(target);
            if (meta) {
              nextIdx = computeActiveWordIndex(
                audio.currentTime,
                audio.duration,
                meta.wordCount,
                meta.weights,
                chapterTimingsRef.current[target]
              );
            }
          }
          if (nextIdx !== lastIdx) {
            lastIdx = nextIdx;
            setActiveWordIndex(nextIdx);
          }
        }
        rafRef.current = requestAnimationFrame(tick);
      };

      rafRef.current = requestAnimationFrame(tick);
    },
    [besmeleWeights, stopTrackingLoop]
  );

  const playTarget = useCallback(
    (
      target: Exclude<PlayingTarget, null>,
      options?: {
        reciterId?: string;
        autoAdvanceOverride?: boolean;
        preserveRepeatCount?: boolean;
      }
    ) => {
      // Unlock mobile audio synchronously within click/tap gesture
      unlockSharedPrayerAudio();
      const reciterId = options?.reciterId ?? selectedReciterRef.current;
      const surahNum = selectedSurahRef.current;

      const effectiveTarget: Exclude<PlayingTarget, null> =
        target === 'besmele' && (surahNum === 9 || surahNum === 1) ? 1 : target;

      if (!options?.preserveRepeatCount) {
        repeatCountRef.current = 1;
        setRepeatIteration(1);
      }

      if (isNativeAndroid()) {
        const sMeta =
          SURAH_CATALOG.find((s) => s.number === surahNum) ?? SURAH_CATALOG[0];
        const sLocalizedName = getLocalizedSurahName(
          sMeta.number,
          sMeta.nameTr,
          sMeta.nameAr,
          lang
        );
        const reciter = getReciterById(reciterId);
        const reciterLoc = getLocalizedReciter(reciter, lang);
        const tracks: {
          id: string;
          title: string;
          url: string;
          cacheKey: string;
        }[] = [];
        if (surahNum !== 1 && surahNum !== 9) {
          tracks.push({
            id: 'besmele',
            title: `${sLocalizedName} ${dict.quran.surahWord} · ${dict.quran.besmeleWord}`,
            url: getBesmeleAudioUrl(reciterId),
            cacheKey: getAudioTrackKey(reciterId, 1, 1),
          });
        }
        const totalAyahs = surahDataRef.current?.ayahs.length ?? sMeta.ayahCount;
        for (let i = 1; i <= totalAyahs; i++) {
          tracks.push({
            id: String(i),
            title: t('quran.surahAyahTitle', {
              surah: sLocalizedName,
              ayah: i,
            }),
            url: getAyahAudioUrl(reciterId, surahNum, i),
            cacheKey: getAudioTrackKey(reciterId, surahNum, i),
          });
        }
        const targetId =
          effectiveTarget === 'besmele' ? 'besmele' : String(effectiveTarget);
        const startIndex = Math.max(
          0,
          tracks.findIndex((t) => t.id === targetId)
        );
        const rStart = Math.min(
          repeatRangeRef.current.start,
          repeatRangeRef.current.end
        );
        const rEnd = Math.max(
          repeatRangeRef.current.start,
          repeatRangeRef.current.end
        );
        const repeatStartIndex = Math.max(
          0,
          tracks.findIndex((t) => t.id === String(rStart))
        );
        const repeatEndIndex = Math.max(
          0,
          tracks.findIndex((t) => t.id === String(rEnd))
        );

        setAudioError(null);
        setPlayingTarget(effectiveTarget);
        setIsPaused(false);
        setIsBuffering(true);
        setActiveWordIndex(0);

        startNativeQuranQueue({
          tracks,
          startIndex,
          artist: reciterLoc.name,
          album: dict.app.name,
          autoContinue: options?.autoAdvanceOverride ?? autoContinueRef.current,
          repeatMode: repeatModeRef.current,
          repeatStartIndex,
          repeatEndIndex,
          playbackSpeed: playbackSpeedRef.current,
        }).then((started) => {
          if (!started) {
            setPlayingTarget(null);
            setPlaybackSource(null);
            setIsPaused(false);
            setIsBuffering(false);
            setActiveWordIndex(null);
            setAudioError(dict.quran.errAudioPlayerInit);
          }
        });
        return;
      }

      playSessionRef.current += 1;
      const sessionId = playSessionRef.current;
      stopTrackingLoop();

      const audio = ensureAudioElement();
      audio.onwaiting = null;
      audio.onplaying = null;
      audio.oncanplay = null;
      audio.onplay = null;
      audio.onpause = null;
      audio.onloadedmetadata = null;
      audio.onended = null;
      audio.onerror = null;

      setAudioError(null);
      setPlayingTarget(effectiveTarget);
      setIsPaused(false);
      setIsBuffering(true);
      setActiveWordIndex(0);

      const sourcePromise =
        effectiveTarget === 'besmele'
          ? resolveBesmeleAudioSource(reciterId)
          : resolvePlayableAudioSource(reciterId, surahNum, effectiveTarget);

      sourcePromise.then((resolved) => {
        if (playSessionRef.current !== sessionId) {
          resolved.revoke?.();
          return;
        }

        if (
          !resolved.isOffline &&
          typeof navigator !== 'undefined' &&
          navigator.onLine === false
        ) {
          resolved.revoke?.();
          setPlayingTarget(null);
          setPlaybackSource(null);
          setIsPaused(false);
          setIsBuffering(false);
          setActiveWordIndex(null);
          setAudioError(dict.quran.errNoInternetOfflineMissing);
          return;
        }

        if (activeObjectUrlRevokeRef.current) {
          activeObjectUrlRevokeRef.current();
          activeObjectUrlRevokeRef.current = null;
        }
        activeObjectUrlRevokeRef.current = resolved.revoke ?? null;
        setPlaybackSource(resolved.isOffline ? 'offline' : 'online');

        audio.src = resolved.src;
        audio.playbackRate = playbackSpeedRef.current;

        audio.onwaiting = () => {
          if (playSessionRef.current === sessionId) setIsBuffering(true);
        };
        audio.onplaying = () => {
          if (playSessionRef.current === sessionId) setIsBuffering(false);
        };
        audio.oncanplay = () => {
          if (playSessionRef.current === sessionId) setIsBuffering(false);
        };
        audio.onplay = () => {
          if (playSessionRef.current === sessionId) setIsPaused(false);
        };
        audio.onpause = () => {
          if (
            playSessionRef.current === sessionId &&
            audio.paused &&
            !audio.ended
          ) {
            setIsPaused(true);
          }
        };
        audio.onloadedmetadata = () => {
          if (playSessionRef.current !== sessionId) return;
          if (
            typeof navigator !== 'undefined' &&
            'mediaSession' in navigator &&
            typeof navigator.mediaSession.setPositionState === 'function' &&
            Number.isFinite(audio.duration) &&
            audio.duration > 0
          ) {
            try {
              navigator.mediaSession.setPositionState({
                duration: audio.duration,
                playbackRate: audio.playbackRate || 1,
                position: Math.min(audio.currentTime || 0, audio.duration),
              });
            } catch {
              // Ignore unsupported position state errors
            }
          }
        };

        audio.onended = () => {
          if (playSessionRef.current !== sessionId) return;

          // If Besmele just finished, ALWAYS continue to Ayah 1 (or repeatStartAyah if range)
          if (effectiveTarget === 'besmele') {
            const firstTarget =
              repeatModeRef.current === 'range'
                ? repeatRangeRef.current.start
                : 1;
            playTarget(firstTarget, {
              reciterId,
              autoAdvanceOverride: options?.autoAdvanceOverride,
            });
            return;
          }

          const rMode = repeatModeRef.current;
          if (rMode === 'ayah-inf') {
            repeatCountRef.current += 1;
            setRepeatIteration(repeatCountRef.current);
            playTarget(effectiveTarget, {
              reciterId,
              autoAdvanceOverride: options?.autoAdvanceOverride,
              preserveRepeatCount: true,
            });
            return;
          }

          if (rMode === 'ayah-3' || rMode === 'ayah-5') {
            const maxReps = rMode === 'ayah-3' ? 3 : 5;
            if (repeatCountRef.current < maxReps) {
              repeatCountRef.current += 1;
              setRepeatIteration(repeatCountRef.current);
              playTarget(effectiveTarget, {
                reciterId,
                autoAdvanceOverride: options?.autoAdvanceOverride,
                preserveRepeatCount: true,
              });
              return;
            }
            repeatCountRef.current = 1;
            setRepeatIteration(1);
          }

          if (rMode === 'range') {
            const start = Math.min(
              repeatRangeRef.current.start,
              repeatRangeRef.current.end
            );
            const end = Math.max(
              repeatRangeRef.current.start,
              repeatRangeRef.current.end
            );
            const nextInRange = effectiveTarget + 1;
            if (nextInRange <= end && nextInRange >= start) {
              playTarget(nextInRange, {
                reciterId,
                autoAdvanceOverride: true,
                preserveRepeatCount: true,
              });
            } else {
              repeatCountRef.current += 1;
              setRepeatIteration(repeatCountRef.current);
              playTarget(start, {
                reciterId,
                autoAdvanceOverride: true,
                preserveRepeatCount: true,
              });
            }
            return;
          }

          const shouldContinue =
            options?.autoAdvanceOverride ?? autoContinueRef.current;
          if (shouldContinue && surahDataRef.current) {
            const nextAyah = surahDataRef.current.ayahs.find(
              (a) => a.numberInSurah === effectiveTarget + 1
            );
            if (nextAyah) {
              playTarget(nextAyah.numberInSurah, {
                reciterId,
                autoAdvanceOverride: options?.autoAdvanceOverride,
              });
              return;
            }
          }

          stopTrackingLoop();
          setPlayingTarget(null);
          setPlaybackSource(null);
          setIsPaused(false);
          setIsBuffering(false);
          setActiveWordIndex(null);
        };

        audio.onerror = () => {
          if (playSessionRef.current !== sessionId) return;
          stopTrackingLoop();
          setPlayingTarget(null);
          setPlaybackSource(null);
          setIsPaused(false);
          setIsBuffering(false);
          setActiveWordIndex(null);
          setAudioError(
            resolved.isOffline
              ? dict.quran.errOfflineFileFailed
              : dict.quran.errOnlineAudioFailed
          );
        };

        startTrackingLoop(audio, effectiveTarget, sessionId);

        audio.play().catch(() => {
          if (playSessionRef.current !== sessionId) return;
          stopTrackingLoop();
          setPlayingTarget(null);
          setPlaybackSource(null);
          setIsPaused(false);
          setIsBuffering(false);
          setActiveWordIndex(null);
        });
      });
    },
    [ensureAudioElement, startTrackingLoop, stopTrackingLoop]
  );

  const handleSelectReciter = (nextReciterId: string) => {
    setSelectedReciterId(nextReciterId);
    if (playingTarget !== null) {
      playTarget(playingTarget, { reciterId: nextReciterId });
    }
  };

  const pauseAudio = useCallback(() => {
    if (playingTarget === null) return;
    if (isNativeAndroid()) {
      setIsPaused(true);
      controlNativeQuran('pause');
      return;
    }
    const audio = audioRef.current;
    if (!audio) return;
    setIsPaused(true);
    audio.pause();
  }, [playingTarget]);

  const resumeAudio = useCallback(() => {
    if (playingTarget === null) return;
    unlockSharedPrayerAudio();
    if (isNativeAndroid()) {
      setIsPaused(false);
      controlNativeQuran('play');
      return;
    }
    const audio = audioRef.current;
    if (!audio) return;
    setIsPaused(false);
    audio.play().catch(() => {});
  }, [playingTarget]);

  const handleTogglePauseResume = useCallback(() => {
    if (playingTarget === null) return;
    if (isNativeAndroid()) {
      if (isPaused) resumeAudio();
      else pauseAudio();
      return;
    }
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.paused) {
      resumeAudio();
    } else {
      pauseAudio();
    }
  }, [playingTarget, isPaused, pauseAudio, resumeAudio]);

  const handleToggleSurahAudio = () => {
    if (playingTarget !== null) {
      handleTogglePauseResume();
      return;
    }
    if (repeatMode === 'range') {
      const start = Math.max(
        1,
        Math.min(currentMeta.ayahCount, Math.min(repeatStartAyah, repeatEndAyah))
      );
      playTarget(start, { autoAdvanceOverride: true });
      return;
    }
    if (selectedSurah === 9 || selectedSurah === 1) {
      playTarget(1, { autoAdvanceOverride: true });
    } else {
      playTarget('besmele', { autoAdvanceOverride: true });
    }
  };

  const handleStepAyah = useCallback(
    (direction: -1 | 1) => {
      if (!surahData || playingTarget === null) return;
      if (isNativeAndroid()) {
        controlNativeQuran(direction === -1 ? 'prev' : 'next');
        return;
      }
      if (playingTarget === 'besmele') {
        if (direction === 1) playTarget(1);
        return;
      }
      const targetNum = playingTarget + direction;
      if (targetNum < 1) {
        if (selectedSurah !== 1 && selectedSurah !== 9) {
          playTarget('besmele');
        }
        return;
      }
      const exists = surahData.ayahs.some((a) => a.numberInSurah === targetNum);
      if (exists) {
        playTarget(targetNum);
      }
    },
    [surahData, playingTarget, selectedSurah, playTarget]
  );

  const mediaHandlersRef = useRef({
    play: () => {},
    pause: () => {},
    prev: () => {},
    next: () => {},
    stop: () => {},
  });
  mediaHandlersRef.current = {
    play: resumeAudio,
    pause: pauseAudio,
    prev: () => handleStepAyah(-1),
    next: () => handleStepAyah(1),
    stop: stopAudio,
  };

  useEffect(() => {
    if (!isNativeAndroid()) return;
    return subscribeNativeQuranPlaybackState((state) => {
      if (!state.active || !state.targetId) {
        stopTrackingLoop();
        nativeTimingRef.current = {
          target: null,
          isPlaying: false,
          currentTimeSec: 0,
          durationSec: 0,
          updatedAtMs: 0,
        };
        setPlayingTarget(null);
        setPlaybackSource(null);
        setIsPaused(false);
        setIsBuffering(false);
        setActiveWordIndex(null);
        setRepeatIteration(1);
        if (state.error) {
          setAudioError(state.error);
        }
        return;
      }

      const parsedTarget: Exclude<PlayingTarget, null> =
        state.targetId === 'besmele'
          ? 'besmele'
          : Number(state.targetId) || 1;

      nativeTimingRef.current = {
        target: parsedTarget,
        isPlaying: Boolean(state.isPlaying && !state.isBuffering),
        currentTimeSec: Number(state.currentTimeSec) || 0,
        durationSec: Number(state.durationSec) || 0,
        updatedAtMs: performance.now(),
      };

      setAudioError(state.error ?? null);
      setPlayingTarget(parsedTarget);
      setPlaybackSource(state.isOfflineSource ? 'offline' : 'online');
      setIsPaused(!state.isPlaying);
      setIsBuffering(Boolean(state.isBuffering));
      setRepeatIteration(state.repeatIteration || 1);

      if (state.isPlaying && !state.isBuffering) {
        startNativeTrackingLoop();
      } else {
        stopTrackingLoop();
      }
    });
  }, [startNativeTrackingLoop, stopTrackingLoop]);

  useEffect(() => {
    if (isNativeAndroid()) return;
    const hasMediaSession =
      typeof navigator !== 'undefined' && 'mediaSession' in navigator;

    if (playingTarget === null) {
      if (hasMediaSession) {
        try {
          navigator.mediaSession.metadata = null;
          navigator.mediaSession.playbackState = 'none';
          const actions: MediaSessionAction[] = [
            'play',
            'pause',
            'previoustrack',
            'nexttrack',
            'stop',
          ];
          for (const action of actions) {
            navigator.mediaSession.setActionHandler(action, null);
          }
        } catch {
          // Ignore MediaSession cleanup errors
        }
      }
      return;
    }

    const reciterLoc = getLocalizedReciter(getReciterById(selectedReciterId), lang);
    const title =
      playingTarget === 'besmele'
        ? `${currentSurahName} ${dict.quran.surahWord} · ${dict.quran.besmeleWord}`
        : t('quran.surahAyahTitle', {
            surah: currentSurahName,
            ayah: playingTarget,
          });
    const artist = reciterLoc.name;
    const album = dict.app.name;
    const hasPrev =
      playingTarget !== 'besmele' &&
      (playingTarget > 1 || (selectedSurah !== 1 && selectedSurah !== 9));
    const hasNext =
      playingTarget === 'besmele' || playingTarget < currentMeta.ayahCount;

    if (hasMediaSession) {
      try {
        navigator.mediaSession.metadata = new MediaMetadata({
          title,
          artist,
          album,
          artwork: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
            },
          ],
        });
        navigator.mediaSession.playbackState = isPaused ? 'paused' : 'playing';
        navigator.mediaSession.setActionHandler('play', () =>
          mediaHandlersRef.current.play()
        );
        navigator.mediaSession.setActionHandler('pause', () =>
          mediaHandlersRef.current.pause()
        );
        navigator.mediaSession.setActionHandler(
          'previoustrack',
          hasPrev ? () => mediaHandlersRef.current.prev() : null
        );
        navigator.mediaSession.setActionHandler(
          'nexttrack',
          hasNext ? () => mediaHandlersRef.current.next() : null
        );
        navigator.mediaSession.setActionHandler('stop', () =>
          mediaHandlersRef.current.stop()
        );
      } catch {
        // Ignore MediaSession errors on unsupported browsers
      }
    }
  }, [playingTarget, isPaused, currentMeta, selectedReciterId, selectedSurah]);

  const handleCycleSpeed = () => {
    setPlaybackSpeed((prev) =>
      prev === 1 ? 1.25 : prev === 1.25 ? 1.5 : prev === 1.5 ? 0.75 : 1
    );
  };

  const handleBookmarkAyah = (ayahNumber: number) => {
    const nextBookmark: QuranBookmark = {
      surahNumber: selectedSurah,
      ayahNumber,
      surahName: currentSurahName,
    };
    setBookmark(nextBookmark);
    try {
      window.localStorage.setItem(
        'mihrab_quran_bookmark',
        JSON.stringify(nextBookmark)
      );
    } catch {
      // Ignore storage errors
    }
  };

  const handleToggleFavoriteAyah = (
    ayahNumber: number,
    previewText: string
  ) => {
    const id = `${selectedSurah}:${ayahNumber}`;
    setFavorites((prev) => {
      const exists = prev.some((f) => f.id === id);
      if (exists) {
        return prev.filter((f) => f.id !== id);
      }
      return [
        {
          id,
          surahNumber: selectedSurah,
          ayahNumber,
          surahName: currentSurahName,
          previewText,
          createdAt: Date.now(),
        },
        ...prev,
      ];
    });
  };

  const handleToggleCompletedSurah = (surahNum: number) => {
    setCompletedSurahs((prev) =>
      prev.includes(surahNum)
        ? prev.filter((n) => n !== surahNum)
        : [...prev, surahNum].sort((a, b) => a - b)
    );
  };

  const handleOpenNoteEditor = (ayahNumber: number) => {
    const key = `${selectedSurah}:${ayahNumber}`;
    if (editingNoteAyah === ayahNumber) {
      setEditingNoteAyah(null);
      return;
    }
    setEditingNoteAyah(ayahNumber);
    setNoteDraft(ayahNotes[key] ?? '');
  };

  const handleSaveNote = (ayahNumber: number) => {
    const key = `${selectedSurah}:${ayahNumber}`;
    const trimmed = noteDraft.trim();
    setAyahNotes((prev) => {
      const next = { ...prev };
      if (trimmed) {
        next[key] = trimmed;
      } else {
        delete next[key];
      }
      return next;
    });
    setEditingNoteAyah(null);
  };

  const handleCopyAyah = async (
    ayahNumber: number,
    arabic: string,
    turkish: string,
    translit?: string
  ) => {
    const parts = [arabic];
    if (showTransliteration && translit) parts.push(translit);
    parts.push(turkish);
    parts.push(
      `(${t('quran.surahAyahTitle', {
        surah: currentSurahName,
        ayah: ayahNumber,
      })})`
    );
    try {
      await navigator.clipboard.writeText(parts.join('\n\n'));
      setCopiedAyah(ayahNumber);
      setTimeout(() => setCopiedAyah(null), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleJumpAyahSubmit = (e: FormEvent) => {
    e.preventDefault();
    const num = Number(jumpAyahInput.trim());
    if (!Number.isFinite(num) || num < 1) return;
    navigateToSurahAyah(selectedSurah, num);
    setJumpAyahInput('');
  };

  const handleFullSearchSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (fullSearchQuery.trim().length < 2) return;
    setIsSearching(true);
    setHasSearched(true);
    try {
      const results = await searchQuranText(
        fullSearchQuery,
        undefined,
        lang !== 'tr' ? langMeta.quranEdition : 'tr.diyanet'
      );
      setSearchResults(results);
    } catch {
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleStartPrecache = async () => {
    if (isPrecaching) {
      precacheAbortRef.current?.abort();
      setIsPrecaching(false);
      return;
    }
    const controller = new AbortController();
    precacheAbortRef.current = controller;
    setIsPrecaching(true);
    try {
      await precacheAllSurahs((done) => {
        setCachedSurahCount(done);
      }, controller.signal);
    } finally {
      setIsPrecaching(false);
      refreshOfflineCount();
    }
  };

  const handleCancelAudioDownload = useCallback(() => {
    audioDownloadAbortRef.current?.abort();
    if (isNativeAndroid()) {
      cancelNativeQuranAudioDownload().catch(() => {});
    }
    setIsDownloadingAudio(false);
  }, []);

  const startAudioBatchDownload = useCallback(
    async (surahNumbers: number[]) => {
      if (isDownloadingAudio) {
        handleCancelAudioDownload();
        return;
      }
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        setAudioDownloadError(dict.quran.errNeedInternetAudio);
        return;
      }

      const reciterId = selectedReciterRef.current;
      const controller = new AbortController();
      audioDownloadAbortRef.current = controller;
      setIsDownloadingAudio(true);
      setAudioDownloadError(null);
      setAudioDownloadProgress(null);

      try {
        const res = await downloadSurahBatchOfflinePackage(
          reciterId,
          surahNumbers,
          (progress) => {
            setAudioDownloadProgress(progress);
            if (progress.completedSurahs > 0) {
              refreshAudioOfflineStatus(reciterId);
              refreshOfflineCount();
            }
          },
          controller.signal
        );
        if (!res.cancelled && res.failedSurahs.length > 0) {
          setAudioDownloadError(
            t('quran.errPartialAudio', { count: res.failedSurahs.length })
          );
        }
      } catch {
        setAudioDownloadError(dict.quran.errNetworkAudio);
      } finally {
        setIsDownloadingAudio(false);
        refreshOfflineCount();
        refreshAudioOfflineStatus(reciterId);
      }
    },
    [
      isDownloadingAudio,
      handleCancelAudioDownload,
      refreshAudioOfflineStatus,
      refreshOfflineCount,
    ]
  );

  const handleDeleteSurahAudio = useCallback(
    async (surahNum: number) => {
      await deleteSurahOfflineAudio(selectedReciterId, surahNum);
      refreshAudioOfflineStatus(selectedReciterId);
    },
    [selectedReciterId, refreshAudioOfflineStatus]
  );

  const handleDeleteReciterAudio = useCallback(async () => {
    await deleteReciterOfflineAudio(selectedReciterId);
    setConfirmDeleteReciter(false);
    refreshAudioOfflineStatus(selectedReciterId);
  }, [selectedReciterId, refreshAudioOfflineStatus]);

  const filteredSurahs = useMemo(() => {
    const q = normalizeTurkish(surahSearch);
    return SURAH_CATALOG.filter((s) => {
      if (revelationFilter !== 'all' && s.revelation !== revelationFilter) {
        return false;
      }
      if (!q) return true;
      const locName = getLocalizedSurahName(s.number, s.nameTr, s.nameAr, lang);
      const hay = normalizeTurkish(`${s.number} ${s.nameTr} ${locName} ${s.meaningTr}`);
      return hay.includes(q) || locName.toLowerCase().includes(surahSearch.trim().toLowerCase());
    });
  }, [surahSearch, revelationFilter, lang]);

  const surahRangeMeta = useMemo(() => {
    if (!surahData?.ayahs?.length) return null;
    const juzSet = new Set<number>();
    const pageSet = new Set<number>();
    for (const a of surahData.ayahs) {
      if (a.juz) juzSet.add(a.juz);
      if (a.page) pageSet.add(a.page);
    }
    const juzArr = Array.from(juzSet).sort((a, b) => a - b);
    const pageArr = Array.from(pageSet).sort((a, b) => a - b);
    const juzLabel =
      juzArr.length === 0
        ? null
        : juzArr.length === 1
          ? `${dict.quran.juzWord} ${juzArr[0]}`
          : `${dict.quran.juzWord} ${juzArr[0]}–${juzArr[juzArr.length - 1]}`;
    const pageLabel =
      pageArr.length === 0
        ? null
        : pageArr.length === 1
          ? `${dict.quran.pageWord} ${pageArr[0]}`
          : `${dict.quran.pageWord} ${pageArr[0]}–${pageArr[pageArr.length - 1]}`;
    return { juzLabel, pageLabel };
  }, [surahData, dict.quran.juzWord, dict.quran.pageWord]);

  const notesList = useMemo(() => {
    return Object.entries(ayahNotes)
      .map(([key, text]) => {
        const [sStr, aStr] = key.split(':');
        const surahNum = Number(sStr);
        const ayahNum = Number(aStr);
        const meta = SURAH_CATALOG.find((s) => s.number === surahNum);
        return {
          key,
          surahNumber: surahNum,
          ayahNumber: ayahNum,
          surahName: meta
            ? getLocalizedSurahName(meta.number, meta.nameTr, meta.nameAr, lang)
            : t('quran.surahOrdinal', { num: surahNum }),
          text,
        };
      })
      .sort((a, b) =>
        a.surahNumber !== b.surahNumber
          ? a.surahNumber - b.surahNumber
          : a.ayahNumber - b.ayahNumber
      );
  }, [ayahNotes, lang, t]);

  const hasBesmeleBanner = selectedSurah !== 1 && selectedSurah !== 9;
  const activeMealLabel =
    mealSource === 'localized'
      ? langMeta.quranEditionLabel
      : (MEAL_OPTIONS.find((m) => m.id === mealSource)?.label ?? 'Diyanet İşleri');
  const isSurahCompleted = completedSurahs.includes(selectedSurah);
  const resolvePrimaryMeal = useCallback(
    (ayah: NonNullable<SurahContent['ayahs']>[number]) => {
      if (mealSource === 'localized') {
        return localizedMeals?.[ayah.numberInSurah] ?? ayah.turkish;
      }
      return getAyahMealText(ayah, mealSource);
    },
    [mealSource, localizedMeals]
  );

  return (
    <section className="space-y-6 pb-24">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Mobile Directory Trigger */}
        <div className="lg:hidden theme-card rounded-2xl border border-border-subtle bg-surface p-4 ">
          <button
            type="button"
            onClick={() => setMobileListOpen((prev) => !prev)}
            className="flex w-full min-h-[44px] items-center justify-between text-left"
          >
            <div className="min-w-0">
              <div className="text-xs text-ink-muted">
                {dict.quran.fihristSubtitle}
              </div>
              <div className="font-display text-lg font-semibold text-ink truncate">
                {currentMeta.number}. {currentSurahName} ({currentMeta.nameAr})
              </div>
            </div>
            <ChevronDown
              className={`h-5 w-5 shrink-0 text-ink-secondary transition-transform ${
                mobileListOpen ? 'rotate-180' : ''
              }`}
            />
          </button>
        </div>

        {/* Left Sidebar: Comprehensive Directory */}
        <aside
          className={`${
            mobileListOpen ? 'block' : 'hidden'
          } lg:block lg:col-span-4 theme-card rounded-2xl border border-border-subtle bg-surface p-4 lg:sticky lg:top-20`}
        >
          <div className="space-y-3 pb-3 border-b border-divider">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-ink">
                {dict.quran.sidebarHeading}
              </h2>
              <span className="font-mono-tabular text-xs text-ink-muted">
                {t('quran.hatimLabel', { done: completedSurahs.length })}
              </span>
            </div>

            {/* 4 Sidebar Navigation Tabs */}
            <div
              role="tablist"
              aria-label={dict.quran.navTabsAria}
              className="grid grid-cols-4 gap-1 rounded-lg bg-surface-muted p-1 "
            >
              {(
                [
                  { id: 'surah', label: dict.quran.surahsTab },
                  { id: 'juz', label: dict.quran.juzShortTab },
                  { id: 'search', label: dict.quran.searchTab },
                  { id: 'saved', label: dict.quran.savedTab },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={sidebarTab === tab.id}
                  onClick={() => setSidebarTab(tab.id)}
                  className={`min-h-[38px] rounded-md px-2 text-xs font-medium transition-colors whitespace-nowrap ${
                    sidebarTab === tab.id
                      ? 'bg-surface-elevated text-ink shadow-xs '
                      : 'text-ink-secondary hover:text-ink '
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {bookmark && (
              <button
                type="button"
                onClick={() =>
                  navigateToSurahAyah(bookmark.surahNumber, bookmark.ayahNumber)
                }
                className="flex w-full min-h-[42px] items-center justify-between rounded-xl border border-accent-text/30 bg-accent/10 px-3 py-2 text-left text-xs transition-colors hover:bg-accent/15 "
              >
                <span className="inline-flex items-center gap-1.5 font-medium text-accent-text truncate">
                  <Bookmark className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">
                    {t('quran.lastBookmark', {
                      surah: bookmark.surahName,
                      ayah: bookmark.ayahNumber,
                    })}
                  </span>
                </span>
                <span className="text-ink-secondary shrink-0 ml-2">
                  {dict.quran.jumpBtn}
                </span>
              </button>
            )}
          </div>

          {/* Tab 1: 114 Surahs */}
          {sidebarTab === 'surah' && (
            <div className="mt-3 space-y-2.5">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={surahSearch}
                  onChange={(e) => setSurahSearch(e.target.value)}
                  placeholder={dict.quran.searchSurahPlaceholder}
                  className="w-full min-h-[42px] rounded-xl border border-border-strong bg-surface-alt pl-9 pr-3 text-xs text-ink placeholder:text-ink-muted focus:border-accent-text focus:outline-none "
                />
              </div>

              <div className="grid grid-cols-3 gap-1 rounded-lg bg-surface-muted p-1 ">
                {(
                  [
                    { id: 'all', label: dict.quran.filterAllCount },
                    { id: 'Mekke', label: dict.quran.filterMeccan },
                    { id: 'Medine', label: dict.quran.filterMedinan },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setRevelationFilter(f.id)}
                    className={`min-h-[34px] rounded-md px-2 text-[11px] font-medium transition-colors whitespace-nowrap ${
                      revelationFilter === f.id
                        ? 'bg-surface-elevated text-ink shadow-xs '
                        : 'text-ink-secondary'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="max-h-[420px] lg:max-h-[520px] overflow-y-auto divide-y divide-divider">
                {filteredSurahs.map((surah) => {
                  const isActive = surah.number === selectedSurah;
                  const isDone = completedSurahs.includes(surah.number);
                  return (
                    <button
                      key={surah.number}
                      type="button"
                      onClick={() => {
                        setSelectedSurah(surah.number);
                        setMobileListOpen(false);
                      }}
                      className={`flex w-full min-h-[54px] items-center justify-between gap-2.5 px-2.5 py-2 text-left transition-colors rounded-lg ${
                        isActive
                          ? 'bg-accent/10 text-accent-text '
                          : 'hover:bg-surface-alt'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="font-mono-tabular text-xs font-semibold w-7 text-center text-ink-muted shrink-0">
                          {surah.number}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 text-sm font-medium truncate">
                            <span className="truncate">
                              {getLocalizedSurahName(
                                surah.number,
                                surah.nameTr,
                                surah.nameAr,
                                lang
                              )}
                            </span>
                            {isDone && (
                              <CheckCircle2
                                className="h-3.5 w-3.5 shrink-0 text-accent-text"
                                aria-label={dict.quran.completedBadge}
                              />
                            )}
                          </div>
                          <div className="text-[11px] text-ink-muted truncate">
                            {getRevelationLabel(surah.revelation, lang)} ·{' '}
                            {surah.ayahCount} {dict.quran.ayahWord}
                            {lang === 'tr' ? ` · ${surah.meaningTr}` : ''}
                          </div>
                        </div>
                      </div>
                      <span
                        dir="rtl"
                        lang="ar"
                        className="font-arabic text-lg shrink-0"
                      >
                        {surah.nameAr}
                      </span>
                    </button>
                  );
                })}
                {filteredSurahs.length === 0 && (
                  <div className="py-8 text-center text-xs text-ink-muted">
                    {dict.quran.noSurahMatch}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tab 2: 30 Juz / Featured / Sajda */}
          {sidebarTab === 'juz' && (
            <div className="mt-3 space-y-2.5">
              <div className="grid grid-cols-3 gap-1 rounded-lg bg-surface-muted p-1 ">
                {(
                  [
                    { id: 'juz', label: dict.quran.juzSubJuz },
                    { id: 'featured', label: dict.quran.juzSubFeatured },
                    { id: 'sajda', label: dict.quran.juzSubSajda },
                  ] as const
                ).map((sub) => (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setJuzSubTab(sub.id)}
                    className={`min-h-[34px] rounded-md px-2 text-[11px] font-medium transition-colors whitespace-nowrap ${
                      juzSubTab === sub.id
                        ? 'bg-surface-elevated text-ink shadow-xs '
                        : 'text-ink-secondary'
                    }`}
                  >
                    {sub.label}
                  </button>
                ))}
              </div>

              <div className="max-h-[460px] lg:max-h-[550px] overflow-y-auto divide-y divide-divider">
                {juzSubTab === 'juz' &&
                  JUZ_CATALOG.map((juz) => {
                    const startMeta = SURAH_CATALOG.find(
                      (s) => s.number === juz.surah
                    );
                    const startSurahLoc = startMeta
                      ? getLocalizedSurahName(
                          startMeta.number,
                          startMeta.nameTr,
                          startMeta.nameAr,
                          lang
                        )
                      : '';
                    return (
                      <button
                        key={juz.number}
                        type="button"
                        onClick={() =>
                          navigateToSurahAyah(juz.surah, juz.ayah)
                        }
                        className="flex w-full min-h-[50px] items-center justify-between gap-2 px-2.5 py-2 text-left hover:bg-surface-alt rounded-lg"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="font-mono-tabular text-xs font-semibold w-7 text-center text-accent-text">
                            {juz.number}
                          </span>
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-ink truncate">
                              {dict.quran.juzWord} {juz.number} —{' '}
                              {lang === 'tr' ? juz.nameTr : startSurahLoc}
                            </div>
                            <div className="text-[11px] text-ink-muted truncate">
                              {t('quran.juzStartsAt', {
                                surah: startSurahLoc,
                                ayah: juz.ayah,
                              })}
                            </div>
                          </div>
                        </div>
                        <span className="font-mono-tabular text-[11px] text-ink-secondary shrink-0">
                          {juz.surah}:{juz.ayah}
                        </span>
                      </button>
                    );
                  })}

                {juzSubTab === 'featured' &&
                  FEATURED_PASSAGES.map((item) => {
                    const locFeat = getLocalizedFeaturedPassage(
                      item.surah,
                      item.ayah,
                      item.title,
                      item.subtitle,
                      lang
                    );
                    return (
                      <button
                        key={`${item.surah}:${item.ayah}`}
                        type="button"
                        onClick={() =>
                          navigateToSurahAyah(item.surah, item.ayah)
                        }
                        className="flex w-full min-h-[50px] items-center justify-between gap-2 px-2.5 py-2 text-left hover:bg-surface-alt rounded-lg"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-ink truncate">
                            {locFeat.title}
                          </div>
                          <div className="text-[11px] text-ink-muted">
                            {locFeat.subtitle}
                          </div>
                        </div>
                        <span className="font-mono-tabular text-[11px] font-medium text-accent-text shrink-0">
                          {item.surah}:{item.ayah}
                        </span>
                      </button>
                    );
                  })}

                {juzSubTab === 'sajda' &&
                  SAJDA_AYAH_LIST.map((s) => {
                    const sMeta = SURAH_CATALOG.find(
                      (m) => m.number === s.surah
                    );
                    const sName = sMeta
                      ? getLocalizedSurahName(
                          sMeta.number,
                          sMeta.nameTr,
                          sMeta.nameAr,
                          lang
                        )
                      : '';
                    return (
                      <button
                        key={`${s.surah}:${s.ayah}`}
                        type="button"
                        onClick={() => navigateToSurahAyah(s.surah, s.ayah)}
                        className="flex w-full min-h-[48px] items-center justify-between gap-2 px-2.5 py-2 text-left hover:bg-surface-alt rounded-lg"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-ink">
                            {t('quran.surahAyahTitle', {
                              surah: sName,
                              ayah: s.ayah,
                            })}
                          </div>
                          <div className="text-[11px] text-ink-muted">
                            {s.obligatory
                              ? dict.quran.sajdaObligatory
                              : dict.quran.sajdaOptional}
                          </div>
                        </div>
                        <span className="font-mono-tabular text-[11px] font-medium text-accent-text shrink-0">
                          {s.surah}:{s.ayah}
                        </span>
                      </button>
                    );
                  })}
              </div>
            </div>
          )}

          {/* Tab 3: Full-Quran Meal Search */}
          {sidebarTab === 'search' && (
            <div className="mt-3 space-y-3">
              <form onSubmit={handleFullSearchSubmit} className="flex gap-2">
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={fullSearchQuery}
                    onChange={(e) => setFullSearchQuery(e.target.value)}
                    placeholder={dict.quran.fullSearchPlaceholder}
                    className="w-full min-h-[42px] rounded-xl border border-border-strong bg-surface-alt pl-9 pr-3 text-xs text-ink placeholder:text-ink-muted focus:border-accent-text focus:outline-none "
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSearching || fullSearchQuery.trim().length < 2}
                  className="min-h-[42px] rounded-xl bg-accent px-3.5 text-xs font-medium text-on-accent disabled:opacity-50 hover:bg-accent-hover whitespace-nowrap shrink-0"
                >
                  {isSearching ? dict.quran.searchingBtn : dict.quran.searchTab}
                </button>
              </form>

              <div className="max-h-[450px] lg:max-h-[530px] overflow-y-auto divide-y divide-divider">
                {isSearching && (
                  <div className="flex items-center justify-center gap-2 py-8 text-xs text-ink-muted">
                    <Loader2 className="h-4 w-4 animate-spin text-accent-text" />
                    <span>{dict.quran.searchingAllAyahs}</span>
                  </div>
                )}

                {!isSearching &&
                  searchResults.map((match) => (
                    <button
                      key={`${match.surahNumber}:${match.ayahNumber}`}
                      type="button"
                      onClick={() =>
                        navigateToSurahAyah(match.surahNumber, match.ayahNumber)
                      }
                      className="w-full px-2 py-3 text-left hover:bg-surface-alt rounded-lg"
                    >
                      <div className="flex items-center justify-between text-[11px] font-semibold text-accent-text">
                        <span>
                          {t('quran.surahAyahTitle', {
                            surah: match.surahName,
                            ayah: match.ayahNumber,
                          })}
                        </span>
                        <span className="font-mono-tabular">
                          {match.surahNumber}:{match.ayahNumber}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-ink-secondary">
                        {match.text}
                      </p>
                    </button>
                  ))}

                {!isSearching && hasSearched && searchResults.length === 0 && (
                  <div className="py-8 text-center text-xs text-ink-muted">
                    {t('quran.fullSearchEmpty', { query: fullSearchQuery })}
                  </div>
                )}

                {!hasSearched && (
                  <div className="py-6 text-center text-xs leading-relaxed text-ink-muted">
                    {dict.quran.fullSearchHint}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tab 4: Saved (Favorites, Personal Notes, Offline Package) */}
          {sidebarTab === 'saved' && (
            <div className="mt-3 max-h-[480px] lg:max-h-[570px] overflow-y-auto space-y-5 pr-1">
              {/* Offline Download Section */}
              <div className="space-y-3 pb-4 border-b border-divider">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-ink">
                    {dict.quran.offlineSectionTitle}
                  </span>
                  <span className="font-mono-tabular text-accent-text">
                    {dict.quran.textWord} {cachedSurahCount}/114 ·{' '}
                    {dict.quran.audioWord}{' '}
                    {offlineAudioStatus?.downloadedSurahs.length ?? 0}/114
                  </span>
                </div>
                <progress
                  value={cachedSurahCount}
                  max={114}
                  aria-label={dict.quran.offlineSectionTitle}
                  className="h-1.5 w-full overflow-hidden rounded-full accent-accent"
                />
                <button
                  type="button"
                  onClick={handleStartPrecache}
                  disabled={cachedSurahCount >= 114 && !isPrecaching}
                  className="inline-flex w-full min-h-[40px] items-center justify-center gap-2 rounded-xl border border-border-strong bg-surface-alt px-3 py-2 text-xs font-medium text-ink hover:border-accent-text disabled:opacity-60 "
                >
                  {isPrecaching ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-accent-text" />
                      <span>
                        {dict.quran.downloadingText} ({cachedSurahCount}/114) ·{' '}
                        {dict.quran.pauseDownloadBtn}
                      </span>
                    </>
                  ) : cachedSurahCount >= 114 ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-accent-text" />
                      <span>{dict.quran.allTextReady}</span>
                    </>
                  ) : (
                    <>
                      <HardDriveDownload className="h-3.5 w-3.5 text-accent-text" />
                      <span>{dict.quran.downloadAllTextDesc}</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsAudioManagerOpen(true);
                    setMobileListOpen(false);
                  }}
                  className="inline-flex w-full min-h-[40px] items-center justify-center gap-2 rounded-xl border border-accent-text/40 bg-accent/10 px-3 py-2 text-xs font-medium text-accent-text hover:bg-accent/15 "
                >
                  <Headphones className="h-3.5 w-3.5" />
                  <span>
                    {t('quran.audioManagerBtn', {
                      size: formatStorageBytes(
                        offlineAudioStatus?.reciterBytes ?? 0
                      ),
                    })}
                  </span>
                </button>
              </div>

              {/* Favorites */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-ink">
                  <span>{dict.quran.favoritesTitle}</span>
                  <span className="font-mono-tabular text-ink-muted">
                    {favorites.length}
                  </span>
                </div>
                {favorites.length === 0 ? (
                  <p className="text-xs text-ink-muted">
                    {dict.quran.favoritesEmpty}
                  </p>
                ) : (
                  <div className="divide-y divide-divider">
                    {favorites.map((fav) => (
                      <div
                        key={fav.id}
                        className="flex items-start justify-between gap-2 py-2.5"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            navigateToSurahAyah(fav.surahNumber, fav.ayahNumber)
                          }
                          className="min-w-0 flex-1 text-left"
                        >
                          <div className="text-xs font-semibold text-accent-text">
                            {t('quran.surahAyahTitle', {
                              surah: fav.surahName,
                              ayah: fav.ayahNumber,
                            })}
                          </div>
                          <p className="mt-0.5 line-clamp-2 text-[11px] text-ink-secondary">
                            {fav.previewText}
                          </p>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setFavorites((prev) =>
                              prev.filter((f) => f.id !== fav.id)
                            )
                          }
                          aria-label={dict.quran.removeFavAria}
                          className="p-1.5 text-ink-muted hover:text-danger"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Personal Ayah Notes */}
              <div className="space-y-2 pt-2 border-t border-divider">
                <div className="flex items-center justify-between text-xs font-semibold text-ink">
                  <span>{dict.quran.notesTitle}</span>
                  <span className="font-mono-tabular text-ink-muted">
                    {notesList.length}
                  </span>
                </div>
                {notesList.length === 0 ? (
                  <p className="text-xs text-ink-muted">
                    {dict.quran.notesEmpty}
                  </p>
                ) : (
                  <div className="divide-y divide-divider">
                    {notesList.map((note) => (
                      <div
                        key={note.key}
                        className="flex items-start justify-between gap-2 py-2.5"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            navigateToSurahAyah(
                              note.surahNumber,
                              note.ayahNumber
                            )
                          }
                          className="min-w-0 flex-1 text-left"
                        >
                          <div className="text-xs font-semibold text-accent-text">
                            {t('quran.surahAyahTitle', {
                              surah: note.surahName,
                              ayah: note.ayahNumber,
                            })}
                          </div>
                          <p className="mt-0.5 text-[11px] text-ink-secondary">
                            {note.text}
                          </p>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setAyahNotes((prev) => {
                              const next = { ...prev };
                              delete next[note.key];
                              return next;
                            })
                          }
                          aria-label={dict.quran.removeNoteAria}
                          className="p-1.5 text-ink-muted hover:text-danger"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </aside>

        {/* Right Reading Canvas */}
        <div className="lg:col-span-8 theme-card rounded-2xl border border-border-subtle bg-surface p-5 sm:p-8 ">
          {/* Surah Editorial Header */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-divider pb-5 ">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-ink-muted">
                <span>{t('quran.surahOrdinal', { num: currentMeta.number })}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {t('quran.revelationPeriod', {
                    rev: getRevelationLabel(currentMeta.revelation, lang),
                  })}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {currentMeta.ayahCount} {dict.quran.ayahWord}
                </span>
                {surahRangeMeta?.juzLabel && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{surahRangeMeta.juzLabel}</span>
                  </>
                )}
                {surahRangeMeta?.pageLabel && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{surahRangeMeta.pageLabel}</span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span>{activeMealLabel}</span>
              </div>
              <div className="mt-1.5 flex items-baseline gap-3">
                <h1 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
                  {lang === 'tr' || lang === 'az' || lang === 'uz'
                    ? `${currentSurahName} ${dict.quran.surahWord}`
                    : `${dict.quran.surahWord} ${currentSurahName}`}
                </h1>
                <span
                  dir="rtl"
                  lang="ar"
                  className="font-arabic text-3xl text-accent-text"
                >
                  {currentMeta.nameAr}
                </span>
              </div>
            </div>

            {/* Primary Actions & Typography Scale */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleToggleSurahAudio}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-accent px-4 py-2 text-xs font-medium text-on-accent hover:bg-accent-hover whitespace-nowrap shrink-0"
              >
                {playingTarget !== null && !isPaused ? (
                  <>
                    <Pause className="h-4 w-4" />
                    <span>
                      {dict.quran.pause} (
                      {playingTarget === 'besmele'
                        ? dict.quran.besmeleWord
                        : `${dict.quran.ayahWord} ${playingTarget}`}
                      )
                    </span>
                  </>
                ) : playingTarget !== null && isPaused ? (
                  <>
                    <Play className="h-4 w-4" />
                    <span>{dict.quran.resume}</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" />
                    <span>
                      {repeatMode === 'range'
                        ? t('quran.playRangeLabel', {
                            start: repeatStartAyah,
                            end: repeatEndAyah,
                          })
                        : selectedSurah === 9
                          ? dict.quran.playTilavetLabel
                          : dict.quran.playWithBesmeleLabel}
                    </span>
                  </>
                )}
              </button>

              {playingTarget !== null && (
                <button
                  type="button"
                  onClick={stopAudio}
                  aria-label={dict.quran.stopPlaybackAria}
                  className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-lg border border-border-strong bg-surface-alt text-ink-secondary hover:border-danger hover:text-danger "
                >
                  <Square className="h-3.5 w-3.5" />
                </button>
              )}

              <button
                type="button"
                onClick={() => handleToggleCompletedSurah(selectedSurah)}
                className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isSurahCompleted
                    ? 'border-accent-text/40 bg-accent/12 text-accent-text '
                    : 'border-border-strong bg-surface-alt text-ink-secondary hover:border-accent-text '
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>
                  {isSurahCompleted
                    ? dict.quran.completedBadge
                    : dict.quran.markCompleted}
                </span>
              </button>

              <div className="inline-flex items-center rounded-lg border border-border-strong bg-surface-alt p-0.5 ">
                <button
                  type="button"
                  onClick={() => setScaleIndex((i) => Math.max(0, i - 1))}
                  aria-label={dict.quran.fontShrinkAria}
                  className="min-h-[38px] min-w-[38px] px-2 text-xs font-medium hover:text-accent-text"
                >
                  A-
                </button>
                <button
                  type="button"
                  onClick={() => setScaleIndex((i) => Math.min(4, i + 1))}
                  aria-label={dict.quran.fontGrowAria}
                  className="min-h-[38px] min-w-[38px] px-2 text-xs font-medium hover:text-accent-text"
                >
                  A+
                </button>
              </div>
            </div>
          </div>

          {/* Audio Reciter, Speed & Memorization Repeat Controls */}
          <div className="mt-4 space-y-3 rounded-xl border border-divider bg-surface-alt p-3.5 ">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex flex-1 flex-wrap items-center gap-2.5 min-w-0">
                <label
                  htmlFor="kurra-reciter-select"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-secondary shrink-0"
                >
                  <Headphones className="h-4 w-4 text-accent-text" />
                  {dict.quran.reciterLabel}
                </label>
                <select
                  id="kurra-reciter-select"
                  value={selectedReciterId}
                  onChange={(e) => handleSelectReciter(e.target.value)}
                  className="min-h-[40px] flex-1 min-w-[200px] rounded-lg border border-border-strong bg-surface px-3 py-1.5 text-xs font-medium text-ink focus:border-accent-text focus:outline-none "
                >
                  {QURAN_RECITERS.map((reciter) => {
                    const rLoc = getLocalizedReciter(reciter, lang);
                    return (
                      <option key={reciter.id} value={reciter.id}>
                        {rLoc.name} — {rLoc.origin} ({rLoc.style})
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={handleCycleSpeed}
                  title={dict.quran.speed}
                  className="min-h-[38px] rounded-lg border border-border-strong bg-surface px-3 py-1 font-mono-tabular font-medium text-ink hover:border-accent-text whitespace-nowrap"
                >
                  {dict.quran.speed}: {playbackSpeed}x
                </button>

                <label className="inline-flex items-center gap-1.5 text-ink-secondary">
                  <Repeat className="h-3.5 w-3.5 text-accent-text" />
                  <select
                    aria-label={dict.quran.repeatOff}
                    value={repeatMode}
                    onChange={(e) =>
                      setRepeatMode(e.target.value as RepeatMode)
                    }
                    className="min-h-[38px] rounded-lg border border-border-strong bg-surface px-2.5 py-1 text-xs font-medium text-ink focus:border-accent-text focus:outline-none "
                  >
                    <option value="off">{dict.quran.repeatOff}</option>
                    <option value="ayah-3">{dict.quran.repeat3Opt}</option>
                    <option value="ayah-5">{dict.quran.repeat5Opt}</option>
                    <option value="ayah-inf">{dict.quran.repeatInfOpt}</option>
                    <option value="range">{dict.quran.repeatRangeOpt}</option>
                  </select>
                </label>

                <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 text-ink-secondary select-none whitespace-nowrap">
                  <input
                    type="checkbox"
                    checked={autoContinue}
                    onChange={(e) => setAutoContinue(e.target.checked)}
                    className="h-4 w-4 accent-accent rounded"
                  />
                  <span>{dict.quran.autoContinue}</span>
                </label>
              </div>
            </div>

            {repeatMode === 'range' && (
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-divider text-xs">
                <span className="font-medium text-accent-text">
                  {dict.quran.repeatRangeLabel}
                </span>
                <label className="inline-flex items-center gap-1.5">
                  <span className="text-ink-secondary">
                    {dict.quran.rangeStart}
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={currentMeta.ayahCount}
                    value={repeatStartAyah}
                    onChange={(e) =>
                      setRepeatStartAyah(
                        Math.max(
                          1,
                          Math.min(
                            currentMeta.ayahCount,
                            Number(e.target.value) || 1
                          )
                        )
                      )
                    }
                    className="w-16 min-h-[34px] rounded-md border border-border-strong bg-surface px-2 text-center font-mono-tabular text-xs "
                  />
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <span className="text-ink-secondary">
                    {dict.quran.rangeEnd}
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={currentMeta.ayahCount}
                    value={repeatEndAyah}
                    onChange={(e) =>
                      setRepeatEndAyah(
                        Math.max(
                          1,
                          Math.min(
                            currentMeta.ayahCount,
                            Number(e.target.value) || 1
                          )
                        )
                      )
                    }
                    className="w-16 min-h-[34px] rounded-md border border-border-strong bg-surface px-2 text-center font-mono-tabular text-xs "
                  />
                </label>
                <button
                  type="button"
                  onClick={() => {
                    const start = Math.max(
                      1,
                      Math.min(
                        currentMeta.ayahCount,
                        Math.min(repeatStartAyah, repeatEndAyah)
                      )
                    );
                    playTarget(start, { autoAdvanceOverride: true });
                  }}
                  className="min-h-[34px] rounded-md bg-accent px-3 text-xs font-medium text-on-accent hover:bg-accent-hover "
                >
                  {dict.quran.startRangeBtn}
                </button>
              </div>
            )}

            {/* Offline & Online Surah Audio Action Strip */}
            {(() => {
              const isCurrentAudioDownloaded =
                offlineAudioStatus?.downloadedSurahs.includes(selectedSurah) ??
                false;
              const currentSavedTracks =
                offlineAudioStatus?.surahTrackCounts[selectedSurah] ?? 0;
              return (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-divider text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    {!isOnline ? (
                      <span className="inline-flex items-center gap-1.5 font-medium text-gold">
                        <WifiOff className="h-3.5 w-3.5 shrink-0" />
                        <span>{dict.quran.internetOffStatus}</span>
                      </span>
                    ) : isCurrentAudioDownloaded ? (
                      <span className="inline-flex items-center gap-1.5 font-medium text-accent-text">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                        <span>
                          {t('quran.surahDownloadedReady', {
                            surah: currentSurahName,
                          })}
                        </span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-ink-secondary">
                        <Wifi className="h-3.5 w-3.5 shrink-0 text-accent-text" />
                        <span>{dict.quran.streamingHint}</span>
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {isDownloadingAudio ? (
                      <button
                        type="button"
                        onClick={handleCancelAudioDownload}
                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-accent-text/40 bg-accent/10 px-3 text-xs font-medium text-accent-text "
                      >
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        <span>
                          {audioDownloadProgress
                            ? `${audioDownloadProgress.currentSurahName} (${audioDownloadProgress.trackDone}/${audioDownloadProgress.trackTotal})`
                            : dict.quran.downloadingText}
                          {` · ${dict.quran.pauseDownloadBtn}`}
                        </span>
                      </button>
                    ) : isCurrentAudioDownloaded ? (
                      <button
                        type="button"
                        onClick={() => handleDeleteSurahAudio(selectedSurah)}
                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-2.5 text-xs font-medium text-ink-secondary hover:border-danger hover:text-danger "
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>{dict.quran.removeAudio}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => startAudioBatchDownload([selectedSurah])}
                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-accent-text/40 bg-accent/10 px-3 text-xs font-medium text-accent-text hover:bg-accent/15 whitespace-nowrap"
                      >
                        <HardDriveDownload className="h-3.5 w-3.5" />
                        <span>
                          {currentSavedTracks > 0
                            ? t('quran.completeDownload', {
                                done: currentSavedTracks,
                                total: currentMeta.ayahCount,
                              })
                            : dict.quran.downloadSurahPack}
                        </span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setIsAudioManagerOpen((v) => !v)}
                      className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors whitespace-nowrap ${
                        isAudioManagerOpen
                          ? 'border-accent-text bg-accent text-on-accent '
                          : 'border-border-strong bg-surface text-ink hover:border-accent-text '
                      }`}
                    >
                      <HardDriveDownload className="h-3.5 w-3.5" />
                      <span>
                        {t('quran.offlineDownloadBtn', {
                          count: offlineAudioStatus?.downloadedSurahs.length ?? 0,
                        })}
                      </span>
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Expandable Offline Quran Audio & Text Manager */}
          {isAudioManagerOpen && (
            <div className="mt-3 rounded-xl border border-accent-text/30 bg-surface p-4 space-y-4">
              <div className="flex items-start justify-between gap-3 border-b border-divider pb-3">
                <div>
                  <h3 className="font-display text-base font-semibold text-ink">
                    {dict.quran.audioManagerTitle}
                  </h3>
                  <p className="mt-0.5 text-xs text-ink-secondary">
                    {dict.quran.audioManagerSubtitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAudioManagerOpen(false)}
                  aria-label={dict.quran.closeAudioManagerAria}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-secondary hover:bg-surface-muted hover:text-ink "
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* Text Pack Card */}
                <div className="rounded-xl border border-divider bg-surface-alt p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-ink">
                      {dict.quran.textPackTitle}
                    </span>
                    <span className="font-mono-tabular font-semibold text-accent-text">
                      {t('quran.surahsFraction', { done: cachedSurahCount })}
                    </span>
                  </div>
                  <progress
                    value={cachedSurahCount}
                    max={114}
                    className="h-1.5 w-full overflow-hidden rounded-full accent-accent"
                  />
                  <button
                    type="button"
                    onClick={handleStartPrecache}
                    disabled={cachedSurahCount >= 114 && !isPrecaching}
                    className="inline-flex w-full min-h-[38px] items-center justify-center gap-2 rounded-lg border border-border-strong bg-surface px-3 text-xs font-medium text-ink hover:border-accent-text disabled:opacity-60 "
                  >
                    {isPrecaching ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-accent-text" />
                        <span>
                          {dict.quran.downloadingText} ({cachedSurahCount}/114) ·{' '}
                          {dict.quran.pauseDownloadBtn}
                        </span>
                      </>
                    ) : cachedSurahCount >= 114 ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-accent-text" />
                        <span>{dict.quran.allTextReady}</span>
                      </>
                    ) : (
                      <>
                        <HardDriveDownload className="h-3.5 w-3.5 text-accent-text" />
                        <span>{dict.quran.downloadAllText}</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Audio Pack Summary Card */}
                <div className="rounded-xl border border-divider bg-surface-alt p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-ink truncate">
                      {t('quran.audioRecitationTitle', {
                        reciter: activeReciterLoc.name,
                      })}
                    </span>
                    <span className="font-mono-tabular font-semibold text-accent-text shrink-0">
                      {t('quran.surahsFraction', {
                        done: offlineAudioStatus?.downloadedSurahs.length ?? 0,
                      })}
                    </span>
                  </div>
                  <progress
                    value={offlineAudioStatus?.downloadedSurahs.length ?? 0}
                    max={114}
                    className="h-1.5 w-full overflow-hidden rounded-full accent-accent"
                  />
                  <div className="flex items-center justify-between text-[11px] text-ink-muted">
                    <span>
                      {dict.quran.savedAudioSize}{' '}
                      <strong className="text-ink">
                        {formatStorageBytes(
                          offlineAudioStatus?.reciterBytes ?? 0
                        )}
                      </strong>
                    </span>
                    {(offlineAudioStatus?.totalBytesAllReciters ?? 0) >
                      (offlineAudioStatus?.reciterBytes ?? 0) && (
                      <span>
                        {dict.quran.totalSize}{' '}
                        {formatStorageBytes(
                          offlineAudioStatus?.totalBytesAllReciters ?? 0
                        )}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Active Audio Download Progress */}
              {isDownloadingAudio && audioDownloadProgress && (
                <div className="rounded-xl border border-accent-text/30 bg-accent/10 p-3 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-2 font-medium text-ink">
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-accent-text" />
                      <span>
                        {t('quran.downloadingSurahProgress', {
                          surah: audioDownloadProgress.currentSurahName,
                          done: audioDownloadProgress.trackDone,
                          total: audioDownloadProgress.trackTotal,
                          cSurahs: audioDownloadProgress.completedSurahs,
                          tSurahs: audioDownloadProgress.totalSurahs,
                        })}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={handleCancelAudioDownload}
                      className="min-h-[30px] rounded-md border border-border-strong bg-surface px-2.5 text-[11px] font-medium text-ink hover:border-danger hover:text-danger "
                    >
                      {dict.quran.stopDownloadBtn}
                    </button>
                  </div>
                  <progress
                    value={
                      audioDownloadProgress.completedSurahs * 100 +
                      (audioDownloadProgress.trackTotal > 0
                        ? (audioDownloadProgress.trackDone /
                            audioDownloadProgress.trackTotal) *
                          100
                        : 0)
                    }
                    max={Math.max(1, audioDownloadProgress.totalSurahs * 100)}
                    className="h-1.5 w-full overflow-hidden rounded-full accent-accent"
                  />
                </div>
              )}

              {audioDownloadError && (
                <div className="rounded-lg border border-danger/30 bg-danger-soft px-3 py-2 text-xs text-danger ">
                  {audioDownloadError}
                </div>
              )}

              {/* Quick Audio Download Presets + Juz Selector */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  disabled={isDownloadingAudio}
                  onClick={() => startAudioBatchDownload([selectedSurah])}
                  className="min-h-[40px] rounded-lg border border-border-strong bg-surface-alt px-3 py-2 text-xs font-medium text-ink hover:border-accent-text disabled:opacity-50 "
                >
                  {t('quran.downloadThisSurah', { surah: currentSurahName })}
                </button>
                <button
                  type="button"
                  disabled={isDownloadingAudio}
                  onClick={() =>
                    startAudioBatchDownload(ESSENTIAL_OFFLINE_SURAH_NUMBERS)
                  }
                  className="min-h-[40px] rounded-lg border border-border-strong bg-surface-alt px-3 py-2 text-xs font-medium text-ink hover:border-accent-text disabled:opacity-50 "
                >
                  {dict.quran.downloadEssentialSurahs}
                </button>
                <button
                  type="button"
                  disabled={isDownloadingAudio}
                  onClick={() =>
                    startAudioBatchDownload(
                      SURAH_CATALOG.map((s) => s.number)
                    )
                  }
                  className="min-h-[40px] rounded-lg bg-accent px-3 py-2 text-xs font-medium text-on-accent hover:bg-accent-hover disabled:opacity-50 "
                >
                  {dict.quran.downloadFullQuran}
                </button>
              </div>

              {/* Juz Batch Downloader & Clear Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-divider text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label={dict.quran.selectJuzAria}
                    value={selectedDownloadJuz}
                    onChange={(e) =>
                      setSelectedDownloadJuz(Number(e.target.value))
                    }
                    className="min-h-[36px] rounded-lg border border-border-strong bg-surface-alt px-2.5 text-xs font-medium text-ink focus:border-accent-text focus:outline-none "
                  >
                    {JUZ_CATALOG.map((j) => {
                      const jStart = SURAH_CATALOG.find((s) => s.number === j.surah);
                      const jLabel =
                        lang === 'tr' || !jStart
                          ? j.nameTr
                          : getLocalizedSurahName(jStart.number, jStart.nameTr, jStart.nameAr, lang);
                      return (
                        <option key={j.number} value={j.number}>
                          {dict.quran.juzWord} {j.number} — {jLabel}
                        </option>
                      );
                    })}
                  </select>
                  <button
                    type="button"
                    disabled={isDownloadingAudio}
                    onClick={() =>
                      startAudioBatchDownload(
                        getSurahsForJuz(selectedDownloadJuz)
                      )
                    }
                    className="min-h-[36px] rounded-lg border border-accent-text/40 bg-accent/10 px-3 text-xs font-medium text-accent-text hover:bg-accent/15 disabled:opacity-50 "
                  >
                    {t('quran.downloadSelectedJuz', { juz: selectedDownloadJuz })}
                  </button>
                </div>

                {(offlineAudioStatus?.reciterBytes ?? 0) > 0 && (
                  <div className="flex items-center gap-2">
                    {confirmDeleteReciter ? (
                      <>
                        <span className="text-[11px] text-danger">
                          {dict.quran.confirmDeleteAllAudio}
                        </span>
                        <button
                          type="button"
                          onClick={handleDeleteReciterAudio}
                          className="min-h-[32px] rounded-md bg-danger px-2.5 text-[11px] font-medium text-on-accent "
                        >
                          {dict.quran.yesDelete}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteReciter(false)}
                          className="min-h-[32px] rounded-md border border-border-strong px-2.5 text-[11px] font-medium text-ink-secondary "
                        >
                          {dict.app.cancel}
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteReciter(true)}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-border-strong px-3 text-xs font-medium text-ink-secondary hover:border-danger hover:text-danger "
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>{dict.quran.deleteReciterAudio}</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {(offlineAudioStatus?.downloadedSurahs.length ?? 0) > 0 && (
                <div className="pt-2 border-t border-divider">
                  <div className="text-[11px] font-medium text-ink-muted mb-2">
                    {t('quran.offlineReadySurahsTitle', {
                      reciter: activeReciterLoc.name,
                    })}
                  </div>
                  <div className="max-h-28 overflow-y-auto flex flex-wrap gap-1.5">
                    {offlineAudioStatus?.downloadedSurahs.map((sNum) => {
                      const sMeta = SURAH_CATALOG.find(
                        (s) => s.number === sNum
                      );
                      const sLocName = sMeta
                        ? getLocalizedSurahName(
                            sMeta.number,
                            sMeta.nameTr,
                            sMeta.nameAr,
                            lang
                          )
                        : t('quran.surahOrdinal', { num: sNum });
                      return (
                        <span
                          key={sNum}
                          className="inline-flex items-center gap-1 rounded-md border border-border-subtle bg-surface-alt px-2 py-1 text-[11px] text-ink "
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedSurah(sNum)}
                            className="hover:text-accent-text"
                          >
                            {sNum}. {sLocName}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteSurahAudio(sNum)}
                            aria-label={t('quran.deleteSurahAudioAria', {
                              surah: sLocName,
                            })}
                            className="text-ink-muted hover:text-danger"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {audioError && (
            <div className="mt-3 rounded-xl border border-danger/30 bg-danger-soft px-4 py-2.5 text-xs text-danger ">
              {audioError}
            </div>
          )}

          {/* Reading Mode, Meal Selection, Transliteration & Surah Navigation */}
          <div className="mt-4 space-y-3 border-b border-divider pb-4 ">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="inline-flex flex-wrap rounded-lg bg-surface-muted p-1 ">
                {(
                  [
                    { id: 'both', label: dict.quran.modeBoth },
                    { id: 'mushaf', label: dict.quran.modeMushaf },
                    { id: 'turkish', label: dict.quran.modeTurkish },
                    { id: 'arabic', label: dict.quran.modeArabic },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setDisplayMode(m.id)}
                    className={`min-h-[36px] rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      displayMode === m.id
                        ? 'bg-surface-elevated text-ink shadow-xs '
                        : 'text-ink-secondary hover:text-ink '
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <form
                  onSubmit={handleJumpAyahSubmit}
                  className="inline-flex items-center gap-1"
                >
                  <input
                    type="number"
                    min={1}
                    max={currentMeta.ayahCount}
                    value={jumpAyahInput}
                    onChange={(e) => setJumpAyahInput(e.target.value)}
                    placeholder={t('quran.jumpAyahPlaceholder', {
                      max: currentMeta.ayahCount,
                    })}
                    aria-label={dict.quran.jumpAyahAria}
                    className="w-28 min-h-[36px] rounded-lg border border-border-strong bg-surface-alt px-2.5 text-xs font-mono-tabular text-ink focus:border-accent-text focus:outline-none "
                  />
                  <button
                    type="submit"
                    className="min-h-[36px] rounded-lg border border-border-strong px-2.5 font-medium hover:border-accent-text "
                  >
                    {dict.quran.jumpBtn}
                  </button>
                </form>

                {onOpenTefsir && (
                  <button
                    type="button"
                    onClick={() => onOpenTefsir(selectedSurah)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-accent-text/35 px-3 font-medium text-accent-text hover:bg-accent/10 whitespace-nowrap"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>{dict.quran.tefsirBtn}</span>
                  </button>
                )}

                {onOpenLearningStudio && (
                  <button
                    type="button"
                    onClick={onOpenLearningStudio}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[color-mix(in_oklab,var(--mushaf-gold)_55%,transparent)] bg-[var(--mushaf-gold-tint)] px-3 font-medium mushaf-gold-text hover:opacity-90 whitespace-nowrap"
                  >
                    <GraduationCap className="h-3.5 w-3.5" />
                    <span>{dict.quran.openLearningBtn}</span>
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-1.5 text-ink-secondary">
                  <span>{dict.quran.mealLabel}</span>
                  <select
                    value={mealSource}
                    onChange={(e) =>
                      setMealSource(e.target.value as MealSourceId | 'localized')
                    }
                    className="min-h-[36px] rounded-lg border border-border-strong bg-surface-alt px-2.5 text-xs font-medium text-ink focus:border-accent-text focus:outline-none "
                  >
                    {lang !== 'tr' && (
                      <option value="localized">
                        {t('quran.activeMealInLang', {
                          label: langMeta.quranEditionLabel,
                        })}
                      </option>
                    )}
                    {MEAL_OPTIONS.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="inline-flex items-center gap-1.5 text-ink-secondary">
                  <span>{dict.quran.compareLabel}</span>
                  <select
                    value={compareMealSource}
                    onChange={(e) =>
                      setCompareMealSource(
                        e.target.value as MealSourceId | 'none'
                      )
                    }
                    className="min-h-[36px] rounded-lg border border-border-strong bg-surface-alt px-2.5 text-xs font-medium text-ink focus:border-accent-text focus:outline-none "
                  >
                    <option value="none">{dict.quran.compareNone}</option>
                    {MEAL_OPTIONS.filter((m) => m.id !== mealSource).map(
                      (m) => (
                        <option key={m.id} value={m.id}>
                          {m.shortLabel}
                        </option>
                      )
                    )}
                  </select>
                </label>

                <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border border-border-strong bg-surface-alt px-2.5 text-xs font-medium text-ink select-none ">
                  <input
                    type="checkbox"
                    checked={showTransliteration}
                    onChange={(e) => setShowTransliteration(e.target.checked)}
                    className="h-3.5 w-3.5 accent-accent rounded"
                  />
                  <span>{dict.quran.translitToggle}</span>
                </label>

                <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border border-border-strong bg-surface-alt px-2.5 text-xs font-medium text-ink select-none ">
                  <input
                    type="checkbox"
                    checked={tapToRecite}
                    onChange={(e) => setTapToRecite(e.target.checked)}
                    className="h-3.5 w-3.5 accent-accent rounded"
                  />
                  <span>{dict.quran.tapToReciteToggle}</span>
                </label>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={selectedSurah <= 1}
                  onClick={() => setSelectedSurah((s) => Math.max(1, s - 1))}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-border-strong px-2.5 font-medium disabled:opacity-40 hover:border-accent-text whitespace-nowrap"
                >
                  <ChevronLeft className="h-3.5 w-3.5 rtl:rotate-180" />
                  <span>{dict.quran.prevSurah}</span>
                </button>
                <button
                  type="button"
                  disabled={selectedSurah >= 114}
                  onClick={() => setSelectedSurah((s) => Math.min(114, s + 1))}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-border-strong px-2.5 font-medium disabled:opacity-40 hover:border-accent-text whitespace-nowrap"
                >
                  <span>{dict.quran.nextSurah}</span>
                  <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" />
                </button>
              </div>
            </div>
          </div>

          {/* Besmele Banner (in Mushaf mode rendered inside Page 1 Serlevha frame) */}
          {hasBesmeleBanner && displayMode !== 'mushaf' && (
            <div
              ref={besmeleContainerRef}
              className={`mt-5 border-b border-divider pb-5 pt-3 transition-colors ${
                playingTarget === 'besmele'
                  ? 'bg-accent/10 -mx-3 px-3 rounded-xl '
                  : ''
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[11px] font-medium text-ink-muted">
                  {dict.quran.besmeleWord}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    playingTarget === 'besmele'
                      ? handleTogglePauseResume()
                      : playTarget('besmele', { autoAdvanceOverride: true })
                  }
                  aria-label={dict.quran.startWithBesmeleAria}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-accent-text hover:bg-accent/12 "
                >
                  {playingTarget === 'besmele' && !isPaused ? (
                    <>
                      <Pause className="h-3.5 w-3.5" />
                      <span>{dict.quran.pause}</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-3.5 w-3.5" />
                      <span>{dict.quran.startFromBesmele}</span>
                    </>
                  )}
                </button>
              </div>

              {displayMode !== 'turkish' && (
                <TrackedArabicLine
                  tokens={besmeleTokens}
                  activeWordIndex={activeWordIndex}
                  isPlayingLine={playingTarget === 'besmele'}
                  scaleIndex={scaleIndex}
                  centered
                />
              )}

              {displayMode !== 'arabic' && (
                <p className="mt-1 text-center text-xs text-ink-muted">
                  {getBesmeleTranslation(lang)}
                </p>
              )}
            </div>
          )}

          {selectedSurah === 9 && displayMode !== 'mushaf' && (
            <div className="mt-5 border-b border-divider pb-4 text-center text-xs text-ink-muted ">
              {dict.quran.noBesmeleSurah9}
            </div>
          )}

          {/* Reading Content */}
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-16 text-sm text-ink-muted">
              <Loader2 className="h-6 w-6 animate-spin text-accent-text" />
              <p className="mt-3">
                {t('quran.loadingSurah', { surah: currentSurahName })}
              </p>
            </div>
          ) : loadError ? (
            <div className="my-8 rounded-xl border border-border-subtle bg-surface-alt p-6 text-center ">
              <p className="text-sm text-danger">
                {loadError}
              </p>
              <button
                type="button"
                onClick={() => {
                  setIsLoading(true);
                  setLoadError(null);
                  fetchSurahContent(selectedSurah)
                    .then((c) => {
                      setSurahData(c);
                      setIsLoading(false);
                    })
                    .catch(() => {
                      setLoadError(dict.quran.loadError);
                      setIsLoading(false);
                    });
                }}
                className="mt-4 min-h-[42px] rounded-lg bg-accent px-4 py-2 text-xs font-medium text-on-accent "
              >
                {dict.app.retry}
              </button>
            </div>
          ) : displayMode === 'mushaf' ? (
            /* Bilgisayar Hatli & Altin Varakli Mushaf Sayfa Gorunumu */
            (() => {
              const totalPages = mushafPages.length;
              const safePageIdx = Math.min(
                mushafPageIdx,
                Math.max(0, totalPages - 1)
              );
              const renderedPages =
                mushafViewMode === 'paged' && totalPages > 0
                  ? [{ group: mushafPages[safePageIdx], actualIdx: safePageIdx }]
                  : mushafPages.map((group, actualIdx) => ({
                      group,
                      actualIdx,
                    }));
              const activePageGroup = mushafPages[safePageIdx];

              return (
                <div className="mt-5 space-y-4">
                  {/* Top Mushaf Control Strip */}
                  <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-divider pb-3">
                    <div
                      role="group"
                      aria-label={dict.quran.mushafLayoutAria}
                      className="inline-flex rounded-lg border border-border-subtle bg-surface-alt p-0.5 text-xs"
                    >
                      <button
                        type="button"
                        onClick={() => setMushafViewMode('paged')}
                        className={`min-h-[34px] whitespace-nowrap rounded-md px-3 font-medium transition-colors ${
                          mushafViewMode === 'paged'
                            ? 'bg-accent text-on-accent'
                            : 'text-ink-secondary hover:text-ink'
                        }`}
                      >
                        {dict.quran.mushafPaged}
                      </button>
                      <button
                        type="button"
                        onClick={() => setMushafViewMode('scroll')}
                        className={`min-h-[34px] whitespace-nowrap rounded-md px-3 font-medium transition-colors ${
                          mushafViewMode === 'scroll'
                            ? 'bg-accent text-on-accent'
                            : 'text-ink-secondary hover:text-ink'
                        }`}
                      >
                        {dict.quran.mushafScroll} ({totalPages})
                      </button>
                    </div>

                    {mushafViewMode === 'paged' && totalPages > 0 && (
                      <div className="flex items-center gap-1.5 text-xs">
                        <button
                          type="button"
                          onClick={() =>
                            setMushafPageIdx((p) => Math.max(0, p - 1))
                          }
                          disabled={safePageIdx === 0}
                          aria-label={dict.quran.prevMushafAria}
                          className="inline-flex min-h-[34px] items-center gap-1 whitespace-nowrap rounded-lg border border-border-strong bg-surface px-2.5 font-medium text-ink transition-colors hover:bg-surface-hover disabled:opacity-40"
                        >
                          <ChevronLeft className="h-3.5 w-3.5 rtl:rotate-180" />
                          <span>{dict.quran.prevPage}</span>
                        </button>
                        <span className="font-mono-tabular whitespace-nowrap px-2 text-ink-secondary">
                          {safePageIdx + 1} / {totalPages}
                          {activePageGroup?.pageNumber
                            ? ` · ${dict.quran.pageWord} ${activePageGroup.pageNumber}`
                            : ''}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setMushafPageIdx((p) =>
                              Math.min(totalPages - 1, p + 1)
                            )
                          }
                          disabled={safePageIdx >= totalPages - 1}
                          aria-label={dict.quran.nextMushafAria}
                          className="inline-flex min-h-[34px] items-center gap-1 whitespace-nowrap rounded-lg border border-border-strong bg-surface px-2.5 font-medium text-ink transition-colors hover:bg-surface-hover disabled:opacity-40"
                        >
                          <span>{dict.quran.nextPage}</span>
                          <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Active / Selected Ayah Meal & Turkish Pronunciation Strip */}
                  {activeMushafAyahObj && (
                    <div className="rounded-xl border border-[color-mix(in_oklab,var(--mushaf-gold)_50%,transparent)] bg-surface-alt px-4 py-3.5 shadow-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-semibold mushaf-gold-text">
                          {dict.quran.selectedAyah}: {currentSurahName}{' '}
                          {selectedSurah}:{activeMushafAyahObj.numberInSurah}
                          {activeMushafAyahObj.page
                            ? ` · ${dict.quran.pageWord} ${activeMushafAyahObj.page}`
                            : ''}
                          {tapToRecite ? ` · ${dict.quran.tapAyahToListenHint}` : ''}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              playingTarget ===
                              activeMushafAyahObj.numberInSurah
                                ? handleTogglePauseResume()
                                : playTarget(activeMushafAyahObj.numberInSurah)
                            }
                            className="inline-flex min-h-[34px] items-center gap-1.5 whitespace-nowrap rounded-lg bg-accent px-3 text-xs font-medium text-on-accent"
                          >
                            {playingTarget ===
                              activeMushafAyahObj.numberInSurah && !isPaused ? (
                              <>
                                <Pause className="h-3.5 w-3.5" />
                                <span>{dict.quran.pause}</span>
                              </>
                            ) : (
                              <>
                                <Volume2 className="h-3.5 w-3.5" />
                                <span>{dict.quran.listenAyah}</span>
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleBookmarkAyah(
                                activeMushafAyahObj.numberInSurah
                              )
                            }
                            className="inline-flex min-h-[34px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-border-strong bg-surface px-3 text-xs font-medium text-ink hover:bg-surface-hover"
                          >
                            <Bookmark className="h-3.5 w-3.5" />
                            <span>{dict.quran.bookmarkHere}</span>
                          </button>
                        </div>
                      </div>
                      {showTransliteration && (() => {
                        const reading = resolveAyahTurkishReading(
                          activeMushafAyahObj.arabic,
                          activeMushafAyahObj.transliteration
                        );
                        return reading ? (
                          <p className="mt-2 text-xs sm:text-sm font-medium text-accent-text leading-relaxed">
                            <span className="text-xs font-semibold text-ink-muted me-1.5">
                              {dict.quran.translitLabel}:
                            </span>
                            {reading}
                          </p>
                        ) : null;
                      })()}
                      <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                        {resolvePrimaryMeal(activeMushafAyahObj)}
                      </p>
                    </div>
                  )}

                  {/* Gilded Bilgisayar Hatli Mushaf Pages */}
                  <div className="space-y-6">
                    {renderedPages.map(({ group, actualIdx }) => {
                      const isFirstPage = actualIdx === 0;
                      const hasSajda = group.ayahs.some((a) => a.sajda);
                      return (
                        <div
                          key={`${group.pageNumber ?? 'nopage'}-${actualIdx}`}
                          className="mushaf-leaf rounded-2xl p-2.5 sm:p-4"
                        >
                          <div className="mushaf-frame-outer rounded-xl p-1.5 sm:p-2">
                            <div className="relative mushaf-frame-inner rounded-lg px-4 py-6 sm:px-9 sm:py-8">
                              <MushafCornerSpandrel position="tl" />
                              <MushafCornerSpandrel position="tr" />
                              <MushafCornerSpandrel position="bl" />
                              <MushafCornerSpandrel position="br" />

                              {/* Quiet Archival Header Inside Gilded Frame */}
                              <div
                                className="mb-5 flex items-center justify-between border-b pb-2.5 px-4 text-[11px] sm:text-xs font-semibold tracking-wide"
                                style={{
                                  borderColor:
                                    'color-mix(in oklab, var(--mushaf-gold) 45%, transparent)',
                                }}
                              >
                                <span className="mushaf-gold-text">
                                  {group.juzNumber
                                    ? `${dict.quran.juzWord} ${group.juzNumber}`
                                    : `${currentMeta.ayahCount} ${dict.quran.ayahWord}`}
                                </span>
                                <span className="text-ink-secondary">
                                  {lang === 'tr' || lang === 'az' || lang === 'uz'
                                    ? `${currentSurahName} ${dict.quran.surahWord}`
                                    : `${dict.quran.surahWord} ${currentSurahName}`}
                                </span>
                                <span className="mushaf-gold-text">
                                  {group.pageNumber
                                    ? `${dict.quran.pageWord} ${group.pageNumber}`
                                    : `${dict.quran.sectionWord} ${actualIdx + 1}`}
                                </span>
                              </div>

                              {/* Illuminated Surah Serlevha & Besmele on First Page */}
                              {isFirstPage && (
                                <>
                                  <MushafSurahSerlevha
                                    nameAr={currentMeta.nameAr}
                                    nameTr={currentMeta.nameTr}
                                    revelation={currentMeta.revelation}
                                    ayahCount={currentMeta.ayahCount}
                                    surahNumber={currentMeta.number}
                                  />

                                  {hasBesmeleBanner && (
                                    <div
                                      ref={besmeleContainerRef}
                                      className={`mb-5 rounded-xl border px-3 py-3 transition-colors ${
                                        playingTarget === 'besmele'
                                          ? 'mushaf-ayah-active'
                                          : ''
                                      }`}
                                      style={{
                                        borderColor:
                                          'color-mix(in oklab, var(--mushaf-gold) 45%, transparent)',
                                      }}
                                    >
                                      <TrackedArabicLine
                                        tokens={besmeleTokens}
                                        activeWordIndex={activeWordIndex}
                                        isPlayingLine={
                                          playingTarget === 'besmele'
                                        }
                                        scaleIndex={Math.min(scaleIndex, 2)}
                                        centered
                                        variant="mushaf"
                                      />
                                      <div className="mt-1 flex justify-center">
                                        <button
                                          type="button"
                                          onClick={() =>
                                            playingTarget === 'besmele'
                                              ? handleTogglePauseResume()
                                              : playTarget('besmele', {
                                                  autoAdvanceOverride: true,
                                                })
                                          }
                                          className="inline-flex min-h-[30px] items-center gap-1.5 rounded-lg px-2.5 text-[11px] font-medium mushaf-gold-text transition-colors hover:bg-[var(--mushaf-gold-tint)]"
                                        >
                                          {playingTarget === 'besmele' &&
                                          !isPaused ? (
                                            <>
                                              <Pause className="h-3 w-3" />
                                              <span>{dict.quran.pause}</span>
                                            </>
                                          ) : (
                                            <>
                                              <Volume2 className="h-3 w-3" />
                                              <span>
                                                {dict.quran.listenFromBesmele}
                                              </span>
                                            </>
                                          )}
                                        </button>
                                      </div>
                                    </div>
                                  )}

                                  {selectedSurah === 9 && (
                                    <p className="mb-4 text-center text-xs text-ink-secondary">
                                      {dict.quran.noBesmeleSurah9}
                                    </p>
                                  )}
                                </>
                              )}

                              {/* Justified Computer-Naskh Flowing Quranic Text */}
                              <div
                                dir="rtl"
                                lang="ar"
                                className={`font-mushaf ${
                                  MUSHAF_SCALE_CLASSES[scaleIndex] ??
                                  MUSHAF_SCALE_CLASSES[2]
                                } text-justify text-[var(--mushaf-ink)]`}
                              >
                                {group.ayahs.map((ayah) => {
                                  const isPlaying =
                                    playingTarget === ayah.numberInSurah;
                                  const isSelected =
                                    selectedMushafAyah === ayah.numberInSurah;
                                  const isHighlighted =
                                    highlightedAyah === ayah.numberInSurah;
                                  const tokenInfo = isPlaying
                                    ? tokenizedAyahs.get(ayah.numberInSurah)
                                    : undefined;
                                  return (
                                    <span
                                      key={ayah.numberInSurah}
                                      ref={(el) => {
                                        ayahRefs.current[ayah.numberInSurah] =
                                          el;
                                      }}
                                      onClick={() => {
                                        setSelectedMushafAyah(
                                          ayah.numberInSurah
                                        );
                                        if (tapToRecite) {
                                          if (isPlaying) {
                                            handleTogglePauseResume();
                                          } else {
                                            playTarget(ayah.numberInSurah);
                                          }
                                        }
                                      }}
                                      onDoubleClick={() => {
                                        if (!tapToRecite) {
                                          playTarget(ayah.numberInSurah);
                                        }
                                      }}
                                      title={
                                        tapToRecite
                                          ? dict.quran.tapAyahToListenHint
                                          : dict.quran.ayahDoubleClickHint
                                      }
                                      className={`cursor-pointer rounded-md px-1 transition-colors ${
                                        isPlaying
                                          ? 'mushaf-ayah-active'
                                          : isHighlighted || isSelected
                                            ? 'mushaf-ayah-selected'
                                            : 'hover:bg-[var(--mushaf-gold-tint)]'
                                      }`}
                                    >
                                      {isPlaying && tokenInfo
                                        ? tokenInfo.tokens.map((token, idx) => {
                                            const isWordActive =
                                              token.wordIndex !== null &&
                                              activeWordIndex ===
                                                token.wordIndex;
                                            return (
                                              <span
                                                key={`${idx}-${token.text}`}
                                              >
                                                <span
                                                  ref={
                                                    isWordActive
                                                      ? activeMushafWordRef
                                                      : undefined
                                                  }
                                                  className={
                                                    isWordActive
                                                      ? 'relative inline-block rounded-md bg-[var(--mushaf-gold-tint)] px-1 mushaf-gold-text'
                                                      : token.wordIndex === null
                                                        ? 'text-ink-muted'
                                                        : ''
                                                  }
                                                >
                                                  {token.text}
                                                  {isWordActive && (
                                                    <span
                                                      aria-hidden="true"
                                                      className="pointer-events-none absolute -bottom-2.5 left-1/2 flex -translate-x-1/2 items-center justify-center mushaf-gold-text"
                                                    >
                                                      <svg
                                                        viewBox="0 0 12 10"
                                                        className="h-2.5 w-2.5"
                                                        fill="currentColor"
                                                      >
                                                        <path d="M6 1L11 9H1L6 1Z" />
                                                      </svg>
                                                    </span>
                                                  )}
                                                </span>
                                                {idx <
                                                tokenInfo.tokens.length - 1
                                                  ? ' '
                                                  : ''}
                                              </span>
                                            );
                                          })
                                        : ayah.arabic}{' '}
                                      <MushafAyahMedallion
                                        ayahNumber={ayah.numberInSurah}
                                        isPlaying={isPlaying}
                                        isSelected={
                                          isSelected || isHighlighted
                                        }
                                      />{' '}
                                    </span>
                                  );
                                })}
                              </div>

                              {/* Gilded Page Footer Medallion */}
                              <MushafPageFooter
                                pageNumber={group.pageNumber}
                                juzNumber={group.juzNumber}
                                ayahCount={group.ayahs.length}
                                hasSajda={hasSajda}
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Bottom Paged Navigation Bar */}
                  {mushafViewMode === 'paged' && totalPages > 1 && (
                    <div className="flex items-center justify-between gap-2 pt-1 text-xs">
                      <button
                        type="button"
                        onClick={() =>
                          setMushafPageIdx((p) => Math.max(0, p - 1))
                        }
                        disabled={safePageIdx === 0}
                        className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-border-strong bg-surface px-3.5 font-medium text-ink transition-colors hover:bg-surface-hover disabled:opacity-40"
                      >
                        <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
                        <span>{dict.quran.prevPageFull}</span>
                      </button>
                      <span className="font-mono-tabular text-ink-muted">
                        {dict.quran.pageWord} {safePageIdx + 1} / {totalPages}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setMushafPageIdx((p) =>
                            Math.min(totalPages - 1, p + 1)
                          )
                        }
                        disabled={safePageIdx >= totalPages - 1}
                        className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-border-strong bg-surface px-3.5 font-medium text-ink transition-colors hover:bg-surface-hover disabled:opacity-40"
                      >
                        <span>{dict.quran.nextPageFull}</span>
                        <ChevronRight className="h-4 w-4 rtl:rotate-180" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })()
          ) : (
            /* Verse-by-Verse / Meal-only / Arabic-only Views */
            <div className="divide-y divide-divider">
              {surahData?.ayahs.map((ayah) => {
                const isPlaying = playingTarget === ayah.numberInSurah;
                const isHighlighted = highlightedAyah === ayah.numberInSurah;
                const isBookmarked =
                  bookmark?.surahNumber === selectedSurah &&
                  bookmark?.ayahNumber === ayah.numberInSurah;
                const favId = `${selectedSurah}:${ayah.numberInSurah}`;
                const isFavorite = favorites.some((f) => f.id === favId);
                const noteText = ayahNotes[favId];
                const tokenInfo = tokenizedAyahs.get(ayah.numberInSurah);
                const primaryMeal = resolvePrimaryMeal(ayah);
                const compareMeal =
                  compareMealSource !== 'none'
                    ? getAyahMealText(ayah, compareMealSource)
                    : null;
                const compareMealLabel =
                  MEAL_OPTIONS.find((m) => m.id === compareMealSource)?.label ??
                  '';

                return (
                  <article
                    key={ayah.numberInSurah}
                    ref={(el) => {
                      ayahRefs.current[ayah.numberInSurah] = el;
                    }}
                    className={`py-6 transition-colors ${
                      isPlaying
                        ? 'bg-accent/10 -mx-4 px-4 rounded-xl '
                        : isHighlighted
                          ? 'bg-gold-soft -mx-4 px-4 rounded-xl '
                          : ''
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                      <div className="flex items-center gap-2 text-xs text-ink-muted">
                        <span className="font-mono-tabular font-semibold text-accent-text">
                          {selectedSurah}:{ayah.numberInSurah}
                        </span>
                        {ayah.juz && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>
                              {dict.quran.juzWord} {ayah.juz}
                            </span>
                          </>
                        )}
                        {ayah.page && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>
                              {dict.quran.pageWord} {ayah.page}
                            </span>
                          </>
                        )}
                        {ayah.sajda && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-gold">
                              {dict.quran.sajdaNote}
                            </span>
                          </>
                        )}
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            isPlaying
                              ? handleTogglePauseResume()
                              : playTarget(ayah.numberInSurah)
                          }
                          aria-label={t('quran.listenAyahAria', {
                            ayah: ayah.numberInSurah,
                          })}
                          title={dict.quran.listenTitle}
                          className={`inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg transition-colors ${
                            isPlaying
                              ? 'bg-accent/15 text-accent-text '
                              : 'text-ink-secondary hover:bg-surface-muted hover:text-accent-text '
                          }`}
                        >
                          {isPlaying && !isPaused ? (
                            <Pause className="h-4 w-4" />
                          ) : (
                            <Volume2 className="h-4 w-4" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleBookmarkAyah(ayah.numberInSurah)}
                          aria-label={t('quran.bookmarkAyahAria', {
                            ayah: ayah.numberInSurah,
                          })}
                          title={dict.quran.bookmarkTitle}
                          className={`inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg transition-colors ${
                            isBookmarked
                              ? 'text-accent-text bg-accent/12 '
                              : 'text-ink-secondary hover:bg-surface-muted '
                          }`}
                        >
                          <Bookmark className="h-4 w-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleToggleFavoriteAyah(
                              ayah.numberInSurah,
                              primaryMeal
                            )
                          }
                          aria-label={t('quran.favAyahAria', {
                            ayah: ayah.numberInSurah,
                          })}
                          title={dict.quran.favTitle}
                          className={`inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg transition-colors ${
                            isFavorite
                              ? 'text-danger bg-danger-soft '
                              : 'text-ink-secondary hover:bg-surface-muted '
                          }`}
                        >
                          <Heart
                            className={`h-4 w-4 ${
                              isFavorite ? 'fill-current' : ''
                            }`}
                          />
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleOpenNoteEditor(ayah.numberInSurah)
                          }
                          aria-label={t('quran.noteAyahAria', {
                            ayah: ayah.numberInSurah,
                          })}
                          title={dict.quran.noteTitle}
                          className={`inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg transition-colors ${
                            noteText || editingNoteAyah === ayah.numberInSurah
                              ? 'text-gold bg-gold-soft '
                              : 'text-ink-secondary hover:bg-surface-muted '
                          }`}
                        >
                          <StickyNote className="h-4 w-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleCopyAyah(
                              ayah.numberInSurah,
                              ayah.arabic,
                              primaryMeal,
                              ayah.transliteration
                            )
                          }
                          aria-label={t('quran.copyAyahAria', {
                            ayah: ayah.numberInSurah,
                          })}
                          title={dict.quran.copyTitle}
                          className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg text-ink-secondary hover:bg-surface-muted "
                        >
                          {copiedAyah === ayah.numberInSurah ? (
                            <Check className="h-4 w-4 text-accent-text" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    {displayMode !== 'turkish' && tokenInfo && (
                      <div
                        role={tapToRecite ? 'button' : undefined}
                        tabIndex={tapToRecite ? 0 : undefined}
                        onClick={
                          tapToRecite
                            ? () =>
                                isPlaying
                                  ? handleTogglePauseResume()
                                  : playTarget(ayah.numberInSurah)
                            : undefined
                        }
                        onKeyDown={
                          tapToRecite
                            ? (e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  if (isPlaying) handleTogglePauseResume();
                                  else playTarget(ayah.numberInSurah);
                                }
                              }
                            : undefined
                        }
                        title={
                          tapToRecite
                            ? dict.quran.tapAyahToListenHint
                            : undefined
                        }
                        className={
                          tapToRecite
                            ? 'cursor-pointer rounded-xl border border-[color-mix(in_oklab,var(--mushaf-gold)_30%,transparent)] bg-[var(--mushaf-gold-tint)]/35 px-3 py-2.5 transition-colors hover:border-[var(--mushaf-gold)]'
                            : undefined
                        }
                      >
                        <TrackedArabicLine
                          tokens={tokenInfo.tokens}
                          activeWordIndex={activeWordIndex}
                          isPlayingLine={isPlaying}
                          scaleIndex={scaleIndex}
                          ayahNumber={ayah.numberInSurah}
                        />
                      </div>
                    )}

                    {showTransliteration &&
                      displayMode !== 'arabic' &&
                      (() => {
                        const reading = resolveAyahTurkishReading(
                          ayah.arabic,
                          ayah.transliteration
                        );
                        return reading ? (
                          <p
                            className={`mt-2.5 font-medium text-accent-text ${
                              TRANSLIT_SCALE_CLASSES[scaleIndex] ??
                              TRANSLIT_SCALE_CLASSES[2]
                            }`}
                          >
                            <span className="text-xs font-semibold text-ink-muted me-1.5">
                              {dict.quran.translitLabel}:
                            </span>
                            {reading}
                          </p>
                        ) : null;
                      })()}

                    {displayMode !== 'arabic' && (
                      <div className="mt-2.5 space-y-2 max-w-3xl">
                        <p
                          className={`${
                            TURKISH_SCALE_CLASSES[scaleIndex] ??
                            TURKISH_SCALE_CLASSES[2]
                          } text-ink-secondary `}
                        >
                          {primaryMeal}
                        </p>

                        {compareMeal && (
                          <div className="pt-2 border-t border-dashed border-border-subtle">
                            <div className="text-[11px] font-medium text-ink-muted mb-0.5">
                              {compareMealLabel}
                            </div>
                            <p className="text-sm leading-relaxed text-ink-secondary">
                              {compareMeal}
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    {noteText && editingNoteAyah !== ayah.numberInSurah && (
                      <div className="mt-3 rounded-xl border border-border-subtle bg-surface-alt px-3.5 py-2.5 text-xs text-ink-secondary ">
                        <span className="font-semibold text-gold">
                          {dict.quran.myNoteLabel}{' '}
                        </span>
                        <span>{noteText}</span>
                      </div>
                    )}

                    {editingNoteAyah === ayah.numberInSurah && (
                      <div className="mt-3 space-y-2 rounded-xl border border-border-strong bg-surface-alt p-3 ">
                        <textarea
                          rows={2}
                          value={noteDraft}
                          onChange={(e) => setNoteDraft(e.target.value)}
                          placeholder={dict.quran.noteTextareaPlaceholder}
                          className="w-full rounded-lg border border-border-strong bg-surface p-2.5 text-xs text-ink focus:border-accent-text focus:outline-none "
                        />
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingNoteAyah(null)}
                            className="min-h-[34px] rounded-lg px-3 text-xs font-medium text-ink-secondary hover:text-ink "
                          >
                            {dict.app.cancel}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSaveNote(ayah.numberInSurah)}
                            className="min-h-[34px] rounded-lg bg-accent px-3.5 text-xs font-medium text-on-accent hover:bg-accent-hover "
                          >
                            {dict.quran.saveNoteBtn}
                          </button>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}

          {/* Bottom Surah Navigation & Hatim Completion */}
          {!isLoading && !loadError && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-divider pt-5 ">
              <button
                type="button"
                disabled={selectedSurah <= 1}
                onClick={() => setSelectedSurah((s) => Math.max(1, s - 1))}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-border-strong px-3.5 text-xs font-medium disabled:opacity-40 hover:border-accent-text "
              >
                <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
                <span>{dict.quran.prevSurah}</span>
              </button>

              <button
                type="button"
                onClick={() => handleToggleCompletedSurah(selectedSurah)}
                className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-lg px-4 text-xs font-medium transition-colors ${
                  isSurahCompleted
                    ? 'bg-accent/15 text-accent-text '
                    : 'bg-accent text-on-accent hover:bg-accent-hover '
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>
                  {isSurahCompleted
                    ? dict.quran.markedCompletedFull
                    : dict.quran.markCompletedFull}
                </span>
              </button>

              <button
                type="button"
                disabled={selectedSurah >= 114}
                onClick={() => setSelectedSurah((s) => Math.min(114, s + 1))}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-border-strong px-3.5 text-xs font-medium disabled:opacity-40 hover:border-accent-text "
              >
                <span>{dict.quran.nextSurah}</span>
                <ChevronRight className="h-4 w-4 rtl:rotate-180" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Compact Sticky Mini Audio Player Bar */}
      {playingTarget !== null && (
        <div className="fixed bottom-3 left-3 right-3 z-40 mx-auto max-w-2xl theme-card rounded-2xl border border-border-strong bg-surface/95 px-4 py-2.5 shadow-lg backdrop-blur-md ">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs font-semibold text-ink truncate">
                <span>
                  {currentSurahName} {dict.quran.surahWord} ·{' '}
                  {playingTarget === 'besmele'
                    ? dict.quran.besmeleWord
                    : `${dict.quran.ayahWord} ${playingTarget}`}
                  {repeatMode !== 'off'
                    ? ` · ${t('quran.repeatCounter', { count: repeatIteration })}`
                    : ''}
                </span>
                {isBuffering && (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-accent-text shrink-0" />
                )}
              </div>
              <div className="text-[11px] text-ink-muted truncate">
                {activeReciterLoc.name}
                {playbackSource === 'offline'
                  ? ` · ${dict.quran.offlineAudioSource}`
                  : playbackSource === 'online'
                    ? ` · ${dict.quran.onlineAudioSource}`
                    : ''}
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => handleStepAyah(-1)}
                aria-label={dict.quran.prevAyahAria}
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-ink-secondary hover:bg-surface-muted "
              >
                <SkipBack className="h-4 w-4 rtl:rotate-180" />
              </button>
              <button
                type="button"
                onClick={handleTogglePauseResume}
                aria-label={isPaused ? dict.quran.resume : dict.quran.pause}
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg bg-accent text-on-accent hover:bg-accent-hover "
              >
                {isPaused ? (
                  <Play className="h-4 w-4" />
                ) : (
                  <Pause className="h-4 w-4" />
                )}
              </button>
              <button
                type="button"
                onClick={() => handleStepAyah(1)}
                aria-label={dict.quran.nextAyahAria}
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-ink-secondary hover:bg-surface-muted "
              >
                <SkipForward className="h-4 w-4 rtl:rotate-180" />
              </button>
              <button
                type="button"
                onClick={handleCycleSpeed}
                className="hidden sm:inline-flex min-h-[40px] items-center justify-center rounded-lg px-2 font-mono-tabular text-xs font-medium text-ink-secondary hover:bg-surface-muted "
              >
                {playbackSpeed}x
              </button>
              <button
                type="button"
                onClick={stopAudio}
                aria-label={dict.quran.closeAudioAria}
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-ink-secondary hover:bg-danger-soft hover:text-danger "
              >
                <Square className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

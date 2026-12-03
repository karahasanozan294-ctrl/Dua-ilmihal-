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
} from 'lucide-react';
import { normalizeTurkish } from '../data/cities';
import {
  ArabicWordToken,
  BESMELE_ARABIC,
  BESMELE_TURKISH,
  ChapterWordTimings,
  estimateWordWeights,
  FEATURED_PASSAGES,
  fetchChapterWordTimings,
  fetchSurahContent,
  getAyahAudioUrl,
  getAyahMealText,
  getBesmeleAudioUrl,
  getOfflineCachedSurahNumbers,
  getReciterById,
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
import {
  controlNativeQuran,
  isNativeAndroid,
  startNativeQuranQueue,
  stopNativeQuranPlayback,
  subscribeNativeQuranPlaybackState,
  updateNativeQuranConfig,
} from '../utils/notifications';

type DisplayMode = 'both' | 'mushaf' | 'turkish' | 'arabic';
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
}

const ARABIC_SCALE_CLASSES = [
  'text-xl leading-[2.0]',
  'text-2xl leading-[2.05]',
  'text-[1.75rem] leading-[2.1]',
  'text-3xl leading-[2.15]',
  'text-4xl leading-[2.2]',
] as const;

const MUSHAF_SCALE_CLASSES = [
  'text-xl leading-[2.3]',
  'text-2xl leading-[2.35]',
  'text-[1.75rem] leading-[2.4]',
  'text-3xl leading-[2.45]',
  'text-4xl leading-[2.5]',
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
}

function TrackedArabicLine({
  tokens,
  activeWordIndex,
  isPlayingLine,
  scaleIndex,
  ayahNumber,
  centered = false,
}: TrackedArabicLineProps) {
  const sizeClass =
    ARABIC_SCALE_CLASSES[scaleIndex] ?? ARABIC_SCALE_CLASSES[2];

  return (
    <div
      dir="rtl"
      lang="ar"
      className={`font-arabic ${sizeClass} flex flex-wrap items-start gap-x-2.5 gap-y-1.5 text-[#171A19] dark:text-[#EDF2F0] ${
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
                  ? 'text-[#0F6E56] dark:text-[#34D399] rounded-md bg-[#0F6E56]/12 dark:bg-[#10B981]/20 px-1.5 -mx-1.5 transition-colors duration-100'
                  : token.wordIndex === null
                    ? 'text-[#7C6D4F] dark:text-[#A39574]'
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
                className="h-2.5 w-2.5 text-[#0F6E56] dark:text-[#34D399]"
                fill="currentColor"
              >
                <path d="M6 1L11 9H1L6 1Z" />
              </svg>
            </span>
          </span>
        );
      })}
      {ayahNumber !== undefined && (
        <span className="inline-flex flex-col items-center self-start font-mono-tabular text-sm text-[#0F6E56] dark:text-[#34D399] pt-2 mx-0.5">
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

export function QuranReader({ onOpenTefsir }: QuranReaderProps) {
  const [selectedSurah, setSelectedSurah] = useState<number>(() => {
    try {
      const saved = window.localStorage.getItem('mihrab_quran_surah');
      const num = saved ? Number(saved) : 1;
      return num >= 1 && num <= 114 ? num : 1;
    } catch {
      return 1;
    }
  });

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
  const [mealSource, setMealSource] = useState<MealSourceId>('diyanet');
  const [compareMealSource, setCompareMealSource] = useState<
    MealSourceId | 'none'
  >('none');
  const [showTransliteration, setShowTransliteration] =
    useState<boolean>(false);
  const [scaleIndex, setScaleIndex] = useState<number>(2);

  // Quick Jump & Highlight
  const [jumpAyahInput, setJumpAyahInput] = useState('');
  const [highlightedAyah, setHighlightedAyah] = useState<number | null>(null);
  const [selectedMushafAyah, setSelectedMushafAyah] = useState<number>(1);
  const [editingNoteAyah, setEditingNoteAyah] = useState<number | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  // Full-Quran Text Search
  const [fullSearchQuery, setFullSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<QuranSearchMatch[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  // Offline Precache Progress
  const [cachedSurahCount, setCachedSurahCount] = useState<number>(6);
  const [isPrecaching, setIsPrecaching] = useState(false);
  const precacheAbortRef = useRef<AbortController | null>(null);

  // Surah Data & Audio
  const [surahData, setSurahData] = useState<SurahContent | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [chapterTimings, setChapterTimings] = useState<ChapterWordTimings>({});
  const [besmeleTimings, setBesmeleTimings] = useState<WordTimingSegment[]>([]);

  const [copiedAyah, setCopiedAyah] = useState<number | null>(null);
  const [playingTarget, setPlayingTarget] = useState<PlayingTarget>(null);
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

  useEffect(() => {
    setRepeatStartAyah(1);
    setRepeatEndAyah(Math.min(7, currentMeta.ayahCount));
    setSelectedMushafAyah(1);
    setEditingNoteAyah(null);
  }, [selectedSurah, currentMeta.ayahCount]);

  // Refresh offline cached count
  const refreshOfflineCount = useCallback(() => {
    getOfflineCachedSurahNumbers()
      .then((keys) => setCachedSurahCount(keys.length))
      .catch(() => {});
  }, []);

  useEffect(() => {
    refreshOfflineCount();
  }, [refreshOfflineCount, surahData]);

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
      window.localStorage.setItem(
        'mihrab_quran_hatim',
        JSON.stringify(completedSurahs)
      );
    } catch {
      // Ignore storage errors
    }
  }, [completedSurahs]);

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
    repeatCountRef.current = 1;
    setRepeatIteration(1);
    setPlayingTarget(null);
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
        setLoadError(
          'Sure metni yüklenemedi. İnternet bağlantınızı kontrol edip tekrar deneyin.'
        );
        setIsLoading(false);
      });

    return () => {
      controller.abort();
    };
  }, [selectedSurah, stopAudio]);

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

    const timer = window.setTimeout(() => {
      const node = ayahRefs.current[targetAyah];
      if (node) {
        node.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      setHighlightedAyah(targetAyah);
      window.setTimeout(() => {
        setHighlightedAyah((prev) => (prev === targetAyah ? null : prev));
      }, 3200);
    }, 80);

    return () => window.clearTimeout(timer);
  }, [surahData]);

  const navigateToSurahAyah = useCallback(
    (surahNumber: number, ayahNumber: number) => {
      setMobileListOpen(false);
      if (surahNumber === selectedSurah && surahData) {
        const clamped = Math.max(
          1,
          Math.min(surahData.meta.ayahCount, ayahNumber)
        );
        setSelectedMushafAyah(clamped);
        const node = ayahRefs.current[clamped];
        if (node) {
          node.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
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
    [selectedSurah, surahData]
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
      if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
        try {
          navigator.mediaSession.metadata = null;
          navigator.mediaSession.playbackState = 'none';
        } catch {
          // Ignore MediaSession cleanup errors
        }
      }
      precacheAbortRef.current?.abort();
    };
  }, [stopTrackingLoop]);

  // Smooth auto-scroll when active ayah changes
  useEffect(() => {
    if (playingTarget === null) return;
    if (typeof playingTarget === 'number') {
      setSelectedMushafAyah(playingTarget);
    }
    const node =
      playingTarget === 'besmele'
        ? besmeleContainerRef.current
        : ayahRefs.current[playingTarget];
    if (node) {
      node.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [playingTarget]);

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
      const reciterId = options?.reciterId ?? selectedReciterRef.current;
      const surahNum = selectedSurahRef.current;

      const effectiveTarget: Exclude<PlayingTarget, null> =
        target === 'besmele' && (surahNum === 9 || surahNum === 1) ? 1 : target;

      const url =
        effectiveTarget === 'besmele'
          ? getBesmeleAudioUrl(reciterId)
          : getAyahAudioUrl(reciterId, surahNum, effectiveTarget);

      if (!options?.preserveRepeatCount) {
        repeatCountRef.current = 1;
        setRepeatIteration(1);
      }

      if (isNativeAndroid()) {
        const sMeta =
          SURAH_CATALOG.find((s) => s.number === surahNum) ?? SURAH_CATALOG[0];
        const reciter = getReciterById(reciterId);
        const tracks: { id: string; title: string; url: string }[] = [];
        if (surahNum !== 1 && surahNum !== 9) {
          tracks.push({
            id: 'besmele',
            title: `${sMeta.nameTr} Suresi · Besmele`,
            url: getBesmeleAudioUrl(reciterId),
          });
        }
        const totalAyahs = surahDataRef.current?.ayahs.length ?? sMeta.ayahCount;
        for (let i = 1; i <= totalAyahs; i++) {
          tracks.push({
            id: String(i),
            title: `${sMeta.nameTr} Suresi · ${i}. Ayet`,
            url: getAyahAudioUrl(reciterId, surahNum, i),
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
          artist: reciter.nameTr,
          album: "Namaz Vakitleri Ve Kuran'ı Kerim Uygulaması",
          autoContinue: options?.autoAdvanceOverride ?? autoContinueRef.current,
          repeatMode: repeatModeRef.current,
          repeatStartIndex,
          repeatEndIndex,
          playbackSpeed: playbackSpeedRef.current,
        }).then((started) => {
          if (!started) {
            setPlayingTarget(null);
            setIsPaused(false);
            setIsBuffering(false);
            setActiveWordIndex(null);
            setAudioError(
              'Ses oynatıcı başlatılamadı. Lütfen tekrar deneyin.'
            );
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
      audio.src = url;
      audio.playbackRate = playbackSpeedRef.current;

      setAudioError(null);
      setPlayingTarget(effectiveTarget);
      setIsPaused(false);
      setIsBuffering(true);
      setActiveWordIndex(0);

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
        if (playSessionRef.current === sessionId && audio.paused && !audio.ended) {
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
        setIsPaused(false);
        setIsBuffering(false);
        setActiveWordIndex(null);
      };

      audio.onerror = () => {
        if (playSessionRef.current !== sessionId) return;
        stopTrackingLoop();
        setPlayingTarget(null);
        setIsPaused(false);
        setIsBuffering(false);
        setActiveWordIndex(null);
        setAudioError(
          'Ses dosyası yüklenemedi. Farklı bir Kurra Hafız seçebilir veya internet bağlantınızı kontrol edebilirsiniz.'
        );
      };

      startTrackingLoop(audio, effectiveTarget, sessionId);

      audio.play().catch(() => {
        if (playSessionRef.current !== sessionId) return;
        stopTrackingLoop();
        setPlayingTarget(null);
        setIsPaused(false);
        setIsBuffering(false);
        setActiveWordIndex(null);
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

    const reciter = getReciterById(selectedReciterId);
    const title =
      playingTarget === 'besmele'
        ? `${currentMeta.nameTr} Suresi · Besmele`
        : `${currentMeta.nameTr} Suresi · ${playingTarget}. Ayet`;
    const artist = reciter.nameTr;
    const album = "Namaz Vakitleri Ve Kuran'ı Kerim Uygulaması";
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
      surahName: currentMeta.nameTr,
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
          surahName: currentMeta.nameTr,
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
    parts.push(`(${currentMeta.nameTr} Suresi, ${ayahNumber}. Ayet)`);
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
      const results = await searchQuranText(fullSearchQuery);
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

  const filteredSurahs = useMemo(() => {
    const q = normalizeTurkish(surahSearch);
    return SURAH_CATALOG.filter((s) => {
      if (revelationFilter !== 'all' && s.revelation !== revelationFilter) {
        return false;
      }
      if (!q) return true;
      const hay = normalizeTurkish(`${s.number} ${s.nameTr} ${s.meaningTr}`);
      return hay.includes(q);
    });
  }, [surahSearch, revelationFilter]);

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
          ? `${juzArr[0]}. Cüz`
          : `${juzArr[0]}–${juzArr[juzArr.length - 1]}. Cüz`;
    const pageLabel =
      pageArr.length === 0
        ? null
        : pageArr.length === 1
          ? `Sayfa ${pageArr[0]}`
          : `Sayfa ${pageArr[0]}–${pageArr[pageArr.length - 1]}`;
    return { juzLabel, pageLabel };
  }, [surahData]);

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
          surahName: meta?.nameTr ?? `Sure ${surahNum}`,
          text,
        };
      })
      .sort((a, b) =>
        a.surahNumber !== b.surahNumber
          ? a.surahNumber - b.surahNumber
          : a.ayahNumber - b.ayahNumber
      );
  }, [ayahNotes]);

  const activeReciter = getReciterById(selectedReciterId);
  const hasBesmeleBanner = selectedSurah !== 1 && selectedSurah !== 9;
  const activeMealLabel =
    MEAL_OPTIONS.find((m) => m.id === mealSource)?.label ?? 'Diyanet İşleri';
  const isSurahCompleted = completedSurahs.includes(selectedSurah);

  return (
    <section className="space-y-6 pb-24">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Mobile Directory Trigger */}
        <div className="lg:hidden rounded-2xl border border-[#E5E0D5] bg-[#FFFFFF] p-4 dark:border-[#1E2936] dark:bg-[#121A24]">
          <button
            type="button"
            onClick={() => setMobileListOpen((prev) => !prev)}
            className="flex w-full min-h-[44px] items-center justify-between text-left"
          >
            <div className="min-w-0">
              <div className="text-xs text-[#666C68] dark:text-[#8E9BA4]">
                Fihrist · Sure, Cüz, Arama ve Kayıtlar
              </div>
              <div className="font-display text-lg font-semibold text-[#171A19] dark:text-[#EDF2F0] truncate">
                {currentMeta.number}. {currentMeta.nameTr} ({currentMeta.nameAr})
              </div>
            </div>
            <ChevronDown
              className={`h-5 w-5 shrink-0 text-[#575C59] transition-transform ${
                mobileListOpen ? 'rotate-180' : ''
              }`}
            />
          </button>
        </div>

        {/* Left Sidebar: Comprehensive Directory (Sureler | Cüzler | Arama | Kayıtlar) */}
        <aside
          className={`${
            mobileListOpen ? 'block' : 'hidden'
          } lg:block lg:col-span-4 rounded-2xl border border-[#E5E0D5] bg-[#FFFFFF] p-4 dark:border-[#1E2936] dark:bg-[#121A24] lg:sticky lg:top-20`}
        >
          <div className="space-y-3 pb-3 border-b border-[#EEEAE0] dark:border-[#1E2936]">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-[#171A19] dark:text-[#EDF2F0]">
                Kur’an-ı Kerim
              </h2>
              <span className="font-mono-tabular text-xs text-[#666C68] dark:text-[#8E9BA4]">
                Hatim {completedSurahs.length}/114
              </span>
            </div>

            {/* 4 Sidebar Navigation Tabs */}
            <div
              role="tablist"
              aria-label="Kur’an Gezinti Sekmeleri"
              className="grid grid-cols-4 gap-1 rounded-lg bg-[#F1EEE7] p-1 dark:bg-[#18222E]"
            >
              {(
                [
                  { id: 'surah', label: 'Sureler' },
                  { id: 'juz', label: 'Cüzler' },
                  { id: 'search', label: 'Ara' },
                  { id: 'saved', label: 'Kayıtlar' },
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
                      ? 'bg-white text-[#171A19] shadow-xs dark:bg-[#233142] dark:text-[#EDF2F0]'
                      : 'text-[#575C59] hover:text-[#171A19] dark:text-[#9CA7B0]'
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
                className="flex w-full min-h-[42px] items-center justify-between rounded-xl border border-[#0F6E56]/30 bg-[#0F6E56]/6 px-3 py-2 text-left text-xs transition-colors hover:bg-[#0F6E56]/12 dark:border-[#34D399]/30 dark:bg-[#10B981]/10"
              >
                <span className="inline-flex items-center gap-1.5 font-medium text-[#0F6E56] dark:text-[#34D399] truncate">
                  <Bookmark className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">
                    Kaldığım Yer: {bookmark.surahName}, {bookmark.ayahNumber}. Ayet
                  </span>
                </span>
                <span className="text-[#575C59] dark:text-[#9CA7B0] shrink-0 ml-2">
                  Git
                </span>
              </button>
            )}
          </div>

          {/* Tab 1: 114 Surahs */}
          {sidebarTab === 'surah' && (
            <div className="mt-3 space-y-2.5">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#666C68] dark:text-[#8E9BA4]"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={surahSearch}
                  onChange={(e) => setSurahSearch(e.target.value)}
                  placeholder="Sure adı, numara veya anlam..."
                  className="w-full min-h-[42px] rounded-xl border border-[#DDD7C9] bg-[#FAF9F6] pl-9 pr-3 text-xs text-[#171A19] placeholder:text-[#7D827E] focus:border-[#0F6E56] focus:outline-none dark:border-[#243242] dark:bg-[#0D141C] dark:text-[#EDF2F0]"
                />
              </div>

              <div className="grid grid-cols-3 gap-1 rounded-lg bg-[#F1EEE7] p-1 dark:bg-[#18222E]">
                {(
                  [
                    { id: 'all', label: 'Tümü (114)' },
                    { id: 'Mekke', label: 'Mekke' },
                    { id: 'Medine', label: 'Medine' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setRevelationFilter(f.id)}
                    className={`min-h-[34px] rounded-md px-2 text-[11px] font-medium transition-colors whitespace-nowrap ${
                      revelationFilter === f.id
                        ? 'bg-white text-[#171A19] shadow-xs dark:bg-[#233142] dark:text-[#EDF2F0]'
                        : 'text-[#575C59] dark:text-[#9CA7B0]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="max-h-[420px] lg:max-h-[520px] overflow-y-auto divide-y divide-[#EEEAE0] dark:divide-[#1A2532]">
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
                          ? 'bg-[#0F6E56]/8 text-[#0F6E56] dark:bg-[#10B981]/12 dark:text-[#34D399]'
                          : 'hover:bg-[#FAF9F6] dark:hover:bg-[#17222E]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="font-mono-tabular text-xs font-semibold w-7 text-center text-[#666C68] dark:text-[#8E9BA4] shrink-0">
                          {surah.number}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 text-sm font-medium truncate">
                            <span className="truncate">{surah.nameTr}</span>
                            {isDone && (
                              <CheckCircle2
                                className="h-3.5 w-3.5 shrink-0 text-[#0F6E56] dark:text-[#34D399]"
                                aria-label="Okundu"
                              />
                            )}
                          </div>
                          <div className="text-[11px] text-[#666C68] dark:text-[#8E9BA4] truncate">
                            {surah.revelation} · {surah.ayahCount} ayet ·{' '}
                            {surah.meaningTr}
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
                  <div className="py-8 text-center text-xs text-[#666C68] dark:text-[#8E9BA4]">
                    Eşleşen sure bulunamadı.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tab 2: 30 Cüz / Seçkin Ayetler / 15 Secde Ayeti */}
          {sidebarTab === 'juz' && (
            <div className="mt-3 space-y-2.5">
              <div className="grid grid-cols-3 gap-1 rounded-lg bg-[#F1EEE7] p-1 dark:bg-[#18222E]">
                {(
                  [
                    { id: 'juz', label: '30 Cüz' },
                    { id: 'featured', label: 'Seçkinler' },
                    { id: 'sajda', label: 'Secdeler' },
                  ] as const
                ).map((sub) => (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setJuzSubTab(sub.id)}
                    className={`min-h-[34px] rounded-md px-2 text-[11px] font-medium transition-colors whitespace-nowrap ${
                      juzSubTab === sub.id
                        ? 'bg-white text-[#171A19] shadow-xs dark:bg-[#233142] dark:text-[#EDF2F0]'
                        : 'text-[#575C59] dark:text-[#9CA7B0]'
                    }`}
                  >
                    {sub.label}
                  </button>
                ))}
              </div>

              <div className="max-h-[460px] lg:max-h-[550px] overflow-y-auto divide-y divide-[#EEEAE0] dark:divide-[#1A2532]">
                {juzSubTab === 'juz' &&
                  JUZ_CATALOG.map((juz) => {
                    const startMeta = SURAH_CATALOG.find(
                      (s) => s.number === juz.surah
                    );
                    return (
                      <button
                        key={juz.number}
                        type="button"
                        onClick={() =>
                          navigateToSurahAyah(juz.surah, juz.ayah)
                        }
                        className="flex w-full min-h-[50px] items-center justify-between gap-2 px-2.5 py-2 text-left hover:bg-[#FAF9F6] dark:hover:bg-[#17222E] rounded-lg"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="font-mono-tabular text-xs font-semibold w-7 text-center text-[#0F6E56] dark:text-[#34D399]">
                            {juz.number}
                          </span>
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-[#171A19] dark:text-[#EDF2F0] truncate">
                              {juz.number}. Cüz — {juz.nameTr}
                            </div>
                            <div className="text-[11px] text-[#666C68] dark:text-[#8E9BA4] truncate">
                              {startMeta?.nameTr}, {juz.ayah}. Ayetten başlar
                            </div>
                          </div>
                        </div>
                        <span className="font-mono-tabular text-[11px] text-[#575C59] dark:text-[#9CA7B0] shrink-0">
                          {juz.surah}:{juz.ayah}
                        </span>
                      </button>
                    );
                  })}

                {juzSubTab === 'featured' &&
                  FEATURED_PASSAGES.map((item) => (
                    <button
                      key={`${item.surah}:${item.ayah}`}
                      type="button"
                      onClick={() =>
                        navigateToSurahAyah(item.surah, item.ayah)
                      }
                      className="flex w-full min-h-[50px] items-center justify-between gap-2 px-2.5 py-2 text-left hover:bg-[#FAF9F6] dark:hover:bg-[#17222E] rounded-lg"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#171A19] dark:text-[#EDF2F0] truncate">
                          {item.title}
                        </div>
                        <div className="text-[11px] text-[#666C68] dark:text-[#8E9BA4]">
                          {item.subtitle}
                        </div>
                      </div>
                      <span className="font-mono-tabular text-[11px] font-medium text-[#0F6E56] dark:text-[#34D399] shrink-0">
                        {item.surah}:{item.ayah}
                      </span>
                    </button>
                  ))}

                {juzSubTab === 'sajda' &&
                  SAJDA_AYAH_LIST.map((s) => {
                    const sMeta = SURAH_CATALOG.find(
                      (m) => m.number === s.surah
                    );
                    return (
                      <button
                        key={`${s.surah}:${s.ayah}`}
                        type="button"
                        onClick={() => navigateToSurahAyah(s.surah, s.ayah)}
                        className="flex w-full min-h-[48px] items-center justify-between gap-2 px-2.5 py-2 text-left hover:bg-[#FAF9F6] dark:hover:bg-[#17222E] rounded-lg"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#171A19] dark:text-[#EDF2F0]">
                            {sMeta?.nameTr} Suresi, {s.ayah}. Ayet
                          </div>
                          <div className="text-[11px] text-[#666C68] dark:text-[#8E9BA4]">
                            {s.obligatory
                              ? 'Tilavet Secdesi (Vacip / Kuvvetli)'
                              : 'Tilavet Secdesi Ayeti'}
                          </div>
                        </div>
                        <span className="font-mono-tabular text-[11px] font-medium text-[#0F6E56] dark:text-[#34D399] shrink-0">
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
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#666C68] dark:text-[#8E9BA4]"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={fullSearchQuery}
                    onChange={(e) => setFullSearchQuery(e.target.value)}
                    placeholder="Tüm Kur’an’da kelime ara (örn. sabır, rahmet)..."
                    className="w-full min-h-[42px] rounded-xl border border-[#DDD7C9] bg-[#FAF9F6] pl-9 pr-3 text-xs text-[#171A19] placeholder:text-[#7D827E] focus:border-[#0F6E56] focus:outline-none dark:border-[#243242] dark:bg-[#0D141C] dark:text-[#EDF2F0]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSearching || fullSearchQuery.trim().length < 2}
                  className="min-h-[42px] rounded-xl bg-[#0F6E56] px-3.5 text-xs font-medium text-white disabled:opacity-50 hover:bg-[#0B5744] dark:bg-[#10B981] dark:text-[#07130E] whitespace-nowrap shrink-0"
                >
                  {isSearching ? 'Arıyor...' : 'Ara'}
                </button>
              </form>

              <div className="max-h-[450px] lg:max-h-[530px] overflow-y-auto divide-y divide-[#EEEAE0] dark:divide-[#1A2532]">
                {isSearching && (
                  <div className="flex items-center justify-center gap-2 py-8 text-xs text-[#666C68] dark:text-[#8E9BA4]">
                    <Loader2 className="h-4 w-4 animate-spin text-[#0F6E56] dark:text-[#34D399]" />
                    <span>6.236 ayet içinde aranıyor...</span>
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
                      className="w-full px-2 py-3 text-left hover:bg-[#FAF9F6] dark:hover:bg-[#17222E] rounded-lg"
                    >
                      <div className="flex items-center justify-between text-[11px] font-semibold text-[#0F6E56] dark:text-[#34D399]">
                        <span>
                          {match.surahName} Suresi, {match.ayahNumber}. Ayet
                        </span>
                        <span className="font-mono-tabular">
                          {match.surahNumber}:{match.ayahNumber}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-[#363A38] dark:text-[#CBD5E1]">
                        {match.text}
                      </p>
                    </button>
                  ))}

                {!isSearching && hasSearched && searchResults.length === 0 && (
                  <div className="py-8 text-center text-xs text-[#666C68] dark:text-[#8E9BA4]">
                    “{fullSearchQuery}” için eşleşen ayet bulunamadı.
                  </div>
                )}

                {!hasSearched && (
                  <div className="py-6 text-center text-xs leading-relaxed text-[#666C68] dark:text-[#8E9BA4]">
                    Kur’an-ı Kerim’in tüm surelerinde meal bazlı arama yapabilirsiniz. Çevrimdışı iken indirili sureler içinde arama yapılır.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tab 4: Saved (Favorites, Personal Notes, Offline Package) */}
          {sidebarTab === 'saved' && (
            <div className="mt-3 max-h-[480px] lg:max-h-[570px] overflow-y-auto space-y-5 pr-1">
              {/* Offline Download Section */}
              <div className="space-y-2.5 pb-4 border-b border-[#EEEAE0] dark:border-[#1E2936]">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#171A19] dark:text-[#EDF2F0]">
                    İnternetsiz Okuma Paketi
                  </span>
                  <span className="font-mono-tabular text-[#0F6E56] dark:text-[#34D399]">
                    {cachedSurahCount} / 114 Sure
                  </span>
                </div>
                <progress
                  value={cachedSurahCount}
                  max={114}
                  aria-label="Çevrimdışı sure indirme ilerlemesi"
                  className="h-1.5 w-full overflow-hidden rounded-full accent-[#0F6E56] dark:accent-[#10B981]"
                />
                <button
                  type="button"
                  onClick={handleStartPrecache}
                  disabled={cachedSurahCount >= 114 && !isPrecaching}
                  className="inline-flex w-full min-h-[40px] items-center justify-center gap-2 rounded-xl border border-[#DDD7C9] bg-[#FAF9F6] px-3 py-2 text-xs font-medium text-[#171A19] hover:border-[#0F6E56] disabled:opacity-60 dark:border-[#243242] dark:bg-[#0D141C] dark:text-[#EDF2F0]"
                >
                  {isPrecaching ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0F6E56] dark:text-[#34D399]" />
                      <span>İndiriliyor ({cachedSurahCount}/114) · Durdur</span>
                    </>
                  ) : cachedSurahCount >= 114 ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#0F6E56] dark:text-[#34D399]" />
                      <span>Tüm Kur’an (114 Sure) Çevrimdışı Hazır</span>
                    </>
                  ) : (
                    <>
                      <HardDriveDownload className="h-3.5 w-3.5 text-[#0F6E56] dark:text-[#34D399]" />
                      <span>Tüm Sureleri Çevrimdışı İndir (Arapça + 4 Meal)</span>
                    </>
                  )}
                </button>
              </div>

              {/* Favorites */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-[#171A19] dark:text-[#EDF2F0]">
                  <span>Favori Ayetler</span>
                  <span className="font-mono-tabular text-[#666C68] dark:text-[#8E9BA4]">
                    {favorites.length}
                  </span>
                </div>
                {favorites.length === 0 ? (
                  <p className="text-xs text-[#666C68] dark:text-[#8E9BA4]">
                    Beğendiğiniz ayetlerin yanındaki kalp simgesine basarak buraya ekleyebilirsiniz.
                  </p>
                ) : (
                  <div className="divide-y divide-[#EEEAE0] dark:divide-[#1A2532]">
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
                          <div className="text-xs font-semibold text-[#0F6E56] dark:text-[#34D399]">
                            {fav.surahName}, {fav.ayahNumber}. Ayet
                          </div>
                          <p className="mt-0.5 line-clamp-2 text-[11px] text-[#575C59] dark:text-[#9CA7B0]">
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
                          aria-label="Favoriden kaldır"
                          className="p-1.5 text-[#7D827E] hover:text-[#B91C1C]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Personal Ayah Notes */}
              <div className="space-y-2 pt-2 border-t border-[#EEEAE0] dark:border-[#1E2936]">
                <div className="flex items-center justify-between text-xs font-semibold text-[#171A19] dark:text-[#EDF2F0]">
                  <span>Tefekkür Notlarım</span>
                  <span className="font-mono-tabular text-[#666C68] dark:text-[#8E9BA4]">
                    {notesList.length}
                  </span>
                </div>
                {notesList.length === 0 ? (
                  <p className="text-xs text-[#666C68] dark:text-[#8E9BA4]">
                    Herhangi bir ayetin sağındaki not simgesiyle kişisel not ekleyebilirsiniz.
                  </p>
                ) : (
                  <div className="divide-y divide-[#EEEAE0] dark:divide-[#1A2532]">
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
                          <div className="text-xs font-semibold text-[#0F6E56] dark:text-[#34D399]">
                            {note.surahName}, {note.ayahNumber}. Ayet
                          </div>
                          <p className="mt-0.5 text-[11px] text-[#363A38] dark:text-[#CBD5E1]">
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
                          aria-label="Notu sil"
                          className="p-1.5 text-[#7D827E] hover:text-[#B91C1C]"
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
        <div className="lg:col-span-8 rounded-2xl border border-[#E5E0D5] bg-[#FFFFFF] p-5 sm:p-8 dark:border-[#1E2936] dark:bg-[#121A24]">
          {/* Surah Editorial Header */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EEEAE0] pb-5 dark:border-[#1E2936]">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#666C68] dark:text-[#8E9BA4]">
                <span>{currentMeta.number}. Sure</span>
                <span aria-hidden="true">·</span>
                <span>{currentMeta.revelation} Dönemi</span>
                <span aria-hidden="true">·</span>
                <span>{currentMeta.ayahCount} Ayet</span>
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
                <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#171A19] dark:text-[#EDF2F0]">
                  {currentMeta.nameTr} Suresi
                </h1>
                <span
                  dir="rtl"
                  lang="ar"
                  className="font-arabic text-3xl text-[#0F6E56] dark:text-[#34D399]"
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
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#0F6E56] px-4 py-2 text-xs font-medium text-white hover:bg-[#0B5744] dark:bg-[#10B981] dark:text-[#07130E] dark:hover:bg-[#34D399] whitespace-nowrap shrink-0"
              >
                {playingTarget !== null && !isPaused ? (
                  <>
                    <Pause className="h-4 w-4" />
                    <span>
                      Duraklat (
                      {playingTarget === 'besmele'
                        ? 'Besmele'
                        : `${playingTarget}. Ayet`}
                      )
                    </span>
                  </>
                ) : playingTarget !== null && isPaused ? (
                  <>
                    <Play className="h-4 w-4" />
                    <span>Devam Et</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" />
                    <span>
                      {repeatMode === 'range'
                        ? `${repeatStartAyah}–${repeatEndAyah}. Ayeti Dinle`
                        : selectedSurah === 9
                          ? 'Tilaveti Dinle'
                          : 'Besmele ile Dinle'}
                    </span>
                  </>
                )}
              </button>

              {playingTarget !== null && (
                <button
                  type="button"
                  onClick={stopAudio}
                  aria-label="Okumayı durdur"
                  className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-lg border border-[#DDD7C9] bg-[#FAF9F6] text-[#575C59] hover:border-[#B91C1C] hover:text-[#B91C1C] dark:border-[#243242] dark:bg-[#0D141C] dark:text-[#9CA7B0]"
                >
                  <Square className="h-3.5 w-3.5" />
                </button>
              )}

              <button
                type="button"
                onClick={() => handleToggleCompletedSurah(selectedSurah)}
                className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isSurahCompleted
                    ? 'border-[#0F6E56]/40 bg-[#0F6E56]/10 text-[#0F6E56] dark:border-[#34D399]/40 dark:bg-[#10B981]/15 dark:text-[#34D399]'
                    : 'border-[#DDD7C9] bg-[#FAF9F6] text-[#575C59] hover:border-[#0F6E56] dark:border-[#243242] dark:bg-[#0D141C] dark:text-[#9CA7B0]'
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>{isSurahCompleted ? 'Hatimde Okundu' : 'Okundu İşaretle'}</span>
              </button>

              <div className="inline-flex items-center rounded-lg border border-[#DDD7C9] bg-[#FAF9F6] p-0.5 dark:border-[#243242] dark:bg-[#0D141C]">
                <button
                  type="button"
                  onClick={() => setScaleIndex((i) => Math.max(0, i - 1))}
                  aria-label="Yazı boyutunu küçült"
                  className="min-h-[38px] min-w-[38px] px-2 text-xs font-medium hover:text-[#0F6E56] dark:hover:text-[#34D399]"
                >
                  A-
                </button>
                <button
                  type="button"
                  onClick={() => setScaleIndex((i) => Math.min(4, i + 1))}
                  aria-label="Yazı boyutunu büyüt"
                  className="min-h-[38px] min-w-[38px] px-2 text-xs font-medium hover:text-[#0F6E56] dark:hover:text-[#34D399]"
                >
                  A+
                </button>
              </div>
            </div>
          </div>

          {/* Audio Reciter, Speed & Hıfz (Memorization Repeat) Controls */}
          <div className="mt-4 space-y-3 rounded-xl border border-[#EEEAE0] bg-[#FAF9F6] p-3.5 dark:border-[#1E2936] dark:bg-[#0D141C]">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex flex-1 flex-wrap items-center gap-2.5 min-w-0">
                <label
                  htmlFor="kurra-reciter-select"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4D524F] dark:text-[#A3B0B9] shrink-0"
                >
                  <Headphones className="h-4 w-4 text-[#0F6E56] dark:text-[#34D399]" />
                  Kurra Hafız:
                </label>
                <select
                  id="kurra-reciter-select"
                  value={selectedReciterId}
                  onChange={(e) => handleSelectReciter(e.target.value)}
                  className="min-h-[40px] flex-1 min-w-[200px] rounded-lg border border-[#DDD7C9] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#171A19] focus:border-[#0F6E56] focus:outline-none dark:border-[#243242] dark:bg-[#121A24] dark:text-[#EDF2F0]"
                >
                  {QURAN_RECITERS.map((reciter) => (
                    <option key={reciter.id} value={reciter.id}>
                      {reciter.nameTr} — {reciter.originTr} ({reciter.styleTr})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={handleCycleSpeed}
                  title="Okuma hızını değiştir"
                  className="min-h-[38px] rounded-lg border border-[#DDD7C9] bg-[#FFFFFF] px-3 py-1 font-mono-tabular font-medium text-[#171A19] hover:border-[#0F6E56] dark:border-[#243242] dark:bg-[#121A24] dark:text-[#EDF2F0] whitespace-nowrap"
                >
                  Hız: {playbackSpeed}x
                </button>

                <label className="inline-flex items-center gap-1.5 text-[#4D524F] dark:text-[#A3B0B9]">
                  <Repeat className="h-3.5 w-3.5 text-[#0F6E56] dark:text-[#34D399]" />
                  <select
                    aria-label="Ezber ve tekrar modu"
                    value={repeatMode}
                    onChange={(e) =>
                      setRepeatMode(e.target.value as RepeatMode)
                    }
                    className="min-h-[38px] rounded-lg border border-[#DDD7C9] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#171A19] focus:border-[#0F6E56] focus:outline-none dark:border-[#243242] dark:bg-[#121A24] dark:text-[#EDF2F0]"
                  >
                    <option value="off">Tekrar: Kapalı</option>
                    <option value="ayah-3">1 Ayet (3x Ezber)</option>
                    <option value="ayah-5">1 Ayet (5x Ezber)</option>
                    <option value="ayah-inf">1 Ayet (Sürekli)</option>
                    <option value="range">Ayet Aralığı Döngüsü</option>
                  </select>
                </label>

                <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 text-[#4D524F] dark:text-[#A3B0B9] select-none whitespace-nowrap">
                  <input
                    type="checkbox"
                    checked={autoContinue}
                    onChange={(e) => setAutoContinue(e.target.checked)}
                    className="h-4 w-4 accent-[#0F6E56] rounded"
                  />
                  <span>Otomatik Geçiş</span>
                </label>
              </div>
            </div>

            {repeatMode === 'range' && (
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#EEEAE0] dark:border-[#1E2936] text-xs">
                <span className="font-medium text-[#0F6E56] dark:text-[#34D399]">
                  Ezber Aralığı:
                </span>
                <label className="inline-flex items-center gap-1.5">
                  <span className="text-[#575C59] dark:text-[#9CA7B0]">
                    Başlangıç:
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
                    className="w-16 min-h-[34px] rounded-md border border-[#DDD7C9] bg-white px-2 text-center font-mono-tabular text-xs dark:border-[#243242] dark:bg-[#121A24]"
                  />
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <span className="text-[#575C59] dark:text-[#9CA7B0]">
                    Bitiş:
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
                    className="w-16 min-h-[34px] rounded-md border border-[#DDD7C9] bg-white px-2 text-center font-mono-tabular text-xs dark:border-[#243242] dark:bg-[#121A24]"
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
                  className="min-h-[34px] rounded-md bg-[#0F6E56] px-3 text-xs font-medium text-white hover:bg-[#0B5744] dark:bg-[#10B981] dark:text-[#07130E]"
                >
                  Aralığı Başlat
                </button>
              </div>
            )}
          </div>

          {audioError && (
            <div className="mt-3 rounded-xl border border-[#B91C1C]/25 bg-[#FEF2F2] px-4 py-2.5 text-xs text-[#991B1B] dark:border-[#F87171]/30 dark:bg-[#450A0A]/40 dark:text-[#FCA5A5]">
              {audioError}
            </div>
          )}

          {/* Reading Mode, Meal Selection, Transliteration & Surah Navigation */}
          <div className="mt-4 space-y-3 border-b border-[#EEEAE0] pb-4 dark:border-[#1E2936]">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="inline-flex flex-wrap rounded-lg bg-[#F1EEE7] p-1 dark:bg-[#18222E]">
                {(
                  [
                    { id: 'both', label: 'Ayet Ayet' },
                    { id: 'mushaf', label: 'Mushaf Sayfa' },
                    { id: 'turkish', label: 'Sadece Meal' },
                    { id: 'arabic', label: 'Sadece Arapça' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setDisplayMode(m.id)}
                    className={`min-h-[36px] rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      displayMode === m.id
                        ? 'bg-white text-[#171A19] shadow-xs dark:bg-[#233142] dark:text-[#EDF2F0]'
                        : 'text-[#575C59] hover:text-[#171A19] dark:text-[#9CA7B0]'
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
                    placeholder={`Ayet (1-${currentMeta.ayahCount})`}
                    aria-label="Ayete git"
                    className="w-28 min-h-[36px] rounded-lg border border-[#DDD7C9] bg-[#FAF9F6] px-2.5 text-xs font-mono-tabular text-[#171A19] focus:border-[#0F6E56] focus:outline-none dark:border-[#243242] dark:bg-[#0D141C] dark:text-[#EDF2F0]"
                  />
                  <button
                    type="submit"
                    className="min-h-[36px] rounded-lg border border-[#DDD7C9] px-2.5 font-medium hover:border-[#0F6E56] dark:border-[#243242]"
                  >
                    Git
                  </button>
                </form>

                {onOpenTefsir && (
                  <button
                    type="button"
                    onClick={() => onOpenTefsir(selectedSurah)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#0F6E56]/35 px-3 font-medium text-[#0F6E56] hover:bg-[#0F6E56]/8 dark:border-[#34D399]/35 dark:text-[#34D399] whitespace-nowrap"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>Tefsiri Oku</span>
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-1.5 text-[#575C59] dark:text-[#9CA7B0]">
                  <span>Meal:</span>
                  <select
                    value={mealSource}
                    onChange={(e) =>
                      setMealSource(e.target.value as MealSourceId)
                    }
                    className="min-h-[36px] rounded-lg border border-[#DDD7C9] bg-[#FAF9F6] px-2.5 text-xs font-medium text-[#171A19] focus:border-[#0F6E56] focus:outline-none dark:border-[#243242] dark:bg-[#0D141C] dark:text-[#EDF2F0]"
                  >
                    {MEAL_OPTIONS.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="inline-flex items-center gap-1.5 text-[#575C59] dark:text-[#9CA7B0]">
                  <span>2. Meal:</span>
                  <select
                    value={compareMealSource}
                    onChange={(e) =>
                      setCompareMealSource(
                        e.target.value as MealSourceId | 'none'
                      )
                    }
                    className="min-h-[36px] rounded-lg border border-[#DDD7C9] bg-[#FAF9F6] px-2.5 text-xs font-medium text-[#171A19] focus:border-[#0F6E56] focus:outline-none dark:border-[#243242] dark:bg-[#0D141C] dark:text-[#EDF2F0]"
                  >
                    <option value="none">Kapalı</option>
                    {MEAL_OPTIONS.filter((m) => m.id !== mealSource).map(
                      (m) => (
                        <option key={m.id} value={m.id}>
                          {m.shortLabel}
                        </option>
                      )
                    )}
                  </select>
                </label>

                <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#DDD7C9] bg-[#FAF9F6] px-2.5 text-xs font-medium text-[#171A19] select-none dark:border-[#243242] dark:bg-[#0D141C] dark:text-[#EDF2F0]">
                  <input
                    type="checkbox"
                    checked={showTransliteration}
                    onChange={(e) => setShowTransliteration(e.target.checked)}
                    className="h-3.5 w-3.5 accent-[#0F6E56] rounded"
                  />
                  <span>Türkçe Okunuş</span>
                </label>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={selectedSurah <= 1}
                  onClick={() => setSelectedSurah((s) => Math.max(1, s - 1))}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#DDD7C9] px-2.5 font-medium disabled:opacity-40 hover:border-[#0F6E56] dark:border-[#243242] whitespace-nowrap"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>Önceki Sure</span>
                </button>
                <button
                  type="button"
                  disabled={selectedSurah >= 114}
                  onClick={() => setSelectedSurah((s) => Math.min(114, s + 1))}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#DDD7C9] px-2.5 font-medium disabled:opacity-40 hover:border-[#0F6E56] dark:border-[#243242] whitespace-nowrap"
                >
                  <span>Sonraki Sure</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Besmele Banner */}
          {hasBesmeleBanner && (
            <div
              ref={besmeleContainerRef}
              className={`mt-5 border-b border-[#EEEAE0] pb-5 pt-3 transition-colors dark:border-[#1E2936] ${
                playingTarget === 'besmele'
                  ? 'bg-[#0F6E56]/6 -mx-3 px-3 rounded-xl dark:bg-[#10B981]/12'
                  : ''
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[11px] font-medium text-[#666C68] dark:text-[#8E9BA4]">
                  Besmele
                </span>
                <button
                  type="button"
                  onClick={() =>
                    playingTarget === 'besmele'
                      ? handleTogglePauseResume()
                      : playTarget('besmele', { autoAdvanceOverride: true })
                  }
                  aria-label="Besmele ile okumaya başla"
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-[#0F6E56] hover:bg-[#0F6E56]/10 dark:text-[#34D399] dark:hover:bg-[#10B981]/15"
                >
                  {playingTarget === 'besmele' && !isPaused ? (
                    <>
                      <Pause className="h-3.5 w-3.5" />
                      <span>Duraklat</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-3.5 w-3.5" />
                      <span>Besmele’den Başla</span>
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

              {displayMode !== 'arabic' && displayMode !== 'mushaf' && (
                <p className="mt-1 text-center text-xs text-[#666C68] dark:text-[#8E9BA4]">
                  {BESMELE_TURKISH}
                </p>
              )}
            </div>
          )}

          {selectedSurah === 9 && (
            <div className="mt-5 border-b border-[#EEEAE0] pb-4 text-center text-xs text-[#666C68] dark:border-[#1E2936] dark:text-[#8E9BA4]">
              Tevbe Suresi besmele ile başlamaz; tilavet doğrudan 1. ayetten başlar.
            </div>
          )}

          {/* Reading Content */}
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-16 text-sm text-[#666C68] dark:text-[#8E9BA4]">
              <Loader2 className="h-6 w-6 animate-spin text-[#0F6E56] dark:text-[#34D399]" />
              <p className="mt-3">
                {currentMeta.nameTr} Suresi (Arapça, 4 Meal ve Türkçe Okunuş) yükleniyor...
              </p>
            </div>
          ) : loadError ? (
            <div className="my-8 rounded-xl border border-[#E5E0D5] bg-[#FAF9F6] p-6 text-center dark:border-[#1E2936] dark:bg-[#0D141C]">
              <p className="text-sm text-[#B91C1C] dark:text-[#FCA5A5]">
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
                      setLoadError('Sure metni şu an yüklenemedi.');
                      setIsLoading(false);
                    });
                }}
                className="mt-4 min-h-[42px] rounded-lg bg-[#0F6E56] px-4 py-2 text-xs font-medium text-white dark:bg-[#10B981] dark:text-[#07130E]"
              >
                Tekrar Dene
              </button>
            </div>
          ) : displayMode === 'mushaf' ? (
            /* Authentic Flowing Mushaf Page View */
            <div className="mt-6 space-y-6">
              {activeMushafAyahObj && (
                <div className="rounded-xl border border-[#E5E0D5] bg-[#FAF9F6] p-4 dark:border-[#243242] dark:bg-[#0D141C]">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#0F6E56] dark:text-[#34D399]">
                      Seçili Ayet: {currentMeta.nameTr} {selectedSurah}:
                      {activeMushafAyahObj.numberInSurah}
                      {activeMushafAyahObj.page
                        ? ` · Sayfa ${activeMushafAyahObj.page}`
                        : ''}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          playingTarget === activeMushafAyahObj.numberInSurah
                            ? handleTogglePauseResume()
                            : playTarget(activeMushafAyahObj.numberInSurah)
                        }
                        className="inline-flex min-h-[32px] items-center gap-1 rounded-md bg-[#0F6E56] px-2.5 text-[11px] font-medium text-white dark:bg-[#10B981] dark:text-[#07130E]"
                      >
                        {playingTarget === activeMushafAyahObj.numberInSurah &&
                        !isPaused ? (
                          <>
                            <Pause className="h-3 w-3" />
                            <span>Duraklat</span>
                          </>
                        ) : (
                          <>
                            <Volume2 className="h-3 w-3" />
                            <span>Dinle</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleBookmarkAyah(activeMushafAyahObj.numberInSurah)
                        }
                        className="inline-flex min-h-[32px] items-center gap-1 rounded-md border border-[#DDD7C9] bg-white px-2.5 text-[11px] font-medium dark:border-[#243242] dark:bg-[#121A24]"
                      >
                        <Bookmark className="h-3 w-3" />
                        <span>Kaldığım Yer</span>
                      </button>
                    </div>
                  </div>
                  {showTransliteration && activeMushafAyahObj.transliteration && (
                    <p className="mt-2 text-xs italic text-[#575C59] dark:text-[#9CA7B0]">
                      {activeMushafAyahObj.transliteration}
                    </p>
                  )}
                  <p className="mt-1.5 text-sm leading-relaxed text-[#363A38] dark:text-[#CBD5E1]">
                    {getAyahMealText(activeMushafAyahObj, mealSource)}
                  </p>
                </div>
              )}

              <div className="space-y-6">
                {mushafPages.map((group, gIdx) => (
                  <div
                    key={`${group.pageNumber ?? 'nopage'}-${gIdx}`}
                    className="rounded-xl border border-[#EAE4D7] bg-[#FCFBF8] p-5 sm:p-7 dark:border-[#1E2936] dark:bg-[#0D131A]"
                  >
                    <div className="mb-4 flex items-center justify-between border-b border-[#EEEAE0] pb-2 text-[11px] font-medium text-[#666C68] dark:border-[#1E2936] dark:text-[#8E9BA4]">
                      <span>
                        {group.pageNumber
                          ? `Mushaf Sayfa ${group.pageNumber}`
                          : currentMeta.nameTr}
                      </span>
                      <span>
                        {group.juzNumber
                          ? `${group.juzNumber}. Cüz`
                          : `${currentMeta.ayahCount} Ayet`}
                      </span>
                    </div>

                    <div
                      dir="rtl"
                      lang="ar"
                      className={`font-arabic ${
                        MUSHAF_SCALE_CLASSES[scaleIndex] ??
                        MUSHAF_SCALE_CLASSES[2]
                      } text-justify text-[#171A19] dark:text-[#EDF2F0]`}
                    >
                      {group.ayahs.map((ayah) => {
                        const isPlaying = playingTarget === ayah.numberInSurah;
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
                              ayahRefs.current[ayah.numberInSurah] = el;
                            }}
                            onClick={() => {
                              setSelectedMushafAyah(ayah.numberInSurah);
                            }}
                            onDoubleClick={() => playTarget(ayah.numberInSurah)}
                            title="Ayeti seçmek için tıklayın, dinlemek için çift tıklayın"
                            className={`cursor-pointer rounded-md px-1 transition-colors ${
                              isPlaying
                                ? 'bg-[#0F6E56]/12 text-[#171A19] dark:bg-[#10B981]/15 dark:text-[#EDF2F0]'
                                : isHighlighted || isSelected
                                  ? 'bg-[#B4832C]/12 dark:bg-[#FBBF24]/15'
                                  : 'hover:bg-[#0F6E56]/8 dark:hover:bg-[#10B981]/10'
                            }`}
                          >
                            {isPlaying && tokenInfo ? (
                              tokenInfo.tokens.map((token, idx) => {
                                const isWordActive =
                                  token.wordIndex !== null &&
                                  activeWordIndex === token.wordIndex;
                                return (
                                  <span key={`${idx}-${token.text}`}>
                                    <span
                                      ref={
                                        isWordActive
                                          ? activeMushafWordRef
                                          : undefined
                                      }
                                      className={
                                        isWordActive
                                          ? 'relative inline-block rounded-md bg-[#0F6E56]/20 px-1 text-[#0F6E56] dark:bg-[#10B981]/25 dark:text-[#34D399]'
                                          : token.wordIndex === null
                                            ? 'text-[#7C6D4F] dark:text-[#A39574]'
                                            : ''
                                      }
                                    >
                                      {token.text}
                                      {isWordActive && (
                                        <span
                                          aria-hidden="true"
                                          className="pointer-events-none absolute -bottom-2.5 left-1/2 flex -translate-x-1/2 items-center justify-center text-[#0F6E56] dark:text-[#34D399]"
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
                                    {idx < tokenInfo.tokens.length - 1
                                      ? ' '
                                      : ''}
                                  </span>
                                );
                              })
                            ) : (
                              ayah.arabic
                            )}{' '}
                            <span className="font-mono-tabular text-sm text-[#0F6E56] dark:text-[#34D399] mx-1">
                              ﴿{ayah.numberInSurah}﴾
                            </span>{' '}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* Verse-by-Verse / Meal-only / Arabic-only Views */
            <div className="divide-y divide-[#EEEAE0] dark:divide-[#1E2936]">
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
                const primaryMeal = getAyahMealText(ayah, mealSource);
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
                        ? 'bg-[#0F6E56]/6 -mx-4 px-4 rounded-xl dark:bg-[#10B981]/12'
                        : isHighlighted
                          ? 'bg-[#B4832C]/10 -mx-4 px-4 rounded-xl dark:bg-[#FBBF24]/12'
                          : ''
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                      <div className="flex items-center gap-2 text-xs text-[#666C68] dark:text-[#8E9BA4]">
                        <span className="font-mono-tabular font-semibold text-[#0F6E56] dark:text-[#34D399]">
                          {selectedSurah}:{ayah.numberInSurah}
                        </span>
                        {ayah.juz && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{ayah.juz}. Cüz</span>
                          </>
                        )}
                        {ayah.page && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>Sayfa {ayah.page}</span>
                          </>
                        )}
                        {ayah.sajda && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-[#B4832C] dark:text-[#FBBF24]">
                              Secde Ayeti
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
                          aria-label={`${ayah.numberInSurah}. ayeti dinle`}
                          title="Sesli dinle"
                          className={`inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg transition-colors ${
                            isPlaying
                              ? 'bg-[#0F6E56]/12 text-[#0F6E56] dark:bg-[#10B981]/20 dark:text-[#34D399]'
                              : 'text-[#575C59] hover:bg-[#F1EEE7] hover:text-[#0F6E56] dark:text-[#9CA7B0] dark:hover:bg-[#1A2532] dark:hover:text-[#34D399]'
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
                          aria-label={`${ayah.numberInSurah}. ayeti kaldığım yer yap`}
                          title="Kaldığım yer olarak işaretle"
                          className={`inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg transition-colors ${
                            isBookmarked
                              ? 'text-[#0F6E56] bg-[#0F6E56]/10 dark:text-[#34D399]'
                              : 'text-[#575C59] hover:bg-[#F1EEE7] dark:text-[#9CA7B0] dark:hover:bg-[#1A2532]'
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
                          aria-label={`${ayah.numberInSurah}. ayeti favorilere ekle`}
                          title="Favorilere ekle"
                          className={`inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg transition-colors ${
                            isFavorite
                              ? 'text-[#B91C1C] bg-[#B91C1C]/8 dark:text-[#F87171]'
                              : 'text-[#575C59] hover:bg-[#F1EEE7] dark:text-[#9CA7B0] dark:hover:bg-[#1A2532]'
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
                          aria-label={`${ayah.numberInSurah}. ayete not ekle`}
                          title="Tefekkür notu ekle"
                          className={`inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg transition-colors ${
                            noteText || editingNoteAyah === ayah.numberInSurah
                              ? 'text-[#B4832C] bg-[#B4832C]/10 dark:text-[#FBBF24]'
                              : 'text-[#575C59] hover:bg-[#F1EEE7] dark:text-[#9CA7B0] dark:hover:bg-[#1A2532]'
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
                          aria-label={`${ayah.numberInSurah}. ayeti kopyala`}
                          title="Ayeti ve mealini kopyala"
                          className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg text-[#575C59] hover:bg-[#F1EEE7] dark:text-[#9CA7B0] dark:hover:bg-[#1A2532]"
                        >
                          {copiedAyah === ayah.numberInSurah ? (
                            <Check className="h-4 w-4 text-[#0F6E56] dark:text-[#34D399]" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    {displayMode !== 'turkish' && tokenInfo && (
                      <TrackedArabicLine
                        tokens={tokenInfo.tokens}
                        activeWordIndex={activeWordIndex}
                        isPlayingLine={isPlaying}
                        scaleIndex={scaleIndex}
                        ayahNumber={ayah.numberInSurah}
                      />
                    )}

                    {showTransliteration &&
                      displayMode !== 'arabic' &&
                      ayah.transliteration && (
                        <p
                          className={`mt-2.5 italic text-[#575C59] dark:text-[#9CA7B0] ${
                            TRANSLIT_SCALE_CLASSES[scaleIndex] ??
                            TRANSLIT_SCALE_CLASSES[2]
                          }`}
                        >
                          {ayah.transliteration}
                        </p>
                      )}

                    {displayMode !== 'arabic' && (
                      <div className="mt-2.5 space-y-2 max-w-3xl">
                        <p
                          className={`${
                            TURKISH_SCALE_CLASSES[scaleIndex] ??
                            TURKISH_SCALE_CLASSES[2]
                          } text-[#2D312F] dark:text-[#DCE4EB]`}
                        >
                          {primaryMeal}
                        </p>

                        {compareMeal && (
                          <div className="pt-2 border-t border-dashed border-[#E5E0D5] dark:border-[#1E2936]">
                            <div className="text-[11px] font-medium text-[#666C68] dark:text-[#8E9BA4] mb-0.5">
                              {compareMealLabel}
                            </div>
                            <p className="text-sm leading-relaxed text-[#4D524F] dark:text-[#A3B0B9]">
                              {compareMeal}
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    {noteText && editingNoteAyah !== ayah.numberInSurah && (
                      <div className="mt-3 rounded-xl border border-[#E5E0D5] bg-[#FAF9F6] px-3.5 py-2.5 text-xs text-[#363A38] dark:border-[#243242] dark:bg-[#0D141C] dark:text-[#CBD5E1]">
                        <span className="font-semibold text-[#B4832C] dark:text-[#FBBF24]">
                          Notum:{' '}
                        </span>
                        <span>{noteText}</span>
                      </div>
                    )}

                    {editingNoteAyah === ayah.numberInSurah && (
                      <div className="mt-3 space-y-2 rounded-xl border border-[#DDD7C9] bg-[#FAF9F6] p-3 dark:border-[#243242] dark:bg-[#0D141C]">
                        <textarea
                          rows={2}
                          value={noteDraft}
                          onChange={(e) => setNoteDraft(e.target.value)}
                          placeholder="Bu ayetle ilgili tefekkür veya hatırlatma notunuzu yazın..."
                          className="w-full rounded-lg border border-[#DDD7C9] bg-white p-2.5 text-xs text-[#171A19] focus:border-[#0F6E56] focus:outline-none dark:border-[#243242] dark:bg-[#121A24] dark:text-[#EDF2F0]"
                        />
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingNoteAyah(null)}
                            className="min-h-[34px] rounded-lg px-3 text-xs font-medium text-[#575C59] hover:text-[#171A19] dark:text-[#9CA7B0]"
                          >
                            Vazgeç
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSaveNote(ayah.numberInSurah)}
                            className="min-h-[34px] rounded-lg bg-[#0F6E56] px-3.5 text-xs font-medium text-white hover:bg-[#0B5744] dark:bg-[#10B981] dark:text-[#07130E]"
                          >
                            Notu Kaydet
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
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#EEEAE0] pt-5 dark:border-[#1E2936]">
              <button
                type="button"
                disabled={selectedSurah <= 1}
                onClick={() => setSelectedSurah((s) => Math.max(1, s - 1))}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[#DDD7C9] px-3.5 text-xs font-medium disabled:opacity-40 hover:border-[#0F6E56] dark:border-[#243242]"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Önceki Sure</span>
              </button>

              <button
                type="button"
                onClick={() => handleToggleCompletedSurah(selectedSurah)}
                className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-lg px-4 text-xs font-medium transition-colors ${
                  isSurahCompleted
                    ? 'bg-[#0F6E56]/12 text-[#0F6E56] dark:bg-[#10B981]/18 dark:text-[#34D399]'
                    : 'bg-[#0F6E56] text-white hover:bg-[#0B5744] dark:bg-[#10B981] dark:text-[#07130E]'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>
                  {isSurahCompleted
                    ? 'Okundu Olarak İşaretli'
                    : 'Sureyi Okundu İşaretle'}
                </span>
              </button>

              <button
                type="button"
                disabled={selectedSurah >= 114}
                onClick={() => setSelectedSurah((s) => Math.min(114, s + 1))}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[#DDD7C9] px-3.5 text-xs font-medium disabled:opacity-40 hover:border-[#0F6E56] dark:border-[#243242]"
              >
                <span>Sonraki Sure</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Compact Sticky Mini Audio Player Bar */}
      {playingTarget !== null && (
        <div className="fixed bottom-3 left-3 right-3 z-40 mx-auto max-w-2xl rounded-2xl border border-[#DDD7C9] bg-[#FFFFFF]/95 px-4 py-2.5 shadow-lg backdrop-blur-md dark:border-[#243242] dark:bg-[#121A24]/95">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#171A19] dark:text-[#EDF2F0] truncate">
                <span>
                  {currentMeta.nameTr} Suresi ·{' '}
                  {playingTarget === 'besmele'
                    ? 'Besmele'
                    : `${playingTarget}. Ayet`}
                  {repeatMode !== 'off' ? ` · Tekrar ${repeatIteration}` : ''}
                </span>
                {isBuffering && (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0F6E56] dark:text-[#34D399] shrink-0" />
                )}
              </div>
              <div className="text-[11px] text-[#666C68] dark:text-[#8E9BA4] truncate">
                {activeReciter.nameTr}
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => handleStepAyah(-1)}
                aria-label="Önceki ayet"
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-[#575C59] hover:bg-[#F1EEE7] dark:text-[#9CA7B0] dark:hover:bg-[#1E2936]"
              >
                <SkipBack className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleTogglePauseResume}
                aria-label={isPaused ? 'Devam et' : 'Duraklat'}
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg bg-[#0F6E56] text-white hover:bg-[#0B5744] dark:bg-[#10B981] dark:text-[#07130E]"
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
                aria-label="Sonraki ayet"
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-[#575C59] hover:bg-[#F1EEE7] dark:text-[#9CA7B0] dark:hover:bg-[#1E2936]"
              >
                <SkipForward className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleCycleSpeed}
                className="hidden sm:inline-flex min-h-[40px] items-center justify-center rounded-lg px-2 font-mono-tabular text-xs font-medium text-[#575C59] hover:bg-[#F1EEE7] dark:text-[#9CA7B0] dark:hover:bg-[#1E2936]"
              >
                {playbackSpeed}x
              </button>
              <button
                type="button"
                onClick={stopAudio}
                aria-label="Sesli okumayı kapat"
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-[#575C59] hover:bg-[#FEE2E2] hover:text-[#B91C1C] dark:text-[#9CA7B0] dark:hover:bg-[#450A0A]"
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

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  Eye,
  EyeOff,
  FileText,
  Headphones,
  Loader2,
  Pause,
  Play,
  RefreshCw,
  Repeat,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import {
  ELIFBA_LESSONS,
  ELIFBA_LETTERS,
  ElifBaLetter,
  LEARNING_PASSAGES,
  TAJWID_RULES,
  TajwidRule,
  VAKIF_SIGNS,
} from '../data/elifbaAndQuranLearningData';
import {
  ArabicWordToken,
  BESMELE_ARABIC,
  ChapterWordTimings,
  estimateWordWeights,
  fetchChapterWordTimings,
  fetchSurahContent,
  fetchSurahTranslationEdition,
  getAyahMealText,
  getBesmeleTranslation,
  getReciterById,
  QURAN_RECITERS,
  SURAH_CATALOG,
  SurahContent,
  tokenizeArabicAyah,
  WordTimingSegment,
} from '../data/quranCatalog';
import { useLanguage } from '../i18n/LanguageContext';
import {
  speakAiTutorMaleText,
  speakElifBaItem,
  stopElifBaSpeech,
} from '../utils/elifbaAudio';
import {
  resolveBesmeleAudioSource,
  resolvePlayableAudioSource,
} from '../utils/quranOfflineAudio';
import { resolveAyahTurkishReading } from '../utils/turkishTranslit';
import { unlockSharedPrayerAudio } from '../utils/unlockedAudio';
import {
  MushafAyahMedallion,
  MushafCornerSpandrel,
  MushafSurahSerlevha,
} from './MushafOrnaments';

export type LearningStudioTab = 'elifba' | 'kuran';
type QuranLearnSubTab = 'practice' | 'tajwid' | 'vakif';
type TajwidFilter = 'all' | TajwidRule['category'];
type LearnSpeed = 0.75 | 1 | 1.25;
type LearnRepeat = 'off' | '3' | '5';

interface KuranOgrenmeStudioProps {
  initialTab?: LearningStudioTab;
  onOpenOriginalPdf?: () => void;
  onOpenFullMushaf?: (surahNumber: number) => void;
}

interface AiLetterExplainResponse {
  explanation: string;
  makhrajTip: string;
  commonMistake: string;
}

function readProgressSet(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem('mihrab_elifba_progress');
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function computeActiveWordIdx(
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
    let matched = segments[0];
    for (let i = segments.length - 1; i >= 0; i--) {
      if (ratio >= segments[i][1]) {
        matched = segments[i];
        break;
      }
    }
    const maxSegIdx = Math.max(...segments.map((s) => s[0]));
    const segCount = maxSegIdx + 1;
    if (segCount === wordCount) {
      return Math.min(wordCount - 1, Math.max(0, matched[0]));
    }
    return Math.min(
      wordCount - 1,
      Math.max(0, Math.floor((matched[0] / Math.max(1, segCount)) * wordCount))
    );
  }
  if (weights.length === 0) return 0;
  const adjusted = Math.min(0.9999, Math.max(0, (ratio - 0.025) / 0.94));
  for (let i = 0; i < weights.length; i++) {
    if (adjusted <= weights[i]) return i;
  }
  return wordCount - 1;
}

export function KuranOgrenmeStudio({
  initialTab = 'elifba',
  onOpenOriginalPdf,
  onOpenFullMushaf,
}: KuranOgrenmeStudioProps) {
  const { lang, meta: langMeta, dict } = useLanguage();
  const [activeTab, setActiveTab] = useState<LearningStudioTab>(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  // Stop active audio on unmount or tab switch
  useEffect(() => {
    return () => {
      stopElifBaSpeech();
    };
  }, []);

  // =========================================================
  // 1) ELİF-BÂ CÜZÜ STATE & AUDIO
  // =========================================================
  const [selectedLetterId, setSelectedLetterId] = useState<string>(
    ELIFBA_LETTERS[0].id
  );
  const [activeLessonId, setActiveLessonId] = useState<string>(
    ELIFBA_LESSONS[0].id
  );
  const [showLessonReadings, setShowLessonReadings] = useState<boolean>(true);
  const [activeAudioKey, setActiveAudioKey] = useState<string | null>(null);
  const [loadingAudioKey, setLoadingAudioKey] = useState<string | null>(null);
  const [speechError, setSpeechError] = useState<string | null>(null);

  const [practicedKeys, setPracticedKeys] = useState<string[]>(readProgressSet);

  const markPracticed = useCallback((key: string) => {
    setPracticedKeys((prev) => {
      if (prev.includes(key)) return prev;
      const next = [...prev, key];
      try {
        window.localStorage.setItem(
          'mihrab_elifba_progress',
          JSON.stringify(next)
        );
      } catch {
        // Ignore quota errors
      }
      return next;
    });
  }, []);

  const triggerSpeak = useCallback(
    (
      key: string,
      arabic: string,
      readingTr: string,
      mode: 'letter' | 'syllable' | 'word' | 'tajwid',
      letterId?: string
    ) => {
      setSpeechError(null);
      speakElifBaItem({
        arabic,
        readingTr,
        mode,
        letterId,
        onLoading: () => {
          setLoadingAudioKey(key);
          setActiveAudioKey(key);
        },
        onPlaying: () => {
          markPracticed(key);
          setLoadingAudioKey(null);
          setActiveAudioKey(key);
        },
        onEnded: () => {
          setLoadingAudioKey((prev) => (prev === key ? null : prev));
          setActiveAudioKey((prev) => (prev === key ? null : prev));
        },
        onError: (msg) => {
          setLoadingAudioKey(null);
          setActiveAudioKey(null);
          setSpeechError(msg);
        },
      });
    },
    [markPracticed]
  );

  const selectedLetter = useMemo(
    () =>
      ELIFBA_LETTERS.find((l) => l.id === selectedLetterId) ??
      ELIFBA_LETTERS[0],
    [selectedLetterId]
  );

  const activeLesson = useMemo(
    () =>
      ELIFBA_LESSONS.find((l) => l.id === activeLessonId) ?? ELIFBA_LESSONS[0],
    [activeLessonId]
  );

  // AI Makhraj / Letter Tutor
  const [aiCache, setAiCache] = useState<
    Record<string, AiLetterExplainResponse>
  >({});
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const handleAskAiLetter = useCallback(
    async (letter: ElifBaLetter) => {
      const cacheKey = `${lang}:${letter.id}`;
      if (aiCache[cacheKey]) return;
      setAiLoading(true);
      setAiError(null);
      try {
        const res = await fetch('/api/kuran-ogren/explain', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            lang,
            topic: `${letter.nameTr} harfi (${letter.makhraj}, ${letter.isHeavy ? 'kalın' : 'ince'})`,
            arabic: letter.letter,
            question: `${letter.nameTr} harfinin mahrecini, dil/dudak duruşunu ve okurken dikkat edilecek noktayı açıkla. Bilgi: ${letter.phoneticHint}`,
          }),
        });
        if (!res.ok) throw new Error('Explain failed');
        const data = (await res.json()) as AiLetterExplainResponse;
        if (data.explanation) {
          setAiCache((prev) => ({ ...prev, [cacheKey]: data }));
        } else {
          setAiError('Açıklama alınamadı. Lütfen tekrar deneyin.');
        }
      } catch {
        setAiError('Yapay zeka açıklaması şu an yüklenemedi.');
      } finally {
        setAiLoading(false);
      }
    },
    [aiCache, lang]
  );

  // Listen & Find Quiz
  const [quizTarget, setQuizTarget] = useState<ElifBaLetter | null>(null);
  const [quizOptions, setQuizOptions] = useState<ElifBaLetter[]>([]);
  const [quizResult, setQuizResult] = useState<'correct' | 'wrong' | null>(
    null
  );
  const [quizChosenId, setQuizChosenId] = useState<string | null>(null);
  const [quizScore, setQuizScore] = useState({ correct: 0, total: 0 });

  const startNewQuizRound = useCallback(() => {
    const pool = [...ELIFBA_LETTERS];
    const targetIdx = Math.floor(Math.random() * pool.length);
    const target = pool[targetIdx];
    const others = pool
      .filter((l) => l.id !== target.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    const options = [target, ...others].sort(() => Math.random() - 0.5);

    setQuizTarget(target);
    setQuizOptions(options);
    setQuizResult(null);
    setQuizChosenId(null);

    triggerSpeak(
      `quiz:${target.id}`,
      target.ttsLetterAr,
      target.nameTr,
      'letter',
      target.id
    );
  }, [triggerSpeak]);

  const handleQuizAnswer = (chosen: ElifBaLetter) => {
    if (!quizTarget || quizResult !== null) return;
    setQuizChosenId(chosen.id);
    const isCorrect = chosen.id === quizTarget.id;
    setQuizResult(isCorrect ? 'correct' : 'wrong');
    setQuizScore((prev) => ({
      correct: prev.correct + (isCorrect ? 1 : 0),
      total: prev.total + 1,
    }));
    triggerSpeak(
      `quiz-ans:${chosen.id}`,
      chosen.ttsLetterAr,
      chosen.nameTr,
      'letter',
      chosen.id
    );
  };

  // =========================================================
  // 2) KUR’AN-I KERİM ÖĞRENME ATÖLYESİ STATE & AUDIO
  // =========================================================
  const [quranSubTab, setQuranSubTab] = useState<QuranLearnSubTab>('practice');
  const [tajwidFilter, setTajwidFilter] = useState<TajwidFilter>('all');

  const [selectedPresetId, setSelectedPresetId] = useState<string>('fatiha');
  const [learnSurahNum, setLearnSurahNum] = useState<number>(1);
  const [learnStartAyah, setLearnStartAyah] = useState<number | undefined>(
    undefined
  );
  const [learnEndAyah, setLearnEndAyah] = useState<number | undefined>(
    undefined
  );
  const [learnReciterId, setLearnReciterId] =
    useState<string>('husary-muallim');
  const [learnSpeed, setLearnSpeed] = useState<LearnSpeed>(0.75);
  const [learnRepeat, setLearnRepeat] = useState<LearnRepeat>('off');
  const [showLearnTranslit, setShowLearnTranslit] = useState<boolean>(true);
  const [showLearnMeal, setShowLearnMeal] = useState<boolean>(true);

  const [learnSurahData, setLearnSurahData] = useState<SurahContent | null>(
    null
  );
  const [learnLoading, setLearnLoading] = useState<boolean>(false);
  const [learnLoadErr, setLearnLoadErr] = useState<string | null>(null);
  const [localizedLearnMeals, setLocalizedLearnMeals] = useState<Record<
    number,
    string
  > | null>(null);
  const [learnTimings, setLearnTimings] = useState<ChapterWordTimings>({});

  // Quran Audio Player Refs/State inside Studio
  const [playingLearnAyah, setPlayingLearnAyah] = useState<
    'besmele' | number | null
  >(null);
  const [isLearnPaused, setIsLearnPaused] = useState(false);
  const [isLearnBuffering, setIsLearnBuffering] = useState(false);
  const [learnWordIdx, setLearnWordIdx] = useState<number | null>(null);
  const [learnAudioErr, setLearnAudioErr] = useState<string | null>(null);

  const learnAudioRef = useRef<HTMLAudioElement | null>(null);
  const learnRevokeRef = useRef<(() => void) | null>(null);
  const learnRafRef = useRef<number | null>(null);
  const learnSessionRef = useRef<number>(0);
  const learnRepeatCountRef = useRef<number>(1);

  const learnSpeedRef = useRef(learnSpeed);
  learnSpeedRef.current = learnSpeed;
  const learnRepeatRef = useRef(learnRepeat);
  learnRepeatRef.current = learnRepeat;
  const learnSurahNumRef = useRef(learnSurahNum);
  learnSurahNumRef.current = learnSurahNum;
  const learnReciterRef = useRef(learnReciterId);
  learnReciterRef.current = learnReciterId;
  const learnTimingsRef = useRef(learnTimings);
  learnTimingsRef.current = learnTimings;

  const stopLearnTracking = useCallback(() => {
    if (learnRafRef.current !== null) {
      cancelAnimationFrame(learnRafRef.current);
      learnRafRef.current = null;
    }
  }, []);

  const ensureLearnAudio = useCallback(() => {
    if (!learnAudioRef.current) {
      const a = new Audio();
      a.preload = 'auto';
      a.setAttribute('playsinline', '');
      learnAudioRef.current = a;
    }
    return learnAudioRef.current;
  }, []);

  const stopLearnAudio = useCallback(() => {
    learnSessionRef.current += 1;
    stopLearnTracking();
    if (learnAudioRef.current) {
      const a = learnAudioRef.current;
      a.onwaiting = null;
      a.onplaying = null;
      a.oncanplay = null;
      a.onplay = null;
      a.onpause = null;
      a.onended = null;
      a.onerror = null;
      a.pause();
      a.removeAttribute('src');
      a.load();
    }
    if (learnRevokeRef.current) {
      learnRevokeRef.current();
      learnRevokeRef.current = null;
    }
    learnRepeatCountRef.current = 1;
    setPlayingLearnAyah(null);
    setIsLearnPaused(false);
    setIsLearnBuffering(false);
    setLearnWordIdx(null);
    setLearnAudioErr(null);
  }, [stopLearnTracking]);

  useEffect(() => {
    if (learnAudioRef.current) {
      learnAudioRef.current.playbackRate = learnSpeed;
    }
  }, [learnSpeed]);

  useEffect(() => {
    return () => {
      stopLearnAudio();
    };
  }, [stopLearnAudio]);

  // Stop Quran studio audio if user switches to Elif-Ba tab
  useEffect(() => {
    if (activeTab === 'elifba') {
      stopLearnAudio();
    } else {
      stopElifBaSpeech();
    }
  }, [activeTab, stopLearnAudio]);

  // Fetch Surah content for Kur'an Öğrenme
  useEffect(() => {
    const controller = new AbortController();
    setLearnLoading(true);
    setLearnLoadErr(null);
    stopLearnAudio();

    fetchSurahContent(learnSurahNum, controller.signal)
      .then((content) => {
        setLearnSurahData(content);
        setLearnLoading(false);
      })
      .catch((err) => {
        if ((err as Error).name === 'AbortError') return;
        setLearnLoadErr(dict.quran.loadError);
        setLearnLoading(false);
      });

    return () => controller.abort();
  }, [learnSurahNum, stopLearnAudio, dict.quran.loadError]);

  useEffect(() => {
    if (lang === 'tr') {
      setLocalizedLearnMeals(null);
      return;
    }
    const controller = new AbortController();
    fetchSurahTranslationEdition(
      learnSurahNum,
      langMeta.quranEdition,
      controller.signal
    )
      .then((map) => setLocalizedLearnMeals(map))
      .catch(() => {
        if (!controller.signal.aborted) setLocalizedLearnMeals(null);
      });
    return () => controller.abort();
  }, [lang, langMeta.quranEdition, learnSurahNum]);

  useEffect(() => {
    const controller = new AbortController();
    setLearnTimings({});
    fetchChapterWordTimings(learnReciterId, learnSurahNum, controller.signal)
      .then((t) => setLearnTimings(t))
      .catch(() => {});
    return () => controller.abort();
  }, [learnReciterId, learnSurahNum]);

  const currentLearnMeta = useMemo(
    () =>
      SURAH_CATALOG.find((s) => s.number === learnSurahNum) ?? SURAH_CATALOG[0],
    [learnSurahNum]
  );

  const displayedLearnAyahs = useMemo(() => {
    if (!learnSurahData) return [];
    if (learnStartAyah !== undefined && learnEndAyah !== undefined) {
      return learnSurahData.ayahs.filter(
        (a) =>
          a.numberInSurah >= learnStartAyah && a.numberInSurah <= learnEndAyah
      );
    }
    return learnSurahData.ayahs;
  }, [learnSurahData, learnStartAyah, learnEndAyah]);

  const displayedLearnAyahsRef = useRef(displayedLearnAyahs);
  displayedLearnAyahsRef.current = displayedLearnAyahs;

  const tokenizedLearnAyahs = useMemo(() => {
    const map = new Map<
      number,
      { tokens: ArabicWordToken[]; weights: number[]; wordCount: number }
    >();
    for (const a of displayedLearnAyahs) {
      const tokens = tokenizeArabicAyah(a.arabic);
      const weights = estimateWordWeights(tokens);
      const wordCount = tokens.filter((t) => t.wordIndex !== null).length;
      map.set(a.numberInSurah, { tokens, weights, wordCount });
    }
    return map;
  }, [displayedLearnAyahs]);

  const tokenizedLearnRef = useRef(tokenizedLearnAyahs);
  tokenizedLearnRef.current = tokenizedLearnAyahs;

  const besmeleLearnTokens = useMemo(
    () => tokenizeArabicAyah(BESMELE_ARABIC),
    []
  );
  const besmeleLearnWeights = useMemo(
    () => estimateWordWeights(besmeleLearnTokens),
    [besmeleLearnTokens]
  );

  const startLearnTracking = useCallback(
    (
      audio: HTMLAudioElement,
      target: 'besmele' | number,
      sessionId: number
    ) => {
      stopLearnTracking();
      let lastIdx: number | null = null;
      const tick = () => {
        if (learnSessionRef.current !== sessionId) return;
        if (!audio.paused && audio.duration > 0) {
          let nextIdx: number | null = null;
          if (target === 'besmele') {
            nextIdx = computeActiveWordIdx(
              audio.currentTime,
              audio.duration,
              besmeleLearnTokens.filter((t) => t.wordIndex !== null).length,
              besmeleLearnWeights
            );
          } else {
            const meta = tokenizedLearnRef.current.get(target);
            if (meta) {
              nextIdx = computeActiveWordIdx(
                audio.currentTime,
                audio.duration,
                meta.wordCount,
                meta.weights,
                learnTimingsRef.current[target]
              );
            }
          }
          if (nextIdx !== lastIdx) {
            lastIdx = nextIdx;
            setLearnWordIdx(nextIdx);
          }
        }
        learnRafRef.current = requestAnimationFrame(tick);
      };
      learnRafRef.current = requestAnimationFrame(tick);
    },
    [besmeleLearnTokens, besmeleLearnWeights, stopLearnTracking]
  );

  const playLearnAyah = useCallback(
    (
      target: 'besmele' | number,
      opts?: { preserveRepeat?: boolean }
    ) => {
      // Synchronously unlock mobile audio context inside click handler
      unlockSharedPrayerAudio();
      stopElifBaSpeech();

      const reciterId = learnReciterRef.current;
      const surahNum = learnSurahNumRef.current;
      const effectiveTarget =
        target === 'besmele' && (surahNum === 1 || surahNum === 9) ? 1 : target;

      if (!opts?.preserveRepeat) {
        learnRepeatCountRef.current = 1;
      }

      learnSessionRef.current += 1;
      const sessionId = learnSessionRef.current;
      stopLearnTracking();

      const audio = ensureLearnAudio();
      audio.onwaiting = null;
      audio.onplaying = null;
      audio.oncanplay = null;
      audio.onplay = null;
      audio.onpause = null;
      audio.onended = null;
      audio.onerror = null;

      setLearnAudioErr(null);
      setPlayingLearnAyah(effectiveTarget);
      setIsLearnPaused(false);
      setIsLearnBuffering(true);
      setLearnWordIdx(0);

      const srcPromise =
        effectiveTarget === 'besmele'
          ? resolveBesmeleAudioSource(reciterId)
          : resolvePlayableAudioSource(reciterId, surahNum, effectiveTarget);

      srcPromise.then((resolved) => {
        if (learnSessionRef.current !== sessionId) {
          resolved.revoke?.();
          return;
        }
        if (learnRevokeRef.current) {
          learnRevokeRef.current();
          learnRevokeRef.current = null;
        }
        learnRevokeRef.current = resolved.revoke ?? null;

        audio.src = resolved.src;
        audio.playbackRate = learnSpeedRef.current;

        audio.onwaiting = () => {
          if (learnSessionRef.current === sessionId) setIsLearnBuffering(true);
        };
        audio.onplaying = () => {
          if (learnSessionRef.current === sessionId) setIsLearnBuffering(false);
        };
        audio.oncanplay = () => {
          if (learnSessionRef.current === sessionId) setIsLearnBuffering(false);
        };
        audio.onplay = () => {
          if (learnSessionRef.current === sessionId) setIsLearnPaused(false);
        };
        audio.onpause = () => {
          if (
            learnSessionRef.current === sessionId &&
            audio.paused &&
            !audio.ended
          ) {
            setIsLearnPaused(true);
          }
        };

        audio.onended = () => {
          if (learnSessionRef.current !== sessionId) return;

          if (effectiveTarget === 'besmele') {
            const firstVisible = displayedLearnAyahsRef.current[0]?.numberInSurah ?? 1;
            playLearnAyah(firstVisible);
            return;
          }

          const repMode = learnRepeatRef.current;
          if (repMode === '3' || repMode === '5') {
            const maxRep = repMode === '3' ? 3 : 5;
            if (learnRepeatCountRef.current < maxRep) {
              learnRepeatCountRef.current += 1;
              playLearnAyah(effectiveTarget, { preserveRepeat: true });
              return;
            }
            learnRepeatCountRef.current = 1;
          }

          // Advance to next visible ayah in passage
          const visible = displayedLearnAyahsRef.current;
          const idx = visible.findIndex((a) => a.numberInSurah === effectiveTarget);
          if (idx >= 0 && idx + 1 < visible.length) {
            playLearnAyah(visible[idx + 1].numberInSurah);
            return;
          }

          stopLearnTracking();
          setPlayingLearnAyah(null);
          setIsLearnPaused(false);
          setIsLearnBuffering(false);
          setLearnWordIdx(null);
        };

        audio.onerror = () => {
          if (learnSessionRef.current !== sessionId) return;
          stopLearnTracking();
          setPlayingLearnAyah(null);
          setIsLearnBuffering(false);
          setLearnWordIdx(null);
          setLearnAudioErr(dict.quran.errOnlineAudioFailed);
        };

        startLearnTracking(audio, effectiveTarget, sessionId);
        audio.play().catch(() => {
          if (learnSessionRef.current !== sessionId) return;
          stopLearnTracking();
          setPlayingLearnAyah(null);
          setIsLearnBuffering(false);
          setLearnWordIdx(null);
        });
      });
    },
    [dict.quran.errOnlineAudioFailed, ensureLearnAudio, startLearnTracking, stopLearnTracking]
  );

  const toggleLearnPauseResume = useCallback(() => {
    const a = learnAudioRef.current;
    if (!a) return;
    if (a.paused) {
      unlockSharedPrayerAudio();
      a.play().catch(() => {});
    } else {
      a.pause();
    }
  }, []);

  const handleSelectPreset = (presetId: string) => {
    const preset = LEARNING_PASSAGES.find((p) => p.id === presetId);
    if (!preset) return;
    setSelectedPresetId(preset.id);
    setLearnSurahNum(preset.surahNumber);
    setLearnStartAyah(preset.startAyah);
    setLearnEndAyah(preset.endAyah);
  };

  const handleSelectDirectSurah = (surahNum: number) => {
    setSelectedPresetId('custom');
    setLearnSurahNum(surahNum);
    setLearnStartAyah(undefined);
    setLearnEndAyah(undefined);
  };

  const filteredTajwid = useMemo(() => {
    if (tajwidFilter === 'all') return TAJWID_RULES;
    return TAJWID_RULES.filter((r) => r.category === tajwidFilter);
  }, [tajwidFilter]);

  const activeReciter = getReciterById(learnReciterId);
  const currentAiExplain = aiCache[`${lang}:${selectedLetter.id}`];

  return (
    <section className="space-y-6">
      {/* Top Gilded Hero & Unified Dual-Mode Switcher */}
      <div className="mushaf-leaf rounded-2xl p-2 sm:p-3">
        <div className="mushaf-frame-outer rounded-xl p-1 sm:p-1.5">
          <div className="relative mushaf-frame-inner rounded-lg px-4 py-5 sm:px-7 sm:py-6">
            <MushafCornerSpandrel position="tl" />
            <MushafCornerSpandrel position="tr" />
            <MushafCornerSpandrel position="bl" />
            <MushafCornerSpandrel position="br" />

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4 px-2 sm:px-4">
              <div className="space-y-1.5 min-w-0">
                <div className="text-xs font-semibold tracking-wide mushaf-gold-text">
                  Bilgisayar Hatlı · Altın Varaklı · Sesli Öğrenme Merkezi
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--mushaf-ink)] [text-wrap:balance]">
                  {activeTab === 'elifba'
                    ? 'Tam Kapsamlı Sesli Elif-Bâ Cüzü'
                    : 'Kur’an-ı Kerim Okuma & Tecvid Atölyesi'}
                </h2>
                <p className="text-xs sm:text-sm text-ink-secondary max-w-2xl">
                  {activeTab === 'elifba'
                    ? 'İstediğiniz harfe, harekeye veya kelimeye dokunun — okunuşunu anında sesli dinleyin ve yapay zeka mahreç rehberiyle kolayca öğrenin.'
                    : 'Ayetlere dokunarak muallim hatimle sesli dinleyin, Türkçe okunuşunu takip edin ve Tecvid ile Vakıf işaretlerini örneklerle kavrayın.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <div
                  role="tablist"
                  aria-label="Öğrenme Bölümleri"
                  className="inline-flex flex-wrap rounded-xl border border-[color-mix(in_oklab,var(--mushaf-gold)_55%,transparent)] bg-surface/85 p-1 backdrop-blur-xs"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'elifba'}
                    onClick={() => setActiveTab('elifba')}
                    className={`min-h-[42px] rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      activeTab === 'elifba'
                        ? 'bg-accent text-on-accent'
                        : 'text-ink-secondary hover:text-ink'
                    }`}
                  >
                    Elif-Bâ Cüzü (Sesli)
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'kuran'}
                    onClick={() => setActiveTab('kuran')}
                    className={`min-h-[42px] rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      activeTab === 'kuran'
                        ? 'bg-accent text-on-accent'
                        : 'text-ink-secondary hover:text-ink'
                    }`}
                  >
                    Kur’an-ı Kerim Öğrenme
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =======================================================
          TAB 1: TAM KAPSAMLI SESLİ ELİF-BÂ CÜZÜ
          ======================================================= */}
      {activeTab === 'elifba' && (
        <div className="space-y-6">
          {speechError && (
            <div className="rounded-xl border border-danger/30 bg-danger-soft px-4 py-2.5 text-xs text-danger">
              {speechError}
            </div>
          )}

          {/* Top Bar: Practiced Count + Süleyman Hilmi Tunahan PDF Link */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-1 text-xs">
            <div className="flex flex-wrap items-center gap-2 text-ink-secondary">
              <Award className="h-4 w-4 text-accent-text" aria-hidden="true" />
              <span className="font-medium text-ink">
                Sesli Çalışma İlerlemesi:
              </span>
              <span className="font-mono-tabular font-semibold text-accent-text">
                {practicedKeys.length} alıştırma dinlendi
              </span>
              <span aria-hidden="true">·</span>
              <span>Harfe dokunduğunuzda sesli okunur</span>
            </div>

            {onOpenOriginalPdf && (
              <button
                type="button"
                onClick={onOpenOriginalPdf}
                className="inline-flex min-h-[38px] items-center gap-2 rounded-xl border border-border-strong bg-surface px-3.5 py-1.5 text-xs font-medium text-ink hover:border-accent-text hover:text-accent-text transition-colors whitespace-nowrap shrink-0"
              >
                <FileText className="h-3.5 w-3.5 text-accent-text" />
                <span>Süleyman Hilmi Tunahan Elif-Bâ Kitabı (PDF)</span>
              </button>
            )}
          </div>

          {/* Interactive 29-Letter Gilded Matrix + Inspector */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left/Top: 29 Letters Bilgisayar Hatlı Gilded Grid (RTL flow) */}
            <div className="lg:col-span-7 mushaf-leaf rounded-2xl p-2 sm:p-3">
              <div className="mushaf-frame-outer rounded-xl p-1 sm:p-1.5">
                <div className="relative mushaf-frame-inner rounded-lg px-3.5 py-5 sm:px-5 sm:py-6">
                  <MushafCornerSpandrel position="tl" />
                  <MushafCornerSpandrel position="tr" />
                  <MushafCornerSpandrel position="bl" />
                  <MushafCornerSpandrel position="br" />

                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2 px-2">
                    <div>
                      <h3 className="font-display text-lg font-semibold text-[var(--mushaf-ink)]">
                        29 Kur’an Harfi (Sağdan Sola)
                      </h3>
                      <p className="text-xs text-ink-secondary">
                        Herhangi bir harfe dokunun — adını ve mahreç sesini anında duyun
                      </p>
                    </div>
                    {activeAudioKey && (
                      <button
                        type="button"
                        onClick={() => {
                          stopElifBaSpeech();
                          setActiveAudioKey(null);
                          setLoadingAudioKey(null);
                        }}
                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-3 text-xs font-medium text-ink hover:border-danger hover:text-danger"
                      >
                        <Square className="h-3 w-3" />
                        <span>Sustur</span>
                      </button>
                    )}
                  </div>

                  {/* RTL Grid of all 29 letters */}
                  <div
                    dir="rtl"
                    className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-2 sm:gap-2.5"
                  >
                    {ELIFBA_LETTERS.map((item) => {
                      const audioKey = `letter:${item.id}`;
                      const isSelected = selectedLetterId === item.id;
                      const isPlaying = activeAudioKey === audioKey;
                      const isPracticed = practicedKeys.includes(audioKey);

                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setSelectedLetterId(item.id);
                            triggerSpeak(
                              audioKey,
                              item.ttsLetterAr,
                              item.nameTr,
                              'letter',
                              item.id
                            );
                          }}
                          aria-label={`${item.nameTr} harfini sesli dinle`}
                          className={`group relative flex flex-col items-center justify-center rounded-xl border px-2 pt-4 pb-2.5 text-center transition-all ${
                            isPlaying
                              ? 'mushaf-ayah-active border-[var(--mushaf-gold)] ring-2 ring-[color-mix(in_oklab,var(--mushaf-gold)_55%,transparent)]'
                              : isSelected
                                ? 'mushaf-ayah-selected border-[var(--mushaf-gold)]'
                                : 'border-[color-mix(in_oklab,var(--mushaf-gold)_38%,transparent)] bg-surface/65 hover:bg-[var(--mushaf-gold-tint)]'
                          }`}
                        >
                          <span
                            dir="ltr"
                            className="absolute top-1 left-1.5 font-mono-tabular text-[10px] text-ink-muted"
                          >
                            {item.order}
                          </span>
                          {isPracticed && (
                            <span
                              dir="ltr"
                              aria-hidden="true"
                              className="absolute top-1 right-1.5 text-accent-text"
                            >
                              <Check className="h-3 w-3" />
                            </span>
                          )}
                          <span
                            lang="ar"
                            className="font-mushaf text-4xl sm:text-[2.5rem] leading-[1.65] text-[var(--mushaf-ink)]"
                          >
                            {item.letter}
                          </span>
                          <span
                            dir="ltr"
                            className="mt-1 text-[11px] sm:text-xs font-semibold text-ink truncate max-w-full"
                          >
                            {item.nameTr.split(' ')[0]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Selected Letter Inspector, Hareke Pad & AI Makhraj Coach */}
            <div className="lg:col-span-5 theme-card rounded-2xl border border-border-subtle bg-surface p-5 sm:p-6 space-y-5">
              <div className="flex items-start justify-between gap-4 border-b border-divider pb-4">
                <div className="space-y-1 min-w-0">
                  <div className="text-xs font-medium text-accent-text">
                    {selectedLetter.order}. Harf · {selectedLetter.makhraj} ·{' '}
                    {selectedLetter.isHeavy ? 'Kalın Harf' : 'İnce Harf'}
                    {selectedLetter.nonConnecting ? ' · Bitişmez' : ''}
                  </div>
                  <h3 className="font-display text-2xl font-semibold text-ink">
                    {selectedLetter.nameTr}
                  </h3>
                  <p className="text-xs text-ink-secondary leading-relaxed">
                    {selectedLetter.phoneticHint}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    triggerSpeak(
                      `letter:${selectedLetter.id}`,
                      selectedLetter.ttsLetterAr,
                      selectedLetter.nameTr,
                      'letter',
                      selectedLetter.id
                    )
                  }
                  className="flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-2xl mushaf-leaf transition-transform active:scale-95"
                  title="Harfi sesli dinle"
                >
                  <span
                    dir="rtl"
                    lang="ar"
                    className="font-mushaf text-5xl leading-none text-[var(--mushaf-ink)]"
                  >
                    {selectedLetter.letter}
                  </span>
                  <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold mushaf-gold-text">
                    {loadingAudioKey === `letter:${selectedLetter.id}` ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <Volume2 className="h-3 w-3" />
                    )}
                    <span>Dinle</span>
                  </span>
                </button>
              </div>

              {/* Hareke Telaffuz Butonları (Üstün, Esre, Ötre, Cezim) */}
              <div className="space-y-2.5">
                <div className="text-xs font-semibold text-ink">
                  Hareke ile Sesli Okunuşları (Dokunarak Dinleyin)
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {(
                    [
                      { key: 'fetha', label: 'Üstün' },
                      { key: 'kesra', label: 'Esre' },
                      { key: 'damma', label: 'Ötre' },
                      { key: 'cezm', label: 'Cezim' },
                    ] as const
                  ).map(({ key, label }) => {
                    const sample = selectedLetter.harakaSamples[key];
                    const audioKey = `haraka:${selectedLetter.id}:${key}`;
                    const isPlaying = activeAudioKey === audioKey;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() =>
                          triggerSpeak(
                            audioKey,
                            sample.ttsAr,
                            sample.tr,
                            'syllable'
                          )
                        }
                        className={`flex flex-col items-center justify-between rounded-xl border px-2 py-3 transition-colors ${
                          isPlaying
                            ? 'border-accent bg-accent/12 text-accent-text'
                            : 'border-border-strong bg-surface-alt hover:border-accent-text'
                        }`}
                      >
                        <span className="text-[10px] font-medium text-ink-muted">
                          {label}
                        </span>
                        <span
                          dir="rtl"
                          lang="ar"
                          className="my-1.5 flex min-h-[3.1rem] items-center justify-center font-mushaf text-3xl leading-[1.75] text-ink"
                        >
                          {sample.ar}
                        </span>
                        <span className="text-xs font-semibold text-accent-text">
                          {sample.tr}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Kelime İçinde Yazılış Biçimleri (Başta, Ortada, Sonda, Tek) */}
              <div className="space-y-2.5">
                <div className="text-xs font-semibold text-ink">
                  Kelime İçindeki Yazılış Şekilleri
                </div>
                <div dir="rtl" className="grid grid-cols-4 gap-2">
                  {(
                    [
                      { k: 'initial', label: 'Başta' },
                      { k: 'medial', label: 'Ortada' },
                      { k: 'final', label: 'Sonda' },
                      { k: 'isolated', label: 'Tek' },
                    ] as const
                  ).map(({ k, label }) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() =>
                        triggerSpeak(
                          `form:${selectedLetter.id}:${k}`,
                          selectedLetter.ttsLetterAr,
                          selectedLetter.nameTr,
                          'letter',
                          selectedLetter.id
                        )
                      }
                      className="flex flex-col items-center justify-center rounded-xl border border-border-subtle bg-surface-alt px-2 py-2 hover:border-accent-text transition-colors"
                    >
                      <span
                        lang="ar"
                        className="font-mushaf text-2xl sm:text-3xl leading-[1.4] text-ink"
                      >
                        {selectedLetter.forms[k]}
                      </span>
                      <span
                        dir="ltr"
                        className="text-[10px] font-medium text-ink-muted"
                      >
                        {label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Yapay Zeka Harf Mahreç Hocası */}
              <div className="rounded-xl border border-divider bg-surface-alt p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                    <Sparkles className="h-3.5 w-3.5 text-accent-text" />
                    <span>Yapay Zeka Telaffuz & Mahreç Hocası</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {currentAiExplain && (
                      <button
                        type="button"
                        onClick={() => {
                          const aiKey = `ai:${selectedLetter.id}`;
                          if (activeAudioKey === aiKey) {
                            stopElifBaSpeech();
                            setActiveAudioKey(null);
                            setLoadingAudioKey(null);
                            return;
                          }
                          setSpeechError(null);
                          speakAiTutorMaleText({
                            text: `${currentAiExplain.explanation} ${currentAiExplain.makhrajTip} ${currentAiExplain.commonMistake}`,
                            lang,
                            onLoading: () => {
                              setLoadingAudioKey(aiKey);
                              setActiveAudioKey(aiKey);
                            },
                            onPlaying: () => {
                              setLoadingAudioKey(null);
                              setActiveAudioKey(aiKey);
                            },
                            onEnded: () => {
                              setLoadingAudioKey((prev) =>
                                prev === aiKey ? null : prev
                              );
                              setActiveAudioKey((prev) =>
                                prev === aiKey ? null : prev
                              );
                            },
                            onError: (msg) => {
                              setLoadingAudioKey(null);
                              setActiveAudioKey(null);
                              setSpeechError(msg);
                            },
                          });
                        }}
                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-2.5 text-xs font-medium text-ink hover:border-accent-text whitespace-nowrap"
                      >
                        {loadingAudioKey === `ai:${selectedLetter.id}` ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-accent-text" />
                        ) : activeAudioKey === `ai:${selectedLetter.id}` ? (
                          <Square className="h-3 w-3 text-danger" />
                        ) : (
                          <Volume2 className="h-3.5 w-3.5 text-accent-text" />
                        )}
                        <span>
                          {activeAudioKey === `ai:${selectedLetter.id}`
                            ? 'Durdur'
                            : 'Sesli Dinle'}
                        </span>
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={aiLoading}
                      onClick={() => handleAskAiLetter(selectedLetter)}
                      className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-accent px-3 text-xs font-medium text-on-accent hover:bg-accent-hover disabled:opacity-60 whitespace-nowrap"
                    >
                      {aiLoading ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {currentAiExplain ? 'Hazır' : 'Nasıl Çıkarılır?'}
                      </span>
                    </button>
                  </div>
                </div>

                {aiError && (
                  <p className="text-xs text-danger">{aiError}</p>
                )}

                {currentAiExplain ? (
                  <div className="space-y-2 text-xs text-ink-secondary leading-relaxed">
                    <p>{currentAiExplain.explanation}</p>
                    <p>
                      <strong className="text-ink">Mahreç İpucu: </strong>
                      {currentAiExplain.makhrajTip}
                    </p>
                    <p>
                      <strong className="text-gold-text">
                        Dikkat Edilecek Hata:{' '}
                      </strong>
                      {currentAiExplain.commonMistake}
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-ink-muted">
                    Dil, dudak ve boğaz çıkış yerini yapay zekadan ayrıntılı öğrenmek için “Nasıl Çıkarılır?” butonuna dokunun.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* 8 Adımda Sesli Elif-Bâ Dersleri (Üstün, Esre, Ötre, Cezim, Tenvîn, Şedde, Med, Kur'an) */}
          <div className="mushaf-leaf rounded-2xl p-2 sm:p-3">
            <div className="mushaf-frame-outer rounded-xl p-1 sm:p-1.5">
              <div className="relative mushaf-frame-inner rounded-lg px-4 py-6 sm:px-7 sm:py-7 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[color-mix(in_oklab,var(--mushaf-gold)_40%,transparent)] pb-4">
                  <div className="space-y-1">
                    <div className="text-xs font-semibold mushaf-gold-text">
                      Adım Adım Sesli Alıştırma Dersleri (8 Ders)
                    </div>
                    <h3 className="font-display text-xl sm:text-2xl font-semibold text-[var(--mushaf-ink)]">
                      {activeLesson.number}. Ders: {activeLesson.title}
                    </h3>
                    <p className="text-xs text-ink-secondary">
                      {activeLesson.ruleSummary}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowLessonReadings((v) => !v)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-border-strong bg-surface px-3.5 text-xs font-medium text-ink hover:border-accent-text whitespace-nowrap shrink-0"
                  >
                    {showLessonReadings ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5 text-accent-text" />
                        <span>Okunuşu Gizle (Test Et)</span>
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5 text-accent-text" />
                        <span>Türkçe Okunuşu Göster</span>
                      </>
                    )}
                  </button>
                </div>

                {/* 8 Lesson Selector Buttons */}
                <div className="flex flex-wrap gap-2">
                  {ELIFBA_LESSONS.map((lesson) => {
                    const selected = lesson.id === activeLesson.id;
                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        onClick={() => setActiveLessonId(lesson.id)}
                        className={`min-h-[38px] rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                          selected
                            ? 'border-accent bg-accent text-on-accent'
                            : 'border-[color-mix(in_oklab,var(--mushaf-gold)_45%,transparent)] bg-surface/80 text-ink hover:border-accent-text'
                        }`}
                      >
                        {lesson.number}. {lesson.title.split(' ')[0]}
                      </button>
                    );
                  })}
                </div>

                {/* Interactive Practice Cells (Bilgisayar Hatlı + Gold Gilded) */}
                <div
                  dir="rtl"
                  className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3"
                >
                  {activeLesson.items.map((item) => {
                    const audioKey = `lesson:${activeLesson.id}:${item.id}`;
                    const isPlaying = activeAudioKey === audioKey;
                    const isPracticed = practicedKeys.includes(audioKey);
                    const isWord = item.arabic.length > 3;

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() =>
                          triggerSpeak(
                            audioKey,
                            item.ttsAr,
                            item.readingTr,
                            isWord ? 'word' : 'syllable'
                          )
                        }
                        className={`relative flex flex-col items-center justify-center rounded-xl border px-3 py-4 text-center transition-all ${
                          isPlaying
                            ? 'mushaf-ayah-active border-[var(--mushaf-gold)] ring-2 ring-[color-mix(in_oklab,var(--mushaf-gold)_55%,transparent)]'
                            : 'border-[color-mix(in_oklab,var(--mushaf-gold)_40%,transparent)] bg-surface/75 hover:bg-[var(--mushaf-gold-tint)]'
                        }`}
                      >
                        <span
                          dir="ltr"
                          className="absolute top-2 left-2.5 text-ink-muted"
                        >
                          {loadingAudioKey === audioKey ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin text-accent-text" />
                          ) : (
                            <Volume2
                              className={`h-3.5 w-3.5 ${
                                isPlaying
                                  ? 'mushaf-gold-text'
                                  : 'text-ink-muted'
                              }`}
                            />
                          )}
                        </span>
                        {isPracticed && (
                          <span
                            dir="ltr"
                            className="absolute top-2 right-2.5 text-accent-text"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </span>
                        )}

                        <span
                          lang="ar"
                          className="font-mushaf text-3xl sm:text-4xl leading-[1.6] text-[var(--mushaf-ink)]"
                        >
                          {item.arabic}
                        </span>

                        {showLessonReadings && (
                          <div dir="ltr" className="mt-1.5 space-y-0.5">
                            <div className="text-xs sm:text-sm font-semibold text-accent-text">
                              {item.readingTr}
                            </div>
                            {item.hintTr && (
                              <div className="text-[11px] text-ink-muted">
                                {item.hintTr}
                              </div>
                            )}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Sesli Harf Tanıma Alıştırması (Dinle & Bul Quiz) */}
          <div className="theme-card rounded-2xl border border-border-subtle bg-surface p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <h3 className="font-display text-xl font-semibold text-ink">
                  Sesli Harf Bulma Alıştırması (Dinle & Seç)
                </h3>
                <p className="text-xs text-ink-secondary">
                  Okunan sesi dinleyin ve doğru Arapça harfe dokunarak kendinizi test edin.
                </p>
              </div>

              <div className="flex items-center gap-3">
                {quizScore.total > 0 && (
                  <span className="font-mono-tabular text-xs font-semibold text-accent-text">
                    Doğru: {quizScore.correct} / {quizScore.total}
                  </span>
                )}
                <button
                  type="button"
                  onClick={startNewQuizRound}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-on-accent hover:bg-accent-hover whitespace-nowrap"
                >
                  {quizTarget ? (
                    <RefreshCw className="h-3.5 w-3.5" />
                  ) : (
                    <Play className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {quizTarget ? 'Yeni Soru Çal' : 'Alıştırmayı Başlat'}
                  </span>
                </button>
              </div>
            </div>

            {quizTarget && (
              <div className="space-y-4 pt-2 border-t border-divider">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      triggerSpeak(
                        `quiz:${quizTarget.id}`,
                        quizTarget.ttsLetterAr,
                        quizTarget.nameTr,
                        'letter',
                        quizTarget.id
                      )
                    }
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-accent-text/40 bg-accent/10 px-4 text-xs font-semibold text-accent-text hover:bg-accent/15"
                  >
                    <Volume2 className="h-4 w-4" />
                    <span>Harfin Sesini Tekrar Dinle</span>
                  </button>

                  {quizResult !== null && (
                    <div
                      className={`text-xs font-semibold ${
                        quizResult === 'correct'
                          ? 'text-accent-text'
                          : 'text-danger'
                      }`}
                    >
                      {quizResult === 'correct'
                        ? `Doğru! Bu harf ${quizTarget.nameTr}.`
                        : `Yanlış seçim — okunan harf ${quizTarget.nameTr} (${quizTarget.letter}) idi.`}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {quizOptions.map((opt) => {
                    const isTarget = opt.id === quizTarget.id;
                    const isChosen = opt.id === quizChosenId;
                    let cardClass =
                      'border-border-strong bg-surface-alt hover:border-accent-text';
                    if (quizResult !== null) {
                      if (isTarget) {
                        cardClass =
                          'border-accent bg-accent/15 ring-2 ring-accent/35';
                      } else if (isChosen) {
                        cardClass = 'border-danger bg-danger-soft';
                      }
                    }

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleQuizAnswer(opt)}
                        className={`flex flex-col items-center justify-center rounded-xl border py-4 px-3 transition-all ${cardClass}`}
                      >
                        <span
                          dir="rtl"
                          lang="ar"
                          className="font-mushaf text-5xl leading-none text-ink"
                        >
                          {opt.letter}
                        </span>
                        {quizResult !== null && (
                          <span className="mt-2 text-xs font-semibold text-ink-secondary">
                            {opt.nameTr}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* =======================================================
          TAB 2: KUR’AN-I KERİM ÖĞRENME (SURE, OKUNUŞ & TECVİD)
          ======================================================= */}
      {activeTab === 'kuran' && (
        <div className="space-y-6">
          {/* Sub-Navigation inside Kur'an Öğrenme */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex flex-wrap rounded-xl bg-surface-muted p-1">
              {(
                [
                  { id: 'practice', label: 'Sesli Sure & Ayet Atölyesi' },
                  { id: 'tajwid', label: 'Tecvid Kuralları (Sesli)' },
                  { id: 'vakif', label: 'Vakıf (Durak) İşaretleri' },
                ] as const
              ).map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setQuranSubTab(sub.id)}
                  className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    quranSubTab === sub.id
                      ? 'bg-surface-elevated text-ink shadow-xs'
                      : 'text-ink-secondary hover:text-ink'
                  }`}
                >
                  {sub.label}
                </button>
              ))}
            </div>

            {onOpenFullMushaf && (
              <button
                type="button"
                onClick={() => onOpenFullMushaf(learnSurahNum)}
                className="inline-flex min-h-[38px] items-center gap-2 rounded-xl border border-accent-text/40 bg-accent/10 px-3.5 py-1.5 text-xs font-semibold text-accent-text hover:bg-accent/15 whitespace-nowrap shrink-0"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Tam Mushaf Sayfasında Aç ({currentLearnMeta.nameTr})</span>
              </button>
            )}
          </div>

          {/* SUB-TAB 1: SESLİ SURE & AYET ÖĞRENME ATÖLYESİ */}
          {quranSubTab === 'practice' && (
            <div className="space-y-5">
              {/* Quick Presets + 114 Surah Select + Reciter & Speed Controls */}
              <div className="theme-card rounded-2xl border border-border-subtle bg-surface p-4 sm:p-5 space-y-4">
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-ink-muted">
                    Başlangıç & Namaz Sureleri (Hızlı Seçim)
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {LEARNING_PASSAGES.map((p) => {
                      const active = selectedPresetId === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => handleSelectPreset(p.id)}
                          className={`min-h-[34px] rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                            active
                              ? 'border-accent bg-accent text-on-accent'
                              : 'border-border-subtle bg-surface-alt text-ink hover:border-accent-text'
                          }`}
                        >
                          {p.title}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-divider">
                  <label className="flex flex-col gap-1 text-xs">
                    <span className="font-medium text-ink-secondary">
                      114 Sureden Seçin
                    </span>
                    <select
                      value={learnSurahNum}
                      onChange={(e) =>
                        handleSelectDirectSurah(Number(e.target.value))
                      }
                      className="min-h-[40px] rounded-xl border border-border-strong bg-surface-alt px-3 text-xs font-medium text-ink focus:border-accent-text focus:outline-none"
                    >
                      {SURAH_CATALOG.map((s) => (
                        <option key={s.number} value={s.number}>
                          {s.number}. {s.nameTr} Suresi ({s.ayahCount} Ayet)
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex flex-col gap-1 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-medium text-ink-secondary">
                      <Headphones className="h-3.5 w-3.5 text-accent-text" />
                      <span>Kurra / Muallim Hafız</span>
                    </span>
                    <select
                      value={learnReciterId}
                      onChange={(e) => setLearnReciterId(e.target.value)}
                      className="min-h-[40px] rounded-xl border border-border-strong bg-surface-alt px-3 text-xs font-medium text-ink focus:border-accent-text focus:outline-none"
                    >
                      {QURAN_RECITERS.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.nameTr} — {r.styleTr}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-divider text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (playingLearnAyah !== null) {
                          toggleLearnPauseResume();
                        } else if (learnSurahNum !== 9) {
                          playLearnAyah('besmele');
                        } else {
                          playLearnAyah(
                            displayedLearnAyahs[0]?.numberInSurah ?? 1
                          );
                        }
                      }}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-accent px-4 font-semibold text-on-accent hover:bg-accent-hover whitespace-nowrap"
                    >
                      {playingLearnAyah !== null && !isLearnPaused ? (
                        <>
                          <Pause className="h-3.5 w-3.5" />
                          <span>Duraklat</span>
                        </>
                      ) : playingLearnAyah !== null ? (
                        <>
                          <Play className="h-3.5 w-3.5" />
                          <span>Devam Et</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="h-3.5 w-3.5" />
                          <span>Baştan Sesli Dinle</span>
                        </>
                      )}
                    </button>

                    {playingLearnAyah !== null && (
                      <button
                        type="button"
                        onClick={stopLearnAudio}
                        aria-label="Sesli okumayı durdur"
                        className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl border border-border-strong bg-surface-alt text-ink-secondary hover:border-danger hover:text-danger"
                      >
                        <Square className="h-3.5 w-3.5" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        setLearnSpeed((s) =>
                          s === 0.75 ? 1 : s === 1 ? 1.25 : 0.75
                        )
                      }
                      className="min-h-[38px] rounded-xl border border-border-strong bg-surface-alt px-3 font-mono-tabular font-medium text-ink hover:border-accent-text whitespace-nowrap"
                    >
                      Hız: {learnSpeed === 0.75 ? '0.75x Yavaş' : `${learnSpeed}x`}
                    </button>

                    <label className="inline-flex items-center gap-1.5 text-ink-secondary">
                      <Repeat className="h-3.5 w-3.5 text-accent-text" />
                      <select
                        aria-label="Ayet tekrar sayısı"
                        value={learnRepeat}
                        onChange={(e) =>
                          setLearnRepeat(e.target.value as LearnRepeat)
                        }
                        className="min-h-[38px] rounded-xl border border-border-strong bg-surface-alt px-2.5 font-medium text-ink focus:border-accent-text focus:outline-none"
                      >
                        <option value="off">Tekrar: Kapalı</option>
                        <option value="3">Her Ayet 3x Ezber</option>
                        <option value="5">Her Ayet 5x Ezber</option>
                      </select>
                    </label>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-xl border border-border-strong bg-surface-alt px-3 font-medium text-ink select-none">
                      <input
                        type="checkbox"
                        checked={showLearnTranslit}
                        onChange={(e) =>
                          setShowLearnTranslit(e.target.checked)
                        }
                        className="h-3.5 w-3.5 accent-accent rounded"
                      />
                      <span>Türkçe Okunuş</span>
                    </label>

                    <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-xl border border-border-strong bg-surface-alt px-3 font-medium text-ink select-none">
                      <input
                        type="checkbox"
                        checked={showLearnMeal}
                        onChange={(e) => setShowLearnMeal(e.target.checked)}
                        className="h-3.5 w-3.5 accent-accent rounded"
                      />
                      <span>Meal</span>
                    </label>
                  </div>
                </div>

                {learnAudioErr && (
                  <div className="rounded-xl border border-danger/30 bg-danger-soft px-3.5 py-2 text-xs text-danger">
                    {learnAudioErr}
                  </div>
                )}
              </div>

              {/* Gilded Computer-Naskh Mushaf Sheet with Tap-to-Recite Ayahs */}
              <div className="mushaf-leaf rounded-2xl p-2.5 sm:p-4">
                <div className="mushaf-frame-outer rounded-xl p-1.5 sm:p-2">
                  <div className="relative mushaf-frame-inner rounded-lg px-4 py-6 sm:px-8 sm:py-8">
                    <MushafCornerSpandrel position="tl" />
                    <MushafCornerSpandrel position="tr" />
                    <MushafCornerSpandrel position="bl" />
                    <MushafCornerSpandrel position="br" />

                    <MushafSurahSerlevha
                      nameAr={currentLearnMeta.nameAr}
                      nameTr={currentLearnMeta.nameTr}
                      revelation={currentLearnMeta.revelation}
                      ayahCount={currentLearnMeta.ayahCount}
                      surahNumber={currentLearnMeta.number}
                    />

                    <p className="mb-4 text-center text-xs font-medium mushaf-gold-text">
                      Herhangi bir ayetin üzerine dokunduğunuzda {activeReciter.nameTr} sesiyle okunur
                    </p>

                    {learnSurahNum !== 1 &&
                      learnSurahNum !== 9 &&
                      learnStartAyah === undefined && (
                        <button
                          type="button"
                          onClick={() =>
                            playingLearnAyah === 'besmele'
                              ? toggleLearnPauseResume()
                              : playLearnAyah('besmele')
                          }
                          className={`mb-5 w-full rounded-xl border px-4 py-3 text-center transition-colors ${
                            playingLearnAyah === 'besmele'
                              ? 'mushaf-ayah-active border-[var(--mushaf-gold)]'
                              : 'border-[color-mix(in_oklab,var(--mushaf-gold)_45%,transparent)] hover:bg-[var(--mushaf-gold-tint)]'
                          }`}
                        >
                          <div
                            dir="rtl"
                            lang="ar"
                            className="font-mushaf text-2xl sm:text-3xl leading-[2.1] text-[var(--mushaf-ink)] flex flex-wrap justify-center gap-x-2"
                          >
                            {besmeleLearnTokens.map((tok, i) => {
                              const active =
                                playingLearnAyah === 'besmele' &&
                                tok.wordIndex !== null &&
                                learnWordIdx === tok.wordIndex;
                              return (
                                <span
                                  key={`${i}-${tok.text}`}
                                  className={
                                    active
                                      ? 'mushaf-gold-text rounded bg-[var(--mushaf-gold-tint)] px-1'
                                      : ''
                                  }
                                >
                                  {tok.text}
                                </span>
                              );
                            })}
                          </div>
                          {showLearnTranslit && (
                            <div className="mt-1 text-xs font-medium text-ink-secondary">
                              Bismillâhirrahmânirrahîm
                            </div>
                          )}
                          {showLearnMeal && (
                            <div className="mt-0.5 text-xs text-ink-muted">
                              {getBesmeleTranslation(lang)}
                            </div>
                          )}
                        </button>
                      )}

                    {learnLoading ? (
                      <div className="flex flex-col items-center justify-center py-12 text-xs text-ink-muted">
                        <Loader2 className="h-6 w-6 animate-spin text-accent-text" />
                        <span className="mt-2">
                          {currentLearnMeta.nameTr} Suresi yükleniyor...
                        </span>
                      </div>
                    ) : learnLoadErr ? (
                      <div className="rounded-xl border border-danger/30 bg-danger-soft p-4 text-center text-xs text-danger">
                        {learnLoadErr}
                      </div>
                    ) : (
                      <div className="space-y-3.5">
                        {displayedLearnAyahs.map((ayah) => {
                          const isPlaying =
                            playingLearnAyah === ayah.numberInSurah;
                          const tokenInfo = tokenizedLearnAyahs.get(
                            ayah.numberInSurah
                          );
                          const readingTr = resolveAyahTurkishReading(
                            ayah.arabic,
                            ayah.transliteration
                          );
                          const mealText =
                            lang !== 'tr' &&
                            localizedLearnMeals?.[ayah.numberInSurah]
                              ? localizedLearnMeals[ayah.numberInSurah]
                              : getAyahMealText(ayah, 'diyanet');

                          return (
                            <button
                              key={ayah.numberInSurah}
                              type="button"
                              onClick={() =>
                                isPlaying
                                  ? toggleLearnPauseResume()
                                  : playLearnAyah(ayah.numberInSurah)
                              }
                              className={`w-full rounded-xl border px-4 py-4 text-start transition-all ${
                                isPlaying
                                  ? 'mushaf-ayah-active border-[var(--mushaf-gold)] shadow-xs'
                                  : 'border-[color-mix(in_oklab,var(--mushaf-gold)_35%,transparent)] bg-surface/55 hover:bg-[var(--mushaf-gold-tint)]'
                              }`}
                            >
                              <div className="mb-2 flex items-center justify-between gap-2 text-xs">
                                <span className="font-mono-tabular font-semibold mushaf-gold-text">
                                  {currentLearnMeta.nameTr} {learnSurahNum}:
                                  {ayah.numberInSurah}
                                </span>
                                <span className="inline-flex items-center gap-1.5 font-medium text-accent-text">
                                  {isPlaying && isLearnBuffering ? (
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                  ) : isPlaying && !isLearnPaused ? (
                                    <>
                                      <Pause className="h-3.5 w-3.5" />
                                      <span>Okunuyor (Duraklat)</span>
                                    </>
                                  ) : (
                                    <>
                                      <Volume2 className="h-3.5 w-3.5" />
                                      <span>Dinlemek için dokun</span>
                                    </>
                                  )}
                                </span>
                              </div>

                              <div
                                dir="rtl"
                                lang="ar"
                                className="font-mushaf text-[1.8rem] sm:text-[2.1rem] leading-[2.45] text-[var(--mushaf-ink)] flex flex-wrap items-center gap-x-2"
                              >
                                {tokenInfo ? (
                                  tokenInfo.tokens.map((tok, idx) => {
                                    const isWordActive =
                                      isPlaying &&
                                      tok.wordIndex !== null &&
                                      learnWordIdx === tok.wordIndex;
                                    return (
                                      <span
                                        key={`${idx}-${tok.text}`}
                                        className={
                                          isWordActive
                                            ? 'mushaf-gold-text rounded-md bg-[var(--mushaf-gold-tint)] px-1.5 -mx-1.5'
                                            : tok.wordIndex === null
                                              ? 'text-ink-muted'
                                              : ''
                                        }
                                      >
                                        {tok.text}
                                      </span>
                                    );
                                  })
                                ) : (
                                  <span>{ayah.arabic}</span>
                                )}
                                <MushafAyahMedallion
                                  ayahNumber={ayah.numberInSurah}
                                  isPlaying={isPlaying}
                                />
                              </div>

                              {showLearnTranslit && readingTr && (
                                <p className="mt-2.5 text-sm font-medium text-accent-text leading-relaxed">
                                  <span className="text-xs font-semibold text-ink-muted me-1.5">
                                    Okunuşu:
                                  </span>
                                  {readingTr}
                                </p>
                              )}

                              {showLearnMeal && mealText && (
                                <p className="mt-1.5 text-xs sm:text-sm text-ink-secondary leading-relaxed">
                                  {mealText}
                                </p>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SUB-TAB 2: TECVİD KURALLARI & SESLİ ÖRNEKLER */}
          {quranSubTab === 'tajwid' && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'all', label: 'Tümü (9 Temel Kural)' },
                    { id: 'Medler', label: 'Medler (Uzatmalar)' },
                    {
                      id: 'Sakin Nûn & Tenvîn',
                      label: 'Sakin Nûn & Tenvîn',
                    },
                    { id: 'Harf Hükümleri', label: 'Kalkale & Lafzatullah' },
                  ] as const
                ).map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setTajwidFilter(cat.id)}
                    className={`min-h-[38px] rounded-xl border px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      tajwidFilter === cat.id
                        ? 'border-accent bg-accent text-on-accent'
                        : 'border-border-strong bg-surface text-ink-secondary hover:border-accent-text'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredTajwid.map((rule) => {
                  const audioKey = `tajwid:${rule.id}`;
                  const isPlaying = activeAudioKey === audioKey;
                  return (
                    <article
                      key={rule.id}
                      className="mushaf-leaf rounded-2xl p-2"
                    >
                      <div className="mushaf-frame-outer rounded-xl p-1 h-full">
                        <div className="mushaf-frame-inner rounded-lg p-4 sm:p-5 h-full flex flex-col justify-between space-y-4">
                          <div className="space-y-2">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="text-[11px] font-semibold mushaf-gold-text">
                                  {rule.category}
                                </div>
                                <h3 className="font-display text-lg font-semibold text-[var(--mushaf-ink)]">
                                  {rule.title}
                                </h3>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  triggerSpeak(
                                    audioKey,
                                    rule.ttsAr,
                                    rule.readingTr,
                                    'tajwid'
                                  )
                                }
                                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                                  isPlaying
                                    ? 'border-accent bg-accent text-on-accent'
                                    : 'border-[color-mix(in_oklab,var(--mushaf-gold)_55%,transparent)] bg-surface text-ink hover:border-accent-text'
                                }`}
                              >
                                {loadingAudioKey === audioKey ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <Volume2 className="h-3.5 w-3.5" />
                                )}
                                <span>Sesli Dinle</span>
                              </button>
                            </div>

                            <p className="text-xs text-ink-secondary leading-relaxed">
                              {rule.ruleSummary}
                            </p>
                          </div>

                          <div className="rounded-xl border border-[color-mix(in_oklab,var(--mushaf-gold)_45%,transparent)] bg-surface/75 px-4 py-3 text-center space-y-1">
                            <div
                              dir="rtl"
                              lang="ar"
                              className="font-mushaf text-3xl leading-[1.8] text-[var(--mushaf-ink)]"
                            >
                              {rule.arabicExample}
                            </div>
                            <div className="text-xs font-semibold text-accent-text">
                              {rule.readingTr}
                            </div>
                          </div>

                          <p className="text-xs text-ink-muted">
                            <strong className="text-ink">İpucu: </strong>
                            {rule.tipTr}
                          </p>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {/* SUB-TAB 3: VAKIF (DURAK) İŞARETLERİ REHBERİ */}
          {quranSubTab === 'vakif' && (
            <div className="mushaf-leaf rounded-2xl p-2 sm:p-3">
              <div className="mushaf-frame-outer rounded-xl p-1 sm:p-1.5">
                <div className="mushaf-frame-inner rounded-lg p-4 sm:p-6 space-y-5">
                  <div className="space-y-1">
                    <h3 className="font-display text-xl font-semibold text-[var(--mushaf-ink)]">
                      Mushaf Durak (Vakıf / Secâvend) İşaretleri
                    </h3>
                    <p className="text-xs text-ink-secondary">
                      Kur’an-ı Kerim okurken nerede nefes alınıp durulacağını, nerede birleştirileceğini gösteren işaretlerdir.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    {VAKIF_SIGNS.map((sign) => (
                      <div
                        key={sign.nameTr}
                        className="rounded-xl border border-[color-mix(in_oklab,var(--mushaf-gold)_45%,transparent)] bg-surface/75 p-4 space-y-2"
                      >
                        <div className="flex items-center gap-3">
                          <span
                            dir="rtl"
                            lang="ar"
                            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[color-mix(in_oklab,var(--mushaf-gold)_60%,transparent)] bg-[var(--mushaf-gold-tint)] font-mushaf text-2xl font-bold mushaf-gold-text"
                          >
                            {sign.symbol}
                          </span>
                          <div>
                            <div className="text-sm font-semibold text-ink">
                              {sign.nameTr}
                            </div>
                            <div className="text-xs font-medium text-accent-text">
                              {sign.meaningTr}
                            </div>
                          </div>
                        </div>
                        <p className="text-xs text-ink-secondary leading-relaxed">
                          {sign.actionTr}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

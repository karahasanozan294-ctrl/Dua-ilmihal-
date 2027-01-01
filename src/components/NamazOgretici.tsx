import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Award,
  BookOpen,
  Bot,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Droplets,
  Eye,
  EyeOff,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Square,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  AudioSpec,
  buildPrayerSteps,
  FIQH_RULES_CARDS,
  GuideGender,
  GuideRuling,
  NAMAZ_DUAS_AND_SURAHS,
  pickLoc,
  PRAYER_DEFINITIONS,
  PrayerGuideId,
  PrayerStep,
  RULING_LABELS,
  WUDU_STEPS,
} from '../data/namazGuideData';
import { getAyahAudioUrl, getBesmeleAudioUrl } from '../data/quranCatalog';
import { useLanguage } from '../i18n/LanguageContext';
import { getAudioTrackFromDb } from '../utils/quranOfflineDb';
import {
  getSharedPrayerAudio,
  registerAudioStopCallback,
  stopSharedPrayerAudio,
  unlockSharedPrayerAudio,
} from '../utils/unlockedAudio';
import { NamazAiPanel } from './NamazAiPanel';
import { NamazPostureSvg } from './NamazPostureSvg';

type GuideTab = 'simulator' | 'wudu' | 'duas' | 'rules';
type PlayPace = 'slow' | 'normal' | 'fast';

const PACE_MS: Record<PlayPace, number> = {
  slow: 6500,
  normal: 4200,
  fast: 2600,
};

export function NamazOgretici() {
  const { lang, dict, dir, bcp47 } = useLanguage();
  const g = dict.namazGuide;

  const [activeTab, setActiveTab] = useState<GuideTab>('simulator');
  const [selectedPrayerId, setSelectedPrayerId] =
    useState<PrayerGuideId>('sabah');
  const [selectedUnitId, setSelectedUnitId] = useState<string>('sabah-sunnet');
  const [gender, setGender] = useState<GuideGender>('male');
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState<boolean>(false);
  const [loopSteps, setLoopSteps] = useState<boolean>(true);
  const [autoVoiceOnStep, setAutoVoiceOnStep] = useState<boolean>(false);
  const [voiceMutedByUser, setVoiceMutedByUser] = useState<boolean>(false);
  const [isVoiceActive, setIsVoiceActive] = useState<boolean>(false);
  const [speakTrigger, setSpeakTrigger] = useState<number>(0);
  const [focusTutorTrigger, setFocusTutorTrigger] = useState<number>(0);
  const [playPace, setPlayPace] = useState<PlayPace>('normal');
  const [showTimeline, setShowTimeline] = useState<boolean>(false);

  // Audio playback state for Surahs inside Simulator & Duas tab
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const [audioError, setAudioError] = useState<string | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  const playbackCancelRef = useRef<boolean>(false);

  // Wudu interactive practice state
  const [checkedWuduSteps, setCheckedWuduSteps] = useState<number[]>([]);

  // Duas & Surahs study state
  const [duaFilter, setDuaFilter] = useState<'all' | 'dua' | 'surah'>('all');
  const [hideTranslit, setHideTranslit] = useState<boolean>(false);
  const [hideMeaning, setHideMeaning] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const selectedPrayer = useMemo(
    () =>
      PRAYER_DEFINITIONS.find((p) => p.id === selectedPrayerId) ??
      PRAYER_DEFINITIONS[0],
    [selectedPrayerId]
  );

  const selectedUnit = useMemo(
    () =>
      selectedPrayer.units.find((u) => u.id === selectedUnitId) ??
      selectedPrayer.units[0],
    [selectedPrayer, selectedUnitId]
  );

  const steps: PrayerStep[] = useMemo(
    () => buildPrayerSteps(selectedUnit, gender),
    [selectedUnit, gender]
  );

  const safeStepIdx = Math.min(stepIdx, Math.max(0, steps.length - 1));
  const currentStep = steps[safeStepIdx] ?? steps[0];

  // Stop audio helper
  const stopAudio = () => {
    playbackCancelRef.current = true;
    stopSharedPrayerAudio();
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    setPlayingAudioId(null);
  };

  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, []);

  const advanceStep = () => {
    setStepIdx((prev) => {
      if (prev >= steps.length - 1) {
        if (loopSteps) {
          return 0;
        }
        setIsAutoPlaying(false);
        return prev;
      }
      return prev + 1;
    });
  };

  // Reset step when prayer or unit changes
  const handleSelectPrayer = (prayerId: PrayerGuideId) => {
    setIsAutoPlaying(false);
    stopAudio();
    setSelectedPrayerId(prayerId);
    const nextPrayer = PRAYER_DEFINITIONS.find((p) => p.id === prayerId);
    if (nextPrayer?.units[0]) {
      setSelectedUnitId(nextPrayer.units[0].id);
    }
    setStepIdx(0);
  };

  const handleSelectUnit = (unitId: string) => {
    setIsAutoPlaying(false);
    stopAudio();
    setSelectedUnitId(unitId);
    setStepIdx(0);
  };

  // Auto-play timer for walkthrough (waits for AI voice when autoVoiceOnStep is enabled)
  useEffect(() => {
    if (!isAutoPlaying || activeTab !== 'simulator') return;
    if (autoVoiceOnStep) {
      // Safety fallback timeout in case TTS fails or is slow
      const safetyTimer = window.setTimeout(() => {
        advanceStep();
      }, 15000);
      return () => window.clearTimeout(safetyTimer);
    }
    const timer = window.setInterval(() => {
      advanceStep();
    }, PACE_MS[playPace]);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAutoPlaying, playPace, steps.length, activeTab, loopSteps, autoVoiceOnStep, safeStepIdx]);

  // Play real Quran audio sequence for Fatiha / Zammi Sure / Ayatul Kursi
  const playQuranAudioSequence = async (itemId: string, spec: AudioSpec) => {
    if (playingAudioId === itemId) {
      stopAudio();
      return;
    }
    unlockSharedPrayerAudio();
    stopAudio();
    registerAudioStopCallback(() => {
      playbackCancelRef.current = true;
      setPlayingAudioId(null);
    });
    setAudioError(null);
    playbackCancelRef.current = false;
    setPlayingAudioId(itemId);

    const urls: { url: string; offlineKey?: string }[] = [];
    if (spec.includeBesmele) {
      urls.push({
        url: getBesmeleAudioUrl('alafasy'),
        offlineKey: 'alafasy/001001',
      });
    }
    for (let a = spec.startAyah; a <= spec.endAyah; a++) {
      const sPad = String(spec.surah).padStart(3, '0');
      const aPad = String(a).padStart(3, '0');
      urls.push({
        url: getAyahAudioUrl('alafasy', spec.surah, a),
        offlineKey: `alafasy/${sPad}${aPad}`,
      });
    }

    const playNext = async (idx: number) => {
      if (playbackCancelRef.current || idx >= urls.length) {
        if (!playbackCancelRef.current) {
          setPlayingAudioId(null);
        }
        return;
      }

      const item = urls[idx];
      let src = item.url;
      try {
        if (item.offlineKey) {
          const blob = await getAudioTrackFromDb(item.offlineKey);
          if (blob) {
            if (objectUrlRef.current) {
              URL.revokeObjectURL(objectUrlRef.current);
            }
            const objUrl = URL.createObjectURL(blob);
            objectUrlRef.current = objUrl;
            src = objUrl;
          }
        }
      } catch {
        // Fallback to remote CDN URL
      }

      if (playbackCancelRef.current) return;

      const audio = getSharedPrayerAudio();
      audio.src = src;
      audio.volume = 1;
      audio.onended = () => {
        playNext(idx + 1);
      };
      audio.onerror = () => {
        setAudioError(g.audioOfflineHint);
        stopAudio();
      };
      try {
        await audio.play();
      } catch {
        setAudioError(g.audioOfflineHint);
        stopAudio();
      }
    };

    playNext(0);
  };

  // Unique Rakat jump anchors
  const rakatAnchors = useMemo(() => {
    const seen = new Set<number>();
    const anchors: { rakat: number; stepIndex: number; label: string }[] = [];
    steps.forEach((s, idx) => {
      if (!seen.has(s.rakat)) {
        seen.add(s.rakat);
        const label =
          s.rakat === 0
            ? g.intentionTab
            : s.rakat === 99
              ? g.salamTab
              : `${s.rakat}. ${g.rakatWord}`;
        anchors.push({ rakat: s.rakat, stepIndex: idx, label });
      }
    });
    return anchors;
  }, [steps, g]);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Ignore clipboard failures
    }
  };

  const toggleWuduCheck = (stepNo: number) => {
    setCheckedWuduSteps((prev) =>
      prev.includes(stepNo)
        ? prev.filter((n) => n !== stepNo)
        : [...prev, stepNo]
    );
  };

  const filteredDuas = useMemo(() => {
    if (duaFilter === 'all') return NAMAZ_DUAS_AND_SURAHS;
    return NAMAZ_DUAS_AND_SURAHS.filter((d) => d.category === duaFilter);
  }, [duaFilter]);

  const renderRulingLabel = (ruling: GuideRuling) => {
    const label = pickLoc(RULING_LABELS[ruling], lang);
    const toneClass =
      ruling === 'farz'
        ? 'text-accent-text font-semibold'
        : ruling === 'vacip'
          ? 'text-gold font-semibold'
          : 'text-ink-secondary font-medium';
    return (
      <span className={`inline-flex items-center gap-1.5 text-xs ${toneClass}`}>
        <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </span>
    );
  };

  const progressPct = Math.round(((safeStepIdx + 1) / steps.length) * 100);

  return (
    <section dir={dir} className="space-y-6">
      {/* Header & Top Module Navigation */}
      <div className="theme-card rounded-2xl border border-border-subtle bg-surface p-6 sm:p-8 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink [text-wrap:balance]">
              {g.title}
            </h2>
            <p className="text-sm leading-relaxed text-ink-secondary">
              {g.subtitle}
            </p>
          </div>

          {/* Gender Posture Toggle */}
          <div className="flex flex-col gap-1.5 shrink-0">
            <span className="text-xs font-medium text-ink-muted">
              {g.genderLabel}
            </span>
            <div
              role="group"
              aria-label={g.genderLabel}
              className="inline-flex rounded-lg bg-surface-muted p-1"
            >
              <button
                type="button"
                onClick={() => setGender('male')}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  gender === 'male'
                    ? 'bg-surface-elevated text-ink shadow-xs'
                    : 'text-ink-secondary hover:text-ink'
                }`}
              >
                <User className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{g.genderMale}</span>
              </button>
              <button
                type="button"
                onClick={() => setGender('female')}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  gender === 'female'
                    ? 'bg-surface-elevated text-ink shadow-xs'
                    : 'text-ink-secondary hover:text-ink'
                }`}
              >
                <User className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{g.genderFemale}</span>
              </button>
            </div>
          </div>
        </div>

        {/* 4 Main Module Tabs */}
        <div
          role="tablist"
          aria-label={g.title}
          className="inline-flex flex-wrap rounded-lg bg-surface-muted p-1"
        >
          {(
            [
              { id: 'simulator', label: g.tabSimulator, icon: Play },
              { id: 'wudu', label: g.tabWudu, icon: Droplets },
              { id: 'duas', label: g.tabDuas, icon: BookOpen },
              { id: 'rules', label: g.tabRules, icon: Award },
            ] as const
          ).map((tItem) => {
            const Icon = tItem.icon;
            const active = activeTab === tItem.id;
            return (
              <button
                key={tItem.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setIsAutoPlaying(false);
                  stopAudio();
                  setActiveTab(tItem.id);
                }}
                className={`inline-flex min-h-[40px] items-center gap-2 rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-surface-elevated text-ink shadow-xs'
                    : 'text-ink-secondary hover:text-ink'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{tItem.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* =================================================================== */}
      {/* TAB 1: INTERACTIVE STEP-BY-STEP PRAYER SIMULATOR */}
      {/* =================================================================== */}
      {activeTab === 'simulator' && (
        <div className="space-y-6">
          {/* Prayer & Unit Selection Bar */}
          <div className="theme-card rounded-2xl border border-border-subtle bg-surface p-5 sm:p-6 space-y-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
                <span className="font-semibold text-ink">
                  {g.prayerLabel}
                </span>
                <span>
                  {pickLoc(selectedPrayer.timeHint, lang)} ·{' '}
                  {pickLoc(selectedPrayer.totalRakatsLabel, lang)}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {PRAYER_DEFINITIONS.map((prayer) => {
                  const active = prayer.id === selectedPrayerId;
                  return (
                    <button
                      key={prayer.id}
                      type="button"
                      onClick={() => handleSelectPrayer(prayer.id)}
                      className={`min-h-[40px] rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'border-accent bg-accent text-on-accent'
                          : 'border-border-strong bg-surface-alt text-ink hover:border-accent-text'
                      }`}
                    >
                      {pickLoc(prayer.name, lang)}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Units inside Selected Prayer (e.g., İlk Sünnet / Farz / Son Sünnet) */}
            <div className="border-t border-divider pt-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-ink">{g.unitLabel}</span>
                {renderRulingLabel(selectedUnit.ruling)}
              </div>

              <div className="flex flex-wrap gap-2">
                {selectedPrayer.units.map((u) => {
                  const active = u.id === selectedUnit.id;
                  return (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => handleSelectUnit(u.id)}
                      className={`min-h-[40px] rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'border-accent-text bg-accent/12 text-accent-text'
                          : 'border-border-subtle bg-surface-alt text-ink-secondary hover:text-ink'
                      }`}
                    >
                      {pickLoc(u.label, lang)}
                    </button>
                  );
                })}
              </div>

              <p className="text-xs leading-relaxed text-ink-muted pt-1">
                {pickLoc(selectedUnit.summary, lang)}
              </p>
            </div>
          </div>

          {/* Two-Zone Educational Sandbox: Visual Stage (Left) + Recitation Deck (Right) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left Zone: Interactive Posture Stage & Playback Controls */}
            <div className="lg:col-span-7 theme-card rounded-2xl border border-border-subtle bg-surface p-6 flex flex-col justify-between space-y-5">
              {/* Top Step Status & Rakat Jump Tabs */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
                  <span className="font-mono-tabular font-semibold text-accent-text">
                    {g.stepOf
                      .replace('{current}', (safeStepIdx + 1).toLocaleString(bcp47))
                      .replace('{total}', steps.length.toLocaleString(bcp47))}
                  </span>
                  <span className="font-mono-tabular">
                    {progressPct}%
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
                  <div
                    className="h-full rounded-full bg-accent transition-all duration-200"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>

                {/* Rakat Jump Bar */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {rakatAnchors.map((anc) => {
                    const isCurrentRakat = currentStep.rakat === anc.rakat;
                    return (
                      <button
                        key={anc.rakat}
                        type="button"
                        onClick={() => {
                          setIsAutoPlaying(false);
                          setStepIdx(anc.stepIndex);
                        }}
                        className={`min-h-[34px] rounded-lg px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          isCurrentRakat
                            ? 'bg-accent text-on-accent'
                            : 'bg-surface-alt text-ink-secondary hover:text-ink'
                        }`}
                      >
                        {anc.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Center Posture Visual Stage */}
              <div className="flex flex-col items-center justify-center rounded-xl border border-border-subtle bg-surface-alt/70 py-5 px-4">
                <NamazPostureSvg
                  posture={currentStep.posture}
                  gender={gender}
                  qiblaLabel={g.qiblaArrowLabel}
                  isAutoPlaying={isAutoPlaying}
                  pace={playPace}
                  stepKey={currentStep.id}
                />
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentStep.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2 }}
                    className="mt-2 text-center"
                  >
                    <div className="font-display text-lg sm:text-xl font-semibold text-ink">
                      {pickLoc(currentStep.title, lang)}
                    </div>
                    <div className="mt-1 flex items-center justify-center gap-3 text-xs text-ink-muted">
                      {renderRulingLabel(currentStep.ruling)}
                      {currentStep.repeatHint && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{pickLoc(currentStep.repeatHint, lang)}</span>
                        </>
                      )}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Bottom Playback Controls */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={safeStepIdx <= 0}
                      onClick={() => {
                        unlockSharedPrayerAudio();
                        setIsAutoPlaying(false);
                        setStepIdx((i) => Math.max(0, i - 1));
                      }}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-border-strong bg-surface-alt px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:border-accent-text disabled:opacity-40 whitespace-nowrap shrink-0"
                    >
                      <ChevronLeft
                        className="h-4 w-4 rtl:rotate-180"
                        aria-hidden="true"
                      />
                      <span>{g.prevStep}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        unlockSharedPrayerAudio();
                        setIsAutoPlaying((prev) => {
                          const next = !prev;
                          if (next && !voiceMutedByUser) {
                            setAutoVoiceOnStep(true);
                          }
                          if (!next) {
                            stopSharedPrayerAudio();
                          }
                          return next;
                        });
                      }}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-on-accent transition-colors hover:bg-accent-hover whitespace-nowrap shrink-0"
                    >
                      {isAutoPlaying ? (
                        <>
                          <Pause className="h-4 w-4" aria-hidden="true" />
                          <span>{g.pauseAuto}</span>
                        </>
                      ) : (
                        <>
                          <Play className="h-4 w-4" aria-hidden="true" />
                          <span>{g.playAuto}</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      disabled={safeStepIdx >= steps.length - 1}
                      onClick={() => {
                        unlockSharedPrayerAudio();
                        setIsAutoPlaying(false);
                        setStepIdx((i) => Math.min(steps.length - 1, i + 1));
                      }}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-border-strong bg-surface-alt px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:border-accent-text disabled:opacity-40 whitespace-nowrap shrink-0"
                    >
                      <span>{g.nextStep}</span>
                      <ChevronRight
                        className="h-4 w-4 rtl:rotate-180"
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        unlockSharedPrayerAudio();
                        setAutoVoiceOnStep((prev) => {
                          const next = !prev;
                          setVoiceMutedByUser(!next);
                          if (!next) {
                            stopSharedPrayerAudio();
                          }
                          return next;
                        });
                      }}
                      aria-pressed={autoVoiceOnStep}
                      className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                        autoVoiceOnStep
                          ? 'border-accent bg-accent/14 text-accent-text'
                          : 'border-border-subtle bg-surface-alt text-ink-secondary hover:text-ink'
                      }`}
                    >
                      {autoVoiceOnStep ? (
                        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>{g.aiVoiceBtn}</span>
                    </button>

                    <div
                      role="group"
                      aria-label={g.playAuto}
                      className="inline-flex rounded-lg bg-surface-muted p-0.5"
                    >
                      {(
                        [
                          { id: 'slow', label: g.speedSlow },
                          { id: 'normal', label: g.speedNormal },
                          { id: 'fast', label: g.speedFast },
                        ] as const
                      ).map((sp) => (
                        <button
                          key={sp.id}
                          type="button"
                          onClick={() => setPlayPace(sp.id)}
                          className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                            playPace === sp.id
                              ? 'bg-surface-elevated text-ink shadow-xs'
                              : 'text-ink-secondary hover:text-ink'
                          }`}
                        >
                          {sp.label}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => setLoopSteps((v) => !v)}
                      title={g.aiLoopLabel}
                      aria-pressed={loopSteps}
                      className={`inline-flex min-h-[38px] items-center gap-1 rounded-xl border px-2.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
                        loopSteps
                          ? 'border-accent bg-accent/12 text-accent-text'
                          : 'border-border-subtle bg-surface-alt text-ink-secondary hover:text-ink'
                      }`}
                    >
                      <Repeat className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{g.aiLoopLabel}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setIsAutoPlaying(false);
                        stopAudio();
                        setStepIdx(0);
                      }}
                      title={g.resetSteps}
                      aria-label={g.resetSteps}
                      className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl border border-border-subtle bg-surface-alt text-ink-secondary hover:text-ink"
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Quick AI Assistant Bar Right on the Stage */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border-subtle bg-surface-alt/90 px-3.5 py-2.5">
                  <div className="flex items-center gap-2 text-xs font-medium text-accent-text">
                    <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{g.aiCoachTitle}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        unlockSharedPrayerAudio();
                        setSpeakTrigger((n) => n + 1);
                      }}
                      className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                        isVoiceActive
                          ? 'bg-accent text-on-accent'
                          : 'bg-accent/12 text-accent-text hover:bg-accent hover:text-on-accent'
                      }`}
                    >
                      <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{isVoiceActive ? g.aiVoiceStop : g.aiVoiceBtn}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFocusTutorTrigger((n) => n + 1)}
                      className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-3 py-1 text-xs font-semibold text-ink transition-colors hover:border-accent-text hover:text-accent-text whitespace-nowrap"
                    >
                      <Bot className="h-3.5 w-3.5 text-accent-text" aria-hidden="true" />
                      <span>{g.aiTutorAskBtn}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Zone: Recitation & Posture Instruction Deck */}
            <div className="lg:col-span-5 theme-card rounded-2xl border border-border-subtle bg-surface p-6 flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                <div className="border-b border-divider pb-3 space-y-1">
                  <div className="text-xs font-medium text-accent-text">
                    {g.postureInstructionLabel} (
                    {gender === 'male' ? g.genderMale : g.genderFemale})
                  </div>
                  <p className="text-sm leading-relaxed text-ink">
                    {pickLoc(
                      gender === 'male'
                        ? currentStep.actionMale
                        : currentStep.actionFemale,
                      lang
                    )}
                  </p>
                </div>

                {currentStep.arabic && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-medium text-ink-muted">
                        {dict.library.arabicText}
                      </span>
                      <div className="flex items-center gap-2">
                        {currentStep.audioSpec ? (
                          <button
                            type="button"
                            onClick={() =>
                              playQuranAudioSequence(
                                currentStep.id,
                                currentStep.audioSpec!
                              )
                            }
                            className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                              playingAudioId === currentStep.id
                                ? 'border-accent bg-accent text-on-accent'
                                : 'border-border-strong bg-surface-alt text-accent-text hover:border-accent-text'
                            }`}
                          >
                            {playingAudioId === currentStep.id ? (
                              <>
                                <Square
                                  className="h-3 w-3 fill-current"
                                  aria-hidden="true"
                                />
                                <span>{g.stopAudio}</span>
                              </>
                            ) : (
                              <>
                                <Volume2
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                                <span>{g.listenSurah}</span>
                              </>
                            )}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              unlockSharedPrayerAudio();
                              setSpeakTrigger((n) => n + 1);
                            }}
                            className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                              isVoiceActive
                                ? 'border-accent bg-accent text-on-accent'
                                : 'border-border-strong bg-surface-alt text-accent-text hover:border-accent-text'
                            }`}
                          >
                            {isVoiceActive ? (
                              <>
                                <Square
                                  className="h-3 w-3 fill-current"
                                  aria-hidden="true"
                                />
                                <span>{g.stopAudio}</span>
                              </>
                            ) : (
                              <>
                                <Volume2
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                                <span>{g.listenSurah}</span>
                              </>
                            )}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            handleCopy(
                              currentStep.id,
                              [
                                currentStep.arabic,
                                currentStep.transliteration,
                                currentStep.meaning
                                  ? pickLoc(currentStep.meaning, lang)
                                  : '',
                              ]
                                .filter(Boolean)
                                .join('\n\n')
                            )
                          }
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-border-subtle bg-surface-alt px-2.5 py-1 text-xs font-medium text-ink-secondary hover:text-ink"
                        >
                          {copiedId === currentStep.id ? (
                            <>
                              <Check
                                className="h-3 w-3 text-accent-text"
                                aria-hidden="true"
                              />
                              <span>{dict.app.copied}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" aria-hidden="true" />
                              <span>{dict.app.copy}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {audioError && (
                      <p className="text-xs text-amber-600 dark:text-amber-400">
                        {audioError}
                      </p>
                    )}

                    <p
                      dir="rtl"
                      lang="ar"
                      className="rounded-xl border border-border-subtle bg-surface-alt/80 p-4 font-serif text-xl sm:text-2xl leading-[2.1] text-right text-ink"
                    >
                      {currentStep.arabic}
                    </p>
                  </div>
                )}

                {currentStep.transliteration && (
                  <div className="space-y-1">
                    <div className="text-xs font-medium text-ink-muted">
                      {g.translitLabel}
                    </div>
                    <p className="text-sm font-medium leading-relaxed text-ink">
                      {currentStep.transliteration}
                    </p>
                  </div>
                )}

                {currentStep.meaning && (
                  <div className="space-y-1">
                    <div className="text-xs font-medium text-ink-muted">
                      {g.meaningLabel}
                    </div>
                    <p className="text-sm leading-relaxed text-ink-secondary">
                      {pickLoc(currentStep.meaning, lang)}
                    </p>
                  </div>
                )}
              </div>

              {/* Quick Step Toggle Footer */}
              <div className="border-t border-divider pt-3">
                <button
                  type="button"
                  onClick={() => setShowTimeline((v) => !v)}
                  className="text-xs font-medium text-accent-text hover:underline"
                >
                  {g.allStepsTimeline} ({steps.length.toLocaleString(bcp47)})
                </button>
              </div>
            </div>
          </div>

          {/* AI Posture Coach, Neural Voice Guide & AI Prayer Teacher Q&A */}
          <NamazAiPanel
            prayerName={pickLoc(selectedPrayer.name, lang)}
            unitLabel={pickLoc(selectedUnit.label, lang)}
            currentStep={currentStep}
            gender={gender}
            actionText={pickLoc(
              gender === 'male'
                ? currentStep.actionMale
                : currentStep.actionFemale,
              lang
            )}
            autoVoiceOnStep={autoVoiceOnStep}
            onToggleAutoVoice={(val) => {
              if (val) unlockSharedPrayerAudio();
              setAutoVoiceOnStep(val);
              setVoiceMutedByUser(!val);
            }}
            speakTrigger={speakTrigger}
            focusTutorTrigger={focusTutorTrigger}
            onVoiceStatusChange={setIsVoiceActive}
            onStepVoiceEnded={() => {
              if (isAutoPlaying && autoVoiceOnStep) {
                window.setTimeout(() => {
                  advanceStep();
                }, 700);
              }
            }}
          />

          {/* Collapsible Full Step Timeline for Quick Jumping */}
          {showTimeline && (
            <div className="theme-card rounded-2xl border border-border-subtle bg-surface p-5 sm:p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {steps.map((s, idx) => {
                  const active = idx === safeStepIdx;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        setIsAutoPlaying(false);
                        setStepIdx(idx);
                      }}
                      className={`flex items-start justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-start transition-colors ${
                        active
                          ? 'border-accent bg-accent/12 text-accent-text'
                          : 'border-border-subtle bg-surface-alt text-ink hover:border-accent-text'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold truncate">
                          <span className="font-mono-tabular opacity-75">
                            {idx + 1}.
                          </span>{' '}
                          {pickLoc(s.title, lang)}
                        </div>
                        <div className="text-[11px] text-ink-muted truncate">
                          {pickLoc(RULING_LABELS[s.ruling], lang)}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 2: ABDEST, GUSÜL & TEYEMMÜM REHBERİ */}
      {/* =================================================================== */}
      {activeTab === 'wudu' && (
        <div className="space-y-6">
          <div className="theme-card rounded-2xl border border-border-subtle bg-surface p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-divider pb-4">
              <div>
                <h3 className="font-display text-xl sm:text-2xl font-semibold text-ink">
                  {g.wuduTitle}
                </h3>
                <p className="mt-1 text-sm text-ink-secondary">
                  {g.wuduSubtitle}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono-tabular text-xs font-medium text-accent-text">
                  {checkedWuduSteps.length} / {WUDU_STEPS.length}{' '}
                  {g.wuduCompletedCount}
                </span>
                {checkedWuduSteps.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setCheckedWuduSteps([])}
                    className="min-h-[36px] rounded-lg border border-border-strong px-3 text-xs font-medium text-ink-secondary hover:text-ink"
                  >
                    {g.wuduResetPractice}
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {WUDU_STEPS.map((ws) => {
                const checked = checkedWuduSteps.includes(ws.stepNo);
                return (
                  <button
                    key={ws.stepNo}
                    type="button"
                    onClick={() => toggleWuduCheck(ws.stepNo)}
                    className={`flex items-start gap-3.5 rounded-xl border p-4 text-start transition-colors ${
                      checked
                        ? 'border-accent bg-accent/10'
                        : 'border-border-subtle bg-surface-alt hover:border-accent-text'
                    }`}
                  >
                    <div
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono-tabular text-xs font-semibold ${
                        checked
                          ? 'bg-accent text-on-accent'
                          : 'bg-surface text-accent-text border border-border-subtle'
                      }`}
                    >
                      {checked ? (
                        <Check className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        ws.stepNo
                      )}
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-ink">
                          {pickLoc(ws.title, lang)}
                        </span>
                        <span
                          className={`text-[11px] font-medium ${
                            ws.isFarz ? 'text-accent-text' : 'text-ink-muted'
                          }`}
                        >
                          {ws.isFarz ? g.wuduFarzBadge : ''}{' '}
                          {pickLoc(ws.repeatLabel, lang)}
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed text-ink-secondary">
                        {pickLoc(ws.description, lang)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Gusül, Teyemmüm & Abdesti Bozan Durumlar */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="theme-card rounded-2xl border border-border-subtle bg-surface p-6 space-y-3">
              <h3 className="font-display text-lg font-semibold text-ink">
                {g.ghuslTitle}
              </h3>
              <ul className="space-y-2 text-sm text-ink-secondary">
                {g.ghuslFarzList.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-accent-text"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p className="border-t border-divider pt-3 text-xs leading-relaxed text-ink-muted">
                {g.ghuslStepsNote}
              </p>
            </div>

            <div className="theme-card rounded-2xl border border-border-subtle bg-surface p-6 space-y-3">
              <h3 className="font-display text-lg font-semibold text-ink">
                {g.tayammumTitle}
              </h3>
              <ul className="space-y-2 text-sm text-ink-secondary">
                {g.tayammumFarzList.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <Sparkles
                      className="mt-0.5 h-4 w-4 shrink-0 text-gold"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p className="border-t border-divider pt-3 text-xs leading-relaxed text-ink-muted">
                {g.tayammumStepsNote}
              </p>
            </div>

            <div className="theme-card rounded-2xl border border-border-subtle bg-surface p-6 space-y-3">
              <h3 className="font-display text-lg font-semibold text-ink">
                {g.wuduBreakersTitle}
              </h3>
              <ul className="space-y-2 text-sm text-ink-secondary">
                {g.wuduBreakers.map((item, idx) => (
                  <li key={idx} className="leading-relaxed">
                    · {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 3: NAMAZ DUALARI & KISA SURELER (EZBERLEME & DİNLEME) */}
      {/* =================================================================== */}
      {activeTab === 'duas' && (
        <div className="space-y-6">
          <div className="theme-card rounded-2xl border border-border-subtle bg-surface p-5 sm:p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h3 className="font-display text-xl font-semibold text-ink">
                {g.duasTitle}
              </h3>
              <p className="mt-1 text-xs text-ink-secondary">
                {g.duasSubtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div
                role="group"
                aria-label={g.duasTitle}
                className="inline-flex rounded-lg bg-surface-muted p-1"
              >
                {(
                  [
                    { id: 'all', label: g.filterAll },
                    { id: 'dua', label: g.filterDuas },
                    { id: 'surah', label: g.filterSurahs },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setDuaFilter(f.id)}
                    className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                      duaFilter === f.id
                        ? 'bg-surface-elevated text-ink shadow-xs'
                        : 'text-ink-secondary hover:text-ink'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setHideTranslit((v) => !v)}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition-colors whitespace-nowrap ${
                  hideTranslit
                    ? 'border-accent bg-accent/12 text-accent-text'
                    : 'border-border-subtle bg-surface-alt text-ink-secondary hover:text-ink'
                }`}
              >
                {hideTranslit ? (
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{g.hideTranslit}</span>
              </button>

              <button
                type="button"
                onClick={() => setHideMeaning((v) => !v)}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition-colors whitespace-nowrap ${
                  hideMeaning
                    ? 'border-accent bg-accent/12 text-accent-text'
                    : 'border-border-subtle bg-surface-alt text-ink-secondary hover:text-ink'
                }`}
              >
                {hideMeaning ? (
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{g.hideMeaning}</span>
              </button>
            </div>
          </div>

          {audioError && (
            <div className="rounded-xl border border-amber-500/40 bg-surface p-3.5 text-xs text-amber-600 dark:text-amber-400">
              {audioError}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {filteredDuas.map((item) => (
              <article
                key={item.id}
                className="theme-card rounded-2xl border border-border-subtle bg-surface p-6 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-divider pb-3">
                  <div>
                    <h4 className="font-display text-lg font-semibold text-ink">
                      {pickLoc(item.title, lang)}
                    </h4>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      {pickLoc(item.usage, lang)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {item.audioSpec && (
                      <button
                        type="button"
                        onClick={() =>
                          playQuranAudioSequence(item.id, item.audioSpec!)
                        }
                        className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                          playingAudioId === item.id
                            ? 'border-accent bg-accent text-on-accent'
                            : 'border-border-strong bg-surface-alt text-accent-text hover:border-accent-text'
                        }`}
                      >
                        {playingAudioId === item.id ? (
                          <>
                            <Square
                              className="h-3 w-3 fill-current"
                              aria-hidden="true"
                            />
                            <span>{g.stopAudio}</span>
                          </>
                        ) : (
                          <>
                            <Volume2
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            <span>{g.listenSurah}</span>
                          </>
                        )}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(
                          item.id,
                          [
                            item.arabic,
                            item.transliteration,
                            pickLoc(item.meaning, lang),
                            item.virtueNote
                              ? pickLoc(item.virtueNote, lang)
                              : undefined,
                          ]
                            .filter(Boolean)
                            .join('\n\n')
                        )
                      }
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-border-subtle bg-surface-alt px-2.5 py-1 text-xs font-medium text-ink-secondary hover:text-ink"
                    >
                      {copiedId === item.id ? (
                        <>
                          <Check
                            className="h-3 w-3 text-accent-text"
                            aria-hidden="true"
                          />
                          <span>{dict.app.copied}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" aria-hidden="true" />
                          <span>{dict.app.copy}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {item.arabic && (
                  <p
                    dir="rtl"
                    lang="ar"
                    className="font-serif text-xl sm:text-2xl leading-[2.1] text-right text-ink"
                  >
                    {item.arabic}
                  </p>
                )}

                {!hideTranslit ? (
                  <p className="text-sm font-medium leading-relaxed text-ink">
                    {item.transliteration}
                  </p>
                ) : (
                  <p className="text-xs italic text-ink-muted">
                    {g.memorizeHint}
                  </p>
                )}

                {!hideMeaning && (
                  <p className="border-t border-border-subtle pt-3 text-xs sm:text-sm leading-relaxed text-ink-secondary">
                    {pickLoc(item.meaning, lang)}
                  </p>
                )}

                {item.virtueNote && (
                  <p className="border-t border-divider pt-2.5 text-xs leading-relaxed text-ink-muted">
                    {pickLoc(item.virtueNote, lang)}
                  </p>
                )}
              </article>
            ))}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 4: NAMAZIN ŞARTLARI, RÜKÜNLERİ VE REKAT ÖZETİ */}
      {/* =================================================================== */}
      {activeTab === 'rules' && (
        <div className="space-y-6">
          {/* 5 Vakit + Cuma + Vitir Rekatlar Özeti Tablosu */}
          <div className="theme-card rounded-2xl border border-border-subtle bg-surface p-6 space-y-4">
            <div>
              <h3 className="font-display text-xl font-semibold text-ink">
                {g.tableTitle}
              </h3>
              <p className="mt-1 text-xs text-ink-muted">{g.rulesSubtitle}</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[540px] border-collapse text-sm">
                <thead>
                  <tr className="border-b border-divider text-xs font-semibold text-ink-muted">
                    <th className="py-2.5 text-start pe-3">{g.colPrayer}</th>
                    <th className="py-2.5 text-center px-2">
                      {g.colFirstSunnah}
                    </th>
                    <th className="py-2.5 text-center px-2">{g.colFard}</th>
                    <th className="py-2.5 text-center px-2">
                      {g.colLastSunnah}
                    </th>
                    <th className="py-2.5 text-center px-2">{g.colWajib}</th>
                    <th className="py-2.5 text-end ps-2">{g.colTotal}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle font-mono-tabular">
                  {[
                    {
                      prayer: PRAYER_DEFINITIONS[0].name,
                      s1: '2',
                      f: '2',
                      s2: '—',
                      w: '—',
                      t: '4',
                    },
                    {
                      prayer: PRAYER_DEFINITIONS[1].name,
                      s1: '4',
                      f: '4',
                      s2: '2',
                      w: '—',
                      t: '10',
                    },
                    {
                      prayer: PRAYER_DEFINITIONS[2].name,
                      s1: '4',
                      f: '4',
                      s2: '—',
                      w: '—',
                      t: '8',
                    },
                    {
                      prayer: PRAYER_DEFINITIONS[3].name,
                      s1: '—',
                      f: '3',
                      s2: '2',
                      w: '—',
                      t: '5',
                    },
                    {
                      prayer: PRAYER_DEFINITIONS[4].name,
                      s1: '4',
                      f: '4',
                      s2: '2',
                      w: '3',
                      t: '13',
                    },
                    {
                      prayer: PRAYER_DEFINITIONS[5].name,
                      s1: '4',
                      f: '2',
                      s2: '4',
                      w: '—',
                      t: '10',
                    },
                  ].map((row, idx) => (
                    <tr key={idx} className="hover:bg-surface-alt/60">
                      <td className="py-3 pe-3 font-sans font-medium text-ink">
                        {pickLoc(row.prayer, lang)}
                      </td>
                      <td className="py-3 px-2 text-center text-ink-secondary">
                        {row.s1}
                      </td>
                      <td className="py-3 px-2 text-center font-semibold text-accent-text">
                        {row.f}
                      </td>
                      <td className="py-3 px-2 text-center text-ink-secondary">
                        {row.s2}
                      </td>
                      <td className="py-3 px-2 text-center font-semibold text-gold">
                        {row.w}
                      </td>
                      <td className="py-3 ps-2 text-end font-semibold text-ink">
                        {row.t}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 12 Farz, Sehiv Secdesi & Cemaat/Seferi */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {FIQH_RULES_CARDS.map((card) => (
              <div
                key={card.id}
                className="theme-card rounded-2xl border border-border-subtle bg-surface p-6 space-y-3"
              >
                <div className="border-b border-divider pb-3">
                  <h4 className="font-display text-lg font-semibold text-ink">
                    {pickLoc(card.title, lang)}
                  </h4>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    {pickLoc(card.subtitle, lang)}
                  </p>
                </div>
                <ul className="space-y-2.5 text-sm leading-relaxed text-ink-secondary">
                  {card.items.map((item, idx) => (
                    <li key={idx}>{pickLoc(item, lang)}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

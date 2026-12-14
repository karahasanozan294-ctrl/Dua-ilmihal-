import { FormEvent, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Compass,
  Heart,
  Loader2,
  Send,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import {
  GuideGender,
  pickLoc,
  PrayerStep,
  RULING_LABELS,
} from '../data/namazGuideData';
import { useLanguage } from '../i18n/LanguageContext';
import { pickMaleSpeechVoice } from '../utils/elifbaAudio';
import {
  getSharedPrayerAudio,
  registerAudioStopCallback,
  stopSharedPrayerAudio,
  unlockSharedPrayerAudio,
} from '../utils/unlockedAudio';

type LearnerLevel = 'beginner' | 'intermediate' | 'children';

interface CoachResult {
  headline: string;
  postureCheckpoints: string[];
  khushuCue: string;
  fiqhNote: string;
  spokenScript: string;
}

interface TutorStructuredReply {
  answer: string;
  practicalTip: string;
  commonMistake: string;
  spiritualNote: string;
  followUps: string[];
}

interface TutorTurn {
  id: string;
  question: string;
  reply: TutorStructuredReply;
}

interface NamazAiPanelProps {
  prayerName: string;
  unitLabel: string;
  currentStep: PrayerStep;
  gender: GuideGender;
  actionText: string;
  autoVoiceOnStep: boolean;
  onToggleAutoVoice: (val: boolean) => void;
  speakTrigger?: number;
  focusTutorTrigger?: number;
  onVoiceStatusChange?: (active: boolean) => void;
  onStepVoiceEnded?: () => void;
}

export function NamazAiPanel({
  prayerName,
  unitLabel,
  currentStep,
  gender,
  actionText,
  autoVoiceOnStep,
  onToggleAutoVoice,
  speakTrigger = 0,
  focusTutorTrigger = 0,
  onVoiceStatusChange,
  onStepVoiceEnded,
}: NamazAiPanelProps) {
  const { lang, dict } = useLanguage();
  const g = dict.namazGuide;

  const [level, setLevel] = useState<LearnerLevel>('beginner');

  // Step Coach state + cache
  const coachCacheRef = useRef<Map<string, CoachResult>>(new Map());
  const [coachData, setCoachData] = useState<CoachResult | null>(null);
  const [coachLoading, setCoachLoading] = useState(false);
  const [coachError, setCoachError] = useState<string | null>(null);

  // Tutor Q&A state
  const [question, setQuestion] = useState('');
  const [tutorLoading, setTutorLoading] = useState(false);
  const [tutorError, setTutorError] = useState<string | null>(null);
  const [turns, setTurns] = useState<TutorTurn[]>([]);

  // Gemini Neural TTS state + cache
  const ttsCacheRef = useRef<Map<string, string>>(new Map());
  const [ttsLoadingId, setTtsLoadingId] = useState<string | null>(null);
  const [ttsPlayingId, setTtsPlayingId] = useState<string | null>(null);
  const [ttsError, setTtsError] = useState<string | null>(null);
  const ttsReqIdRef = useRef<number>(0);
  const tutorInputRef = useRef<HTMLInputElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  const coachKey = `${currentStep.id}:${gender}:${level}:${lang}`;

  useEffect(() => {
    const cached = coachCacheRef.current.get(coachKey) ?? null;
    setCoachData(cached);
    setCoachError(null);
  }, [coachKey]);

  // Auto-coach softly after user rests on a step (debounced, cached)
  useEffect(() => {
    if (coachCacheRef.current.has(coachKey)) return;
    const timer = window.setTimeout(() => {
      void handleAnalyzeStep();
    }, 950);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coachKey]);

  const stopTts = () => {
    ttsReqIdRef.current += 1;
    stopSharedPrayerAudio();
    setTtsLoadingId(null);
    setTtsPlayingId(null);
    onVoiceStatusChange?.(false);
  };

  useEffect(() => {
    return () => {
      stopTts();
      ttsCacheRef.current.forEach((url) => URL.revokeObjectURL(url));
      ttsCacheRef.current.clear();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const speakWithBrowserFallback = (
    speakId: string,
    text: string,
    myReqId: number,
    isStepNarration: boolean
  ): boolean => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return false;
    }
    try {
      window.speechSynthesis.cancel();
      const targetLang =
        lang === 'ar'
          ? 'ar-SA'
          : lang === 'ru'
            ? 'ru-RU'
            : lang === 'en'
              ? 'en-US'
              : 'tr-TR';
      const langPrefix = targetLang.slice(0, 2);
      const voices = window.speechSynthesis.getVoices();
      const pick = pickMaleSpeechVoice(voices, langPrefix);
      if (!pick.isExplicitMale || !pick.voice) {
        return false;
      }

      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = pick.voice.lang;
      utter.voice = pick.voice;
      utter.rate = 0.94;
      utter.pitch = 0.94;
      setTtsLoadingId(null);
      setTtsPlayingId(speakId);
      onVoiceStatusChange?.(true);
      utter.onend = () => {
        if (ttsReqIdRef.current !== myReqId) return;
        setTtsPlayingId(null);
        onVoiceStatusChange?.(false);
        if (isStepNarration) {
          onStepVoiceEnded?.();
        }
      };
      utter.onerror = () => {
        if (ttsReqIdRef.current !== myReqId) return;
        setTtsPlayingId(null);
        onVoiceStatusChange?.(false);
      };
      window.speechSynthesis.speak(utter);
      return true;
    } catch {
      return false;
    }
  };

  const speakWithGeminiTts = async (
    speakId: string,
    textToSpeak: string,
    isStepNarration = false
  ) => {
    if (ttsPlayingId === speakId) {
      stopTts();
      return;
    }

    const myReqId = ttsReqIdRef.current + 1;
    ttsReqIdRef.current = myReqId;
    stopSharedPrayerAudio(false);
    registerAudioStopCallback(() => {
      setTtsLoadingId(null);
      setTtsPlayingId(null);
      onVoiceStatusChange?.(false);
    });
    setTtsError(null);

    const trimmed = textToSpeak.trim();
    if (!trimmed) return;

    const cacheKey = `${lang}:fenrir:${trimmed}`;
    let audioUrl = ttsCacheRef.current.get(cacheKey);

    if (!audioUrl) {
      unlockSharedPrayerAudio();
      setTtsLoadingId(speakId);
      onVoiceStatusChange?.(true);
      try {
        const res = await fetch('/api/namaz-ai/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: trimmed,
            lang,
            voiceName: 'Fenrir',
          }),
        });
        if (ttsReqIdRef.current !== myReqId) return;

        const data = (await res.json()) as {
          audioBase64?: string;
          mimeType?: string;
          error?: string;
        };
        if (!res.ok || !data.audioBase64) {
          if (speakWithBrowserFallback(speakId, trimmed, myReqId, isStepNarration)) {
            return;
          }
          setTtsError(data.error || 'Voice generation failed.');
          setTtsLoadingId(null);
          onVoiceStatusChange?.(false);
          return;
        }

        const binary = atob(data.audioBase64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
          bytes[i] = binary.charCodeAt(i);
        }
        const blob = new Blob([bytes], { type: data.mimeType || 'audio/wav' });
        audioUrl = URL.createObjectURL(blob);
        ttsCacheRef.current.set(cacheKey, audioUrl);
      } catch {
        if (ttsReqIdRef.current !== myReqId) return;
        if (speakWithBrowserFallback(speakId, trimmed, myReqId, isStepNarration)) {
          return;
        }
        setTtsError('Could not connect to AI voice service.');
        setTtsLoadingId(null);
        onVoiceStatusChange?.(false);
        return;
      }
      setTtsLoadingId(null);
    }

    if (ttsReqIdRef.current !== myReqId) return;

    const audio = getSharedPrayerAudio();
    audio.src = audioUrl;
    audio.volume = 1;
    setTtsPlayingId(speakId);
    onVoiceStatusChange?.(true);

    audio.onended = () => {
      if (ttsReqIdRef.current !== myReqId) return;
      setTtsPlayingId(null);
      onVoiceStatusChange?.(false);
      if (isStepNarration) {
        onStepVoiceEnded?.();
      }
    };
    audio.onerror = () => {
      if (ttsReqIdRef.current !== myReqId) return;
      setTtsError('Audio playback could not start on this device.');
      setTtsPlayingId(null);
      onVoiceStatusChange?.(false);
    };

    try {
      await audio.play();
    } catch {
      if (ttsReqIdRef.current !== myReqId) return;
      setTtsError('Tap "AI Sesli Anlatım" again to allow audio playback.');
      setTtsPlayingId(null);
      onVoiceStatusChange?.(false);
    }
  };

  // Trigger voice from stage quick-button
  useEffect(() => {
    if (speakTrigger <= 0) return;
    const stepTitle = pickLoc(currentStep.title, lang);
    const script =
      coachCacheRef.current.get(coachKey)?.spokenScript ||
      `${stepTitle}. ${actionText}`;
    void speakWithGeminiTts(`step-${currentStep.id}`, script, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [speakTrigger]);

  // Scroll & focus AI tutor input when triggered from stage quick-button
  useEffect(() => {
    if (focusTutorTrigger <= 0) return;
    panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.setTimeout(() => tutorInputRef.current?.focus(), 260);
  }, [focusTutorTrigger]);

  // Auto-narrate step when Auto AI Voice toggle is active
  useEffect(() => {
    if (!autoVoiceOnStep) return;
    const stepTitle = pickLoc(currentStep.title, lang);
    const script =
      coachCacheRef.current.get(coachKey)?.spokenScript ||
      `${stepTitle}. ${actionText}`;
    void speakWithGeminiTts(`step-${currentStep.id}`, script, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStep.id, autoVoiceOnStep]);

  const handleAnalyzeStep = async () => {
    const existing = coachCacheRef.current.get(coachKey);
    if (existing) {
      setCoachData(existing);
      return;
    }

    setCoachLoading(true);
    setCoachError(null);
    try {
      const res = await fetch('/api/namaz-ai/coach-step', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lang,
          gender,
          prayerName,
          unitLabel,
          stepTitle: pickLoc(currentStep.title, lang),
          posture: currentStep.posture,
          ruling: pickLoc(RULING_LABELS[currentStep.ruling], lang),
          rakat: currentStep.rakat,
          level,
          actionText,
        }),
      });
      const data = (await res.json()) as CoachResult & { error?: string };
      if (!res.ok || !data.headline) {
        setCoachError(data.error || 'AI coach request failed.');
        setCoachLoading(false);
        return;
      }

      coachCacheRef.current.set(coachKey, data);
      setCoachData(data);
    } catch {
      setCoachError('Could not reach AI step coach.');
    } finally {
      setCoachLoading(false);
    }
  };

  const askTutor = async (rawQuestion: string) => {
    const q = rawQuestion.trim();
    if (!q || tutorLoading) return;

    setTutorLoading(true);
    setTutorError(null);
    setQuestion('');

    const history = turns.flatMap((t) => [
      { role: 'user' as const, text: t.question },
      { role: 'assistant' as const, text: t.reply.answer },
    ]);

    try {
      const res = await fetch('/api/namaz-ai/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: q,
          lang,
          gender,
          prayerName,
          unitLabel,
          stepTitle: pickLoc(currentStep.title, lang),
          posture: currentStep.posture,
          ruling: pickLoc(RULING_LABELS[currentStep.ruling], lang),
          level,
          history,
        }),
      });
      const data = (await res.json()) as TutorStructuredReply & {
        error?: string;
      };
      if (!res.ok || !data.answer) {
        setTutorError(data.error || 'AI tutor could not respond.');
        setTutorLoading(false);
        return;
      }

      const newTurn: TutorTurn = {
        id: `${Date.now()}`,
        question: q,
        reply: data,
      };
      setTurns((prev) => [newTurn, ...prev].slice(0, 8));
    } catch {
      setTutorError('Could not reach AI Prayer Teacher.');
    } finally {
      setTutorLoading(false);
    }
  };

  const handleSubmitQuestion = (e: FormEvent) => {
    e.preventDefault();
    void askTutor(question);
  };

  const currentVoiceText =
    coachData?.spokenScript ||
    `${pickLoc(currentStep.title, lang)}. ${actionText}`;

  return (
    <div id="namaz-ai-panel" ref={panelRef} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* LEFT: AI Step Posture Coach & Neural Voice Guide */}
      <div className="lg:col-span-5 theme-card rounded-2xl border border-border-subtle bg-surface p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-divider pb-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent/12 text-accent-text">
              <Sparkles className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-display text-base sm:text-lg font-semibold text-ink">
                {g.aiCoachTitle}
              </h3>
              <p className="text-[11px] text-ink-muted">
                {pickLoc(currentStep.title, lang)}
              </p>
            </div>
          </div>

          {/* Learner Level Selector */}
          <div className="flex flex-col items-end gap-1">
            <span className="text-[10px] font-medium text-ink-muted">
              {g.aiLevelLabel}
            </span>
            <div
              role="group"
              aria-label={g.aiLevelLabel}
              className="inline-flex rounded-lg bg-surface-muted p-0.5"
            >
              {(
                [
                  { id: 'beginner', label: g.aiLevelBeginner },
                  { id: 'intermediate', label: g.aiLevelIntermediate },
                  { id: 'children', label: g.aiLevelChildren },
                ] as const
              ).map((lv) => (
                <button
                  key={lv.id}
                  type="button"
                  onClick={() => setLevel(lv.id)}
                  className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                    level === lv.id
                      ? 'bg-surface-elevated text-ink shadow-xs'
                      : 'text-ink-secondary hover:text-ink'
                  }`}
                >
                  {lv.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Action Buttons: Analyze Step + AI Voice Narration */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={coachLoading}
            onClick={handleAnalyzeStep}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-accent px-3.5 py-2 text-xs font-semibold text-on-accent transition-colors hover:bg-accent-hover disabled:opacity-60 whitespace-nowrap"
          >
            {coachLoading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                <span>{g.aiCoachLoading}</span>
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{g.aiCoachBtn}</span>
              </>
            )}
          </button>

          <button
            type="button"
            disabled={ttsLoadingId === `step-${currentStep.id}`}
            onClick={() =>
              speakWithGeminiTts(`step-${currentStep.id}`, currentVoiceText)
            }
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
              ttsPlayingId === `step-${currentStep.id}`
                ? 'border-accent bg-accent/12 text-accent-text'
                : 'border-border-strong bg-surface-alt text-ink hover:border-accent-text'
            }`}
          >
            {ttsLoadingId === `step-${currentStep.id}` ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                <span>{g.aiVoiceGenerating}</span>
              </>
            ) : ttsPlayingId === `step-${currentStep.id}` ? (
              <>
                <Square className="h-3 w-3 fill-current" aria-hidden="true" />
                <span>{g.aiVoiceStop}</span>
              </>
            ) : (
              <>
                <Volume2 className="h-3.5 w-3.5 text-accent-text" aria-hidden="true" />
                <span>{g.aiVoiceBtn}</span>
              </>
            )}
          </button>
        </div>

        {/* Auto-Narrate Toggle */}
        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-border-subtle bg-surface-alt px-3.5 py-2.5 text-xs">
          <span className="font-medium text-ink-secondary">
            {g.aiVoiceAutoToggle}
          </span>
          <input
            type="checkbox"
            checked={autoVoiceOnStep}
            onChange={(e) => onToggleAutoVoice(e.target.checked)}
            className="h-4 w-4 accent-[var(--app-accent)]"
          />
        </label>

        {(coachError || ttsError) && (
          <div className="rounded-xl border border-amber-500/40 bg-surface-alt p-3 text-xs text-amber-700 dark:text-amber-300">
            {coachError || ttsError}
          </div>
        )}

        {/* Structured AI Step Coach Output */}
        <AnimatePresence mode="wait">
          {coachData && (
            <motion.div
              key={coachKey}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.25 }}
              className="space-y-3 rounded-xl border border-border-subtle bg-surface-alt/80 p-4"
            >
              <div className="font-display text-sm font-semibold text-accent-text">
                {coachData.headline}
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-ink-muted">
                  {g.aiCheckpointsLabel}
                </div>
                <ul className="space-y-1.5 text-xs leading-relaxed text-ink">
                  {coachData.postureCheckpoints.map((cp, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-text"
                        aria-hidden="true"
                      />
                      <span>{cp}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-divider pt-2.5 space-y-1">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-gold">
                  <Heart className="h-3 w-3" aria-hidden="true" />
                  <span>{g.aiKhushuLabel}</span>
                </div>
                <p className="text-xs leading-relaxed text-ink-secondary">
                  {coachData.khushuCue}
                </p>
              </div>

              <div className="border-t border-divider pt-2.5 space-y-1">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-ink-muted">
                  <Compass className="h-3 w-3" aria-hidden="true" />
                  <span>{g.aiFiqhNoteLabel}</span>
                </div>
                <p className="text-xs leading-relaxed text-ink-secondary">
                  {coachData.fiqhNote}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* RIGHT: Interactive AI Prayer Teacher Q&A */}
      <div className="lg:col-span-7 theme-card rounded-2xl border border-border-subtle bg-surface p-6 space-y-4">
        <div className="flex items-start gap-3 border-b border-divider pb-3.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent/12 text-accent-text">
            <Bot className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h3 className="font-display text-base sm:text-lg font-semibold text-ink">
              {g.aiTutorTitle}
            </h3>
            <p className="mt-0.5 text-xs leading-relaxed text-ink-secondary">
              {g.aiTutorSubtitle}
            </p>
          </div>
        </div>

        {/* Quick Contextual Question Buttons */}
        <div className="flex flex-wrap gap-2">
          {g.aiQuickQuestions.map((qText, idx) => (
            <button
              key={idx}
              type="button"
              disabled={tutorLoading}
              onClick={() => void askTutor(qText)}
              className="rounded-xl border border-border-subtle bg-surface-alt px-3 py-1.5 text-start text-xs font-medium text-ink-secondary transition-colors hover:border-accent-text hover:text-ink disabled:opacity-50"
            >
              {qText}
            </button>
          ))}
        </div>

        {/* Custom Question Form */}
        <form onSubmit={handleSubmitQuestion} className="flex gap-2">
          <input
            ref={tutorInputRef}
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={g.aiTutorPlaceholder}
            disabled={tutorLoading}
            className="min-h-[42px] flex-1 rounded-xl border border-border-strong bg-surface-alt px-3.5 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-accent-text focus:outline-none"
          />
          <button
            type="submit"
            disabled={tutorLoading || !question.trim()}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-on-accent transition-colors hover:bg-accent-hover disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            {tutorLoading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                <span>{g.aiTutorThinking}</span>
              </>
            ) : (
              <>
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{g.aiTutorAskBtn}</span>
              </>
            )}
          </button>
        </form>

        {tutorError && (
          <div className="rounded-xl border border-amber-500/40 bg-surface-alt p-3.5 text-xs text-amber-700 dark:text-amber-300">
            {tutorError}
          </div>
        )}

        {/* AI Answers Thread */}
        {turns.length > 0 && (
          <div className="space-y-4 max-h-[460px] overflow-y-auto pe-1">
            <AnimatePresence>
              {turns.map((turn) => (
                <motion.article
                  key={turn.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.22 }}
                  className="rounded-xl border border-border-subtle bg-surface-alt/70 p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2 border-b border-divider pb-2">
                    <div className="text-xs font-semibold text-ink">
                      {turn.question}
                    </div>
                    <button
                      type="button"
                      disabled={ttsLoadingId === turn.id}
                      onClick={() =>
                        speakWithGeminiTts(
                          turn.id,
                          `${turn.reply.answer} ${turn.reply.practicalTip}`
                        )
                      }
                      className="inline-flex min-h-[30px] shrink-0 items-center gap-1 rounded-lg border border-border-subtle bg-surface px-2.5 py-1 text-[11px] font-medium text-accent-text hover:border-accent-text"
                    >
                      {ttsLoadingId === turn.id ? (
                        <Loader2
                          className="h-3 w-3 animate-spin"
                          aria-hidden="true"
                        />
                      ) : ttsPlayingId === turn.id ? (
                        <Square
                          className="h-3 w-3 fill-current"
                          aria-hidden="true"
                        />
                      ) : (
                        <Volume2 className="h-3 w-3" aria-hidden="true" />
                      )}
                      <span>
                        {ttsPlayingId === turn.id
                          ? g.aiVoiceStop
                          : g.aiVoiceBtn}
                      </span>
                    </button>
                  </div>

                  <p className="text-sm leading-relaxed text-ink">
                    {turn.reply.answer}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                    <div className="rounded-lg border border-border-subtle bg-surface p-2.5 space-y-1">
                      <div className="flex items-center gap-1.5 font-semibold text-accent-text">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{g.aiAnswerPracticalTip}</span>
                      </div>
                      <p className="text-ink-secondary leading-relaxed">
                        {turn.reply.practicalTip}
                      </p>
                    </div>

                    <div className="rounded-lg border border-border-subtle bg-surface p-2.5 space-y-1">
                      <div className="flex items-center gap-1.5 font-semibold text-gold">
                        <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{g.aiAnswerMistake}</span>
                      </div>
                      <p className="text-ink-secondary leading-relaxed">
                        {turn.reply.commonMistake}
                      </p>
                    </div>
                  </div>

                  {turn.reply.spiritualNote && (
                    <div className="flex items-start gap-2 text-xs text-ink-secondary">
                      <Heart
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold"
                        aria-hidden="true"
                      />
                      <span>
                        <strong className="text-ink">
                          {g.aiAnswerSpiritual}:{' '}
                        </strong>
                        {turn.reply.spiritualNote}
                      </span>
                    </div>
                  )}

                  {turn.reply.followUps?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {turn.reply.followUps.slice(0, 3).map((fu, idx) => (
                        <button
                          key={idx}
                          type="button"
                          disabled={tutorLoading}
                          onClick={() => void askTutor(fu)}
                          className="rounded-lg border border-border-subtle bg-surface px-2.5 py-1 text-[11px] text-accent-text transition-colors hover:border-accent-text"
                        >
                          {fu}
                        </button>
                      ))}
                    </div>
                  )}
                </motion.article>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}

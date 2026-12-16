// Elif-Bâ & Kur’an Öğrenme Sesli Telaffuz Motoru (Tamamen Erkek Ses)
// 1) 29 Harf için yerleşik stüdyo kaydı erkek Qari sesi (/audio/elifba/<id>.mp3)
// 2) Harekeler / Dersler / Tecvid / AI için Gemini Neural TTS (Fenrir Erkek Ses)
// 3) Yedek olarak yalnızca cihazda açıkça erkek sesi varsa tarayıcı sesi (asla kadın sesi çalmaz)
import { BUNDLED_ELIFBA_ITEM_AUDIO } from '../data/elifbaAudioManifest';
import {
  getSharedPrayerAudio,
  registerAudioStopCallback,
  stopSharedPrayerAudio,
  unlockSharedPrayerAudio,
} from './unlockedAudio';

export type ElifBaTtsMode = 'letter' | 'syllable' | 'word' | 'tajwid';

export interface ElifBaAudioErrorMessages {
  audioLoad?: string;
  audioPlay?: string;
  audioStart?: string;
  quotaMaleOnly?: string;
  speechUnavailable?: string;
}

const BUNDLED_LETTER_IDS = new Set([
  'elif',
  'be',
  'te',
  'se',
  'cim',
  'ha',
  'hi',
  'dal',
  'zel',
  'ra',
  'ze',
  'sin',
  'sin-sh',
  'sad',
  'dad',
  'ti',
  'zi',
  'ayn',
  'gayn',
  'fe',
  'kaf',
  'kef',
  'lam',
  'mim',
  'nun',
  'vav',
  'he',
  'lamelif',
  'ye',
]);

const blobCache = new Map<string, string>();
let activeReqSeq = 0;
let standaloneAudio: HTMLAudioElement | null = null;

function stopStandaloneAudio(): void {
  if (standaloneAudio) {
    standaloneAudio.onended = null;
    standaloneAudio.onerror = null;
    try {
      standaloneAudio.pause();
    } catch {
      // ignore
    }
    standaloneAudio = null;
  }
}

function resolveBundledAudioUrl(letterId: string | undefined, arabic: string): string | null {
  const base = import.meta.env.BASE_URL || '/';
  if (letterId && BUNDLED_LETTER_IDS.has(letterId)) {
    return `${base}audio/elifba/${letterId}.mp3`;
  }
  const normalized = arabic.trim();
  if (normalized === 'أَلِفْ') {
    return `${base}audio/elifba/elif.mp3`;
  }
  const rel = BUNDLED_ELIFBA_ITEM_AUDIO[normalized];
  if (rel) {
    return `${base}audio/elifba/${rel}`;
  }
  return null;
}

async function playAudioSource(
  url: string,
  seq: number,
  onPlaying?: () => void,
  onEnded?: () => void,
  onError?: (msg: string) => void,
  errMessages?: ElifBaAudioErrorMessages
): Promise<void> {
  const audio = getSharedPrayerAudio();
  audio.volume = 1;
  audio.muted = false;
  audio.playbackRate = 1;
  audio.onended = () => {
    if (seq === activeReqSeq) onEnded?.();
  };
  audio.onerror = () => {
    if (seq === activeReqSeq) {
      onError?.(errMessages?.audioLoad || 'Ses dosyası yüklenemedi. Lütfen tekrar dokunun.');
      onEnded?.();
    }
  };
  audio.src = url;
  onPlaying?.();
  try {
    await audio.play();
    return;
  } catch {
    if (seq !== activeReqSeq) return;
  }

  // Fallback: fresh standalone Audio instance in case shared element was busy on mobile WebView
  try {
    stopStandaloneAudio();
    const fresh = new Audio(url);
    fresh.volume = 1;
    fresh.muted = false;
    fresh.preload = 'auto';
    standaloneAudio = fresh;
    fresh.onended = () => {
      if (standaloneAudio === fresh) standaloneAudio = null;
      if (seq === activeReqSeq) onEnded?.();
    };
    fresh.onerror = () => {
      if (standaloneAudio === fresh) standaloneAudio = null;
      if (seq === activeReqSeq) {
        onError?.(
          errMessages?.audioPlay ||
            'Ses dosyası çalınamadı. Cihaz sesini kontrol edip tekrar deneyin.'
        );
        onEnded?.();
      }
    };
    await fresh.play();
  } catch {
    if (seq === activeReqSeq) {
      onError?.(errMessages?.audioStart || 'Ses başlatılamadı. Lütfen tekrar dokunun.');
      onEnded?.();
    }
  }
}

const MALE_VOICE_RE =
  /tmc|mfm|ard|arz|male|erkek|ahmet|mehmet|mustafa|tolga|emre|tarik|maged|naayf|hamed|majed|omar|zaid|yuri|pavel|dmitry|david|daniel|alex|george|guy|andrew|ryan/i;
const FEMALE_VOICE_RE =
  /efu|ama|arc|are|female|kadin|yelda|emel|filiz|laila|salma|mariam|rana|hoda|zeina|amira|samantha|victoria|karen|milena|irina|zira|aria|jenny/i;

export function stopElifBaSpeech(): void {
  activeReqSeq += 1;
  stopStandaloneAudio();
  stopSharedPrayerAudio();
}

export function pickMaleSpeechVoice(
  voices: SpeechSynthesisVoice[],
  langPrefix: string
): { voice: SpeechSynthesisVoice | undefined; isExplicitMale: boolean } {
  const matching = voices.filter((v) =>
    v.lang.toLowerCase().startsWith(langPrefix)
  );
  const explicitMale = matching.find((v) => MALE_VOICE_RE.test(v.name));
  if (explicitMale) return { voice: explicitMale, isExplicitMale: true };
  const nonFemale = matching.find((v) => !FEMALE_VOICE_RE.test(v.name));
  return { voice: nonFemale || matching[0], isExplicitMale: false };
}

function speakExplicitMaleBrowserOnly(
  text: string,
  langPrefix: string,
  seq: number,
  rate: number,
  onStart?: () => void,
  onEnd?: () => void
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }
  try {
    const voices = window.speechSynthesis.getVoices();
    const pick = pickMaleSpeechVoice(voices, langPrefix);
    // Cihazda açıkça erkek sesi yoksa asla varsayılan kadın tarayıcı sesini çalma
    if (!pick.isExplicitMale || !pick.voice) {
      return false;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.voice = pick.voice;
    utter.lang = pick.voice.lang;
    utter.rate = rate;
    utter.pitch = 0.94;
    onStart?.();
    utter.onend = () => {
      if (seq === activeReqSeq) onEnd?.();
    };
    utter.onerror = () => {
      if (seq === activeReqSeq) onEnd?.();
    };
    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    return false;
  }
}

export async function speakElifBaItem(params: {
  arabic: string;
  readingTr: string;
  mode?: ElifBaTtsMode;
  letterId?: string;
  errMessages?: ElifBaAudioErrorMessages;
  onLoading?: () => void;
  onPlaying?: () => void;
  onEnded?: () => void;
  onError?: (msg: string) => void;
}): Promise<void> {
  const {
    arabic,
    readingTr,
    mode = 'syllable',
    letterId,
    errMessages,
    onLoading,
    onPlaying,
    onEnded,
    onError,
  } = params;

  const seq = activeReqSeq + 1;
  activeReqSeq = seq;
  stopStandaloneAudio();
  stopSharedPrayerAudio(false);
  registerAudioStopCallback(() => {
    stopStandaloneAudio();
    onEnded?.();
  });

  // 1) Yerleşik 29 Erkek Qari Harf Kaydı + 193 Hareke/Ders/Tecvid Erkek Kaydı (anında, kotasız, çevrimdışı)
  const bundledUrl = resolveBundledAudioUrl(letterId, arabic);
  if (bundledUrl) {
    await playAudioSource(bundledUrl, seq, onPlaying, onEnded, onError, errMessages);
    return;
  }

  // 2) Önbellekte veya Gemini Neural Erkek Ses (Fenrir) için asenkron kilit açma
  const cacheKey = `fenrir:${mode}:${arabic}`;
  let blobUrl = blobCache.get(cacheKey);
  if (blobUrl) {
    await playAudioSource(blobUrl, seq, onPlaying, onEnded, onError, errMessages);
    return;
  }

  unlockSharedPrayerAudio();
  let serverErrMsg = '';
  onLoading?.();
  try {
    const res = await fetch('/api/kuran-ogren/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ arabic, readingTr, mode }),
    });
    if (seq !== activeReqSeq) return;

    const data = (await res.json()) as {
      audioBase64?: string;
      mimeType?: string;
      error?: string;
    };
    if (res.ok && data.audioBase64) {
      const binary = atob(data.audioBase64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const blob = new Blob([bytes], {
        type: data.mimeType || 'audio/wav',
      });
      blobUrl = URL.createObjectURL(blob);
      blobCache.set(cacheKey, blobUrl);
    } else if (data.error) {
      serverErrMsg = data.error;
    }
  } catch {
    // Fallback check below
  }

  if (seq !== activeReqSeq) return;

  if (!blobUrl) {
    const prefix = 'ar';
    const ok = speakExplicitMaleBrowserOnly(
      arabic,
      prefix,
      seq,
      0.86,
      onPlaying,
      onEnded
    );
    if (!ok) {
      onError?.(
        serverErrMsg
          ? errMessages?.quotaMaleOnly ||
              'Erkek yapay zeka ses kotası geçici olarak doldu (kadın sesine geçmemesi için durduruldu). Lütfen biraz sonra tekrar deneyin.'
          : errMessages?.speechUnavailable || 'Erkek sesli okuma şu anda başlatılamadı.'
      );
      onEnded?.();
    }
    return;
  }

  await playAudioSource(blobUrl, seq, onPlaying, onEnded, onError, errMessages);
}

export async function speakAiTutorMaleText(params: {
  text: string;
  lang: string;
  errMessages?: ElifBaAudioErrorMessages;
  onLoading?: () => void;
  onPlaying?: () => void;
  onEnded?: () => void;
  onError?: (msg: string) => void;
}): Promise<void> {
  const { text, lang, errMessages, onLoading, onPlaying, onEnded, onError } = params;
  const trimmed = text.trim();
  if (!trimmed) return;

  const seq = activeReqSeq + 1;
  activeReqSeq = seq;
  stopStandaloneAudio();
  stopSharedPrayerAudio(false);
  registerAudioStopCallback(() => {
    stopStandaloneAudio();
    onEnded?.();
  });

  const cacheKey = `ai:fenrir:${lang}:${trimmed}`;
  let blobUrl = blobCache.get(cacheKey);
  if (blobUrl) {
    await playAudioSource(blobUrl, seq, onPlaying, onEnded, onError, errMessages);
    return;
  }

  unlockSharedPrayerAudio();
  let serverErrMsg = '';
  onLoading?.();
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
    if (seq !== activeReqSeq) return;
    const data = (await res.json()) as {
      audioBase64?: string;
      mimeType?: string;
      error?: string;
    };
    if (res.ok && data.audioBase64) {
      const binary = atob(data.audioBase64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const blob = new Blob([bytes], {
        type: data.mimeType || 'audio/wav',
      });
      blobUrl = URL.createObjectURL(blob);
      blobCache.set(cacheKey, blobUrl);
    } else if (data.error) {
      serverErrMsg = data.error;
    }
  } catch {
    // Fallback check below
  }

  if (seq !== activeReqSeq) return;

  if (!blobUrl) {
    const prefix = lang.slice(0, 2).toLowerCase() || 'en';
    const ok = speakExplicitMaleBrowserOnly(
      trimmed,
      prefix,
      seq,
      0.92,
      onPlaying,
      onEnded
    );
    if (!ok) {
      onError?.(
        serverErrMsg
          ? errMessages?.quotaMaleOnly ||
              'Yapay zeka erkek ses kotası geçici olarak doldu. Kadın sesine geçmemesi için durduruldu; biraz sonra tekrar deneyin.'
          : errMessages?.speechUnavailable || 'Sesli okuma şu anda başlatılamadı.'
      );
      onEnded?.();
    }
    return;
  }

  await playAudioSource(blobUrl, seq, onPlaying, onEnded, onError, errMessages);
}

export function clearElifBaAudioCache(): void {
  blobCache.forEach((url) => URL.revokeObjectURL(url));
  blobCache.clear();
}

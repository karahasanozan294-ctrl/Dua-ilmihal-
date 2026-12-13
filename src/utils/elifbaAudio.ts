// Elif-Bâ & Kur’an Öğrenme Sesli Telaffuz Motoru (Tamamen Erkek Ses)
// 1) 29 Harf için yerleşik stüdyo kaydı erkek Qari sesi (/audio/elifba/<id>.mp3)
// 2) Harekeler / Dersler / Tecvid / AI için Gemini Neural TTS (Fenrir Erkek Ses)
// 3) Yedek olarak yalnızca cihazda açıkça erkek sesi varsa tarayıcı sesi (asla kadın sesi çalmaz)
import {
  getSharedPrayerAudio,
  registerAudioStopCallback,
  stopSharedPrayerAudio,
  unlockSharedPrayerAudio,
} from './unlockedAudio';

export type ElifBaTtsMode = 'letter' | 'syllable' | 'word' | 'tajwid';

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

const MALE_VOICE_RE =
  /tmc|mfm|ard|arz|male|erkek|ahmet|mehmet|mustafa|tolga|emre|tarik|maged|naayf|hamed|majed|omar|zaid|yuri|pavel|dmitry|david|daniel|alex|george|guy|andrew|ryan/i;
const FEMALE_VOICE_RE =
  /efu|ama|arc|are|female|kadin|yelda|emel|filiz|laila|salma|mariam|rana|hoda|zeina|amira|samantha|victoria|karen|milena|irina|zira|aria|jenny/i;

export function stopElifBaSpeech(): void {
  activeReqSeq += 1;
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
  langPrefix: 'ar' | 'tr' | 'en' | 'ru',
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
    onLoading,
    onPlaying,
    onEnded,
    onError,
  } = params;

  unlockSharedPrayerAudio();
  const seq = activeReqSeq + 1;
  activeReqSeq = seq;
  stopSharedPrayerAudio();
  registerAudioStopCallback(() => {
    onEnded?.();
  });

  // 1) Yerleşik 29 Erkek Qari Harf Kaydı (anında, kotasız, çevrimdışı uyumlu)
  if (letterId && BUNDLED_LETTER_IDS.has(letterId)) {
    const audio = getSharedPrayerAudio();
    audio.onended = () => {
      if (seq === activeReqSeq) onEnded?.();
    };
    audio.onerror = () => {
      if (seq === activeReqSeq) {
        onError?.('Harf ses dosyası yüklenemedi.');
        onEnded?.();
      }
    };
    audio.src = `/audio/elifba/${letterId}.mp3`;
    audio.playbackRate = 1;
    onPlaying?.();
    try {
      await audio.play();
      return;
    } catch {
      if (seq !== activeReqSeq) return;
      onEnded?.();
      return;
    }
  }

  // 2) Harekeler / Dersler / Tecvid için Gemini Neural Erkek Ses (Fenrir)
  const cacheKey = `fenrir:${mode}:${arabic}`;
  let blobUrl = blobCache.get(cacheKey);
  let serverErrMsg = '';

  if (!blobUrl) {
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
  }

  if (seq !== activeReqSeq) return;

  if (!blobUrl) {
    const ok =
      false;
    if (!ok) {
      onError?.(
        serverErrMsg
          ? 'Erkek yapay zeka ses kotası geçici olarak doldu (kadın sesine geçmemesi için durduruldu). Lütfen biraz sonra tekrar deneyin.'
          : 'Erkek sesli okuma şu anda başlatılamadı.'
      );
      onEnded?.();
    }
    return;
  }

  const audio = getSharedPrayerAudio();
  audio.onended = () => {
    if (seq === activeReqSeq) onEnded?.();
  };
  audio.onerror = () => {
    if (seq === activeReqSeq) onEnded?.();
  };
  audio.src = blobUrl;
  audio.playbackRate = 1;
  onPlaying?.();
  try {
    await audio.play();
  } catch {
    if (seq === activeReqSeq) onEnded?.();
  }
}

export async function speakAiTutorMaleText(params: {
  text: string;
  lang: string;
  onLoading?: () => void;
  onPlaying?: () => void;
  onEnded?: () => void;
  onError?: (msg: string) => void;
}): Promise<void> {
  const { text, lang, onLoading, onPlaying, onEnded, onError } = params;
  const trimmed = text.trim();
  if (!trimmed) return;

  unlockSharedPrayerAudio();
  const seq = activeReqSeq + 1;
  activeReqSeq = seq;
  stopSharedPrayerAudio();
  registerAudioStopCallback(() => {
    onEnded?.();
  });

  const cacheKey = `ai:fenrir:${lang}:${trimmed}`;
  let blobUrl = blobCache.get(cacheKey);
  let serverErrMsg = '';

  if (!blobUrl) {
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
  }

  if (seq !== activeReqSeq) return;

  if (!blobUrl) {
    const prefix =
      lang === 'ar' ? 'ar' : lang === 'ru' ? 'ru' : lang === 'en' ? 'en' : 'tr';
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
          ? 'Yapay zeka erkek ses kotası geçici olarak doldu. Kadın sesine geçmemesi için durduruldu; biraz sonra tekrar deneyin.'
          : 'Sesli okuma şu anda başlatılamadı.'
      );
      onEnded?.();
    }
    return;
  }

  const audio = getSharedPrayerAudio();
  audio.onended = () => {
    if (seq === activeReqSeq) onEnded?.();
  };
  audio.onerror = () => {
    if (seq === activeReqSeq) onEnded?.();
  };
  audio.src = blobUrl;
  audio.playbackRate = 1;
  onPlaying?.();
  try {
    await audio.play();
  } catch {
    if (seq === activeReqSeq) onEnded?.();
  }
}

export function clearElifBaAudioCache(): void {
  blobCache.forEach((url) => URL.revokeObjectURL(url));
  blobCache.clear();
}

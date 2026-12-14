// Single shared HTMLAudioElement unlocked synchronously on user gestures
// so mobile browsers (Android Chrome / iOS Safari) allow async fetch + auto-step playback.

const SILENT_WAV_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

let sharedAudio: HTMLAudioElement | null = null;
let activeStopCallback: (() => void) | null = null;
let isUnlocked = false;

export function getSharedPrayerAudio(): HTMLAudioElement {
  if (!sharedAudio) {
    sharedAudio = new Audio();
    sharedAudio.preload = 'auto';
  }
  return sharedAudio;
}

export function registerAudioStopCallback(cb: (() => void) | null): void {
  if (activeStopCallback && activeStopCallback !== cb) {
    try {
      activeStopCallback();
    } catch {
      // ignore cleanup errors
    }
  }
  activeStopCallback = cb;
}

export function stopSharedPrayerAudio(clearSrc = true): void {
  if (activeStopCallback) {
    const cb = activeStopCallback;
    activeStopCallback = null;
    try {
      cb();
    } catch {
      // ignore
    }
  }
  if (sharedAudio) {
    sharedAudio.onended = null;
    sharedAudio.onerror = null;
    sharedAudio.pause();
    sharedAudio.volume = 1;
    sharedAudio.muted = false;
    if (clearSrc) {
      sharedAudio.removeAttribute('src');
    }
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

export function unlockSharedPrayerAudio(): void {
  if (typeof window === 'undefined' || isUnlocked) return;
  try {
    const audio = getSharedPrayerAudio();
    audio.muted = false;
    audio.volume = 1;
    audio.src = SILENT_WAV_URI;
    const promise = audio.play();
    isUnlocked = true;
    if (promise && typeof promise.then === 'function') {
      promise
        .then(() => {
          if (audio.src === SILENT_WAV_URI) {
            audio.pause();
            audio.currentTime = 0;
          }
          audio.volume = 1;
          audio.muted = false;
        })
        .catch(() => {
          isUnlocked = false;
          audio.volume = 1;
          audio.muted = false;
        });
    }
  } catch {
    // ignore
  }
}

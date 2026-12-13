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

export function stopSharedPrayerAudio(): void {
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
    sharedAudio.pause();
    sharedAudio.onended = null;
    sharedAudio.onerror = null;
    sharedAudio.removeAttribute('src');
    sharedAudio.load();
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
    audio.src = SILENT_WAV_URI;
    audio.volume = 0.01;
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
        })
        .catch(() => {
          isUnlocked = false;
          audio.volume = 1;
        });
    } else {
      audio.volume = 1;
    }
  } catch {
    // ignore
  }
}

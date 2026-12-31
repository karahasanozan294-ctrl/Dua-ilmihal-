import {
  Capacitor,
  PluginListenerHandle,
  registerPlugin,
} from '@capacitor/core';
import { DailyPrayerSchedule, NotificationSettings } from '../types/prayer';

export type NotificationPermissionState =
  | 'granted'
  | 'denied'
  | 'default'
  | 'unsupported';

interface MihrabNativePlugin {
  getPermissionStatus(): Promise<{ state: NotificationPermissionState }>;
  requestPermission(): Promise<{ state: NotificationPermissionState }>;
  syncPrayerSchedule(options: {
    persistentEnabled: boolean;
    alertsEnabled: boolean;
    watchAlertsEnabled: boolean;
    soundEnabled: boolean;
    leadMinutes: number;
    locationName: string;
    dateLabel: string;
    hijriLabel: string;
    prayersJson: string;
    enabledPrayersJson: string;
  }): Promise<{ applied: boolean; permission: NotificationPermissionState }>;
  sendAlertNotification(options: {
    title: string;
    body: string;
  }): Promise<{ sent: boolean }>;
  sendWatchSummaryNotification(options: {
    title: string;
    body: string;
  }): Promise<{ sent: boolean }>;
  isWatchDevice(): Promise<{ isWatch: boolean }>;
  isPinWidgetSupported(): Promise<{ supported: boolean }>;
  requestPinWidget(options: {
    variant: 'wide' | 'compact';
  }): Promise<{ requested: boolean; reason?: string }>;
  startNativeQuranQueue(options: {
    tracksJson: string;
    startIndex: number;
    artist: string;
    album: string;
    autoContinue: boolean;
    repeatMode: string;
    repeatStartIndex: number;
    repeatEndIndex: number;
    playbackSpeed: number;
  }): Promise<{ started: boolean }>;
  controlNativeQuran(options: {
    action: 'play' | 'pause' | 'prev' | 'next' | 'stop' | 'setConfig';
    autoContinue?: boolean;
    repeatMode?: string;
    repeatStartIndex?: number;
    repeatEndIndex?: number;
    playbackSpeed?: number;
  }): Promise<{ ok: boolean }>;
  downloadQuranSurahAudio(options: {
    reciterId: string;
    surahNumber: number;
    tracksJson: string;
  }): Promise<{
    completed: boolean;
    cancelled: boolean;
    completedTracks: number;
    totalTracks: number;
    failedTracks: number;
  }>;
  cancelQuranAudioDownload(): Promise<{ cancelled: boolean }>;
  getQuranOfflineAudioStatus(options: {
    reciterId: string;
    surahAyahCountsJson: string;
  }): Promise<{
    reciterId: string;
    downloadedSurahs: number[];
    partialSurahs: number[];
    surahTrackCounts: Record<string, number>;
    totalTracks: number;
    reciterBytes: number;
    totalBytesAllReciters: number;
  }>;
  deleteQuranOfflineAudio(options: {
    reciterId: string;
    surahNumber?: number;
  }): Promise<{ deleted: boolean }>;
  saveFileToDownloads(options: {
    fileName: string;
    mimeType: string;
    base64Data: string;
    openAfterSave?: boolean;
  }): Promise<{
    saved: boolean;
    fileName: string;
    path: string;
    uri?: string;
    opened?: boolean;
  }>;
  addListener(
    eventName: 'quranPlaybackState',
    listenerFunc: (event: NativeQuranPlaybackState) => void
  ): Promise<PluginListenerHandle>;
  addListener(
    eventName: 'quranAudioDownloadProgress',
    listenerFunc: (event: NativeQuranDownloadProgress) => void
  ): Promise<PluginListenerHandle>;
}

const MihrabNativeNotifications =
  registerPlugin<MihrabNativePlugin>('MihrabNotifications');

declare global {
  interface Window {
    mihrabDesktop?: {
      isDesktop: boolean;
      platform: string;
      updateTraySummary: (summary: string) => void;
      showNotification: (title: string, body: string) => void;
      openWidgetWindow?: () => void;
      closeWidgetWindow?: () => void;
      setWidgetAlwaysOnTop?: (pinned: boolean) => void;
      focusMainWindow?: () => void;
    };
  }
}

export function isDesktopWindows(): boolean {
  try {
    return Boolean(
      typeof window !== 'undefined' && window.mihrabDesktop?.isDesktop
    );
  } catch {
    return false;
  }
}

export function openDesktopWidgetWindow(): boolean {
  try {
    if (typeof window !== 'undefined' && window.mihrabDesktop?.openWidgetWindow) {
      window.mihrabDesktop.openWidgetWindow();
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function closeDesktopWidgetWindow(): void {
  try {
    window.mihrabDesktop?.closeWidgetWindow?.();
  } catch {
    // Ignore bridge errors
  }
}

export function setDesktopWidgetAlwaysOnTop(pinned: boolean): void {
  try {
    window.mihrabDesktop?.setWidgetAlwaysOnTop?.(pinned);
  } catch {
    // Ignore bridge errors
  }
}

export function focusDesktopMainWindow(): void {
  try {
    window.mihrabDesktop?.focusMainWindow?.();
  } catch {
    // Ignore bridge errors
  }
}

export async function isAndroidPinWidgetSupported(): Promise<boolean> {
  if (!isNativeAndroid()) return false;
  try {
    const res = await MihrabNativeNotifications.isPinWidgetSupported();
    return Boolean(res?.supported);
  } catch {
    return false;
  }
}

export async function requestPinAndroidWidget(
  variant: 'wide' | 'compact'
): Promise<{ requested: boolean; reason?: string }> {
  if (!isNativeAndroid()) {
    return { requested: false, reason: 'not_android' };
  }
  try {
    return await MihrabNativeNotifications.requestPinWidget({ variant });
  } catch {
    return { requested: false, reason: 'bridge_error' };
  }
}

export function updateWindowsTraySummary(summary: string): void {
  try {
    if (typeof window !== 'undefined' && window.mihrabDesktop?.isDesktop) {
      window.mihrabDesktop.updateTraySummary(summary);
    }
  } catch {
    // Ignore bridge errors
  }
}

export interface NativeQuranQueueTrack {
  id: string;
  title: string;
  url: string;
  cacheKey?: string;
}

export interface NativeQuranQueueOptions {
  tracks: NativeQuranQueueTrack[];
  startIndex: number;
  artist: string;
  album?: string;
  autoContinue: boolean;
  repeatMode: string;
  repeatStartIndex: number;
  repeatEndIndex: number;
  playbackSpeed: number;
}

export interface NativeQuranPlaybackState {
  active: boolean;
  targetId: string | null;
  isPlaying: boolean;
  isBuffering: boolean;
  currentTimeSec: number;
  durationSec: number;
  repeatIteration: number;
  isOfflineSource?: boolean;
  error?: string;
}

export interface NativeQuranDownloadProgress {
  reciterId: string;
  surahNumber: number;
  completedTracks: number;
  totalTracks: number;
}

export async function startNativeQuranQueue(
  options: NativeQuranQueueOptions
): Promise<boolean> {
  if (!isNativeAndroid()) return false;
  try {
    const res = await MihrabNativeNotifications.startNativeQuranQueue({
      tracksJson: JSON.stringify(options.tracks),
      startIndex: options.startIndex,
      artist: options.artist,
      album: options.album ?? "Namaz Vakitleri Ve Kuran'ı Kerim Uygulaması",
      autoContinue: options.autoContinue,
      repeatMode: options.repeatMode,
      repeatStartIndex: options.repeatStartIndex,
      repeatEndIndex: options.repeatEndIndex,
      playbackSpeed: options.playbackSpeed,
    });
    return Boolean(res?.started);
  } catch {
    return false;
  }
}

export function controlNativeQuran(
  action: 'play' | 'pause' | 'prev' | 'next' | 'stop'
): void {
  if (!isNativeAndroid()) return;
  try {
    MihrabNativeNotifications.controlNativeQuran({ action }).catch(
      () => undefined
    );
  } catch {
    // Ignore native bridge errors
  }
}

export function updateNativeQuranConfig(config: {
  autoContinue: boolean;
  repeatMode: string;
  repeatStartIndex: number;
  repeatEndIndex: number;
  playbackSpeed: number;
}): void {
  if (!isNativeAndroid()) return;
  try {
    MihrabNativeNotifications.controlNativeQuran({
      action: 'setConfig',
      ...config,
    }).catch(() => undefined);
  } catch {
    // Ignore native bridge errors
  }
}

export function stopNativeQuranPlayback(): void {
  controlNativeQuran('stop');
}

export function subscribeNativeQuranPlaybackState(
  handler: (state: NativeQuranPlaybackState) => void
): () => void {
  if (!isNativeAndroid()) {
    return () => {};
  }

  let disposed = false;
  let handle: PluginListenerHandle | null = null;

  try {
    MihrabNativeNotifications.addListener('quranPlaybackState', (event) => {
      if (event) {
        handler(event);
      }
    })
      .then((listenerHandle) => {
        if (disposed) {
          listenerHandle.remove().catch(() => undefined);
        } else {
          handle = listenerHandle;
        }
      })
      .catch(() => undefined);
  } catch {
    // Ignore bridge listener errors
  }

  return () => {
    disposed = true;
    if (handle) {
      handle.remove().catch(() => undefined);
      handle = null;
    }
  };
}

export async function downloadNativeQuranSurahAudio(options: {
  reciterId: string;
  surahNumber: number;
  tracks: { cacheKey: string; url: string }[];
}): Promise<{
  completed: boolean;
  cancelled: boolean;
  completedTracks: number;
  totalTracks: number;
  failedTracks: number;
}> {
  if (!isNativeAndroid()) {
    return {
      completed: false,
      cancelled: false,
      completedTracks: 0,
      totalTracks: options.tracks.length,
      failedTracks: options.tracks.length,
    };
  }
  return MihrabNativeNotifications.downloadQuranSurahAudio({
    reciterId: options.reciterId,
    surahNumber: options.surahNumber,
    tracksJson: JSON.stringify(options.tracks),
  });
}

export async function cancelNativeQuranAudioDownload(): Promise<void> {
  if (!isNativeAndroid()) return;
  try {
    await MihrabNativeNotifications.cancelQuranAudioDownload();
  } catch {
    // Ignore native cancel errors
  }
}

export function subscribeNativeQuranDownloadProgress(
  handler: (event: NativeQuranDownloadProgress) => void
): () => void {
  if (!isNativeAndroid()) return () => {};
  let disposed = false;
  let handle: PluginListenerHandle | null = null;

  try {
    MihrabNativeNotifications.addListener(
      'quranAudioDownloadProgress',
      (event) => {
        if (event) handler(event);
      }
    )
      .then((listenerHandle) => {
        if (disposed) {
          listenerHandle.remove().catch(() => undefined);
        } else {
          handle = listenerHandle;
        }
      })
      .catch(() => undefined);
  } catch {
    // Ignore bridge listener errors
  }

  return () => {
    disposed = true;
    if (handle) {
      handle.remove().catch(() => undefined);
      handle = null;
    }
  };
}

export async function getNativeQuranOfflineAudioStatus(
  reciterId: string,
  surahAyahCounts: number[]
): Promise<{
  downloadedSurahs: number[];
  partialSurahs: number[];
  surahTrackCounts: Record<number, number>;
  totalTracks: number;
  reciterBytes: number;
  totalBytesAllReciters: number;
}> {
  if (!isNativeAndroid()) {
    return {
      downloadedSurahs: [],
      partialSurahs: [],
      surahTrackCounts: {},
      totalTracks: 0,
      reciterBytes: 0,
      totalBytesAllReciters: 0,
    };
  }
  const res = await MihrabNativeNotifications.getQuranOfflineAudioStatus({
    reciterId,
    surahAyahCountsJson: JSON.stringify(surahAyahCounts),
  });
  const numericCounts: Record<number, number> = {};
  if (res.surahTrackCounts) {
    for (const [k, v] of Object.entries(res.surahTrackCounts)) {
      const n = Number(k);
      if (Number.isFinite(n)) numericCounts[n] = Number(v) || 0;
    }
  }
  return {
    downloadedSurahs: Array.isArray(res.downloadedSurahs)
      ? res.downloadedSurahs
      : [],
    partialSurahs: Array.isArray(res.partialSurahs) ? res.partialSurahs : [],
    surahTrackCounts: numericCounts,
    totalTracks: Number(res.totalTracks) || 0,
    reciterBytes: Number(res.reciterBytes) || 0,
    totalBytesAllReciters: Number(res.totalBytesAllReciters) || 0,
  };
}

export async function deleteNativeQuranOfflineAudio(
  reciterId: string,
  surahNumber?: number
): Promise<boolean> {
  if (!isNativeAndroid()) return false;
  try {
    const res = await MihrabNativeNotifications.deleteQuranOfflineAudio({
      reciterId,
      surahNumber,
    });
    return Boolean(res?.deleted);
  } catch {
    return false;
  }
}

export async function saveNativeFileToDownloads(options: {
  fileName: string;
  mimeType: string;
  base64Data: string;
  openAfterSave?: boolean;
}): Promise<{
  saved: boolean;
  fileName: string;
  path: string;
  uri?: string;
  opened?: boolean;
}> {
  if (!isNativeAndroid()) {
    throw new Error('Native Android platform is not active.');
  }
  return MihrabNativeNotifications.saveFileToDownloads(options);
}

export function isNativeAndroid(): boolean {
  try {
    return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
  } catch {
    return false;
  }
}

export function isNativeIos(): boolean {
  try {
    return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'ios';
  } catch {
    return false;
  }
}

export function isNativeMobile(): boolean {
  return isNativeAndroid() || isNativeIos();
}

export async function isAndroidWatch(): Promise<boolean> {
  if (!isNativeAndroid()) return false;
  try {
    const res = await MihrabNativeNotifications.isWatchDevice();
    return Boolean(res?.isWatch);
  } catch {
    return false;
  }
}

export function getNotificationPermissionState(): NotificationPermissionState {
  if (isDesktopWindows()) {
    return 'granted';
  }
  if (isNativeMobile()) {
    return 'default';
  }
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function getUnifiedNotificationPermissionState(): Promise<NotificationPermissionState> {
  if (isDesktopWindows()) {
    return 'granted';
  }
  if (isNativeMobile()) {
    try {
      const res = await MihrabNativeNotifications.getPermissionStatus();
      return res.state ?? 'default';
    } catch {
      return 'default';
    }
  }
  return getNotificationPermissionState();
}

export async function requestBrowserNotificationPermission(): Promise<NotificationPermissionState> {
  if (isDesktopWindows()) {
    return 'granted';
  }
  if (isNativeMobile()) {
    try {
      const res = await MihrabNativeNotifications.requestPermission();
      return res.state ?? 'denied';
    } catch {
      return 'denied';
    }
  }
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    const result = await Notification.requestPermission();
    return result;
  } catch {
    return Notification.permission || 'denied';
  }
}

export async function syncNativeAndroidPrayerBar(params: {
  settings: NotificationSettings;
  locationName: string;
  dateLabel: string;
  hijriLabel: string;
  schedules: DailyPrayerSchedule[];
}): Promise<NotificationPermissionState | null> {
  if (!isNativeMobile()) return null;

  try {
    const flatPrayers = params.schedules.flatMap((daySchedule) => {
      const dayDateLabel = new Intl.DateTimeFormat('tr-TR', {
        day: 'numeric',
        month: 'short',
      }).format(daySchedule.date);
      const dayHijriLabel = daySchedule.hijriDate.replace(/\s*\(Hicri\)$/i, '').trim();

      return daySchedule.prayers.map((p) => ({
        key: p.key,
        label: p.label,
        time: p.formattedTime,
        epochMs: p.date.getTime(),
        dateLabel: dayDateLabel,
        hijriLabel: dayHijriLabel,
      }));
    });

    const res = await MihrabNativeNotifications.syncPrayerSchedule({
      persistentEnabled: params.settings.persistentSummary,
      alertsEnabled: params.settings.enabled,
      watchAlertsEnabled: params.settings.watchAlertsEnabled ?? true,
      soundEnabled: params.settings.soundEnabled,
      leadMinutes: params.settings.leadMinutes,
      locationName: params.locationName,
      dateLabel: params.dateLabel,
      hijriLabel: params.hijriLabel,
      prayersJson: JSON.stringify(flatPrayers),
      enabledPrayersJson: JSON.stringify(params.settings.prayers),
    });

    return res.permission;
  } catch {
    return null;
  }
}

export async function dispatchWatchSummaryNotification(
  title: string,
  body: string
): Promise<boolean> {
  if (isNativeAndroid()) {
    try {
      const res = await MihrabNativeNotifications.sendWatchSummaryNotification({
        title,
        body,
      });
      return Boolean(res?.sent);
    } catch {
      return false;
    }
  }
  return dispatchBrowserNotification(title, body, {
    tag: 'mihrab-watch-summary',
  });
}

export function dispatchBrowserNotification(
  title: string,
  body: string,
  options?: { tag?: string; silent?: boolean; renotify?: boolean }
): boolean {
  if (isDesktopWindows()) {
    window.mihrabDesktop?.showNotification(title, body);
    return true;
  }

  if (isNativeMobile()) {
    MihrabNativeNotifications.sendAlertNotification({ title, body }).catch(
      () => undefined
    );
    return true;
  }

  if (
    typeof window === 'undefined' ||
    !('Notification' in window) ||
    Notification.permission !== 'granted'
  ) {
    return false;
  }

  try {
    const notificationOptions: NotificationOptions & { renotify?: boolean } = {
      body,
      tag: options?.tag ?? 'mihrab-prayer-alert',
      silent: options?.silent ?? false,
      renotify: options?.renotify ?? true,
    };
    new Notification(title, notificationOptions);
    return true;
  } catch {
    return false;
  }
}

export function playGentleAdhanChime(): void {
  if (typeof window === 'undefined') return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    // Gentle Hijaz-inspired soft harmonic chime (D4 - F#4 - G4 - A4)
    const notes = [293.66, 369.99, 392.0, 440.0];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.28);

      gain.gain.setValueAtTime(0.0001, now + idx * 0.28);
      gain.gain.exponentialRampToValueAtTime(0.12, now + idx * 0.28 + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.28 + 1.15);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + idx * 0.28);
      osc.stop(now + idx * 0.28 + 1.2);
    });
  } catch {
    // Ignore autoplay blocks gracefully
  }
}

let sharedZikirCtx: AudioContext | null = null;

export function playZikirTapSound(isTargetReached = false): void {
  if (typeof window === 'undefined') return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return;

  try {
    if (!sharedZikirCtx) {
      sharedZikirCtx = new AudioCtx();
    }
    if (sharedZikirCtx.state === 'suspended') {
      sharedZikirCtx.resume().catch(() => {});
    }

    const now = sharedZikirCtx.currentTime;
    const osc = sharedZikirCtx.createOscillator();
    const gain = sharedZikirCtx.createGain();

    osc.type = isTargetReached ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(isTargetReached ? 660 : 520, now);
    osc.frequency.exponentialRampToValueAtTime(
      isTargetReached ? 880 : 320,
      now + (isTargetReached ? 0.18 : 0.045)
    );

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(
      isTargetReached ? 0.11 : 0.06,
      now + 0.008
    );
    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      now + (isTargetReached ? 0.28 : 0.06)
    );

    osc.connect(gain);
    gain.connect(sharedZikirCtx.destination);
    osc.start(now);
    osc.stop(now + (isTargetReached ? 0.3 : 0.07));
  } catch {
    // Ignore audio errors gracefully
  }
}

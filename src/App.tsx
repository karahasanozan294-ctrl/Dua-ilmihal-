import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Bell, X } from 'lucide-react';
import { DailyWisdomSection } from './components/DailyWisdomSection';
import {
  AppSection,
  Header,
  LibrarySubView,
} from './components/Header';
import { HistoryTodayCard } from './components/HistoryTodayCard';
import { KerahatTimesCard } from './components/KerahatTimesCard';
import { LocationModal } from './components/LocationModal';
import { PrayerOverview } from './components/PrayerOverview';
import {
  DesktopMiniWidgetView,
  FloatingMiniWidget,
  WidgetPreferences,
  WidgetTheme,
} from './components/PrayerWidgetCard';
import type { LearningStudioTab } from './components/KuranOgrenmeStudio';
import { OfflineIndicator } from './components/PWAInstallButton';
import { WatchModeView } from './components/WatchModeView';

const AboutSection = lazy(() =>
  import('./components/AboutSection').then((m) => ({ default: m.AboutSection }))
);
const DesignStudioModal = lazy(() =>
  import('./components/DesignStudioModal').then((m) => ({ default: m.DesignStudioModal }))
);
const EsmaulHusnaReader = lazy(() =>
  import('./components/EsmaulHusnaReader').then((m) => ({ default: m.EsmaulHusnaReader }))
);
const HakDiniTefsirReader = lazy(() =>
  import('./components/HakDiniTefsirReader').then((m) => ({ default: m.HakDiniTefsirReader }))
);
const IslamicDaysCalendar = lazy(() =>
  import('./components/IslamicDaysCalendar').then((m) => ({ default: m.IslamicDaysCalendar }))
);
const KuranOgrenmeStudio = lazy(() =>
  import('./components/KuranOgrenmeStudio').then((m) => ({ default: m.KuranOgrenmeStudio }))
);
const MonthlySchedule = lazy(() =>
  import('./components/MonthlySchedule').then((m) => ({ default: m.MonthlySchedule }))
);
const MuhtasarIlmihalReader = lazy(() =>
  import('./components/MuhtasarIlmihalReader').then((m) => ({ default: m.MuhtasarIlmihalReader }))
);
const NamazOgretici = lazy(() =>
  import('./components/NamazOgretici').then((m) => ({ default: m.NamazOgretici }))
);
const NotificationManager = lazy(() =>
  import('./components/NotificationManager').then((m) => ({ default: m.NotificationManager }))
);
const PdfBookReader = lazy(() =>
  import('./components/PdfBookReader').then((m) => ({ default: m.PdfBookReader }))
);
const QiblaCompass = lazy(() =>
  import('./components/QiblaCompass').then((m) => ({ default: m.QiblaCompass }))
);
const QuranReader = lazy(() =>
  import('./components/QuranReader').then((m) => ({ default: m.QuranReader }))
);
const RamuzElHadisReader = lazy(() =>
  import('./components/RamuzElHadisReader').then((m) => ({ default: m.RamuzElHadisReader }))
);
const RiyazusSalihinReader = lazy(() =>
  import('./components/RiyazusSalihinReader').then((m) => ({ default: m.RiyazusSalihinReader }))
);
const SahihaynReader = lazy(() =>
  import('./components/SahihaynReader').then((m) => ({ default: m.SahihaynReader }))
);
const WatchSupportModal = lazy(() =>
  import('./components/WatchSupportModal').then((m) => ({ default: m.WatchSupportModal }))
);
const WidgetModal = lazy(() =>
  import('./components/WidgetModal').then((m) => ({ default: m.WidgetModal }))
);
const Zikirmatik = lazy(() =>
  import('./components/Zikirmatik').then((m) => ({ default: m.Zikirmatik }))
);
import { TURKEY_PROVINCES } from './data/cities';
import { getHijriParts } from './data/islamicCalendar';
import { BUILTIN_PDF_BOOKS } from './data/pdfBooksData';
import {
  applyDesignToDocument,
  DEFAULT_DESIGN_PREFS,
  DesignPreferences,
  DesignThemeId,
  getDesignThemeById,
} from './data/themes';
import { useLanguage } from './i18n/LanguageContext';
import {
  CalculationMethodId,
  InAppNotification,
  LocationInfo,
  MadhabId,
  NotificationSettings,
  TemkinOffsets,
} from './types/prayer';
import { ZikirItem, ZikirState } from './types/zikir';
import {
  dispatchBrowserNotification,
  getNotificationPermissionState,
  getUnifiedNotificationPermissionState,
  isAndroidWatch,
  isNativeAndroid,
  isNativeIos,
  isNativeMobile,
  NotificationPermissionState,
  playGentleAdhanChime,
  playZikirTapSound,
  requestBrowserNotificationPermission,
  syncNativeAndroidPrayerBar,
  updateWindowsTraySummary,
} from './utils/notifications';
import {
  calculateDailySchedule,
  getActiveKerahatStatus,
  getNextPrayerStatus,
} from './utils/prayerCalculator';

const DEFAULT_LOCATION: LocationInfo = TURKEY_PROVINCES[0]; // İstanbul

const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
  enabled: true,
  soundEnabled: false,
  persistentSummary: true,
  watchAlertsEnabled: true,
  leadMinutes: 0,
  prayers: {
    imsak: true,
    gunes: false,
    ogle: true,
    ikindi: true,
    aksam: true,
    yatsi: true,
  },
};

const DEFAULT_WIDGET_PREFS: WidgetPreferences = {
  variant: 'wide',
  theme: 'light',
  showHijri: true,
  floatingEnabled: false,
};

const DEFAULT_TEMKIN_OFFSETS: TemkinOffsets = {
  imsak: 0,
  gunes: 0,
  ogle: 0,
  ikindi: 0,
  aksam: 0,
  yatsi: 0,
};

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const getLocalDateKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};

const DEFAULT_ZIKIR_ITEMS: ZikirItem[] = [
  {
    id: 'subhanallah',
    title: 'Sübhânallah',
    arabic: 'سُبْحَانَ ٱللَّهِ',
    meaning: 'Allah her türlü noksanlıktan münezzehtir',
    target: 33,
    count: 0,
    rounds: 0,
  },
  {
    id: 'elhamdulillah',
    title: 'Elhamdülillah',
    arabic: 'ٱلْحَمْدُ لِلَّهِ',
    meaning: 'Hamd yalnızca Allah’a mahsustur',
    target: 33,
    count: 0,
    rounds: 0,
  },
  {
    id: 'allahuekber',
    title: 'Allâhu Ekber',
    arabic: 'ٱللَّهُ أَكْبَرُ',
    meaning: 'Allah en büyüktür',
    target: 33,
    count: 0,
    rounds: 0,
  },
  {
    id: 'tevhid',
    title: 'Lâ ilâhe illallâh',
    arabic: 'لَا إِلَٰهَ إِلَّا ٱللَّهُ',
    meaning: 'Allah’tan başka ilâh yoktur',
    target: 99,
    count: 0,
    rounds: 0,
  },
  {
    id: 'istigfar',
    title: 'Estağfirullâh el-Azîm',
    arabic: 'أَسْتَغْفِرُ ٱللَّهَ ٱلْعَظِيمَ',
    meaning: 'Yüce Allah’tan bağışlanma dilerim',
    target: 100,
    count: 0,
    rounds: 0,
  },
  {
    id: 'salavat',
    title: 'Salavat-ı Şerife',
    arabic: 'ٱللَّهُمَّ صَلِّ عَلَىٰ سَيِّدِنَا مُحَمَّدٍ',
    meaning: 'Allah’ım, Efendimiz Muhammed’e salât eyle',
    target: 100,
    count: 0,
    rounds: 0,
  },
];

const DEFAULT_ZIKIR_STATE: ZikirState = {
  items: DEFAULT_ZIKIR_ITEMS,
  activeId: 'subhanallah',
  dailyTotal: 0,
  dailyDateKey: getLocalDateKey(),
  allTimeTotal: 0,
  soundEnabled: true,
  vibrationEnabled: true,
  tesbihatChainEnabled: true,
};

export default function App() {
  const { lang, bcp47, dict, t } = useLanguage();
  const [activeSection, setActiveSection] = useState<AppSection>('vakitler');
  const [librarySubView, setLibrarySubView] =
    useState<LibrarySubView>('mushaf');
  const [menuOpenTrigger, setMenuOpenTrigger] = useState(0);
  const [tefsirInitialSurah, setTefsirInitialSurah] = useState<
    number | undefined
  >(undefined);
  const [quranInitialSurah, setQuranInitialSurah] = useState<
    number | undefined
  >(undefined);
  const [learningInitialTab, setLearningInitialTab] =
    useState<LearningStudioTab>('elifba');
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [isDesignStudioOpen, setIsDesignStudioOpen] = useState(false);
  const [isWidgetModalOpen, setIsWidgetModalOpen] = useState(false);
  const [isWatchModalOpen, setIsWatchModalOpen] = useState(false);
  const [isWatchDeviceNative, setIsWatchDeviceNative] = useState(false);
  const [forceWatchMode, setForceWatchMode] = useState<boolean>(
    () =>
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('watch') === '1'
  );
  const [watchBypassed, setWatchBypassed] = useState<boolean>(() => {
    try {
      return (
        typeof window !== 'undefined' &&
        window.sessionStorage.getItem('mihrab_watch_bypass') === '1'
      );
    } catch {
      return false;
    }
  });

  const isDesktopWidgetMode =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('widget') === '1';

  const [location, setLocation] = useState<LocationInfo>(() =>
    readStorage<LocationInfo>('mihrab_location', DEFAULT_LOCATION)
  );
  const [recentLocations, setRecentLocations] = useState<LocationInfo[]>(() =>
    readStorage<LocationInfo[]>('mihrab_recents', [])
  );
  const [methodId, setMethodId] = useState<CalculationMethodId>(() =>
    readStorage<CalculationMethodId>('mihrab_method', 'Turkey')
  );
  const [madhabId, setMadhabId] = useState<MadhabId>(() =>
    readStorage<MadhabId>('mihrab_madhab', 'Shafi')
  );
  const [temkinOffsets, setTemkinOffsets] = useState<TemkinOffsets>(() =>
    readStorage<TemkinOffsets>('mihrab_temkin', DEFAULT_TEMKIN_OFFSETS)
  );
  const [designPrefs, setDesignPrefs] = useState<DesignPreferences>(() => {
    const saved = readStorage<DesignPreferences | null>('mihrab_design', null);
    if (saved && saved.themeId) {
      return { ...DEFAULT_DESIGN_PREFS, ...saved };
    }
    const legacyDark = readStorage<boolean>('mihrab_dark', false);
    return {
      ...DEFAULT_DESIGN_PREFS,
      themeId: legacyDark ? 'mescid-gece' : 'mihrab-fildisi',
    };
  });
  const lastLightThemeRef = useRef<DesignThemeId>('mihrab-fildisi');
  const lastDarkThemeRef = useRef<DesignThemeId>('mescid-gece');

  const activeDesignTheme = useMemo(
    () => getDesignThemeById(designPrefs.themeId),
    [designPrefs.themeId]
  );
  const isDark = activeDesignTheme.mode === 'dark';

  const [notificationSettings, setNotificationSettings] =
    useState<NotificationSettings>(() =>
      readStorage<NotificationSettings>(
        'mihrab_notifications',
        DEFAULT_NOTIFICATION_SETTINGS
      )
    );
  const [widgetPrefs, setWidgetPrefs] = useState<WidgetPreferences>(() =>
    readStorage<WidgetPreferences>('mihrab_widget_prefs', DEFAULT_WIDGET_PREFS)
  );

  const [permissionState, setPermissionState] =
    useState<NotificationPermissionState>(() => getNotificationPermissionState());
  const [activeToast, setActiveToast] = useState<InAppNotification | null>(null);
  const [now, setNow] = useState<Date>(() => new Date());

  const [zikirState, setZikirState] = useState<ZikirState>(() => {
    const loaded = readStorage<ZikirState>('mihrab_zikir', DEFAULT_ZIKIR_STATE);
    const todayKey = getLocalDateKey();
    if (loaded.dailyDateKey !== todayKey) {
      return { ...loaded, dailyTotal: 0, dailyDateKey: todayKey };
    }
    return loaded;
  });

  const firedAlertsRef = useRef<Set<string>>(new Set());

  // Apply and persist full design preferences & sync dark class
  useEffect(() => {
    const { theme } = applyDesignToDocument(designPrefs);
    if (theme.mode === 'dark') {
      lastDarkThemeRef.current = theme.id;
    } else {
      lastLightThemeRef.current = theme.id;
    }
    try {
      window.localStorage.setItem('mihrab_design', JSON.stringify(designPrefs));
      window.localStorage.setItem(
        'mihrab_dark',
        JSON.stringify(theme.mode === 'dark')
      );
    } catch {
      // Ignore storage errors
    }
  }, [designPrefs]);

  const handleToggleLightDark = () => {
    setDesignPrefs((prev) => {
      const current = getDesignThemeById(prev.themeId);
      const nextThemeId =
        current.mode === 'dark'
          ? lastLightThemeRef.current
          : lastDarkThemeRef.current;
      return { ...prev, themeId: nextThemeId };
    });
  };

  // Persist core user settings
  useEffect(() => {
    try {
      window.localStorage.setItem('mihrab_location', JSON.stringify(location));
      window.localStorage.setItem('mihrab_method', JSON.stringify(methodId));
      window.localStorage.setItem('mihrab_madhab', JSON.stringify(madhabId));
      window.localStorage.setItem('mihrab_temkin', JSON.stringify(temkinOffsets));
      window.localStorage.setItem(
        'mihrab_notifications',
        JSON.stringify(notificationSettings)
      );
      window.localStorage.setItem(
        'mihrab_recents',
        JSON.stringify(recentLocations)
      );
      window.localStorage.setItem('mihrab_zikir', JSON.stringify(zikirState));
      window.localStorage.setItem(
        'mihrab_widget_prefs',
        JSON.stringify(widgetPrefs)
      );
    } catch {
      // Ignore storage errors
    }
  }, [
    location,
    methodId,
    madhabId,
    temkinOffsets,
    notificationSettings,
    recentLocations,
    zikirState,
    widgetPrefs,
  ]);

  // Keep secondary Desktop Widget window synchronized with main window changes
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (!e.newValue) return;
      try {
        if (e.key === 'mihrab_location') setLocation(JSON.parse(e.newValue));
        if (e.key === 'mihrab_method') setMethodId(JSON.parse(e.newValue));
        if (e.key === 'mihrab_madhab') setMadhabId(JSON.parse(e.newValue));
        if (e.key === 'mihrab_temkin') setTemkinOffsets(JSON.parse(e.newValue));
        if (e.key === 'mihrab_design') setDesignPrefs(JSON.parse(e.newValue));
        if (e.key === 'mihrab_widget_prefs') setWidgetPrefs(JSON.parse(e.newValue));
      } catch {
        // Ignore malformed storage updates
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  // 1-second precision clock tick
  useEffect(() => {
    const interval = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const todayKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
  const localDateKey = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;

  // Automatically reset daily Zikir counter and clear stale alert keys at midnight / New Year rollover
  useEffect(() => {
    firedAlertsRef.current.clear();
    setZikirState((prev) => {
      if (prev.dailyDateKey === localDateKey) return prev;
      return {
        ...prev,
        dailyTotal: 0,
        dailyDateKey: localDateKey,
      };
    });
  }, [localDateKey]);

  const schedule = useMemo(
    () =>
      calculateDailySchedule(
        location,
        now,
        methodId,
        madhabId,
        temkinOffsets,
        lang
      ),
    [location, todayKey, methodId, madhabId, temkinOffsets, lang]
  );

  const weeklySchedules = useMemo(() => {
    const list = [schedule];
    for (let offset = 1; offset <= 6; offset++) {
      const target = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + offset,
        12,
        0,
        0
      );
      list.push(
        calculateDailySchedule(
          location,
          target,
          methodId,
          madhabId,
          temkinOffsets,
          lang
        )
      );
    }
    return list;
  }, [schedule, location, todayKey, methodId, madhabId, temkinOffsets, lang]);

  const tomorrowSchedule = weeklySchedules[1];

  const nextStatus = useMemo(
    () =>
      getNextPrayerStatus(location, now, methodId, madhabId, temkinOffsets, lang),
    [location, now, methodId, madhabId, temkinOffsets, lang]
  );

  const localizedZikirState = useMemo<ZikirState>(() => {
    const presets = dict.zikir.presets as Record<
      string,
      { title: string; meaning: string } | undefined
    >;
    return {
      ...zikirState,
      items: zikirState.items.map((item) => {
        if (item.isCustom) return item;
        const p = presets[item.id];
        if (!p) return item;
        return { ...item, title: p.title, meaning: p.meaning };
      }),
    };
  }, [zikirState, dict.zikir.presets]);

  // Sync native Android notification permission & check Wear OS watch hardware on startup
  useEffect(() => {
    let active = true;
    (async () => {
      if (isNativeAndroid()) {
        const watch = await isAndroidWatch();
        if (active && watch) {
          setIsWatchDeviceNative(true);
        }
      }

      const current = await getUnifiedNotificationPermissionState();
      if (!active) return;
      setPermissionState(current);

      if (isNativeMobile() && current === 'default') {
        const promptedKey = 'mihrab_native_perm_prompted';
        const alreadyPrompted = window.localStorage.getItem(promptedKey);
        if (!alreadyPrompted) {
          window.localStorage.setItem(promptedKey, '1');
          const nextPerm = await requestBrowserNotificationPermission();
          if (active) setPermissionState(nextPerm);
        }
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Push 7-day rolling prayer schedule to native Android notification shade / iOS local notifications
  useEffect(() => {
    if (!isNativeMobile()) return;
    const refDate = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      12,
      0,
      0
    );
    const hijri = getHijriParts(refDate, lang);
    const hijriLabel = `${hijri.day} ${hijri.monthName} ${hijri.year}`;
    const dateLabel = new Intl.DateTimeFormat(bcp47, {
      day: 'numeric',
      month: 'short',
    }).format(refDate);

    syncNativeAndroidPrayerBar({
      settings: notificationSettings,
      locationName: location.name,
      dateLabel,
      hijriLabel,
      schedules: weeklySchedules,
    });
  }, [
    location,
    weeklySchedules,
    notificationSettings,
    permissionState,
    todayKey,
    lang,
    bcp47,
  ]);

  // Reflect next prayer countdown & active Kerahat status in browser tab title and Windows tray tooltip
  useEffect(() => {
    const kStatus = getActiveKerahatStatus(schedule, now);
    const kerahatSuffix = kStatus.activeWindow
      ? ` · ${dict.prayer.kerahatTimesLabel} (${kStatus.remainingMinutes} ${dict.prayer.kerahatMinutesShort})`
      : '';
    const appTitle = dict.app.name;
    const label = `${nextStatus.nextPrayer.label} ${nextStatus.nextPrayer.formattedTime} (${nextStatus.countdownFormatted})${kerahatSuffix} · ${appTitle}`;
    document.title = label;
    updateWindowsTraySummary(
      `${appTitle} · ${location.name} · ${nextStatus.nextPrayer.label} ${nextStatus.nextPrayer.formattedTime} (${nextStatus.countdownFormatted})${kerahatSuffix}`
    );
  }, [nextStatus, schedule, now, location.name, dict]);

  // Check and dispatch scheduled prayer notifications
  useEffect(() => {
    if (!notificationSettings.enabled) return;

    const nowMs = now.getTime();
    const leadMs = notificationSettings.leadMinutes * 60 * 1000;

    for (const prayer of schedule.prayers) {
      if (!notificationSettings.prayers[prayer.key]) continue;

      const triggerMs = prayer.date.getTime() - leadMs;
      const diffMs = nowMs - triggerMs;

      if (diffMs >= 0 && diffMs < 5000) {
        const alertKey = `${location.id}-${prayer.key}-${prayer.date.toDateString()}-${notificationSettings.leadMinutes}`;
        if (firedAlertsRef.current.has(alertKey)) continue;
        firedAlertsRef.current.add(alertKey);

        const title =
          notificationSettings.leadMinutes > 0
            ? t('notifications.alertBeforeTitle', {
                prayer: prayer.label,
                min: notificationSettings.leadMinutes,
              })
            : t('notifications.alertExactTitle', { prayer: prayer.label });

        const body = t('notifications.alertBody', {
          location: location.name,
          prayer: prayer.label,
          time: prayer.formattedTime,
        });

        dispatchBrowserNotification(title, body, {
          tag: `mihrab-${prayer.key}`,
        });

        if (notificationSettings.soundEnabled) {
          playGentleAdhanChime();
        }

        setActiveToast({
          id: alertKey,
          title,
          body,
          timestamp: prayer.formattedTime,
          prayerKey: prayer.key,
        });
      }
    }
  }, [now, schedule, location, notificationSettings, t]);

  const handleSelectLocation = (nextLoc: LocationInfo) => {
    setLocation(nextLoc);
    setRecentLocations((prev) => {
      const filtered = prev.filter((item) => item.id !== nextLoc.id);
      return [nextLoc, ...filtered].slice(0, 6);
    });
  };

  const handleRequestPermission = async () => {
    const result = await requestBrowserNotificationPermission();
    setPermissionState(result);
    if (result === 'granted') {
      if (!isNativeMobile()) {
        dispatchBrowserNotification(
          dict.notifications.permBrowserGranted,
          `${location.name} · ${dict.notifications.enableAlertsSub}`,
          { tag: 'mihrab-welcome' }
        );
      }
    }
  };

  const handleSendTestNotification = async () => {
    let currentPerm = await getUnifiedNotificationPermissionState();
    if (currentPerm === 'default') {
      currentPerm = await requestBrowserNotificationPermission();
      setPermissionState(currentPerm);
    }

    const title = t('notifications.testTitle', {
      prayer: nextStatus.nextPrayer.label,
    });
    const body = t('notifications.testBody', {
      location: location.name,
      prayer: nextStatus.nextPrayer.label,
      time: nextStatus.nextPrayer.formattedTime,
      countdown: nextStatus.countdownFormatted,
    });

    dispatchBrowserNotification(title, body, { tag: 'mihrab-test' });
    if (notificationSettings.soundEnabled) {
      playGentleAdhanChime();
    }

    setActiveToast({
      id: `test-${Date.now()}`,
      title,
      body,
      timestamp: nextStatus.nextPrayer.formattedTime,
    });
  };

  const handleSendSummaryNotification = async () => {
    let currentPerm = await getUnifiedNotificationPermissionState();
    if (currentPerm === 'default') {
      currentPerm = await requestBrowserNotificationPermission();
      setPermissionState(currentPerm);
    }

    const nextSettings = notificationSettings.persistentSummary
      ? notificationSettings
      : { ...notificationSettings, persistentSummary: true };

    if (!notificationSettings.persistentSummary) {
      setNotificationSettings(nextSettings);
    }

    if (isNativeMobile()) {
      const refDate = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate(),
        12,
        0,
        0
      );
      const hijri = getHijriParts(refDate, lang);
      await syncNativeAndroidPrayerBar({
        settings: nextSettings,
        locationName: location.name,
        dateLabel: new Intl.DateTimeFormat(bcp47, {
          day: 'numeric',
          month: 'short',
        }).format(refDate),
        hijriLabel: `${hijri.day} ${hijri.monthName} ${hijri.year}`,
        schedules: weeklySchedules,
      });
    }

    const summaryLine = schedule.prayers
      .map((p) => `${p.label} ${p.formattedTime}`)
      .join(' · ');

    const title = t('notifications.summaryTitle', { location: location.name });
    const body = `${t('notifications.summaryBody', {
      prayer: nextStatus.nextPrayer.label,
      countdown: nextStatus.countdownFormatted,
    })} — ${summaryLine}`;

    if (isNativeIos()) {
      dispatchBrowserNotification(title, body, {
        tag: 'mihrab-live-summary',
        silent: true,
      });
    } else if (!isNativeAndroid()) {
      dispatchBrowserNotification(title, body, {
        tag: 'mihrab-live-summary',
        silent: true,
      });
    }

    setActiveToast({
      id: `summary-${Date.now()}`,
      title,
      body,
      timestamp: nextStatus.nextPrayer.formattedTime,
    });
  };

  const handleZikirIncrement = () => {
    const todayKey = getLocalDateKey();
    setZikirState((prev) => {
      const currentDaily = prev.dailyDateKey === todayKey ? prev.dailyTotal : 0;
      const activeIdx = prev.items.findIndex((i) => i.id === prev.activeId);
      const item = prev.items[activeIdx] ?? prev.items[0];
      const nextCount = item.count + 1;
      const reachedTarget = nextCount >= item.target;

      if (prev.soundEnabled) {
        playZikirTapSound(reachedTarget);
      }
      if (
        reachedTarget &&
        prev.vibrationEnabled &&
        typeof navigator !== 'undefined' &&
        'vibrate' in navigator
      ) {
        try {
          navigator.vibrate([25, 40, 25]);
        } catch {
          // Ignore vibration restriction
        }
      }

      const chainOrder = ['subhanallah', 'elhamdulillah', 'allahuekber'];
      const chainIndex = chainOrder.indexOf(item.id);
      const shouldChainAdvance =
        prev.tesbihatChainEnabled && reachedTarget && chainIndex !== -1;

      const updatedItems = prev.items.map((entry) => {
        if (entry.id !== item.id) return entry;
        if (reachedTarget) {
          return {
            ...entry,
            count: shouldChainAdvance ? 0 : nextCount,
            rounds: entry.rounds + 1,
          };
        }
        return { ...entry, count: nextCount };
      });

      const nextActiveId = shouldChainAdvance
        ? chainOrder[(chainIndex + 1) % chainOrder.length]
        : item.id;

      return {
        ...prev,
        items: updatedItems,
        activeId: nextActiveId,
        dailyTotal: currentDaily + 1,
        dailyDateKey: todayKey,
        allTimeTotal: prev.allTimeTotal + 1,
      };
    });
  };

  const handleZikirDecrement = () => {
    setZikirState((prev) => {
      const item = prev.items.find((i) => i.id === prev.activeId);
      if (!item || item.count <= 0) return prev;
      return {
        ...prev,
        items: prev.items.map((i) =>
          i.id === prev.activeId ? { ...i, count: Math.max(0, i.count - 1) } : i
        ),
        dailyTotal: Math.max(0, prev.dailyTotal - 1),
        allTimeTotal: Math.max(0, prev.allTimeTotal - 1),
      };
    });
  };

  const handleZikirResetCurrent = () => {
    setZikirState((prev) => ({
      ...prev,
      items: prev.items.map((i) =>
        i.id === prev.activeId ? { ...i, count: 0 } : i
      ),
    }));
  };

  const handleZikirSelect = (id: string) => {
    setZikirState((prev) => ({ ...prev, activeId: id }));
  };

  const handleAddCustomZikir = (title: string, target: number) => {
    const id = `custom-${Date.now()}`;
    const newItem: ZikirItem = {
      id,
      title,
      target,
      count: 0,
      rounds: 0,
      isCustom: true,
    };
    setZikirState((prev) => ({
      ...prev,
      items: [newItem, ...prev.items],
      activeId: id,
    }));
  };

  const handleDeleteCustomZikir = (id: string) => {
    setZikirState((prev) => {
      const remaining = prev.items.filter((i) => i.id !== id);
      const nextActive =
        prev.activeId === id ? remaining[0]?.id ?? 'subhanallah' : prev.activeId;
      return {
        ...prev,
        items: remaining,
        activeId: nextActive,
      };
    });
  };

  const handleToggleZikirSetting = (
    key: 'soundEnabled' | 'vibrationEnabled' | 'tesbihatChainEnabled'
  ) => {
    setZikirState((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSendEsmaToZikirmatik = (
    title: string,
    arabic: string,
    target: number
  ) => {
    setZikirState((prev) => {
      const existing = prev.items.find((i) => i.title === title);
      if (existing) {
        return { ...prev, activeId: existing.id };
      }
      const id = `esma-${Date.now()}`;
      const newItem: ZikirItem = {
        id,
        title,
        arabic,
        meaning: dict.libraryTabs.esma,
        target,
        count: 0,
        rounds: 0,
        isCustom: true,
      };
      return {
        ...prev,
        items: [newItem, ...prev.items],
        activeId: id,
      };
    });
    setActiveSection('zikirmatik');
  };

  if (isDesktopWidgetMode) {
    const cycleTheme = () => {
      const order: WidgetTheme[] = ['light', 'emerald', 'dark'];
      const next = order[(order.indexOf(widgetPrefs.theme) + 1) % order.length];
      setWidgetPrefs((prev) => ({ ...prev, theme: next }));
    };

    return (
      <DesktopMiniWidgetView
        location={location}
        schedule={schedule}
        nextStatus={nextStatus}
        theme={widgetPrefs.theme}
        showHijri={widgetPrefs.showHijri}
        now={now}
        onCycleTheme={cycleTheme}
      />
    );
  }

  const isTinyWatchViewport =
    typeof window !== 'undefined' &&
    window.innerWidth <= 340 &&
    window.innerHeight <= 380;

  const isWatchModeActive =
    forceWatchMode ||
    isWatchDeviceNative ||
    (isTinyWatchViewport && !watchBypassed);

  if (isWatchModeActive) {
    return (
      <>
        <WatchModeView
          location={location}
          now={now}
          schedule={schedule}
          nextStatus={nextStatus}
          zikirState={localizedZikirState}
          onZikirIncrement={handleZikirIncrement}
          onZikirDecrement={handleZikirDecrement}
          onZikirResetCurrent={handleZikirResetCurrent}
          onZikirSelect={handleZikirSelect}
          methodId={methodId}
          onChangeMethod={setMethodId}
          madhabId={madhabId}
          onChangeMadhab={setMadhabId}
          temkinOffsets={temkinOffsets}
          onChangeTemkinOffsets={setTemkinOffsets}
          onOpenLocationModal={() => setIsLocationModalOpen(true)}
          onExitWatchMode={
            isWatchDeviceNative
              ? undefined
              : () => {
                  setForceWatchMode(false);
                  setWatchBypassed(true);
                  try {
                    window.sessionStorage.setItem('mihrab_watch_bypass', '1');
                  } catch {
                    // Ignore session storage errors
                  }
                }
          }
        />
        <LocationModal
          isOpen={isLocationModalOpen}
          onClose={() => setIsLocationModalOpen(false)}
          currentLocation={location}
          recentLocations={recentLocations}
          onSelectLocation={handleSelectLocation}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col theme-canvas-bg text-ink">
      <Header
        activeSection={activeSection}
        activeLibrarySubView={librarySubView}
        onSelectSection={setActiveSection}
        onSelectLibraryView={setLibrarySubView}
        location={location}
        nextPrayerSummary={`${nextStatus.nextPrayer.label} ${nextStatus.nextPrayer.formattedTime} (${nextStatus.countdownFormatted})`}
        dailyZikirTotal={zikirState.dailyTotal}
        isDark={isDark}
        onToggleTheme={handleToggleLightDark}
        designThemeName={activeDesignTheme.name}
        onOpenDesignStudio={() => setIsDesignStudioOpen(true)}
        onOpenLocationModal={() => setIsLocationModalOpen(true)}
        onOpenWidgetModal={() => setIsWidgetModalOpen(true)}
        onOpenWatchModal={() => setIsWatchModalOpen(true)}
        menuOpenTrigger={menuOpenTrigger}
      />

      {/* Persistent In-App Prayer Notification Strip */}
      {notificationSettings.persistentSummary && (
        <div className="border-b border-border-subtle bg-surface ">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-1.5 px-4 py-2 text-xs sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-ink-secondary">
              <Bell
                className="h-3.5 w-3.5 text-accent-text"
                aria-hidden="true"
              />
              <span className="font-medium text-ink">
                {location.name}:
              </span>
              <span>
                {dict.prayer.nextPrayerShort}{' '}
                <strong className="font-semibold text-accent-text">
                  {nextStatus.nextPrayer.label} (
                  <span dir="ltr">{nextStatus.nextPrayer.formattedTime}</span>)
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">
                {dict.prayer.remainingShort}{' '}
                <span dir="ltr">{nextStatus.countdownFormatted}</span>
              </span>
              {(() => {
                const kStatus = getActiveKerahatStatus(schedule, now);
                if (kStatus.activeWindow) {
                  return (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-gold-text">
                        {dict.prayer.kerahatTimesLabel}:{' '}
                        <span dir="ltr">
                          {kStatus.activeWindow.startFormatted}–
                          {kStatus.activeWindow.endFormatted}
                        </span>{' '}
                        ({kStatus.remainingMinutes}{' '}
                        {dict.prayer.kerahatMinutesShort})
                      </span>
                    </>
                  );
                }
                if (kStatus.nextWindow) {
                  return (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-gold-text">
                        {dict.prayer.kerahatTimesLabel}{' '}
                        <span dir="ltr">
                          {kStatus.nextWindow.startFormatted}–
                          {kStatus.nextWindow.endFormatted}
                        </span>
                      </span>
                    </>
                  );
                }
                return null;
              })()}
            </div>

            <div className="hidden lg:flex items-center gap-3 font-mono-tabular text-[11px] text-ink-muted">
              {schedule.prayers.map((p) => (
                <span
                  key={p.key}
                  className={
                    p.key === nextStatus.nextPrayer.key
                      ? 'font-semibold text-accent-text'
                      : ''
                  }
                >
                  {p.label} <span dir="ltr">{p.formattedTime}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main Content Container */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 pb-10 sm:px-6 sm:py-8 md:pb-12 lg:px-8">
        {isNativeMobile() &&
          permissionState !== 'granted' &&
          notificationSettings.persistentSummary && (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-accent-text/30 bg-surface px-4 py-3 text-xs ">
              <div className="flex items-center gap-2.5 text-ink-secondary">
                <Bell className="h-4 w-4 shrink-0 text-accent-text" />
                <span>{dict.notifications.permBannerText}</span>
              </div>
              <button
                type="button"
                onClick={handleRequestPermission}
                className="min-h-[38px] rounded-lg bg-accent px-3.5 py-1.5 text-xs font-medium text-on-accent hover:bg-accent-hover whitespace-nowrap"
              >
                {dict.notifications.permBannerBtn}
              </button>
            </div>
          )}

        {activeToast && (
          <div
            role="status"
            aria-live="polite"
            className="mb-6 flex items-start justify-between gap-4 rounded-xl border border-accent-text/35 bg-surface p-4 shadow-sm "
          >
            <div className="flex items-start gap-3">
              <Bell className="mt-0.5 h-4 w-4 shrink-0 text-accent-text" />
              <div>
                <div className="text-sm font-semibold text-ink">
                  {activeToast.title}
                </div>
                <p className="mt-0.5 text-xs text-ink-secondary">
                  {activeToast.body}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveToast(null)}
              aria-label={dict.app.close}
              className="rounded-lg p-1.5 text-ink-muted hover:bg-surface-muted "
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {activeSection !== 'vakitler' && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4 ">
            <button
              type="button"
              onClick={() => setActiveSection('vakitler')}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-border-strong bg-surface px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:border-accent-text hover:text-accent-text "
            >
              <ArrowLeft
                className="h-4 w-4 rtl:rotate-180"
                aria-hidden="true"
              />
              <span>{dict.app.backToPrayers}</span>
            </button>
            <h1 className="font-display text-lg font-semibold text-ink">
              {dict.sections[activeSection]}
            </h1>
          </div>
        )}

        {activeSection === 'vakitler' && (
          <div className="space-y-6">
            <PrayerOverview
              location={location}
              now={now}
              schedule={schedule}
              nextStatus={nextStatus}
              methodId={methodId}
              onChangeMethod={setMethodId}
              madhabId={madhabId}
              onChangeMadhab={setMadhabId}
              temkinOffsets={temkinOffsets}
              onChangeTemkinOffsets={setTemkinOffsets}
              isDark={isDark}
              onToggleTheme={handleToggleLightDark}
              designThemeName={activeDesignTheme.name}
              designSwatches={{
                canvas: activeDesignTheme.palette.canvas,
                accent: activeDesignTheme.palette.accent,
                gold: activeDesignTheme.palette.gold,
              }}
              onOpenDesignStudio={() => setIsDesignStudioOpen(true)}
              onOpenQibla={() => setActiveSection('kible')}
              onOpenLocationModal={() => setIsLocationModalOpen(true)}
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-6">
                <DailyWisdomSection
                  now={now}
                  hadithOnly
                  onOpenRiyaz={() => {
                    setLibrarySubView('riyaz');
                    setActiveSection('kuran');
                  }}
                  onOpenRamuz={() => {
                    setLibrarySubView('ramuz');
                    setActiveSection('kuran');
                  }}
                  onOpenSahihayn={() => {
                    setLibrarySubView('sahihayn');
                    setActiveSection('kuran');
                  }}
                />
              </div>
              <div className="lg:col-span-6">
                <KerahatTimesCard schedule={schedule} now={now} />
              </div>
            </div>

            <HistoryTodayCard now={now} />
          </div>
        )}

        <Suspense
          fallback={
            <div
              role="status"
              className="flex min-h-[240px] items-center justify-center rounded-2xl border border-border-subtle bg-surface p-8 text-sm text-ink-muted"
            >
              Yükleniyor...
            </div>
          }
        >
        {activeSection === 'zikirmatik' && (
          <Zikirmatik
            state={localizedZikirState}
            onIncrement={handleZikirIncrement}
            onDecrement={handleZikirDecrement}
            onResetCurrent={handleZikirResetCurrent}
            onSelectZikir={handleZikirSelect}
            onAddCustomZikir={handleAddCustomZikir}
            onDeleteCustomZikir={handleDeleteCustomZikir}
            onToggleSetting={handleToggleZikirSetting}
          />
        )}

        {activeSection === 'imsakiye' && (
          <MonthlySchedule
            now={now}
            location={location}
            methodId={methodId}
            madhabId={madhabId}
            temkinOffsets={temkinOffsets}
          />
        )}

        {activeSection === 'kible' && (
          <QiblaCompass
            location={location}
            schedule={schedule}
            onOpenLocationModal={() => setIsLocationModalOpen(true)}
          />
        )}

        {activeSection === 'kuran' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label={dict.sections.kuran}
                className="inline-flex flex-wrap rounded-lg bg-surface-muted p-1 "
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={librarySubView === 'mushaf'}
                  onClick={() => setLibrarySubView('mushaf')}
                  className={`min-h-[40px] rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    librarySubView === 'mushaf'
                      ? 'bg-surface-elevated text-ink shadow-xs '
                      : 'text-ink-secondary hover:text-ink '
                  }`}
                >
                  {dict.libraryTabs.mushaf}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={librarySubView === 'elifba'}
                  onClick={() => setLibrarySubView('elifba')}
                  className={`min-h-[40px] rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    librarySubView === 'elifba'
                      ? 'bg-surface-elevated text-ink shadow-xs '
                      : 'text-ink-secondary hover:text-ink '
                  }`}
                >
                  {dict.libraryTabs.elifba}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={librarySubView === 'tefsir'}
                  onClick={() => setLibrarySubView('tefsir')}
                  className={`min-h-[40px] rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    librarySubView === 'tefsir'
                      ? 'bg-surface-elevated text-ink shadow-xs '
                      : 'text-ink-secondary hover:text-ink '
                  }`}
                >
                  {dict.libraryTabs.tefsir}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={librarySubView === 'riyaz'}
                  onClick={() => setLibrarySubView('riyaz')}
                  className={`min-h-[40px] rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    librarySubView === 'riyaz'
                      ? 'bg-surface-elevated text-ink shadow-xs '
                      : 'text-ink-secondary hover:text-ink '
                  }`}
                >
                  {dict.libraryTabs.riyaz}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={librarySubView === 'ramuz'}
                  onClick={() => setLibrarySubView('ramuz')}
                  className={`min-h-[40px] rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    librarySubView === 'ramuz'
                      ? 'bg-surface-elevated text-ink shadow-xs '
                      : 'text-ink-secondary hover:text-ink '
                  }`}
                >
                  {dict.libraryTabs.ramuz}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={librarySubView === 'sahihayn'}
                  onClick={() => setLibrarySubView('sahihayn')}
                  className={`min-h-[40px] rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    librarySubView === 'sahihayn'
                      ? 'bg-surface-elevated text-ink shadow-xs '
                      : 'text-ink-secondary hover:text-ink '
                  }`}
                >
                  {dict.libraryTabs.sahihayn}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={librarySubView === 'ilmihal'}
                  onClick={() => setLibrarySubView('ilmihal')}
                  className={`min-h-[40px] rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    librarySubView === 'ilmihal'
                      ? 'bg-surface-elevated text-ink shadow-xs '
                      : 'text-ink-secondary hover:text-ink '
                  }`}
                >
                  {dict.libraryTabs.ilmihal}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={librarySubView === 'esma'}
                  onClick={() => setLibrarySubView('esma')}
                  className={`min-h-[40px] rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    librarySubView === 'esma'
                      ? 'bg-surface-elevated text-ink shadow-xs '
                      : 'text-ink-secondary hover:text-ink '
                  }`}
                >
                  {dict.libraryTabs.esma}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={librarySubView === 'pdf'}
                  onClick={() => setLibrarySubView('pdf')}
                  className={`min-h-[40px] rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    librarySubView === 'pdf'
                      ? 'bg-surface-elevated text-ink shadow-xs '
                      : 'text-ink-secondary hover:text-ink '
                  }`}
                >
                  {dict.libraryTabs.pdf}
                </button>
              </div>
            </div>

            {librarySubView === 'mushaf' && (
              <QuranReader
                initialSurah={quranInitialSurah}
                onOpenTefsir={(surahNum) => {
                  setTefsirInitialSurah(surahNum);
                  setLibrarySubView('tefsir');
                }}
                onOpenLearningStudio={() => {
                  setLearningInitialTab('kuran');
                  setActiveSection('kuranogren');
                }}
              />
            )}

            {librarySubView === 'elifba' && (
              <div className="space-y-6">
                <KuranOgrenmeStudio
                  initialTab="elifba"
                  onOpenOriginalPdf={() => setLibrarySubView('pdf')}
                  onOpenFullMushaf={(surahNum) => {
                    setQuranInitialSurah(surahNum);
                    setLibrarySubView('mushaf');
                  }}
                />
                <div className="theme-card rounded-2xl border border-border-subtle bg-surface p-5 sm:p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-medium text-accent-text">
                        {dict.learningStudio.embeddedBookSubtitle}
                      </div>
                      <h3 className="font-display text-xl font-semibold text-ink">
                        {dict.learningStudio.embeddedBookTitle}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setLibrarySubView('pdf')}
                      className="inline-flex min-h-[38px] items-center gap-2 rounded-xl border border-border-strong bg-surface-alt px-4 py-2 text-xs font-medium text-ink hover:border-accent-text hover:text-accent-text transition-colors whitespace-nowrap shrink-0"
                    >
                      {dict.libraryTabs.pdf}
                    </button>
                  </div>
                  <PdfBookReader
                    mode="embedded"
                    embeddedBook={
                      BUILTIN_PDF_BOOKS.find(
                        (b) => b.id === 'kuran-harf-ve-harekeleri-elifba'
                      ) ?? BUILTIN_PDF_BOOKS[0]
                    }
                  />
                </div>
              </div>
            )}

            {librarySubView === 'tefsir' && (
              <HakDiniTefsirReader initialSurah={tefsirInitialSurah} />
            )}

            {librarySubView === 'riyaz' && <RiyazusSalihinReader />}

            {librarySubView === 'ramuz' && <RamuzElHadisReader />}

            {librarySubView === 'sahihayn' && <SahihaynReader />}

            {librarySubView === 'ilmihal' && <MuhtasarIlmihalReader />}

            {librarySubView === 'esma' && (
              <EsmaulHusnaReader
                onSendToZikirmatik={handleSendEsmaToZikirmatik}
              />
            )}

            {librarySubView === 'pdf' && <PdfBookReader mode="library" />}
          </div>
        )}

        {activeSection === 'takvim' && (
          <IslamicDaysCalendar
            now={now}
            location={location}
            methodId={methodId}
            madhabId={madhabId}
            temkinOffsets={temkinOffsets}
          />
        )}

        {activeSection === 'bildirimler' && (
          <NotificationManager
            location={location}
            schedule={schedule}
            nextStatus={nextStatus}
            settings={notificationSettings}
            onUpdateSettings={setNotificationSettings}
            permissionState={permissionState}
            onRequestPermission={handleRequestPermission}
            onSendTestNotification={handleSendTestNotification}
            onSendSummaryNotification={handleSendSummaryNotification}
            onOpenWidgetModal={() => setIsWidgetModalOpen(true)}
            onOpenWatchModal={() => setIsWatchModalOpen(true)}
          />
        )}

        {activeSection === 'namazogretici' && <NamazOgretici />}

        {activeSection === 'kuranogren' && (
          <KuranOgrenmeStudio
            initialTab={learningInitialTab}
            onOpenOriginalPdf={() => {
              setLibrarySubView('pdf');
              setActiveSection('kuran');
            }}
            onOpenFullMushaf={(surahNum) => {
              setQuranInitialSurah(surahNum);
              setLibrarySubView('mushaf');
              setActiveSection('kuran');
            }}
          />
        )}

        {activeSection === 'hakkinda' && (
          <AboutSection
            version="1.0.0"
            onNavigateSection={(sec, libView) => {
              if (libView) {
                setLibrarySubView(libView);
              }
              setActiveSection(sec);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenDesignStudio={() => setIsDesignStudioOpen(true)}
            onOpenLocationModal={() => setIsLocationModalOpen(true)}
          />
        )}
        </Suspense>
      </main>

      {/* Clean Quiet Footer */}
      <footer className="border-t border-border-subtle bg-canvas py-5 text-xs text-ink-muted ">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <span>{dict.app.name}</span>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => {
                setActiveSection('hakkinda');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="font-medium text-accent-text hover:underline"
            >
              {dict.app.aboutLink}
            </button>
            <button
              type="button"
              onClick={() => setIsDesignStudioOpen(true)}
              className="font-medium text-accent-text hover:underline"
            >
              {dict.app.changeDesign} ({activeDesignTheme.name})
            </button>
            <button
              type="button"
              onClick={() => setMenuOpenTrigger((c) => c + 1)}
              className="font-medium text-accent-text hover:underline "
            >
              {dict.app.allFeaturesMenu}
            </button>
          </div>
        </div>
      </footer>

      {isDesignStudioOpen && (
        <Suspense fallback={null}>
          <DesignStudioModal
            isOpen={isDesignStudioOpen}
            onClose={() => setIsDesignStudioOpen(false)}
            preferences={designPrefs}
            onChangePreferences={setDesignPrefs}
          />
        </Suspense>
      )}

      <LocationModal
        isOpen={isLocationModalOpen}
        onClose={() => setIsLocationModalOpen(false)}
        currentLocation={location}
        recentLocations={recentLocations}
        onSelectLocation={handleSelectLocation}
      />

      {widgetPrefs.floatingEnabled && (
        <FloatingMiniWidget
          location={location}
          schedule={schedule}
          nextStatus={nextStatus}
          theme={widgetPrefs.theme}
          showHijri={widgetPrefs.showHijri}
          now={now}
          onClose={() =>
            setWidgetPrefs((prev) => ({ ...prev, floatingEnabled: false }))
          }
          onOpenWidgetModal={() => setIsWidgetModalOpen(true)}
        />
      )}

      {isWidgetModalOpen && (
        <Suspense fallback={null}>
          <WidgetModal
            isOpen={isWidgetModalOpen}
            onClose={() => setIsWidgetModalOpen(false)}
            location={location}
            schedule={schedule}
            nextStatus={nextStatus}
            preferences={widgetPrefs}
            onUpdatePreferences={setWidgetPrefs}
          />
        </Suspense>
      )}

      {isWatchModalOpen && (
        <Suspense fallback={null}>
          <WatchSupportModal
            isOpen={isWatchModalOpen}
            onClose={() => setIsWatchModalOpen(false)}
            location={location}
            now={now}
            schedule={schedule}
            nextStatus={nextStatus}
            zikirState={localizedZikirState}
            onZikirIncrement={handleZikirIncrement}
            onZikirDecrement={handleZikirDecrement}
            onZikirResetCurrent={handleZikirResetCurrent}
            onZikirSelect={handleZikirSelect}
            methodId={methodId}
            onChangeMethod={setMethodId}
            madhabId={madhabId}
            onChangeMadhab={setMadhabId}
            temkinOffsets={temkinOffsets}
            onChangeTemkinOffsets={setTemkinOffsets}
            notificationSettings={notificationSettings}
            onUpdateNotifications={setNotificationSettings}
            onOpenWatchFullscreen={() => {
              setIsWatchModalOpen(false);
              setWatchBypassed(false);
              setForceWatchMode(true);
            }}
          />
        </Suspense>
      )}

      <OfflineIndicator />
    </div>
  );
}

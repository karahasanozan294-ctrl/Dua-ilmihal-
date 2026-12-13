import {
  CalculationMethod,
  CalculationParameters,
  Coordinates,
  Madhab,
  PrayerTimes,
  Qibla,
  Rounding,
  SunnahTimes,
} from 'adhan';
import { getHijriParts } from '../data/islamicCalendar';
import { AppLanguage, getLanguageMeta } from '../i18n/languages';
import {
  CalculationMethodId,
  DailyPrayerSchedule,
  KerahatWindow,
  LocationInfo,
  MadhabId,
  PrayerKey,
  PrayerTimeEntry,
  TemkinOffsets,
} from '../types/prayer';

export const CALCULATION_METHODS: {
  id: CalculationMethodId;
  label: string;
  description: string;
}[] = [
  {
    id: 'Turkey',
    label: 'Diyanet İşleri (Türkiye)',
    description: 'T.C. Diyanet İşleri Başkanlığı resmi hesaplama yöntemi',
  },
  {
    id: 'Fazilet',
    label: 'Fazilet Takvimi (Temkinli)',
    description: 'İmsak -19°, Yatsı -17° ve geleneksel temkin payları ile hesaplama',
  },
  {
    id: 'MuslimWorldLeague',
    label: 'Dünya İslam Birliği (MWL)',
    description: 'Avrupa ve genel uluslararası standart',
  },
  {
    id: 'UmmAlQura',
    label: 'Ümmü’l-Kura (Mekke)',
    description: 'Suudi Arabistan resmi vakit hesaplaması',
  },
  {
    id: 'Egyptian',
    label: 'Mısır Genel Kurumu',
    description: 'Afrika ve Orta Doğu yaygın hesaplama yöntemi',
  },
  {
    id: 'NorthAmerica',
    label: 'ISNA (Kuzey Amerika)',
    description: 'ABD ve Kanada İslam Topluluğu standardı',
  },
  {
    id: 'Karachi',
    label: 'Karaçi İslami Bilimler',
    description: 'Güney Asya standart hesaplama yöntemi',
  },
];

const METHOD_TRANSLATIONS: Partial<
  Record<
    'en' | 'ar' | 'ru',
    Record<CalculationMethodId, { label: string; description: string }>
  >
> = {
  en: {
    Turkey: {
      label: 'Diyanet (Turkey)',
      description: 'Official Presidency of Religious Affairs (Türkiye) calculation',
    },
    Fazilet: {
      label: 'Fazilet Calendar (Precautionary)',
      description: 'Fajr -19°, Isha -17° with traditional precautionary margins',
    },
    MuslimWorldLeague: {
      label: 'Muslim World League (MWL)',
      description: 'Standard calculation used in Europe and internationally',
    },
    UmmAlQura: {
      label: 'Umm al-Qura (Makkah)',
      description: 'Official Saudi Arabian prayer time standard',
    },
    Egyptian: {
      label: 'Egyptian General Authority',
      description: 'Widely used standard in Africa and the Middle East',
    },
    NorthAmerica: {
      label: 'ISNA (North America)',
      description: 'Islamic Society of North America standard',
    },
    Karachi: {
      label: 'University of Karachi',
      description: 'Standard calculation for South Asia',
    },
  },
  ar: {
    Turkey: {
      label: 'رئاسة الشؤون الدينية (تركيا)',
      description: 'الطريقة الرسمية لرئاسة الشؤون الدينية التركية',
    },
    Fazilet: {
      label: 'تقويم فضيلت (الاحتياطي)',
      description: 'الفجر -19° والعشاء -17° مع هوامش التمكين التقليدية',
    },
    MuslimWorldLeague: {
      label: 'رابطة العالم الإسلامي',
      description: 'المعيار الدولي المعتمد في أوروبا والعالم',
    },
    UmmAlQura: {
      label: 'أم القرى (مكة المكرمة)',
      description: 'التقويم الرسمي للمملكة العربية السعودية',
    },
    Egyptian: {
      label: 'الهيئة المصرية العامة للمساحة',
      description: 'الطريقة المعتمدة في مصر وأفريقيا والشرق الأوسط',
    },
    NorthAmerica: {
      label: 'إسنا (أمريكا الشمالية)',
      description: 'معيار الجمعية الإسلامية لأمريكا الشمالية',
    },
    Karachi: {
      label: 'جامعة العلوم الإسلامية بكراتشي',
      description: 'المعيار المعتمد في جنوب آسيا',
    },
  },
  ru: {
    Turkey: {
      label: 'Диянет (Турция)',
      description: 'Официальный расчёт Управления по делам религии Турции',
    },
    Fazilet: {
      label: 'Календарь Фазилет (с запасом)',
      description: 'Фаджр -19°, Иша -17° с традиционным запасом времени',
    },
    MuslimWorldLeague: {
      label: 'Всемирная исламская лига (MWL)',
      description: 'Международный стандарт для Европы и мира',
    },
    UmmAlQura: {
      label: 'Умм аль-Кура (Мекка)',
      description: 'Официальный стандарт Саудовской Аравии',
    },
    Egyptian: {
      label: 'Египетское управление',
      description: 'Распространённый стандарт для Африки и Ближнего Востока',
    },
    NorthAmerica: {
      label: 'ISNA (Северная Америка)',
      description: 'Стандарт Исламского общества Северной Америки',
    },
    Karachi: {
      label: 'Карачи (Университет исламских наук)',
      description: 'Стандартный расчёт для Южной Азии',
    },
  },
};

export function getCalculationMethods(lang: AppLanguage = 'tr') {
  if (lang === 'tr') return CALCULATION_METHODS;
  const bucket: 'en' | 'ar' | 'ru' =
    lang === 'ar' || lang === 'ur' ? 'ar' : lang === 'ru' ? 'ru' : 'en';
  const map = METHOD_TRANSLATIONS[bucket];
  return CALCULATION_METHODS.map((m) => ({
    id: m.id,
    label: map?.[m.id]?.label ?? m.label,
    description: map?.[m.id]?.description ?? m.description,
  }));
}

export const PRAYER_LABELS: Record<
  PrayerKey,
  { label: string; arabicHint: string }
> = {
  imsak: { label: 'İmsak', arabicHint: 'Fecr-i Sâdık' },
  gunes: { label: 'Güneş', arabicHint: 'Şurûk' },
  ogle: { label: 'Öğle', arabicHint: 'Zuhr' },
  ikindi: { label: 'İkindi', arabicHint: 'Asr' },
  aksam: { label: 'Akşam', arabicHint: 'Mağrib' },
  yatsi: { label: 'Yatsı', arabicHint: 'İşâ' },
};

const PRAYER_LABELS_BY_LANG: Partial<
  Record<AppLanguage, Record<PrayerKey, { label: string; arabicHint: string }>>
> = {
  tr: PRAYER_LABELS,
  en: {
    imsak: { label: 'Fajr / Imsak', arabicHint: 'Fajr' },
    gunes: { label: 'Sunrise', arabicHint: 'Shuruq' },
    ogle: { label: 'Dhuhr', arabicHint: 'Zuhr' },
    ikindi: { label: 'Asr', arabicHint: 'Asr' },
    aksam: { label: 'Maghrib', arabicHint: 'Maghrib' },
    yatsi: { label: 'Isha', arabicHint: 'Isha' },
  },
  ar: {
    imsak: { label: 'الفجر / الإمساك', arabicHint: 'الفجر الصادق' },
    gunes: { label: 'الشروق', arabicHint: 'طلوع الشمس' },
    ogle: { label: 'الظهر', arabicHint: 'الظهر' },
    ikindi: { label: 'العصر', arabicHint: 'العصر' },
    aksam: { label: 'المغرب', arabicHint: 'الغروب' },
    yatsi: { label: 'العشاء', arabicHint: 'العشاء' },
  },
  ru: {
    imsak: { label: 'Фаджр', arabicHint: 'Рассвет' },
    gunes: { label: 'Восход', arabicHint: 'Шурук' },
    ogle: { label: 'Зухр', arabicHint: 'Полуденный' },
    ikindi: { label: 'Аср', arabicHint: 'Предвечерний' },
    aksam: { label: 'Магриб', arabicHint: 'Закат' },
    yatsi: { label: 'Иша', arabicHint: 'Ночной' },
  },
  de: {
    imsak: { label: 'Fadschr / Imsak', arabicHint: 'Fajr' },
    gunes: { label: 'Sonnenaufgang', arabicHint: 'Shuruq' },
    ogle: { label: 'Dhuhr / Mittag', arabicHint: 'Zuhr' },
    ikindi: { label: 'Asr / Nachmittag', arabicHint: 'Asr' },
    aksam: { label: 'Maghrib / Abend', arabicHint: 'Maghrib' },
    yatsi: { label: 'Ischa / Nacht', arabicHint: 'Isha' },
  },
  fr: {
    imsak: { label: 'Fajr / Imsak', arabicHint: 'Fajr' },
    gunes: { label: 'Lever du soleil', arabicHint: 'Chourouk' },
    ogle: { label: 'Dhuhr', arabicHint: 'Dhuhr' },
    ikindi: { label: 'Asr', arabicHint: 'Asr' },
    aksam: { label: 'Maghrib', arabicHint: 'Maghrib' },
    yatsi: { label: 'Isha', arabicHint: 'Icha' },
  },
  id: {
    imsak: { label: 'Subuh / Imsak', arabicHint: 'Fajr' },
    gunes: { label: 'Terbit', arabicHint: 'Syuruq' },
    ogle: { label: 'Dzuhur', arabicHint: 'Dzuhur' },
    ikindi: { label: 'Ashar', arabicHint: 'Ashar' },
    aksam: { label: 'Maghrib', arabicHint: 'Maghrib' },
    yatsi: { label: 'Isya', arabicHint: 'Isya' },
  },
  ur: {
    imsak: { label: 'فجر / سحری', arabicHint: 'فجر' },
    gunes: { label: 'طلوع آفتاب', arabicHint: 'شروق' },
    ogle: { label: 'ظہر', arabicHint: 'ظہر' },
    ikindi: { label: 'عصر', arabicHint: 'عصر' },
    aksam: { label: 'مغرب', arabicHint: 'مغرب' },
    yatsi: { label: 'عشاء', arabicHint: 'عشاء' },
  },
  az: {
    imsak: { label: 'İmsak / Sübh', arabicHint: 'Fəcr' },
    gunes: { label: 'Günəş', arabicHint: 'Şüruq' },
    ogle: { label: 'Zöhr', arabicHint: 'Zöhr' },
    ikindi: { label: 'Əsr', arabicHint: 'Əsr' },
    aksam: { label: 'Məğrib / Axşam', arabicHint: 'Məğrib' },
    yatsi: { label: 'İşa / Xüftən', arabicHint: 'İşa' },
  },
  bs: {
    imsak: { label: 'Zora / Sabah', arabicHint: 'Fedžr' },
    gunes: { label: 'Izlazak sunca', arabicHint: 'Šuruk' },
    ogle: { label: 'Podne', arabicHint: 'Zuhr' },
    ikindi: { label: 'Ikindija', arabicHint: 'Asr' },
    aksam: { label: 'Akšam', arabicHint: 'Magrib' },
    yatsi: { label: 'Jacija', arabicHint: 'Iša' },
  },
  es: {
    imsak: { label: 'Fajr / Alba', arabicHint: 'Fajr' },
    gunes: { label: 'Salida del sol', arabicHint: 'Shuruq' },
    ogle: { label: 'Dhuhr / Mediodía', arabicHint: 'Dhuhr' },
    ikindi: { label: 'Asr / Tarde', arabicHint: 'Asr' },
    aksam: { label: 'Maghrib / Ocaso', arabicHint: 'Maghrib' },
    yatsi: { label: 'Isha / Noche', arabicHint: 'Isha' },
  },
  uz: {
    imsak: { label: 'Bomdod / Saharlik', arabicHint: 'Fajr' },
    gunes: { label: 'Quyosh chiqishi', arabicHint: 'Shuruq' },
    ogle: { label: 'Peshin', arabicHint: 'Zuhr' },
    ikindi: { label: 'Asr', arabicHint: 'Asr' },
    aksam: { label: 'Shom / Iftor', arabicHint: 'Mag‘rib' },
    yatsi: { label: 'Xufton', arabicHint: 'Isho' },
  },
};

export function getPrayerLabels(
  lang: AppLanguage = 'tr'
): Record<PrayerKey, { label: string; arabicHint: string }> {
  return PRAYER_LABELS_BY_LANG[lang] ?? PRAYER_LABELS_BY_LANG.en ?? PRAYER_LABELS;
}

function getCalculationParams(
  methodId: CalculationMethodId,
  madhabId: MadhabId
): CalculationParameters {
  let params: CalculationParameters;
  switch (methodId) {
    case 'Turkey':
      params = CalculationMethod.Turkey();
      break;
    case 'Fazilet':
      params = new CalculationParameters('Other', 19, 17);
      params.rounding = Rounding.None;
      break;
    case 'MuslimWorldLeague':
      params = CalculationMethod.MuslimWorldLeague();
      break;
    case 'UmmAlQura':
      params = CalculationMethod.UmmAlQura();
      break;
    case 'Egyptian':
      params = CalculationMethod.Egyptian();
      break;
    case 'NorthAmerica':
      params = CalculationMethod.NorthAmerica();
      break;
    case 'Karachi':
      params = CalculationMethod.Karachi();
      break;
    default:
      params = CalculationMethod.Turkey();
  }
  params.madhab = madhabId === 'Hanafi' ? Madhab.Hanafi : Madhab.Shafi;
  return params;
}

export function formatTimeInZone(date: Date, timezone: string): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: timezone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(date);
  } catch {
    return new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(date);
  }
}

export function formatFullClockInZone(date: Date, timezone: string): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: timezone,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(date);
  } catch {
    return new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(date);
  }
}

export function formatGregorianDate(
  date: Date,
  timezone: string,
  lang: AppLanguage = 'tr'
): string {
  const locale = getLanguageMeta(lang).bcp47;
  try {
    return new Intl.DateTimeFormat(locale, {
      timeZone: timezone,
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  }
}

export function formatHijriDate(
  date: Date,
  timezone: string,
  lang: AppLanguage = 'tr'
): string {
  try {
    const { year, month, day } = getZoneDateComponents(date, timezone);
    const hijri = getHijriParts(new Date(year, month - 1, day, 12, 0, 0), lang);
    const suffix =
      lang === 'tr'
        ? '(Hicri)'
        : lang === 'ar' || lang === 'ur'
          ? 'هـ'
          : lang === 'ru'
            ? '(Хиджра)'
            : '(Hijri)';
    return `${hijri.day} ${hijri.monthName} ${hijri.year} ${suffix}`;
  } catch {
    return 'Hijri Calendar';
  }
}

export function getZoneDateComponents(
  date: Date,
  timezone: string
): { year: number; month: number; day: number } {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(date);

    const year = Number(parts.find((p) => p.type === 'year')?.value);
    const month = Number(parts.find((p) => p.type === 'month')?.value);
    const day = Number(parts.find((p) => p.type === 'day')?.value);
    return { year, month, day };
  } catch {
    return {
      year: date.getFullYear(),
      month: date.getMonth() + 1,
      day: date.getDate(),
    };
  }
}

export function calculateHaversineDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

export function getCompassDirectionLabel(
  angle: number,
  lang: AppLanguage = 'tr'
): string {
  const dirsByLang: Record<'tr' | 'en' | 'ar' | 'ru', string[]> = {
    tr: [
      'Kuzey',
      'Kuzeydoğu',
      'Doğu',
      'Güneydoğu',
      'Güney',
      'Güneybatı',
      'Batı',
      'Kuzeybatı',
    ],
    en: [
      'North',
      'Northeast',
      'East',
      'Southeast',
      'South',
      'Southwest',
      'West',
      'Northwest',
    ],
    ar: [
      'الشمال',
      'الشمال الشرقي',
      'الشرق',
      'الجنوب الشرقي',
      'الجنوب',
      'الجنوب الغربي',
      'الغرب',
      'الشمال الغربي',
    ],
    ru: [
      'Север',
      'Северо-восток',
      'Восток',
      'Юго-восток',
      'Юг',
      'Юго-запад',
      'Запад',
      'Северо-запад',
    ],
  };
  const bucket: 'tr' | 'en' | 'ar' | 'ru' =
    lang === 'tr'
      ? 'tr'
      : lang === 'ar' || lang === 'ur'
        ? 'ar'
        : lang === 'ru'
          ? 'ru'
          : 'en';
  const index = Math.round(((angle % 360) / 45)) % 8;
  return dirsByLang[bucket][index];
}

export function calculateDailySchedule(
  location: LocationInfo,
  targetDate: Date,
  methodId: CalculationMethodId,
  madhabId: MadhabId,
  temkinOffsets?: Partial<TemkinOffsets>,
  lang: AppLanguage = 'tr'
): DailyPrayerSchedule {
  const coords = new Coordinates(location.latitude, location.longitude);
  const params = getCalculationParams(methodId, madhabId);

  // Use local calendar date of the selected timezone so prayer times match that city's calendar day
  const { year, month, day } = getZoneDateComponents(
    targetDate,
    location.timezone
  );
  const localCalendarDate = new Date(year, month - 1, day, 12, 0, 0);

  const prayerTimes = new PrayerTimes(coords, localCalendarDate, params);
  const sunnahTimes = new SunnahTimes(prayerTimes);
  const qiblaAngle = Qibla(coords);

  const floorMin = (d: Date, addMin: number) =>
    new Date(Math.floor((d.getTime() + addMin * 60000) / 60000) * 60000);
  const ceilMin = (d: Date, addMin: number) =>
    new Date(Math.ceil((d.getTime() + addMin * 60000) / 60000) * 60000);
  const roundMin = (d: Date, addMin: number) =>
    new Date(Math.round((d.getTime() + addMin * 60000) / 60000) * 60000);

  // Also calculate Hanafi (Asr-ı Sânî) independently so both İkindi and Asr-ı Sânî are always available
  const hanafiParams = getCalculationParams(methodId, 'Hanafi');
  const hanafiPrayerTimes = new PrayerTimes(
    coords,
    localCalendarDate,
    hanafiParams
  );

  let fajrDate = prayerTimes.fajr;
  let sunriseDate = prayerTimes.sunrise;
  let dhuhrDate = prayerTimes.dhuhr;
  let asrDate = prayerTimes.asr;
  let asrSaniDate = hanafiPrayerTimes.asr;
  let maghribDate = prayerTimes.maghrib;
  let ishaDate = prayerTimes.isha;
  let sabahDate = floorMin(fajrDate, 20);
  let israkDate = floorMin(sunriseDate, 45);

  if (methodId === 'Fazilet') {
    fajrDate = floorMin(prayerTimes.fajr, -10);
    sabahDate = floorMin(fajrDate, 20);
    sunriseDate = floorMin(prayerTimes.sunrise, -8);
    israkDate = floorMin(prayerTimes.sunrise, 45);
    dhuhrDate = roundMin(prayerTimes.dhuhr, 10);
    asrSaniDate = roundMin(hanafiPrayerTimes.asr, 5);
    asrDate =
      madhabId === 'Hanafi'
        ? asrSaniDate
        : roundMin(prayerTimes.asr, 10);
    maghribDate = roundMin(prayerTimes.maghrib, 9);
    ishaDate = ceilMin(prayerTimes.isha, 10);
  }

  const applyTemkin = (key: PrayerKey, baseDate: Date) => {
    const mins = temkinOffsets?.[key] ?? 0;
    return mins ? new Date(baseDate.getTime() + mins * 60000) : baseDate;
  };

  fajrDate = applyTemkin('imsak', fajrDate);
  sunriseDate = applyTemkin('gunes', sunriseDate);
  dhuhrDate = applyTemkin('ogle', dhuhrDate);
  asrDate = applyTemkin('ikindi', asrDate);
  maghribDate = applyTemkin('aksam', maghribDate);
  ishaDate = applyTemkin('yatsi', ishaDate);
  sabahDate = floorMin(fajrDate, 20);

  const localizedPrayerLabels = getPrayerLabels(lang);
  const hanafiAsrSuffix =
    lang === 'tr'
      ? 'İkindi (A. Sânî)'
      : lang === 'ar' || lang === 'ur'
        ? `${localizedPrayerLabels.ikindi.label} (الحنفي)`
        : lang === 'ru'
          ? 'Аср (Ханафи)'
          : `${localizedPrayerLabels.ikindi.label} (Hanafi)`;

  const entries: PrayerTimeEntry[] = [
    {
      key: 'imsak',
      ...localizedPrayerLabels.imsak,
      date: fajrDate,
      formattedTime: formatTimeInZone(fajrDate, location.timezone),
    },
    {
      key: 'gunes',
      ...localizedPrayerLabels.gunes,
      date: sunriseDate,
      formattedTime: formatTimeInZone(sunriseDate, location.timezone),
    },
    {
      key: 'ogle',
      ...localizedPrayerLabels.ogle,
      date: dhuhrDate,
      formattedTime: formatTimeInZone(dhuhrDate, location.timezone),
    },
    {
      key: 'ikindi',
      label: madhabId === 'Hanafi' ? hanafiAsrSuffix : localizedPrayerLabels.ikindi.label,
      arabicHint:
        madhabId === 'Hanafi'
          ? lang === 'ar'
            ? 'العصر الثاني (الحنفي)'
            : 'Asr-ı Sânî (Hanafi)'
          : localizedPrayerLabels.ikindi.arabicHint,
      date: asrDate,
      formattedTime: formatTimeInZone(asrDate, location.timezone),
    },
    {
      key: 'aksam',
      ...localizedPrayerLabels.aksam,
      date: maghribDate,
      formattedTime: formatTimeInZone(maghribDate, location.timezone),
    },
    {
      key: 'yatsi',
      ...localizedPrayerLabels.yatsi,
      date: ishaDate,
      formattedTime: formatTimeInZone(ishaDate, location.timezone),
    },
  ];

  // Kerâhat Vakitleri (Diyanet / Hanefi fıkhına göre 3 asıl mekruh vakit)
  const israkEnd =
    israkDate.getTime() > sunriseDate.getTime()
      ? israkDate
      : floorMin(sunriseDate, 45);
  const istivaStart = floorMin(dhuhrDate, -45);
  const isfirarStart = floorMin(maghribDate, -45);

  const kerahatText =
    lang === 'tr'
      ? {
          israkLabel: 'Güneş Doğuş (İşrak)',
          israkSub: 'Güneş – İşrak',
          israkNote:
            'Güneş doğduktan sonra bir mızrak boyu (~45 dk) yükselene kadar namaz kılınmaz.',
          istivaLabel: 'Öğle Öncesi (İstivâ)',
          istivaSub: 'Zeval Öncesi',
          istivaNote:
            'Güneşin tam tepe noktasında olduğu öğle öncesi ~45 dakikalık vakittir; farz ve nafile kılınmaz.',
          isfirarLabel: 'Akşam Öncesi (İsfirâr)',
          isfirarSub: 'Gurub Öncesi',
          isfirarNote:
            'Güneşin batmaya yüz tuttuğu son ~45 dakikadır; yalnızca o günün kılınmamış ikindi farzı eda edilebilir.',
        }
      : lang === 'ar' || lang === 'ur'
        ? {
            israkLabel: 'بعد الشروق (الإشراق)',
            israkSub: 'الشروق – الإشراق',
            israkNote:
              'تُكره الصلاة عند طلوع الشمس حتى ترتفع قيد رمح (~45 دقيقة).',
            istivaLabel: 'وقت الاستواء (قبل الظهر)',
            istivaSub: 'قبل الزوال',
            istivaNote:
              'الوقت الذي تتوسط فيه الشمس كبد السماء قبل الظهر (~45 دقيقة)؛ تُكره فيه الصلاة.',
            isfirarLabel: 'اصفرار الشمس (قبل المغرب)',
            isfirarSub: 'قبل الغروب',
            isfirarNote:
              'آخر ~45 دقيقة قبل غروب الشمس؛ ولا يُصلى فيه سوى عصر اليوم نفسه لمن لم يُصلِّه.',
          }
        : lang === 'ru'
          ? {
              israkLabel: 'После восхода (Ишрак)',
              israkSub: 'Восход – Ишрак',
              israkNote:
                'В течение ~45 минут после восхода солнца совершение намаза нежелательно (макрух).',
              istivaLabel: 'Зенит (Истива)',
              istivaSub: 'До Зухра',
              istivaNote:
                'Около ~45 минут до полуденного намаза, когда солнце в зените; молитвы не совершаются.',
              isfirarLabel: 'Перед закатом (Исфирар)',
              isfirarSub: 'До Магриба',
              isfirarNote:
                'Последние ~45 минут перед закатом; можно совершить только пропущенный сегодняшний фарз Аср.',
            }
          : {
              israkLabel: 'After Sunrise (Ishraq)',
              israkSub: 'Sunrise – Ishraq',
              israkNote:
                'Prayers are disliked for ~45 minutes after sunrise until the sun rises a spear’s height.',
              istivaLabel: 'Solar Zenith (Istiwa)',
              istivaSub: 'Before Dhuhr',
              istivaNote:
                'For ~45 minutes before Dhuhr when the sun is at its zenith, neither obligatory nor voluntary prayers are offered.',
              isfirarLabel: 'Before Sunset (Isfirar)',
              isfirarSub: 'Before Maghrib',
              isfirarNote:
                'In the final ~45 minutes before sunset, only that day’s unprayed Asr obligatory prayer may be offered.',
            };

  const kerahatWindows: KerahatWindow[] = [
    {
      id: 'israk',
      label: kerahatText.israkLabel,
      subtitle: kerahatText.israkSub,
      startDate: sunriseDate,
      endDate: israkEnd,
      startFormatted: formatTimeInZone(sunriseDate, location.timezone),
      endFormatted: formatTimeInZone(israkEnd, location.timezone),
      note: kerahatText.israkNote,
    },
    {
      id: 'istiva',
      label: kerahatText.istivaLabel,
      subtitle: kerahatText.istivaSub,
      startDate: istivaStart,
      endDate: dhuhrDate,
      startFormatted: formatTimeInZone(istivaStart, location.timezone),
      endFormatted: formatTimeInZone(dhuhrDate, location.timezone),
      note: kerahatText.istivaNote,
    },
    {
      id: 'isfirar',
      label: kerahatText.isfirarLabel,
      subtitle: kerahatText.isfirarSub,
      startDate: isfirarStart,
      endDate: maghribDate,
      startFormatted: formatTimeInZone(isfirarStart, location.timezone),
      endFormatted: formatTimeInZone(maghribDate, location.timezone),
      note: kerahatText.isfirarNote,
    },
  ];

  // Kaaba coordinates: 21.4225° N, 39.8262° E
  const distanceToMeccaKm = calculateHaversineDistanceKm(
    location.latitude,
    location.longitude,
    21.4225,
    39.8262
  );

  return {
    date: localCalendarDate,
    gregorianDate: formatGregorianDate(targetDate, location.timezone, lang),
    hijriDate: formatHijriDate(targetDate, location.timezone, lang),
    prayers: entries,
    sunnah: {
      middleOfTheNight: formatTimeInZone(
        sunnahTimes.middleOfTheNight,
        location.timezone
      ),
      lastThirdOfTheNight: formatTimeInZone(
        sunnahTimes.lastThirdOfTheNight,
        location.timezone
      ),
    },
    extended: {
      sabah: formatTimeInZone(sabahDate, location.timezone),
      israk: formatTimeInZone(israkDate, location.timezone),
      asrSani: formatTimeInZone(asrSaniDate, location.timezone),
    },
    kerahatWindows,
    qiblaAngle,
    qiblaDirectionLabel: getCompassDirectionLabel(qiblaAngle, lang),
    distanceToMeccaKm,
  };
}

export interface KerahatStatus {
  activeWindow: KerahatWindow | null;
  remainingMinutes: number;
  nextWindow: KerahatWindow | null;
}

export function getActiveKerahatStatus(
  schedule: DailyPrayerSchedule,
  now: Date
): KerahatStatus {
  const nowMs = now.getTime();
  for (const w of schedule.kerahatWindows) {
    const startMs = w.startDate.getTime();
    const endMs = w.endDate.getTime();
    if (nowMs >= startMs && nowMs < endMs) {
      return {
        activeWindow: w,
        remainingMinutes: Math.max(1, Math.ceil((endMs - nowMs) / 60000)),
        nextWindow: w,
      };
    }
  }
  const nextWindow =
    schedule.kerahatWindows.find((w) => w.startDate.getTime() > nowMs) ?? null;
  return {
    activeWindow: null,
    remainingMinutes: 0,
    nextWindow,
  };
}

export interface NextPrayerStatus {
  currentPrayer: PrayerTimeEntry | null;
  nextPrayer: PrayerTimeEntry;
  remainingMs: number;
  countdownFormatted: string;
  progressPercent: number;
}

export function getNextPrayerStatus(
  location: LocationInfo,
  now: Date,
  methodId: CalculationMethodId,
  madhabId: MadhabId,
  temkinOffsets?: Partial<TemkinOffsets>,
  lang: AppLanguage = 'tr'
): NextPrayerStatus {
  const nowSecAligned = new Date(Math.floor(now.getTime() / 1000) * 1000);
  const todaySchedule = calculateDailySchedule(
    location,
    nowSecAligned,
    methodId,
    madhabId,
    temkinOffsets,
    lang
  );
  const prayers = todaySchedule.prayers;
  const nowMs = nowSecAligned.getTime();

  const nextIdx = prayers.findIndex((p) => p.date.getTime() > nowMs);

  let currentPrayer: PrayerTimeEntry | null = null;
  let nextPrayer: PrayerTimeEntry;
  let periodStartMs: number;
  let periodEndMs: number;

  if (nextIdx === -1) {
    // After Yatsı -> next prayer is tomorrow's İmsak
    const tomorrow = new Date(nowMs + 24 * 60 * 60 * 1000);
    const tomorrowSchedule = calculateDailySchedule(
      location,
      tomorrow,
      methodId,
      madhabId,
      temkinOffsets,
      lang
    );
    currentPrayer = prayers[prayers.length - 1];
    nextPrayer = tomorrowSchedule.prayers[0];
    periodStartMs = currentPrayer.date.getTime();
    periodEndMs = nextPrayer.date.getTime();
  } else if (nextIdx === 0) {
    // Before İmsak -> current period is yesterday's Yatsı
    const yesterday = new Date(nowMs - 24 * 60 * 60 * 1000);
    const yesterdaySchedule = calculateDailySchedule(
      location,
      yesterday,
      methodId,
      madhabId,
      temkinOffsets,
      lang
    );
    currentPrayer = yesterdaySchedule.prayers[yesterdaySchedule.prayers.length - 1];
    nextPrayer = prayers[0];
    periodStartMs = currentPrayer.date.getTime();
    periodEndMs = nextPrayer.date.getTime();
  } else {
    currentPrayer = prayers[nextIdx - 1];
    nextPrayer = prayers[nextIdx];
    periodStartMs = currentPrayer.date.getTime();
    periodEndMs = nextPrayer.date.getTime();
  }

  const remainingMs = Math.max(0, periodEndMs - nowMs);
  const totalSpan = Math.max(1, periodEndMs - periodStartMs);
  const elapsed = Math.max(0, nowMs - periodStartMs);
  const progressPercent = Math.min(100, Math.max(0, (elapsed / totalSpan) * 100));

  const totalSeconds = Math.floor(remainingMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (n: number) => String(n).padStart(2, '0');
  const countdownFormatted = `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;

  return {
    currentPrayer,
    nextPrayer,
    remainingMs,
    countdownFormatted,
    progressPercent,
  };
}

export function generateMonthlySchedule(
  location: LocationInfo,
  startDate: Date,
  daysCount: number,
  methodId: CalculationMethodId,
  madhabId: MadhabId,
  temkinOffsets?: Partial<TemkinOffsets>,
  lang: AppLanguage = 'tr'
): DailyPrayerSchedule[] {
  const list: DailyPrayerSchedule[] = [];
  for (let i = 0; i < daysCount; i++) {
    const d = new Date(startDate.getTime() + i * 24 * 60 * 60 * 1000);
    list.push(
      calculateDailySchedule(location, d, methodId, madhabId, temkinOffsets, lang)
    );
  }
  return list;
}

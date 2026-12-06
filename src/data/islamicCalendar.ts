import { AppLanguage, getLanguageMeta } from '../i18n/languages';

export type IslamicEventCategory = 'kandil' | 'bayram' | 'hicri';

export interface IslamicCalendarEvent {
  id: string;
  title: string;
  category: IslamicEventCategory;
  categoryLabel: string;
  hijriDateText: string;
  gregorianDate: Date;
  gregorianFormatted: string;
  daysRemaining: number;
  description: string;
  worshipGuide?: string;
}

export interface HijriParts {
  year: number;
  month: number; // 1-12
  day: number; // 1-30
  monthNameTr: string;
  monthName: string;
}

export interface HijriMonthDetail {
  month: number;
  nameTr: string;
  nameAr: string;
  badge?: string;
  summary: string;
  sunnahNotes: string;
}

export interface SunnahDayInfo {
  isFriday: boolean;
  isMondayOrThursday: boolean;
  weekdayFastingLabel: string | null;
  isAyyamAlBid: boolean;
  isAshuraWindow: boolean;
  isShawwalSixWindow: boolean;
  isDhulHijjahFirstNine: boolean;
  isFastingProhibited: boolean;
  isThreeMonths: boolean;
  isSacredMonth: boolean;
  lunarPhaseLabel: string;
  lunarIlluminationPercent: number;
  highlights: string[];
}

export const HIJRI_MONTH_NAMES_TR = [
  'Muharrem',
  'Safer',
  'Rebiülevvel',
  'Rebiülahir',
  'Cemaziyelevvel',
  'Cemaziyelahir',
  'Recep',
  'Şaban',
  'Ramazan',
  'Şevval',
  'Zilkade',
  'Zilhicce',
];

export const HIJRI_MONTH_NAMES_BY_LANG: Record<string, string[]> = {
  tr: HIJRI_MONTH_NAMES_TR,
  en: [
    'Muharram',
    'Safar',
    'Rabi al-Awwal',
    'Rabi al-Thani',
    'Jumada al-Ula',
    'Jumada al-Akhirah',
    'Rajab',
    'Shaban',
    'Ramadan',
    'Shawwal',
    'Dhul Qadah',
    'Dhul Hijjah',
  ],
  ar: [
    'محرم',
    'صفر',
    'ربيع الأول',
    'ربيع الآخر',
    'جمادى الأولى',
    'جمادى الآخرة',
    'رجب',
    'شعبان',
    'رمضان',
    'شوال',
    'ذو القعدة',
    'ذو الحجة',
  ],
  ru: [
    'Мухаррам',
    'Сафар',
    'Раби аль-Авваль',
    'Раби ас-Сани',
    'Джумада аль-Уля',
    'Джумада ас-Сани',
    'Раджаб',
    'Шабан',
    'Рамадан',
    'Шавваль',
    'Зуль-Када',
    'Зуль-Хиджа',
  ],
};

export function getLocalizedHijriMonthName(
  month: number,
  lang: AppLanguage = 'tr'
): string {
  const idx = Math.max(0, Math.min(11, month - 1));
  if (lang === 'tr' || lang === 'az') return HIJRI_MONTH_NAMES_TR[idx];
  if (lang === 'ar' || lang === 'ur') return HIJRI_MONTH_NAMES_BY_LANG.ar[idx];
  if (lang === 'ru' || lang === 'uz') {
    return lang === 'ru'
      ? HIJRI_MONTH_NAMES_BY_LANG.ru[idx]
      : HIJRI_MONTH_NAMES_BY_LANG.en[idx];
  }
  return HIJRI_MONTH_NAMES_BY_LANG.en[idx];
}

export const HIJRI_MONTH_DETAILS: HijriMonthDetail[] = [
  {
    month: 1,
    nameTr: 'Muharrem',
    nameAr: 'محرم',
    badge: 'Haram Ay',
    summary:
      'Hicri kameri yılın ilk ayı ve dört haram aydan biridir. Allah’ın ayı (Şehrullâh) olarak anılır.',
    sunnahNotes:
      '1 Muharrem Hicri yılbaşıdır. Aşure orucu (9-10 veya 10-11 Muharrem) ve Pazartesi-Perşembe sünnet oruçları tavsiye edilir.',
  },
  {
    month: 2,
    nameTr: 'Safer',
    nameAr: 'صفر',
    summary:
      'Hicri yılın ikinci ayıdır. İslam inancında aylara veya günlere uğursuzluk atfedilmez; her vakit Allah’ın rahmetiyle hayırlıdır.',
    sunnahNotes:
      'Her ayda olduğu gibi Pazartesi-Perşembe oruçları ve 13-14-15. günler Eyyâm-ı Bîyz oruçları tutulabilir.',
  },
  {
    month: 3,
    nameTr: 'Rebiülevvel',
    nameAr: 'ربيع الأول',
    summary:
      'Sevgili Peygamberimiz Hz. Muhammed’in (s.a.v.) dünyayı teşrif ettiği ve Medine’ye hicret ettiği kutlu aydır.',
    sunnahNotes:
      '12 Rebiülevvel Mevlid Kandili’dir. Salavat-ı şerife, siyer okumaları ve şükür ibadetleri artırılır.',
  },
  {
    month: 4,
    nameTr: 'Rebiülahir',
    nameAr: 'ربيع الآخر',
    summary:
      'Bahar anlamındaki Rebi aylarının ikincisidir; istikamet, dua ve günlük evradın devamlılığı için değerlendirilir.',
    sunnahNotes:
      'Beş vakit namazda huşu, günlük Kur’an tilaveti ve Eyyâm-ı Bîyz nafile oruçları sürdürülür.',
  },
  {
    month: 5,
    nameTr: 'Cemaziyelevvel',
    nameAr: 'جمادى الأولى',
    summary:
      'Hicri takvimin beşinci ayıdır. Üç aylar mevsimine yaklaşılan manevi hazırlık dönemidir.',
    sunnahNotes:
      'Nafile namazlar (kuşluk, evvabin, teheccüd) ve sadaka ile kalbi ibadete hazırlama tavsiye edilir.',
  },
  {
    month: 6,
    nameTr: 'Cemaziyelahir',
    nameAr: 'جمادى الآخرة',
    summary:
      'Üç aylardan hemen önceki altıncı Hicri aydır. Recep ayına ruhen ve bedenen hazırlanılan aydır.',
    sunnahNotes:
      'Kaza namazı ve oruç borçlarının gözden geçirilmesi, istiğfar ve Kur’an tilaveti için güzel bir fırsattır.',
  },
  {
    month: 7,
    nameTr: 'Recep',
    nameAr: 'رجب',
    badge: 'Üç Aylar · Haram Ay',
    summary:
      'Mübarek Üç Ayların ilki ve haram aylardan biridir. İlk Cuma gecesi Regaip, 27. gecesi ise Miraç Kandili’dir.',
    sunnahNotes:
      'Regaip ve Miraç geceleri namaz, dua ve istiğfarla ihya edilir; Recep ayında gücü yetenler nafile oruç tutar.',
  },
  {
    month: 8,
    nameTr: 'Şaban',
    nameAr: 'شعبان',
    badge: 'Üç Aylar',
    summary:
      'Peygamber Efendimizin (s.a.v.) “Benim ayımdır” buyurduğu ve Ramazan dışında en çok oruç tuttuğu aydır. 15. gecesi Berat Kandili’dir.',
    sunnahNotes:
      'Berat gecesi ihya edilir; ay boyunca salavat ve nafile oruçlarla Ramazan’a girilir (Ramazan’a 1-2 gün kala oruç kesilir).',
  },
  {
    month: 9,
    nameTr: 'Ramazan',
    nameAr: 'رمضان',
    badge: 'Kur’an ve Oruç Ayı',
    summary:
      'On bir ayın sultanı, Kur’an-ı Kerim’in indirildiği, farz orucun ve Teravih namazının eda edildiği rahmet ayıdır.',
    sunnahNotes:
      'Oruç, Teravih, mukabele/hatim, fıtır sadakası (fitre), son on günde itikâf ve tek gecelerde Kadir Gecesi aranır.',
  },
  {
    month: 10,
    nameTr: 'Şevval',
    nameAr: 'شوال',
    badge: 'Ramazan Bayramı',
    summary:
      'İlk üç günü Ramazan Bayramı’dır. Ramazan’ın ardından Şevval ayında altı gün oruç tutmak büyük fazilet taşır.',
    sunnahNotes:
      '1 Şevval (Bayramın 1. günü) oruç tutulmaz. 2–30 Şevval arasında 6 gün Şevval orucu tutmak tüm yıl oruç sevabına vesile olur.',
  },
  {
    month: 11,
    nameTr: 'Zilkade',
    nameAr: 'ذو القعدة',
    badge: 'Haram Ay',
    summary:
      'Dört haram aydan ve hac aylarından biridir. Barış, sükûnet ve hac yolculuğu hazırlık ayıdır.',
    sunnahNotes:
      'Haram aylarda günahlardan daha titizlikle sakınılır; nafile oruç ve infak artırılır.',
  },
  {
    month: 12,
    nameTr: 'Zilhicce',
    nameAr: 'ذو الحجة',
    badge: 'Haram Ay · Hac & Kurban',
    summary:
      'Hac farizasının ve Kurban Bayramı’nın eda edildiği mübarek aydır. İlk on günü yılın en faziletli günlerindendir.',
    sunnahNotes:
      '1–9 Zilhicce (özellikle 9 Zilhicce Arife günü) oruç tutmak çok faziletlidir. 9 Zilhicce sabahından 13 Zilhicce ikindiye kadar teşrik tekbiri getirilir. 10–13 Zilhicce günlerinde oruç tutulmaz.',
  },
];

const hijriNumericFormatter = new Intl.DateTimeFormat(
  'en-US-u-ca-islamic-umalqura',
  {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  }
);

function getDiyanetCalibratedHijri(
  date: Date
): { year: number; month: number; day: number } | null {
  const utcDayMs = Date.UTC(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  );

  // T.C. Diyanet İşleri Başkanlığı resmi Hicri ay başlangıcı kalibrasyonu:
  // 1447 Ramazan başlangıcı 19 Şubat 2026 Perşembe (29 gün -> 19 Mart 2026)
  const saban30Ms = Date.UTC(2026, 1, 18); // 18 Şubat 2026 -> 30 Şaban 1447
  const ramazanStartMs = Date.UTC(2026, 1, 19); // 19 Şubat 2026 -> 1 Ramazan 1447
  const ramazanEndMs = Date.UTC(2026, 2, 19); // 19 Mart 2026 -> 29 Ramazan 1447

  if (utcDayMs === saban30Ms) {
    return { year: 1447, month: 8, day: 30 };
  }
  if (utcDayMs >= ramazanStartMs && utcDayMs <= ramazanEndMs) {
    const day = Math.round((utcDayMs - ramazanStartMs) / 86_400_000) + 1;
    return { year: 1447, month: 9, day };
  }
  return null;
}

export function getHijriParts(
  date: Date,
  lang: AppLanguage = 'tr'
): HijriParts {
  const calibrated = getDiyanetCalibratedHijri(date);
  let year: number;
  let month: number;
  let day: number;

  if (calibrated) {
    year = calibrated.year;
    month = calibrated.month;
    day = calibrated.day;
  } else {
    const parts = hijriNumericFormatter.formatToParts(date);
    year = Number(parts.find((p) => p.type === 'year')?.value ?? 1448);
    month = Number(parts.find((p) => p.type === 'month')?.value ?? 1);
    day = Number(parts.find((p) => p.type === 'day')?.value ?? 1);
  }

  const monthNameTr =
    HIJRI_MONTH_NAMES_TR[Math.max(0, Math.min(11, month - 1))] ?? 'Muharrem';
  const monthName = getLocalizedHijriMonthName(month, lang);

  return { year, month, day, monthNameTr, monthName };
}

export function formatGregorianShort(
  date: Date,
  lang: AppLanguage = 'tr'
): string {
  const locale = getLanguageMeta(lang).bcp47;
  try {
    return new Intl.DateTimeFormat(locale, {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      weekday: 'long',
    }).format(date);
  } catch {
    return new Intl.DateTimeFormat('en-US', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      weekday: 'long',
    }).format(date);
  }
}

function daysBetweenCalendarDates(from: Date, to: Date): number {
  const a = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const b = new Date(to.getFullYear(), to.getMonth(), to.getDate());
  return Math.round((b.getTime() - a.getTime()) / (24 * 60 * 60 * 1000));
}

export function getSunnahDayInfo(
  date: Date,
  hijri: HijriParts = getHijriParts(date),
  lang: AppLanguage = 'tr'
): SunnahDayInfo {
  const dow = date.getDay(); // 0 Sun, 1 Mon, ..., 4 Thu, 5 Fri
  const isFriday = dow === 5;
  const isMondayOrThursday = dow === 1 || dow === 4;
  const isAr = lang === 'ar' || lang === 'ur';
  const isRu = lang === 'ru';
  const isTr = lang === 'tr';

  const weekdayFastingLabel =
    dow === 1
      ? isTr
        ? 'Pazartesi Sünnet Orucu'
        : isAr
          ? 'صيام الاثنين المسنون'
          : isRu
            ? 'Сунна-пост в понедельник'
            : 'Monday Sunnah Fast'
      : dow === 4
        ? isTr
          ? 'Perşembe Sünnet Orucu'
          : isAr
            ? 'صيام الخميس المسنون'
            : isRu
              ? 'Сунна-пост в четверг'
              : 'Thursday Sunnah Fast'
        : null;

  const isFastingProhibited =
    (hijri.month === 10 && hijri.day === 1) ||
    (hijri.month === 12 && hijri.day >= 10 && hijri.day <= 13);

  const isAyyamAlBid = hijri.day >= 13 && hijri.day <= 15;
  const isAshuraWindow =
    hijri.month === 1 && hijri.day >= 9 && hijri.day <= 11;
  const isShawwalSixWindow = hijri.month === 10 && hijri.day >= 2;
  const isDhulHijjahFirstNine =
    hijri.month === 12 && hijri.day >= 1 && hijri.day <= 9;
  const isThreeMonths = hijri.month >= 7 && hijri.month <= 9;
  const isSacredMonth =
    hijri.month === 1 ||
    hijri.month === 7 ||
    hijri.month === 11 ||
    hijri.month === 12;

  // Approximate lunar phase from Hijri day (1..30)
  const lunarCycleFraction = Math.min(1, Math.max(0, (hijri.day - 1) / 29.53));
  const lunarIlluminationPercent = Math.round(
    ((1 - Math.cos(2 * Math.PI * lunarCycleFraction)) / 2) * 100
  );

  let lunarPhaseLabel = isTr ? 'Hilal' : isAr ? 'هلال' : isRu ? 'Полумесяц' : 'Crescent';
  if (hijri.day <= 2 || hijri.day >= 29) {
    lunarPhaseLabel = isTr
      ? 'Yeni Ay / Hilal'
      : isAr
        ? 'محاق / هلال جديد'
        : isRu
          ? 'Новолуние / Хиляль'
          : 'New Moon / Crescent';
  } else if (hijri.day <= 6) {
    lunarPhaseLabel = isTr
      ? 'Büyüyen Hilal'
      : isAr
        ? 'هلال متزايد'
        : isRu
          ? 'Растущий серп'
          : 'Waxing Crescent';
  } else if (hijri.day <= 9) {
    lunarPhaseLabel = isTr
      ? 'İlk Dördün'
      : isAr
        ? 'التربيع الأول'
        : isRu
          ? 'Первая четверть'
          : 'First Quarter';
  } else if (hijri.day <= 12) {
    lunarPhaseLabel = isTr
      ? 'Şişkin Ay'
      : isAr
        ? 'أحدب متزايد'
        : isRu
          ? 'Прибывающая луна'
          : 'Waxing Gibbous';
  } else if (hijri.day <= 16) {
    lunarPhaseLabel = isTr
      ? 'Dolunay (Bedir)'
      : isAr
        ? 'بدر'
        : isRu
          ? 'Полнолуние'
          : 'Full Moon (Badr)';
  } else if (hijri.day <= 20) {
    lunarPhaseLabel = isTr
      ? 'Dolunay Sonrası'
      : isAr
        ? 'أحدب متناقص'
        : isRu
          ? 'Убывающая луна'
          : 'Waning Gibbous';
  } else if (hijri.day <= 23) {
    lunarPhaseLabel = isTr
      ? 'Son Dördün'
      : isAr
        ? 'التربيع الأخير'
        : isRu
          ? 'Последняя четверть'
          : 'Last Quarter';
  } else {
    lunarPhaseLabel = isTr
      ? 'Azalan Hilal'
      : isAr
        ? 'هلال متناقص'
        : isRu
          ? 'Убывающий серп'
          : 'Waning Crescent';
  }

  const highlights: string[] = [];
  if (isFriday) {
    highlights.push(
      isTr
        ? 'Cuma Günü (Kehf Suresi & Salavat)'
        : isAr
          ? 'يوم الجمعة (سورة الكهف والصلاة على النبي)'
          : isRu
            ? 'Пятница (Сура аль-Кахф и Салават)'
            : 'Friday (Surah Al-Kahf & Salawat)'
    );
  }
  if (isFastingProhibited) {
    highlights.push(
      isTr
        ? 'Bayram Günü (Oruç tutulmaz)'
        : isAr
          ? 'يوم عيد (يحرم صيامه)'
          : isRu
            ? 'Праздничный день (пост запрещён)'
            : 'Eid Day (Fasting prohibited)'
    );
  } else {
    if (isAyyamAlBid) {
      highlights.push(
        isTr
          ? 'Eyyâm-ı Bîyz (Dolunay Sünnet Orucu)'
          : isAr
            ? 'الأيام البيض (صيام مستحب)'
            : isRu
              ? 'Белые дни (сунна-пост 13–15 числа)'
              : 'Ayyam al-Bid (White Days Sunnah Fast)'
      );
    }
    if (weekdayFastingLabel) highlights.push(weekdayFastingLabel);
    if (isAshuraWindow) {
      highlights.push(
        isTr
          ? 'Muharrem / Aşure Orucu Dönemi'
          : isAr
            ? 'أيام عاشوراء'
            : isRu
              ? 'Дни Ашуры в Мухарраме'
              : 'Muharram / Ashura Fasting Days'
      );
    }
    if (isDhulHijjahFirstNine) {
      highlights.push(
        hijri.day === 9
          ? isTr
            ? 'Arife Günü (Teşrik Tekbiri & Oruç)'
            : isAr
              ? 'يوم عرفة (صيام وتكبير)'
              : isRu
                ? 'День Арафа (пост и такбир)'
                : 'Day of Arafah (Fasting & Takbir)'
          : isTr
            ? 'Zilhicce İlk 9 Gün'
            : isAr
              ? 'العشر الأوائل من ذي الحجة'
              : isRu
                ? 'Первые 9 дней Зуль-Хиджи'
                : 'First 9 Days of Dhul Hijjah'
      );
    }
    if (isShawwalSixWindow) {
      highlights.push(
        isTr
          ? 'Şevval 6 Gün Orucu Dönemi'
          : isAr
            ? 'ستة من شوال'
            : isRu
              ? 'Шесть дней поста Шавваля'
              : 'Six Days of Shawwal Window'
      );
    }
  }
  if (hijri.month === 12 && hijri.day >= 10 && hijri.day <= 13) {
    highlights.push(
      isTr
        ? 'Teşrik Tekbiri Günleri'
        : isAr
          ? 'أيام التشريق والتكبير'
          : isRu
            ? 'Дни Ташрика'
            : 'Days of Tashriq (Takbir)'
    );
  }

  return {
    isFriday,
    isMondayOrThursday,
    weekdayFastingLabel,
    isAyyamAlBid,
    isAshuraWindow,
    isShawwalSixWindow,
    isDhulHijjahFirstNine,
    isFastingProhibited,
    isThreeMonths,
    isSacredMonth,
    lunarPhaseLabel,
    lunarIlluminationPercent,
    highlights,
  };
}

interface EventTemplate {
  id: string;
  title: string;
  category: IslamicEventCategory;
  categoryLabel: string;
  month: number;
  day: number;
  hijriNightLabel?: string;
  description: string;
  worshipGuide: string;
}

const FIXED_HIJRI_EVENTS: EventTemplate[] = [
  {
    id: 'hicri-yilbasi',
    title: 'Hicri Yılbaşı',
    category: 'hicri',
    categoryLabel: 'Hicri Gün',
    month: 1,
    day: 1,
    description:
      '1 Muharrem — Hicri kameri yılın başlangıcı ve Muharrem ayının ilk günü.',
    worshipGuide:
      'Yeni yıl duası edilir, geçmiş yılın muhasebesi yapılır ve haram ay hürmetine ibadetlere özen gösterilir.',
  },
  {
    id: 'asure-gunu',
    title: 'Aşure Günü',
    category: 'hicri',
    categoryLabel: 'Hicri Gün',
    month: 1,
    day: 10,
    description:
      '10 Muharrem — Bereket, paylaşma ve şükrün simgesi olan mübarek Aşure günü.',
    worshipGuide:
      '9-10 veya 10-11 Muharrem günlerinde oruç tutmak sünnettir; aileye ikramda bulunulur ve ihtiyaç sahipleri gözetilir.',
  },
  {
    id: 'mevlid-kandili',
    title: 'Mevlid Kandili',
    category: 'kandil',
    categoryLabel: 'Kandil Gecesi',
    month: 3,
    day: 11,
    hijriNightLabel: '12 Rebiülevvel Gecesi',
    description:
      '12 Rebiülevvel gecesi (akşam ezanıyla başlar) — Peygamber Efendimiz Hz. Muhammed’in (s.a.v.) dünyayı teşrif ettiği mübarek gece.',
    worshipGuide:
      'Salavat-ı şerife getirilir, Kur’an-ı Kerim okunur, Efendimizin (s.a.v.) hayatı ve ahlakı hatırlanır.',
  },
  {
    id: 'uc-aylar-baslangic',
    title: 'Üç Ayların Başlangıcı',
    category: 'hicri',
    categoryLabel: 'Hicri Gün',
    month: 7,
    day: 1,
    description:
      '1 Recep — Recep, Şaban ve Ramazan aylarını kapsayan manevi mevsimin ilk günü.',
    worshipGuide:
      '“Allah’ım Recep ve Şaban’ı bize mübarek kıl ve bizi Ramazan’a ulaştır” duası yapılır.',
  },
  {
    id: 'mirac-kandili',
    title: 'Miraç Kandili',
    category: 'kandil',
    categoryLabel: 'Kandil Gecesi',
    month: 7,
    day: 26,
    hijriNightLabel: '27 Recep Gecesi',
    description:
      '27 Recep gecesi (akşam ezanıyla başlar) — İsra ve Miraç mucizesinin gerçekleştiği, beş vakit namazın farz kılındığı mübarek gece.',
    worshipGuide:
      'Kaza ve nafile namaz kılınır, Bakara Suresi son iki ayeti (Âmenerrasûlü) okunur ve bağışlanma dilenir.',
  },
  {
    id: 'berat-kandili',
    title: 'Berat Kandili',
    category: 'kandil',
    categoryLabel: 'Kandil Gecesi',
    month: 8,
    day: 14,
    hijriNightLabel: '15 Şaban Gecesi',
    description:
      '15 Şaban gecesi (akşam ezanıyla başlar) — Ramazan ayının müjdecisi, af, mağfiret ve arınma gecesi.',
    worshipGuide:
      'Gece dua, istiğfar ve Kur’an tilavetiyle değerlendirilir; ertesi gün (15 Şaban) sünnet oruç tutulabilir.',
  },
  {
    id: 'ramazan-baslangic',
    title: 'Ramazan Ayı Başlangıcı',
    category: 'hicri',
    categoryLabel: 'Hicri Gün',
    month: 9,
    day: 1,
    description:
      '1 Ramazan — Kur’an-ı Kerim’in indirildiği, oruç ve rahmet ayının ilk günü.',
    worshipGuide:
      'Bir önceki gece ilk Teravih kılınır ve ilk sahura kalkılır; günlük Kur’an mukabelesine başlanır.',
  },
  {
    id: 'kadir-gecesi',
    title: 'Kadir Gecesi',
    category: 'kandil',
    categoryLabel: 'Kandil Gecesi',
    month: 9,
    day: 26,
    hijriNightLabel: '27 Ramazan Gecesi',
    description:
      '27 Ramazan gecesi (akşam ezanıyla başlar) — Kur’an’da bin aydan daha hayırlı olduğu bildirilen mübarek gece.',
    worshipGuide:
      '“Allahümme inneke afüvvün tuhibbül afve fa’fü annî” duası sıkça okunur, gece ibadet ve zikirle ihya edilir.',
  },
  {
    id: 'ramazan-bayrami-1',
    title: 'Ramazan Bayramı (1. Gün)',
    category: 'bayram',
    categoryLabel: 'Bayram Günü',
    month: 10,
    day: 1,
    description:
      '1 Şevval — Ramazan orucunun ardından kutlanan İyd-i Fıtr sevinci.',
    worshipGuide:
      'Bayram namazından önce fıtır sadakası (fitre) verilmiş olur; bayramın ilk günü oruç tutulmaz.',
  },
  {
    id: 'ramazan-bayrami-2',
    title: 'Ramazan Bayramı (2. Gün)',
    category: 'bayram',
    categoryLabel: 'Bayram Günü',
    month: 10,
    day: 2,
    description: '2 Şevval — Sıla-i rahim, ziyaret ve bayramlaşma günü.',
    worshipGuide:
      'Akraba, komşu ve büyükler ziyaret edilir; bugünden itibaren Şevval’in 6 gün orucuna başlanabilir.',
  },
  {
    id: 'ramazan-bayrami-3',
    title: 'Ramazan Bayramı (3. Gün)',
    category: 'bayram',
    categoryLabel: 'Bayram Günü',
    month: 10,
    day: 3,
    description: '3 Şevval — Ramazan Bayramı’nın üçüncü günü.',
    worshipGuide: 'Kardeşlik bağları pekiştirilir, hayır ve ikrama devam edilir.',
  },
  {
    id: 'kurban-arife',
    title: 'Kurban Bayramı Arifesi',
    category: 'bayram',
    categoryLabel: 'Bayram Günü',
    month: 12,
    day: 9,
    description:
      '9 Zilhicce — Hac ibadetinin rüknü olan Arafat vakfesinin yapıldığı mübarek Arife günü.',
    worshipGuide:
      'Sabah namazından itibaren farzların ardından Teşrik Tekbirleri başlar; hacda olmayanlar için Arife orucu çok faziletlidir.',
  },
  {
    id: 'kurban-bayrami-1',
    title: 'Kurban Bayramı (1. Gün)',
    category: 'bayram',
    categoryLabel: 'Bayram Günü',
    month: 12,
    day: 10,
    description:
      '10 Zilhicce — İbadet, teslimiyet ve paylaşmanın simgesi Kurban Bayramı’nın ilk günü.',
    worshipGuide:
      'Bayram namazı kılınır, kurban ibadeti eda edilir ve teşrik tekbirleri getirilir; bayram günleri oruç tutulmaz.',
  },
  {
    id: 'kurban-bayrami-2',
    title: 'Kurban Bayramı (2. Gün)',
    category: 'bayram',
    categoryLabel: 'Bayram Günü',
    month: 12,
    day: 11,
    description:
      '11 Zilhicce — Kurban Bayramı ve teşrik günlerinin ikinci günü.',
    worshipGuide:
      'Farz namazlardan sonra Teşrik Tekbirleri getirilir; kurban payları ihtiyaç sahiplerine ulaştırılır.',
  },
  {
    id: 'kurban-bayrami-3',
    title: 'Kurban Bayramı (3. Gün)',
    category: 'bayram',
    categoryLabel: 'Bayram Günü',
    month: 12,
    day: 12,
    description: '12 Zilhicce — Kurban Bayramı’nın üçüncü günü.',
    worshipGuide:
      'Kurban kesimi güneş batımına kadar devam eder; farz namazlar sonrası Teşrik Tekbiri getirilir.',
  },
  {
    id: 'kurban-bayrami-4',
    title: 'Kurban Bayramı (4. Gün)',
    category: 'bayram',
    categoryLabel: 'Bayram Günü',
    month: 12,
    day: 13,
    description: '13 Zilhicce — Kurban Bayramı’nın dördüncü günü.',
    worshipGuide:
      'İkindi namazı farzından sonraki Teşrik Tekbiri ile Teşrik günleri tamamlanır.',
  },
];

const EVENT_TRANSLATIONS: Record<
  string,
  Partial<
    Record<
      'en' | 'ar' | 'ru',
      { title: string; categoryLabel?: string; description: string; worshipGuide: string }
    >
  >
> = {
  'hicri-yilbasi': {
    en: {
      title: 'Islamic New Year',
      description: '1 Muharram — First day of the Hijri lunar year and the sacred month of Muharram.',
      worshipGuide: 'Offer prayers for a blessed new year, reflect on deeds, and observe extra devotion.',
    },
    ar: {
      title: 'رأس السنة الهجرية',
      description: '1 محرم — بداية العام الهجري القمري وأول أيام شهر الله المحرم.',
      worshipGuide: 'يُستحب الدعاء بالخير والبركة في العام الجديد والإكثار من الطاعات.',
    },
    ru: {
      title: 'Исламский Новый год',
      description: '1 Мухаррама — первый день нового года по хиджре и священного месяца Мухаррам.',
      worshipGuide: 'Чтение молитв о благословении в новом году, подведение итогов и благие дела.',
    },
  },
  'asure-gunu': {
    en: {
      title: 'Day of Ashura',
      description: '10 Muharram — The blessed day of Ashura symbolizing gratitude, deliverance, and sharing.',
      worshipGuide: 'Fasting on 9–10 or 10–11 Muharram is Sunnah; share generosity with family and those in need.',
    },
    ar: {
      title: 'يوم عاشوراء',
      description: '10 محرم — يوم شكر ونجاة وتكافل وإحسان.',
      worshipGuide: 'يُسن صيام اليوم العاشر مع التاسع أو الحادي عشر والتوسعة على الأهل والفقراء.',
    },
    ru: {
      title: 'День Ашура',
      description: '10 Мухаррама — благословенный день благодарности, спасения и милосердия.',
      worshipGuide: 'Сунной является пост 9–10 или 10–11 Мухаррама, проявление щедрости и милостыня.',
    },
  },
  'mevlid-kandili': {
    en: {
      title: 'Mawlid al-Nabi',
      description: '12 Rabi al-Awwal night — Commemorating the birth of Prophet Muhammad (peace be upon him).',
      worshipGuide: 'Increase Salawat upon the Prophet, recite the Quran, and study his noble character.',
    },
    ar: {
      title: 'ذكرى المولد النبوي الشريف',
      description: '12 ربيع الأول — ذكرى مولد خاتم الأنبياء سيدنا محمد صلى الله عليه وسلم.',
      worshipGuide: 'الإكثار من الصلاة على النبي وقراءة القرآن والسيرة النبوية العطرة.',
    },
    ru: {
      title: 'Мавлид ан-Наби',
      description: 'Ночь 12 Раби аль-Авваль — память о рождении Пророка Мухаммада (мир ему).',
      worshipGuide: 'Чтение салаватов, Корана и изучение благородного нрава Посланника Аллаха.',
    },
  },
  'uc-aylar-baslangic': {
    en: {
      title: 'Start of the Three Sacred Months',
      description: '1 Rajab — First day of the spiritual season leading through Rajab, Shaban, and Ramadan.',
      worshipGuide: 'Recite: "O Allah, bless us in Rajab and Shaban and let us reach Ramadan."',
    },
    ar: {
      title: 'بداية الأشهر الحرم (رجب)',
      description: '1 رجب — بداية شهر رجب وموسم الاستعداد الروحي لرمضان.',
      worshipGuide: 'الدعاء: اللهم بارك لنا في رجب وشعبان وبلغنا رمضان.',
    },
    ru: {
      title: 'Начало трёх священных месяцев',
      description: '1 Раджаба — начало духовного сезона подготовки к Рамадану.',
      worshipGuide: 'Мольба: «О Аллах, благослови нам Раджаб и Шабан и дай нам достичь Рамадана».',
    },
  },
  'regaip': {
    en: {
      title: 'Laylat al-Raghaib',
      description: 'First Friday night of Rajab — Night of mercy, longing, and heartfelt supplication.',
      worshipGuide: 'Renew spiritual focus with repentance, istighfar, Quran recitation, and Salawat.',
    },
    ar: {
      title: 'ليلة الرغائب',
      description: 'أول ليلة جمعة من شهر رجب — ليلة الدعاء والاستغفار والطاعة.',
      worshipGuide: 'إحياء الليل بالصلاة والاستغفار وتلاوة القرآن والصلاة على النبي.',
    },
    ru: {
      title: 'Ночь Рагаиб',
      description: 'Первая пятничная ночь месяца Раджаб — ночь милости и искренней мольбы.',
      worshipGuide: 'Покаяние, истигфар, чтение Корана и салаваты.',
    },
  },
  'mirac-kandili': {
    en: {
      title: 'Isra and Miraj Night',
      description: '27 Rajab night — Commemorating the Night Journey and Ascension when the five daily prayers were prescribed.',
      worshipGuide: 'Observe voluntary prayers, recite the final two verses of Surah Al-Baqarah, and seek forgiveness.',
    },
    ar: {
      title: 'ليلة الإسراء والمعراج',
      description: '27 رجب — ليلة المعجزة النبوية وفرض الصلوات الخمس.',
      worshipGuide: 'إحياء الليل بالصلاة وقراءة أواخر سورة البقرة والدعاء.',
    },
    ru: {
      title: 'Ночь Мирадж (Исра и Мирадж)',
      description: 'Ночь 27 Раджаба — чудесное ночное путешествие и вознесение Пророка (мир ему).',
      worshipGuide: 'Дополнительные намазы, чтение последних аятов суры аль-Бакара и покаяние.',
    },
  },
  'berat-kandili': {
    en: {
      title: 'Mid-Shaban Night (Laylat al-Baraat)',
      description: '15 Shaban night — Herald of Ramadan, a night of mercy, forgiveness, and spiritual renewal.',
      worshipGuide: 'Spend the night in supplication, istighfar, and Quran; fasting the next day is also commended.',
    },
    ar: {
      title: 'ليلة النصف من شعبان',
      description: '15 شعبان — ليلة مباركة للمغفرة والرحمة والاستعداد لرمضان.',
      worshipGuide: 'الإكثار من الدعاء والاستغفار وتلاوة القرآن وصيام يوم الخامس عشر.',
    },
    ru: {
      title: 'Ночь Бараат',
      description: 'Ночь 15 Шабана — предвестница Рамадана, ночь прощения и милости.',
      worshipGuide: 'Посвятить ночь молитвам, истигфару и чтению Корана.',
    },
  },
  'ramazan-baslangic': {
    en: {
      title: 'First Day of Ramadan',
      description: '1 Ramadan — First day of the blessed month of fasting, Quran, and mercy.',
      worshipGuide: 'Begin Tarawih prayers, Suhoor, and daily Quran recitation schedules.',
    },
    ar: {
      title: 'أول أيام شهر رمضان المبارك',
      description: '1 رمضان — غرة شهر الصيام والقرآن والرحمة والمغفرة.',
      worshipGuide: 'البدء بصلاة التراويح والسحور وتلاوة القرآن الكريم يومياً.',
    },
    ru: {
      title: 'Начало месяца Рамадан',
      description: '1 Рамадана — первый день священного месяца поста, Корана и милости.',
      worshipGuide: 'Начало намаза таравих, сухура и ежедневного чтения Корана.',
    },
  },
  'kadir-gecesi': {
    en: {
      title: 'Laylat al-Qadr (Night of Power)',
      description: '27 Ramadan night — Better than a thousand months; the night the Holy Quran was revealed.',
      worshipGuide: 'Recite frequently: "Allahumma innaka afuwwun tuhibbul afwa fafu anni" and worship deeply.',
    },
    ar: {
      title: 'ليلة القدر المباركة',
      description: '27 رمضان — ليلة خير من ألف شهر أُنزل فيها القرآن الكريم.',
      worshipGuide: 'الإكثار من الدعاء: اللهم إنك عفو تحب العفو فاعف عني، وقيام الليل.',
    },
    ru: {
      title: 'Ночь Кадр (Ляйлятуль-Кадр)',
      description: 'Ночь 27 Рамадана — Ночь Предопределения, лучшая чем тысяча месяцев.',
      worshipGuide: 'Часто произносить дуа о прощении и проводить ночь в поклонении.',
    },
  },
  'ramazan-arife': {
    en: {
      title: 'Eve of Eid al-Fitr',
      description: 'Last day of Ramadan — Preparation for Eid and completion of Zakat al-Fitr.',
      worshipGuide: 'Ensure Fitr charity is distributed before Eid prayer and prepare with gratitude.',
    },
    ar: {
      title: 'وقفة عيد الفطر',
      description: 'آخر يوم من شهر رمضان المبارك والاستعداد للعيد.',
      worshipGuide: 'إتمام الصيام وإخراج زكاة الفطر قبل صلاة العيد والتكبير.',
    },
    ru: {
      title: 'Канун Ураза-байрама',
      description: 'Последний день Рамадана — подготовка к празднику и выплата фитр-садака.',
      worshipGuide: 'Завершить пост и выплатить закят аль-фитр до праздничного намаза.',
    },
  },
  'ramazan-bayrami-1': {
    en: {
      title: 'Eid al-Fitr (Day 1)',
      description: '1 Shawwal — First day of Eid al-Fitr celebrating the completion of Ramadan fasting.',
      worshipGuide: 'Perform Eid prayer after Zakat al-Fitr; fasting is prohibited on Eid day.',
    },
    ar: {
      title: 'عيد الفطر المبارك (اليوم الأول)',
      description: '1 شوال — أول أيام عيد الفطر السعيد بعد إتمام صيام رمضان.',
      worshipGuide: 'أداء صلاة العيد وصلة الرحم، ويحرم الصيام في يوم العيد.',
    },
    ru: {
      title: 'Ид аль-Фитр / Ураза-байрам (День 1)',
      description: '1 Шавваля — первый день праздника разговения после месяца Рамадан.',
      worshipGuide: 'Праздничный намаз, поздравления и угощения; пост в этот день запрещён.',
    },
  },
  'ramazan-bayrami-2': {
    en: {
      title: 'Eid al-Fitr (Day 2)',
      description: '2 Shawwal — Day of visiting family, neighbors, and sharing joy.',
      worshipGuide: 'Strengthen family ties and optionally begin the six days of Shawwal fasting.',
    },
    ar: {
      title: 'عيد الفطر المبارك (اليوم الثاني)',
      description: '2 شوال — يوم صلة الرحم والتزاور ونشر البهجة.',
      worshipGuide: 'صلة الرحم ويجوز البدء بصيام الست من شوال.',
    },
    ru: {
      title: 'Ид аль-Фитр / Ураза-байрам (День 2)',
      description: '2 Шавваля — день посещения родных и укрепления братства.',
      worshipGuide: 'Поддержание родственных связей; можно начинать 6-дневный пост Шавваля.',
    },
  },
  'ramazan-bayrami-3': {
    en: {
      title: 'Eid al-Fitr (Day 3)',
      description: '3 Shawwal — Third day of Eid al-Fitr celebrations.',
      worshipGuide: 'Continue charity, hospitality, and joyful remembrance.',
    },
    ar: {
      title: 'عيد الفطر المبارك (اليوم الثالث)',
      description: '3 شوال — ثالث أيام عيد الفطر المبارك.',
      worshipGuide: 'مواصلة الخير والإحسان وصلة الأرحام.',
    },
    ru: {
      title: 'Ид аль-Фитр / Ураза-байрам (День 3)',
      description: '3 Шавваля — третий день праздника Ураза-байрам.',
      worshipGuide: 'Укрепление братства и продолжение благотворительности.',
    },
  },
  'kurban-arife': {
    en: {
      title: 'Day of Arafah (Eid al-Adha Eve)',
      description: '9 Dhul Hijjah — Blessed Day of Arafah when pilgrims stand in devotion at Arafat.',
      worshipGuide: 'Takbir al-Tashriq begins at Fajr; fasting on the Day of Arafah (for non-pilgrims) carries immense reward.',
    },
    ar: {
      title: 'يوم عرفة',
      description: '9 ذو الحجة — أعظم أيام السنة ووقوف الحجاج بعرفات.',
      worshipGuide: 'بدء تكبيرات التشريق من فجر عرفة، ويُسن صيامه لغير الحاج.',
    },
    ru: {
      title: 'День Арафа',
      description: '9 Зуль-Хиджи — великий день стояния паломников на горе Арафат.',
      worshipGuide: 'С утреннего намаза начинаются такбиры Ташрика; пост в этот день обладает огромной наградой.',
    },
  },
  'kurban-bayrami-1': {
    en: {
      title: 'Eid al-Adha (Day 1)',
      description: '10 Dhul Hijjah — First day of the Festival of Sacrifice commemorating devotion and charity.',
      worshipGuide: 'Offer Eid prayer, perform Qurban/Udhiyah sacrifice, recite Takbir; fasting is prohibited.',
    },
    ar: {
      title: 'عيد الأضحى المبارك (اليوم الأول)',
      description: '10 ذو الحجة — يوم النحر وأول أيام عيد الأضحى.',
      worshipGuide: 'صلاة العيد والأضحية وتكبيرات التشريق وصلة الأرحام.',
    },
    ru: {
      title: 'Ид аль-Адха / Курбан-байрам (День 1)',
      description: '10 Зуль-Хиджи — первый день праздника жертвоприношения.',
      worshipGuide: 'Праздничный намаз, обряд жертвоприношения и такбиры Ташрика; пост запрещён.',
    },
  },
  'kurban-bayrami-2': {
    en: {
      title: 'Eid al-Adha (Day 2)',
      description: '11 Dhul Hijjah — Second day of Eid al-Adha and Tashriq days.',
      worshipGuide: 'Recite Takbir al-Tashriq after obligatory prayers and share with those in need.',
    },
    ar: {
      title: 'عيد الأضحى المبارك (اليوم الثاني)',
      description: '11 ذو الحجة — أول أيام التشريق وثاني أيام العيد.',
      worshipGuide: 'التكبير دبر الصلوات المفروضة وتوزيع الأضاحي.',
    },
    ru: {
      title: 'Ид аль-Адха / Курбан-байрам (День 2)',
      description: '11 Зуль-Хиджи — второй день Курбан-байрама и дни Ташрика.',
      worshipGuide: 'Чтение такбира Ташрик после обязательных намазов и раздача мяса.',
    },
  },
  'kurban-bayrami-3': {
    en: {
      title: 'Eid al-Adha (Day 3)',
      description: '12 Dhul Hijjah — Third day of Eid al-Adha.',
      worshipGuide: 'Continue Takbir al-Tashriq after obligatory prayers and Udhiyah distribution until sunset.',
    },
    ar: {
      title: 'عيد الأضحى المبارك (اليوم الثالث)',
      description: '12 ذو الحجة — ثاني أيام التشريق وثالث أيام العيد.',
      worshipGuide: 'مواصلة التكبير بعد الصلوات المفروضة وتفقد الفقراء.',
    },
    ru: {
      title: 'Ид аль-Адха / Курбан-байрам (День 3)',
      description: '12 Зуль-Хиджи — третий день праздника Курбан-байрам.',
      worshipGuide: 'Чтение такбира Ташрик и завершение жертвоприношения до заката.',
    },
  },
  'kurban-bayrami-4': {
    en: {
      title: 'Eid al-Adha (Day 4)',
      description: '13 Dhul Hijjah — Fourth day of Eid al-Adha and final day of Tashriq.',
      worshipGuide: 'Takbir al-Tashriq concludes after the Asr obligatory prayer.',
    },
    ar: {
      title: 'عيد الأضحى المبارك (اليوم الرابع)',
      description: '13 ذو الحجة — آخر أيام التشريق ورابع أيام العيد.',
      worshipGuide: 'تنتهي تكبيرات التشريق دبر صلاة العصر.',
    },
    ru: {
      title: 'Ид аль-Адха / Курбан-байрам (День 4)',
      description: '13 Зуль-Хиджи — четвёртый день праздника и завершение дней Ташрика.',
      worshipGuide: 'Такбир Ташрик завершается после обязательного намаза аср.',
    },
  },
};

function localizeEventText(
  id: string,
  category: IslamicEventCategory,
  fallbackTitle: string,
  fallbackCategoryLabel: string,
  fallbackDescription: string,
  fallbackGuide: string,
  lang: AppLanguage
) {
  if (lang === 'tr') {
    return {
      title: fallbackTitle,
      categoryLabel: fallbackCategoryLabel,
      description: fallbackDescription,
      worshipGuide: fallbackGuide,
    };
  }
  const bucket: 'en' | 'ar' | 'ru' =
    lang === 'ar' || lang === 'ur' ? 'ar' : lang === 'ru' ? 'ru' : 'en';
  const entry = EVENT_TRANSLATIONS[id]?.[bucket] ?? EVENT_TRANSLATIONS[id]?.en;

  const catLabels: Record<'en' | 'ar' | 'ru', Record<IslamicEventCategory, string>> = {
    en: { kandil: 'Blessed Night', bayram: 'Eid / Festival', hicri: 'Hijri Date' },
    ar: { kandil: 'ليلة مباركة', bayram: 'عيد إسلامي', hicri: 'مناسبة هجرية' },
    ru: { kandil: 'Благословенная ночь', bayram: 'Праздник Ид', hicri: 'Памятная дата' },
  };

  return {
    title: entry?.title ?? fallbackTitle,
    categoryLabel: catLabels[bucket][category],
    description: entry?.description ?? fallbackDescription,
    worshipGuide: entry?.worshipGuide ?? fallbackGuide,
  };
}

export function getIslamicEventsForHijriYear(
  targetHijriYear: number,
  referenceToday: Date = new Date(),
  lang: AppLanguage = 'tr'
): IslamicCalendarEvent[] {
  const hijriEpochMs = Date.UTC(622, 6, 19, 12, 0, 0);
  const approxStartMs =
    hijriEpochMs + (targetHijriYear - 1) * 354.36667 * 86_400_000;
  const approxStart = new Date(approxStartMs);
  const scanStart = new Date(
    approxStart.getFullYear(),
    approxStart.getMonth(),
    approxStart.getDate() - 35,
    12,
    0,
    0
  );
  const totalScanDays = 430;

  const events: IslamicCalendarEvent[] = [];
  let foundRegaip = false;
  let ramazanLastDay: { date: Date; hijri: HijriParts } | null = null;

  for (let i = 0; i < totalScanDays; i++) {
    const d = new Date(scanStart.getTime() + i * 24 * 60 * 60 * 1000);
    const hijri = getHijriParts(d, lang);
    if (hijri.year !== targetHijriYear) continue;

    // Regaip Kandili: First Thursday (dayOfWeek === 4) in Rajab (month === 7)
    if (!foundRegaip && hijri.month === 7 && d.getDay() === 4) {
      foundRegaip = true;
      const loc = localizeEventText(
        'regaip',
        'kandil',
        'Regaip Kandili',
        'Kandil Gecesi',
        'Recep ayının ilk Perşembeyi Cumaya bağlayan gecesi; rahmet, rağbet ve dua gecesi.',
        'Üç ayların ilk kandili olan bu gecede tövbe, istiğfar, Kur’an ve salavatlarla gönül dünyası tazelenir.',
        lang
      );
      events.push({
        id: `regaip-${targetHijriYear}`,
        title: loc.title,
        category: 'kandil',
        categoryLabel: loc.categoryLabel,
        hijriDateText: `${hijri.day} ${hijri.monthName} ${hijri.year}`,
        gregorianDate: d,
        gregorianFormatted: formatGregorianShort(d, lang),
        daysRemaining: daysBetweenCalendarDates(referenceToday, d),
        description: loc.description,
        worshipGuide: loc.worshipGuide,
      });
    }

    if (hijri.month === 9 && (hijri.day === 29 || hijri.day === 30)) {
      ramazanLastDay = { date: d, hijri };
    }

    for (const tpl of FIXED_HIJRI_EVENTS) {
      if (hijri.month === tpl.month && hijri.day === tpl.day) {
        const loc = localizeEventText(
          tpl.id,
          tpl.category,
          tpl.title,
          tpl.categoryLabel,
          tpl.description,
          tpl.worshipGuide,
          lang
        );
        const hijriText =
          lang === 'tr' && tpl.hijriNightLabel
            ? `${hijri.day} ${hijri.monthName} ${hijri.year} · ${tpl.hijriNightLabel}`
            : `${hijri.day} ${hijri.monthName} ${hijri.year}`;
        events.push({
          id: `${tpl.id}-${targetHijriYear}`,
          title: loc.title,
          category: tpl.category,
          categoryLabel: loc.categoryLabel,
          hijriDateText: hijriText,
          gregorianDate: d,
          gregorianFormatted: formatGregorianShort(d, lang),
          daysRemaining: daysBetweenCalendarDates(referenceToday, d),
          description: loc.description,
          worshipGuide: loc.worshipGuide,
        });
      }
    }
  }

  if (ramazanLastDay) {
    const loc = localizeEventText(
      'ramazan-arife',
      'bayram',
      'Ramazan Bayramı Arifesi',
      'Bayram Günü',
      'Ramazan ayının son günü; bayrama hazırlık ve arefe günü.',
      'Son oruç tamamlanır, fitre verilmemişse ulaştırılır ve bayram temizliği/hazırlığı yapılır.',
      lang
    );
    events.push({
      id: `ramazan-arife-${targetHijriYear}`,
      title: loc.title,
      category: 'bayram',
      categoryLabel: loc.categoryLabel,
      hijriDateText: `${ramazanLastDay.hijri.day} ${ramazanLastDay.hijri.monthName} ${ramazanLastDay.hijri.year}`,
      gregorianDate: ramazanLastDay.date,
      gregorianFormatted: formatGregorianShort(ramazanLastDay.date, lang),
      daysRemaining: daysBetweenCalendarDates(
        referenceToday,
        ramazanLastDay.date
      ),
      description: loc.description,
      worshipGuide: loc.worshipGuide,
    });
  }

  return events.sort(
    (a, b) => a.gregorianDate.getTime() - b.gregorianDate.getTime()
  );
}

export function getIslamicEventsForGregorianYear(
  targetGregorianYear: number,
  referenceToday: Date = new Date(),
  lang: AppLanguage = 'tr'
): IslamicCalendarEvent[] {
  const approxHijriYear = Math.round((targetGregorianYear - 621.57) / 0.970224);
  const candidateHijriYears = [
    approxHijriYear - 1,
    approxHijriYear,
    approxHijriYear + 1,
    approxHijriYear + 2,
  ];

  const byId = new Map<string, IslamicCalendarEvent>();
  for (const hYear of candidateHijriYears) {
    for (const ev of getIslamicEventsForHijriYear(hYear, referenceToday, lang)) {
      if (ev.gregorianDate.getFullYear() === targetGregorianYear) {
        byId.set(ev.id, ev);
      }
    }
  }

  return Array.from(byId.values()).sort(
    (a, b) => a.gregorianDate.getTime() - b.gregorianDate.getTime()
  );
}

export function convertHijriToGregorian(
  targetYear: number,
  targetMonth: number,
  targetDay: number
): Date | null {
  const safeYear = Math.max(1350, Math.min(1500, Math.round(targetYear)));
  const safeMonth = Math.max(1, Math.min(12, Math.round(targetMonth)));
  const safeDay = Math.max(1, Math.min(30, Math.round(targetDay)));

  // Estimate Julian/Gregorian date for Hijri date (~354.367 days/year)
  const hijriEpochMs = Date.UTC(622, 6, 19, 12, 0, 0);
  const approxDays =
    (safeYear - 1) * 354.36667 + (safeMonth - 1) * 29.530588 + (safeDay - 1);
  const approxCenter = new Date(hijriEpochMs + approxDays * 86_400_000);

  let bestFallback: Date | null = null;

  for (let offset = -40; offset <= 40; offset++) {
    const candidate = new Date(
      approxCenter.getFullYear(),
      approxCenter.getMonth(),
      approxCenter.getDate() + offset,
      12,
      0,
      0
    );
    const h = getHijriParts(candidate);
    if (h.year === safeYear && h.month === safeMonth) {
      if (h.day === safeDay) return candidate;
      if (safeDay === 30 && h.day === 29) {
        bestFallback = candidate;
      }
    }
  }
  return bestFallback;
}

export interface MonthCalendarDay {
  date: Date;
  gregorianDay: number;
  hijri: HijriParts;
  isCurrentMonth: boolean;
  isToday: boolean;
  event?: IslamicCalendarEvent;
  sunnah: SunnahDayInfo;
}

function getEventPriority(category: IslamicEventCategory): number {
  if (category === 'bayram') return 3;
  if (category === 'kandil') return 2;
  return 1;
}

function buildEventLookupMap(
  centerHijriYear: number,
  today: Date,
  lang: AppLanguage = 'tr'
): Map<string, IslamicCalendarEvent> {
  const eventsPool = [
    ...getIslamicEventsForHijriYear(centerHijriYear - 1, today, lang),
    ...getIslamicEventsForHijriYear(centerHijriYear, today, lang),
    ...getIslamicEventsForHijriYear(centerHijriYear + 1, today, lang),
  ];

  const eventMap = new Map<string, IslamicCalendarEvent>();
  for (const ev of eventsPool) {
    const key = `${ev.gregorianDate.getFullYear()}-${ev.gregorianDate.getMonth()}-${ev.gregorianDate.getDate()}`;
    const existing = eventMap.get(key);
    if (
      !existing ||
      getEventPriority(ev.category) >= getEventPriority(existing.category)
    ) {
      eventMap.set(key, ev);
    }
  }
  return eventMap;
}

export function buildGregorianHijriMonthGrid(
  year: number,
  monthZeroIndexed: number,
  today: Date = new Date(),
  lang: AppLanguage = 'tr'
): MonthCalendarDay[] {
  const firstOfMonth = new Date(year, monthZeroIndexed, 1, 12, 0, 0);
  const lastOfMonth = new Date(year, monthZeroIndexed + 1, 0, 12, 0, 0);

  const startOffset = (firstOfMonth.getDay() + 6) % 7;
  const totalDaysInMonth = lastOfMonth.getDate();
  const totalCells = Math.ceil((startOffset + totalDaysInMonth) / 7) * 7;

  const currentHijriYear = getHijriParts(firstOfMonth, lang).year;
  const eventMap = buildEventLookupMap(currentHijriYear, today, lang);
  const todayKey = `${today.getFullYear()}-${today.getMonth()}-${today.getDate()}`;

  const cells: MonthCalendarDay[] = [];
  for (let idx = 0; idx < totalCells; idx++) {
    const cellDate = new Date(
      year,
      monthZeroIndexed,
      1 - startOffset + idx,
      12,
      0,
      0
    );
    const key = `${cellDate.getFullYear()}-${cellDate.getMonth()}-${cellDate.getDate()}`;
    const hijri = getHijriParts(cellDate, lang);
    cells.push({
      date: cellDate,
      gregorianDay: cellDate.getDate(),
      hijri,
      isCurrentMonth: cellDate.getMonth() === monthZeroIndexed,
      isToday: key === todayKey,
      event: eventMap.get(key),
      sunnah: getSunnahDayInfo(cellDate, hijri, lang),
    });
  }

  return cells;
}

export function buildHijriMonthGrid(
  hijriYear: number,
  hijriMonth: number,
  today: Date = new Date(),
  lang: AppLanguage = 'tr'
): { cells: MonthCalendarDay[]; gregorianSpan: string } {
  const firstDayDate =
    convertHijriToGregorian(hijriYear, hijriMonth, 1) ??
    new Date(today.getFullYear(), today.getMonth(), 1, 12, 0, 0);

  const monthDates: Date[] = [];
  for (let i = 0; i < 31; i++) {
    const d = new Date(
      firstDayDate.getFullYear(),
      firstDayDate.getMonth(),
      firstDayDate.getDate() + i,
      12,
      0,
      0
    );
    const h = getHijriParts(d, lang);
    if (h.year === hijriYear && h.month === hijriMonth) {
      monthDates.push(d);
    } else if (i > 0) {
      break;
    }
  }

  const first = monthDates[0] ?? firstDayDate;
  const last = monthDates[monthDates.length - 1] ?? firstDayDate;
  const startOffset = (first.getDay() + 6) % 7;
  const totalCells = Math.ceil((startOffset + monthDates.length) / 7) * 7;

  const eventMap = buildEventLookupMap(hijriYear, today, lang);
  const todayKey = `${today.getFullYear()}-${today.getMonth()}-${today.getDate()}`;

  const cells: MonthCalendarDay[] = [];
  for (let idx = 0; idx < totalCells; idx++) {
    const cellDate = new Date(
      first.getFullYear(),
      first.getMonth(),
      first.getDate() - startOffset + idx,
      12,
      0,
      0
    );
    const key = `${cellDate.getFullYear()}-${cellDate.getMonth()}-${cellDate.getDate()}`;
    const hijri = getHijriParts(cellDate, lang);
    cells.push({
      date: cellDate,
      gregorianDay: cellDate.getDate(),
      hijri,
      isCurrentMonth: hijri.year === hijriYear && hijri.month === hijriMonth,
      isToday: key === todayKey,
      event: eventMap.get(key),
      sunnah: getSunnahDayInfo(cellDate, hijri, lang),
    });
  }

  const locale = getLanguageMeta(lang).bcp47;
  const fmtMonthYear = new Intl.DateTimeFormat(locale, {
    month: 'long',
    year: 'numeric',
  });
  const firstLabel = fmtMonthYear.format(first);
  const lastLabel = fmtMonthYear.format(last);
  const gregorianSpan =
    firstLabel === lastLabel ? firstLabel : `${firstLabel} – ${lastLabel}`;

  return { cells, gregorianSpan };
}

export interface AyyamAlBidGroup {
  hijriMonthNameTr: string;
  hijriYear: number;
  days: {
    hijriDay: number;
    date: Date;
    formatted: string;
    isProhibited: boolean;
  }[];
}

export function getUpcomingAyyamAlBid(
  referenceToday: Date = new Date(),
  monthsAhead: number = 3,
  lang: AppLanguage = 'tr'
): AyyamAlBidGroup[] {
  const startHijri = getHijriParts(referenceToday, lang);
  const groups: AyyamAlBidGroup[] = [];
  const locale = getLanguageMeta(lang).bcp47;

  for (let i = 0; i < monthsAhead; i++) {
    let m = startHijri.month + i;
    let y = startHijri.year;
    while (m > 12) {
      m -= 12;
      y += 1;
    }
    const nameTr = getLocalizedHijriMonthName(m, lang);
    const days: AyyamAlBidGroup['days'] = [];
    for (const hDay of [13, 14, 15]) {
      const d = convertHijriToGregorian(y, m, hDay);
      if (d) {
        days.push({
          hijriDay: hDay,
          date: d,
          formatted: new Intl.DateTimeFormat(locale, {
            day: 'numeric',
            month: 'long',
            weekday: 'short',
          }).format(d),
          isProhibited: m === 12 && hDay === 13,
        });
      }
    }
    if (days.length > 0) {
      groups.push({ hijriMonthNameTr: nameTr, hijriYear: y, days });
    }
  }

  return groups;
}

export function getHijriMonthDates(
  hijriYear: number,
  hijriMonth: number
): { hijriDay: number; date: Date }[] {
  const firstDayDate = convertHijriToGregorian(hijriYear, hijriMonth, 1);
  if (!firstDayDate) return [];

  const result: { hijriDay: number; date: Date }[] = [];
  for (let i = 0; i < 31; i++) {
    const d = new Date(
      firstDayDate.getFullYear(),
      firstDayDate.getMonth(),
      firstDayDate.getDate() + i,
      12,
      0,
      0
    );
    const h = getHijriParts(d);
    if (h.year === hijriYear && h.month === hijriMonth) {
      result.push({ hijriDay: h.day, date: d });
    } else if (i > 0) {
      break;
    }
  }
  return result;
}

export function getUpcomingOrCurrentRamadanHijriYear(
  referenceToday: Date = new Date()
): number {
  const h = getHijriParts(referenceToday);
  return h.month > 9 ? h.year + 1 : h.year;
}

export interface RamadanYearInfo {
  hijriYear: number;
  days: { hijriDay: number; date: Date }[];
  startDate: Date;
  endDate: Date;
  kadirGecesiDate: Date | null;
  bayramFirstDay: Date | null;
  gregorianSpanLabel: string;
}

export function getRamadanInfoForHijriYear(
  hijriYear: number,
  lang: AppLanguage = 'tr'
): RamadanYearInfo | null {
  const days = getHijriMonthDates(hijriYear, 9);
  if (days.length === 0) return null;

  const startDate = days[0].date;
  const endDate = days[days.length - 1].date;
  const kadirGecesiDate =
    days.find((d) => d.hijriDay === 26)?.date ??
    days.find((d) => d.hijriDay === 27)?.date ??
    null;
  const bayramFirstDay =
    convertHijriToGregorian(hijriYear, 10, 1) ??
    new Date(
      endDate.getFullYear(),
      endDate.getMonth(),
      endDate.getDate() + 1,
      12,
      0,
      0
    );

  const locale = getLanguageMeta(lang).bcp47;
  const fmt = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return {
    hijriYear,
    days,
    startDate,
    endDate,
    kadirGecesiDate,
    bayramFirstDay,
    gregorianSpanLabel: `${fmt.format(startDate)} – ${fmt.format(endDate)}`,
  };
}


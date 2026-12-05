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

export function getHijriParts(date: Date): HijriParts {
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

  return { year, month, day, monthNameTr };
}

export function formatGregorianShort(date: Date): string {
  return new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    weekday: 'long',
  }).format(date);
}

function daysBetweenCalendarDates(from: Date, to: Date): number {
  const a = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const b = new Date(to.getFullYear(), to.getMonth(), to.getDate());
  return Math.round((b.getTime() - a.getTime()) / (24 * 60 * 60 * 1000));
}

export function getSunnahDayInfo(
  date: Date,
  hijri: HijriParts = getHijriParts(date)
): SunnahDayInfo {
  const dow = date.getDay(); // 0 Sun, 1 Mon, ..., 4 Thu, 5 Fri
  const isFriday = dow === 5;
  const isMondayOrThursday = dow === 1 || dow === 4;
  const weekdayFastingLabel =
    dow === 1
      ? 'Pazartesi Sünnet Orucu'
      : dow === 4
        ? 'Perşembe Sünnet Orucu'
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

  let lunarPhaseLabel = 'Hilal';
  if (hijri.day <= 2 || hijri.day >= 29) {
    lunarPhaseLabel = 'Yeni Ay / Hilal';
  } else if (hijri.day <= 6) {
    lunarPhaseLabel = 'Büyüyen Hilal';
  } else if (hijri.day <= 9) {
    lunarPhaseLabel = 'İlk Dördün';
  } else if (hijri.day <= 12) {
    lunarPhaseLabel = 'Şişkin Ay';
  } else if (hijri.day <= 16) {
    lunarPhaseLabel = 'Dolunay (Bedir)';
  } else if (hijri.day <= 20) {
    lunarPhaseLabel = 'Dolunay Sonrası';
  } else if (hijri.day <= 23) {
    lunarPhaseLabel = 'Son Dördün';
  } else {
    lunarPhaseLabel = 'Azalan Hilal';
  }

  const highlights: string[] = [];
  if (isFriday) highlights.push('Cuma Günü (Kehf Suresi & Salavat)');
  if (isFastingProhibited) {
    highlights.push('Bayram Günü (Oruç tutulmaz)');
  } else {
    if (isAyyamAlBid) highlights.push('Eyyâm-ı Bîyz (Dolunay Sünnet Orucu)');
    if (weekdayFastingLabel) highlights.push(weekdayFastingLabel);
    if (isAshuraWindow) highlights.push('Muharrem / Aşure Orucu Dönemi');
    if (isDhulHijjahFirstNine) {
      highlights.push(
        hijri.day === 9
          ? 'Arife Günü (Teşrik Tekbiri & Oruç)'
          : 'Zilhicce İlk 9 Gün'
      );
    }
    if (isShawwalSixWindow) highlights.push('Şevval 6 Gün Orucu Dönemi');
  }
  if (hijri.month === 12 && hijri.day >= 10 && hijri.day <= 13) {
    highlights.push('Teşrik Tekbiri Günleri');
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

export function getIslamicEventsForHijriYear(
  targetHijriYear: number,
  referenceToday: Date = new Date()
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
    const hijri = getHijriParts(d);
    if (hijri.year !== targetHijriYear) continue;

    // Regaip Kandili: First Thursday (dayOfWeek === 4) in Rajab (month === 7)
    if (!foundRegaip && hijri.month === 7 && d.getDay() === 4) {
      foundRegaip = true;
      events.push({
        id: `regaip-${targetHijriYear}`,
        title: 'Regaip Kandili',
        category: 'kandil',
        categoryLabel: 'Kandil Gecesi',
        hijriDateText: `${hijri.day} ${hijri.monthNameTr} ${hijri.year}`,
        gregorianDate: d,
        gregorianFormatted: formatGregorianShort(d),
        daysRemaining: daysBetweenCalendarDates(referenceToday, d),
        description:
          'Recep ayının ilk Perşembeyi Cumaya bağlayan gecesi; rahmet, rağbet ve dua gecesi.',
        worshipGuide:
          'Üç ayların ilk kandili olan bu gecede tövbe, istiğfar, Kur’an ve salavatlarla gönül dünyası tazelenir.',
      });
    }

    if (hijri.month === 9 && (hijri.day === 29 || hijri.day === 30)) {
      ramazanLastDay = { date: d, hijri };
    }

    for (const tpl of FIXED_HIJRI_EVENTS) {
      if (hijri.month === tpl.month && hijri.day === tpl.day) {
        const hijriText = tpl.hijriNightLabel
          ? `${hijri.day} ${hijri.monthNameTr} ${hijri.year} · ${tpl.hijriNightLabel}`
          : `${hijri.day} ${hijri.monthNameTr} ${hijri.year}`;
        events.push({
          id: `${tpl.id}-${targetHijriYear}`,
          title: tpl.title,
          category: tpl.category,
          categoryLabel: tpl.categoryLabel,
          hijriDateText: hijriText,
          gregorianDate: d,
          gregorianFormatted: formatGregorianShort(d),
          daysRemaining: daysBetweenCalendarDates(referenceToday, d),
          description: tpl.description,
          worshipGuide: tpl.worshipGuide,
        });
      }
    }
  }

  if (ramazanLastDay) {
    events.push({
      id: `ramazan-arife-${targetHijriYear}`,
      title: 'Ramazan Bayramı Arifesi',
      category: 'bayram',
      categoryLabel: 'Bayram Günü',
      hijriDateText: `${ramazanLastDay.hijri.day} ${ramazanLastDay.hijri.monthNameTr} ${ramazanLastDay.hijri.year}`,
      gregorianDate: ramazanLastDay.date,
      gregorianFormatted: formatGregorianShort(ramazanLastDay.date),
      daysRemaining: daysBetweenCalendarDates(
        referenceToday,
        ramazanLastDay.date
      ),
      description: 'Ramazan ayının son günü; bayrama hazırlık ve arefe günü.',
      worshipGuide:
        'Son oruç tamamlanır, fitre verilmemişse ulaştırılır ve bayram temizliği/hazırlığı yapılır.',
    });
  }

  return events.sort(
    (a, b) => a.gregorianDate.getTime() - b.gregorianDate.getTime()
  );
}

export function getIslamicEventsForGregorianYear(
  targetGregorianYear: number,
  referenceToday: Date = new Date()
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
    for (const ev of getIslamicEventsForHijriYear(hYear, referenceToday)) {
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
  today: Date
): Map<string, IslamicCalendarEvent> {
  const eventsPool = [
    ...getIslamicEventsForHijriYear(centerHijriYear - 1, today),
    ...getIslamicEventsForHijriYear(centerHijriYear, today),
    ...getIslamicEventsForHijriYear(centerHijriYear + 1, today),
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
  today: Date = new Date()
): MonthCalendarDay[] {
  const firstOfMonth = new Date(year, monthZeroIndexed, 1, 12, 0, 0);
  const lastOfMonth = new Date(year, monthZeroIndexed + 1, 0, 12, 0, 0);

  const startOffset = (firstOfMonth.getDay() + 6) % 7;
  const totalDaysInMonth = lastOfMonth.getDate();
  const totalCells = Math.ceil((startOffset + totalDaysInMonth) / 7) * 7;

  const currentHijriYear = getHijriParts(firstOfMonth).year;
  const eventMap = buildEventLookupMap(currentHijriYear, today);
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
    const hijri = getHijriParts(cellDate);
    cells.push({
      date: cellDate,
      gregorianDay: cellDate.getDate(),
      hijri,
      isCurrentMonth: cellDate.getMonth() === monthZeroIndexed,
      isToday: key === todayKey,
      event: eventMap.get(key),
      sunnah: getSunnahDayInfo(cellDate, hijri),
    });
  }

  return cells;
}

export function buildHijriMonthGrid(
  hijriYear: number,
  hijriMonth: number,
  today: Date = new Date()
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
    const h = getHijriParts(d);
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

  const eventMap = buildEventLookupMap(hijriYear, today);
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
    const hijri = getHijriParts(cellDate);
    cells.push({
      date: cellDate,
      gregorianDay: cellDate.getDate(),
      hijri,
      isCurrentMonth: hijri.year === hijriYear && hijri.month === hijriMonth,
      isToday: key === todayKey,
      event: eventMap.get(key),
      sunnah: getSunnahDayInfo(cellDate, hijri),
    });
  }

  const fmtMonthYear = new Intl.DateTimeFormat('tr-TR', {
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
  monthsAhead: number = 3
): AyyamAlBidGroup[] {
  const startHijri = getHijriParts(referenceToday);
  const groups: AyyamAlBidGroup[] = [];

  for (let i = 0; i < monthsAhead; i++) {
    let m = startHijri.month + i;
    let y = startHijri.year;
    while (m > 12) {
      m -= 12;
      y += 1;
    }
    const nameTr = HIJRI_MONTH_NAMES_TR[m - 1] ?? 'Muharrem';
    const days: AyyamAlBidGroup['days'] = [];
    for (const hDay of [13, 14, 15]) {
      const d = convertHijriToGregorian(y, m, hDay);
      if (d) {
        days.push({
          hijriDay: hDay,
          date: d,
          formatted: new Intl.DateTimeFormat('tr-TR', {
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
  hijriYear: number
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

  const fmt = new Intl.DateTimeFormat('tr-TR', {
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


import { en } from './en';
import { tr, TranslationDict } from './tr';

type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends readonly string[]
    ? readonly string[]
    : T[K] extends Record<string, unknown>
      ? DeepPartial<T[K]>
      : T[K];
};

function mergeBase(
  base: TranslationDict,
  patch: DeepPartial<TranslationDict>
): TranslationDict {
  const clone = structuredClone(base) as unknown as Record<string, unknown>;
  const apply = (target: Record<string, unknown>, src: Record<string, unknown>) => {
    for (const key of Object.keys(src)) {
      const val = src[key];
      if (val === undefined) continue;
      if (
        val !== null &&
        typeof val === 'object' &&
        !Array.isArray(val) &&
        typeof target[key] === 'object' &&
        target[key] !== null &&
        !Array.isArray(target[key])
      ) {
        apply(
          target[key] as Record<string, unknown>,
          val as Record<string, unknown>
        );
      } else {
        target[key] = val;
      }
    }
  };
  apply(clone, patch as Record<string, unknown>);
  return clone as unknown as TranslationDict;
}

export const ur: TranslationDict = mergeBase(en, {
  app: {
    name: 'نماز کے اوقات اور قرآن مجید ایپ',
    shortName: 'اوقاتِ نماز و قرآن',
    backToPrayers: 'اوقاتِ نماز پر واپس جائیں',
    close: 'بند کریں',
    cancel: 'منسوخ',
    save: 'محفوظ کریں',
    reset: 'ری سیٹ',
    copy: 'کاپی',
    copied: 'کاپی ہوگیا',
    retry: 'دوبارہ کوشش کریں',
    loading: 'لوڈ ہو رہا ہے...',
    changeDesign: 'ڈیزائن تبدیل کریں',
    allFeaturesMenu: 'تمام خصوصیات (مینو)',
    offlineBanner: 'آف لائن موڈ — محفوظ شدہ ڈیٹا استعمال ہو رہا ہے',
    installApp: 'ایپ انسٹال کریں',
    addToHomeScreen: 'ہوم اسکرین پر شامل کریں',
  },
  header: {
    design: 'ڈیزائن',
    menu: 'مینو',
    openMenuAria: 'ایپ مینو کھولیں',
    closeMenuAria: 'مینو بند کریں',
  },
  menu: {
    title: 'مینو',
    languageGroup: 'زبان / Language',
    languageLabel: 'ایپ کی زبان',
    languageSubtitle: 'تمام اسکرینوں، نماز کے اوقات اور قرآن کا ترجمہ تبدیل کریں',
    showAllLanguages: 'تمام زبانیں دیکھیں',
    hideAllLanguages: 'زبانیں چھپائیں',
    searchLanguagePlaceholder: 'زبان تلاش کریں...',
    groupTools: 'اوقاتِ نماز اور ٹولز',
    groupLibrary: 'قرآن مجید اور اسلامی لائبریری',
    groupSettings: 'اطلاعات اور ترتیبات',
    nav: {
      vakitler: {
        title: 'اوقاتِ نماز (ہوم اسکرین)',
        subtitle: 'نماز کے اوقات، مکروہ اوقات، آج کی حدیث اور تاریخ',
      },
      kible: {
        title: 'قبلہ کمپاس',
        subtitle: 'خانہ کعبہ کی سمت، زاویہ اور فاصلہ',
      },
      imsakiye: {
        title: '30 دن کا نقشہ اوقات',
        subtitle: 'ماہانہ اوقات اور رمضان کیلنڈر PDF',
      },
      zikirmatik: {
        title: 'ڈیجیٹل تسبیح و ذکر کاؤنٹر',
        subtitle: 'تسبیح سلسلہ اور روزانہ کا شمار',
        todayPrefix: 'آج',
      },
      takvim: {
        title: 'ہجری کیلنڈر اور مقدس ایام',
        subtitle: 'ہجری مہینے، مبارک راتیں اور عیدین',
      },
      namazogretici: {
        title: 'مکمل رہنمائے نماز',
        subtitle: 'نماز کا طریقہ، وضو، سورتیں اور احکام',
      },
      kuran: {
        title: 'قرآن مجید',
        subtitle: 'سنہری مصحف، ترجمہ، تلاوت اور لفظ بہ لفظ رہنما',
      },
      bildirimler: {
        title: 'اذان کی اطلاعات',
        subtitle: 'نماز کے الرٹس اور اسٹیٹس بار',
      },
      konum: { title: 'مقام منتخب کریں' },
      design: {
        title: 'ڈیزائن اور تھیم اسٹوڈیو',
        subtitlePrefix: 'فعال',
        subtitleSuffix: 'رنگ، فونٹ اور پس منظر',
      },
      darkSwitchToLight: 'روشن ڈیزائن پر جائیں',
      darkSwitchToDark: 'تاریک ڈیزائن پر جائیں',
    },
  },
  sections: {
    namazogretici: 'مکمل رہنمائے نماز',
  },
  prayer: {
    localTime: 'مقامی وقت',
    currentTimeLabel: 'موجودہ وقت: {prayer}',
    nextAdhan: 'اگلی اذان',
    timeRemainingHeadline: '{prayer} میں باقی',
    remainingShort: 'باقی',
    nextPrayerShort: 'اگلی نماز',
    percentCompleted: '{percent}% گزر گیا',
    kerahatCardTitle: 'مکروہ اوقات (کراہت)',
    kerahatMinutesShort: 'منٹ',
  },
  wisdom: {
    dailyHadith: 'آج کی حدیثِ مبارکہ',
    dailyAyah: 'آج کی آیتِ کریمہ',
    topic: 'موضوع',
    prophetName: 'حضرت محمد ﷺ',
    openQuran: 'قرآن کھولیں',
  },
  history: {
    title: 'آج کا دن تاریخ میں',
    prevDay: 'پچھلا دن',
    nextDay: 'اگلا دن',
    backToToday: 'آج پر واپس',
    hijriCalendar: 'ہجری کیلنڈر',
    inIslamicHistory: 'اسلامی تاریخ · {hijri}',
  },
  quran: {
    modeBoth: 'عربی + ترجمہ',
    modeMushaf: 'مصحف صفحہ',
    modeTurkish: 'صرف ترجمہ',
    modeArabic: 'صرف عربی',
    mushafPaged: 'ایک صفحہ (کتاب)',
    mushafScroll: 'تمام صفحات',
    prevPage: 'پچھلا',
    nextPage: 'اگلا',
    selectedAyah: 'منتخب آیت',
    listenAyah: 'سنیں',
    pause: 'روکیں',
    bookmarkHere: 'نشان لگائیں',
    pageWord: 'صفحہ',
    juzWord: 'پارہ',
  },
});

export const az: TranslationDict = mergeBase(tr, {
  app: {
    name: 'Namaz Vaxtları və Qurani-Kərim Tətbiqi',
    shortName: 'Namaz Vaxtları & Quran',
    backToPrayers: 'Namaz vaxtlarına qayıt',
    close: 'Bağla',
    cancel: 'Ləğv et',
    save: 'Yadda saxla',
    reset: 'Sıfırla',
    copy: 'Kopyala',
    copied: 'Kopyalandı',
    retry: 'Yenidən cəhd et',
    loading: 'Yüklənir...',
    changeDesign: 'Dizaynı Dəyiş',
    allFeaturesMenu: 'Bütün Funksiyalar (Menyu)',
    offlineBanner: 'Oflayn Rejim — Yadda saxlanılmış məlumatlar istifadə olunur',
    installApp: 'Tətbiqi Quraşdır',
    addToHomeScreen: 'Ana Ekrana Əlavə Et',
  },
  header: {
    design: 'Dizayn',
    menu: 'Menyu',
    openMenuAria: 'Tətbiq menyusunu aç',
    closeMenuAria: 'Menyunu bağla',
  },
  menu: {
    title: 'Menyu',
    languageGroup: 'Dil Seçimi / Language',
    languageLabel: 'Tətbiq Dili',
    languageSubtitle: 'Bütün ekranları, namaz vaxtlarını və tərcümələri seçilən dilə çevirir',
    showAllLanguages: 'Bütün Dilləri Göstər',
    hideAllLanguages: 'Dilləri Gizlət',
    searchLanguagePlaceholder: 'Dil axtar (məs. Azərbaycan, English, العربية)...',
    groupTools: 'Namaz Vaxtları & Alətlər',
    groupLibrary: 'Qurani-Kərim & Kitabxana',
    groupSettings: 'Bildirişlər & Tətbiq Ayarları',
    nav: {
      vakitler: {
        title: 'Vaxtlar (Ana Ekran)',
        subtitle: 'Namaz vaxtları, kərahət, günün hədisi və tarixdə bu gün',
      },
      kible: {
        title: 'Qiblə Kompası',
        subtitle: 'Canlı Kəbə istiqaməti, bucaq və məsafə',
      },
      imsakiye: {
        title: '30 Günlük İmsakiyə',
        subtitle: 'Aylıq cədvəl və Ramazan imsakiyəsi PDF',
      },
      zikirmatik: {
        title: 'Zikrmatik (Təsbeh)',
        subtitle: 'Təsbeh ardıcıllığı, fərdi zikrlər və gündəlik sayğac',
        todayPrefix: 'Bu gün',
      },
      takvim: {
        title: 'Hicri Təqvim & Dini Günlər',
        subtitle: 'Hicri aylar, mübarək gecələr və bayramlar',
      },
      namazogretici: {
        title: 'Tam Namaz Bələdçisi',
        subtitle: 'Namaz qaydası, dəstəmaz, surələr və hökmlər',
      },
      kuran: {
        title: 'Qurani-Kərim',
        subtitle: 'Qızılı Mushaf səhifəsi, tərcümə, səsli dinləmə və ox izləmə',
      },
      bildirimler: {
        title: 'Bildirişlər',
        subtitle: 'Vaxt xəbərdarlıqları və azan səsi',
      },
      konum: { title: 'Məkan Seç' },
      design: {
        title: 'Dizayn & Tema Studiyası',
        subtitlePrefix: 'Aktiv',
        subtitleSuffix: 'Rəng, şrift və toxuma',
      },
    },
  },
  sections: {
    namazogretici: 'Tam Namaz Bələdçisi',
  },
  prayer: {
    localTime: 'Yerli Vaxt',
    currentTimeLabel: 'Hazırda {prayer} vaxtıdır',
    nextAdhan: 'Növbəti azan',
    timeRemainingHeadline: '{prayer} vaxtına',
    remainingShort: 'Qalan',
    nextPrayerShort: 'Növbəti vaxt',
    percentCompleted: '%{percent} tamamlandı',
    kerahatCardTitle: 'Kərahət Vaxtları',
    kerahatMinutesShort: 'dəq',
  },
  wisdom: {
    dailyHadith: 'Günün Hədis-i Şərifi',
    dailyAyah: 'Günün Ayət-i Kəriməsi',
    topic: 'Mövzu',
    openQuran: 'Quranı Aç',
  },
  history: {
    title: 'Tarixdə Bu Gün',
    prevDay: 'Əvvəlki gün',
    nextDay: 'Növbəti gün',
    backToToday: 'Bu günə qayıt',
    hijriCalendar: 'Hicri Təqvim',
    inIslamicHistory: 'İslam Tarixində {hijri}',
  },
  quran: {
    modeBoth: 'Tərcümə + Ərəbcə',
    modeMushaf: 'Mushaf Səhifəsi',
    modeTurkish: 'Yalnız Tərcümə',
    modeArabic: 'Yalnız Ərəbcə',
    mushafPaged: 'Tək Səhifə (Kitab)',
    mushafScroll: 'Bütün Səhifələr',
    prevPage: 'Əvvəlki',
    nextPage: 'Növbəti',
    selectedAyah: 'Seçilmiş Ayə',
    listenAyah: 'Dinlə',
    pause: 'Dayandır',
    bookmarkHere: 'Qaldığım Yer',
    pageWord: 'Səhifə',
    juzWord: 'Cüz',
  },
});

export const bs: TranslationDict = mergeBase(en, {
  app: {
    name: 'Vaktija & Časni Kur’an',
    shortName: 'Vaktija & Kur’an',
    backToPrayers: 'Nazad na namaske vaktove',
    close: 'Zatvori',
    cancel: 'Otkaži',
    save: 'Sačuvaj',
    reset: 'Resetuj',
    copy: 'Kopiraj',
    copied: 'Kopirano',
    retry: 'Pokušaj ponovo',
    loading: 'Učitavanje...',
    changeDesign: 'Promijeni dizajn',
    allFeaturesMenu: 'Sve funkcije (Meni)',
    offlineBanner: 'Offline režim — Koriste se sačuvani podaci',
    installApp: 'Instaliraj aplikaciju',
    addToHomeScreen: 'Dodaj na početni ekran',
  },
  header: {
    design: 'Dizajn',
    menu: 'Meni',
    openMenuAria: 'Otvori meni aplikacije',
    closeMenuAria: 'Zatvori meni',
  },
  menu: {
    title: 'Meni',
    languageGroup: 'Jezik / Language',
    languageLabel: 'Jezik aplikacije',
    languageSubtitle: 'Prevodi sve ekrane, namaske vaktove i prijevod Kur’ana',
    showAllLanguages: 'Prikaži sve jezike',
    hideAllLanguages: 'Sakrij jezike',
    searchLanguagePlaceholder: 'Pretraži jezik...',
    groupTools: 'Namaski vaktovi & Alati',
    groupLibrary: 'Časni Kur’an & Biblioteka',
    groupSettings: 'Obavještenja & Postavke',
    nav: {
      vakitler: {
        title: 'Namaski vaktovi (Početna)',
        subtitle: 'Vaktija, kerahat, hadis dana i na današnji dan',
      },
      kible: {
        title: 'Kibla kompas',
        subtitle: 'Smjer Kabe uživo, ugao i udaljenost',
      },
      imsakiye: {
        title: 'Vaktija za 30 dana',
        subtitle: 'Mjesečni raspored i ramazanska vaktija PDF',
      },
      zikirmatik: {
        title: 'Zikirmatik (Tespih)',
        subtitle: 'Tespih poslije namaza i dnevni brojač',
        todayPrefix: 'Danas',
      },
      takvim: {
        title: 'Takvim & Mubarek dani',
        subtitle: 'Hidžretski kalendar, mubarek noći i bajrami',
      },
      namazogretici: {
        title: 'Potpuni Vodič za Namaz',
        subtitle: 'Kako klanjati, abdest, sure i propisi',
      },
      kuran: {
        title: 'Časni Kur’an',
        subtitle: 'Pozlaćeni Mushaf, prijevod, audio i praćenje riječi',
      },
      bildirimler: {
        title: 'Obavještenja',
        subtitle: 'Podsjetnici za namaz i zvuk ezana',
      },
      konum: { title: 'Odaberi lokaciju' },
      design: {
        title: 'Dizajn & Teme',
        subtitlePrefix: 'Aktivna',
        subtitleSuffix: 'Boje, fontovi i pozadina',
      },
    },
  },
  sections: {
    namazogretici: 'Potpuni Vodič za Namaz',
  },
  prayer: {
    localTime: 'Lokalno vrijeme',
    currentTimeLabel: 'Trenutno: {prayer}',
    nextAdhan: 'Sljedeći ezan',
    timeRemainingHeadline: 'Do {prayer}',
    remainingShort: 'Preostalo',
    nextPrayerShort: 'Sljedeći namaz',
    percentCompleted: '{percent}% prošlo',
    kerahatCardTitle: 'Kerahat vremena',
    kerahatMinutesShort: 'min',
  },
  wisdom: {
    dailyHadith: 'Hadis dana',
    dailyAyah: 'Ajet dana',
    topic: 'Tema',
    openQuran: 'Otvori Kur’an',
  },
  history: {
    title: 'Na današnji dan',
    prevDay: 'Prethodni dan',
    nextDay: 'Sljedeći dan',
    backToToday: 'Nazad na danas',
    hijriCalendar: 'Hidžretski kalendar',
    inIslamicHistory: 'U islamskoj historiji · {hijri}',
  },
  quran: {
    modeBoth: 'Arapski + Prijevod',
    modeMushaf: 'Mushaf stranica',
    modeTurkish: 'Samo prijevod',
    modeArabic: 'Samo arapski',
    mushafPaged: 'Jedna stranica (Knjiga)',
    mushafScroll: 'Sve stranice',
    prevPage: 'Preth.',
    nextPage: 'Sljed.',
    selectedAyah: 'Odabrani ajet',
    listenAyah: 'Slušaj',
    pause: 'Pauza',
    bookmarkHere: 'Označi',
    pageWord: 'Str.',
    juzWord: 'Džuz',
  },
});

export const uz: TranslationDict = mergeBase(tr, {
  app: {
    name: 'Namoz Vaqtlari va Qur’oni Karim Ilovasi',
    shortName: 'Namoz Vaqtlari & Qur’on',
    backToPrayers: 'Namoz vaqtlariga qaytish',
    close: 'Yopish',
    cancel: 'Bekor qilish',
    save: 'Saqlash',
    reset: 'Qayta tiklash',
    copy: 'Nusxalash',
    copied: 'Nusxalandi',
    retry: 'Qayta urinish',
    loading: 'Yuklanmoqda...',
    changeDesign: 'Dizaynni O‘zgartirish',
    allFeaturesMenu: 'Barcha Imkoniyatlar (Menyu)',
    offlineBanner: 'Oflayn rejim — Saqlangan ma’lumotlar ishlatilmoqda',
    installApp: 'Ilovani o‘rnatish',
    addToHomeScreen: 'Bosh ekranga qo‘shish',
  },
  header: {
    design: 'Dizayn',
    menu: 'Menyu',
    openMenuAria: 'Ilova menyusini ochish',
    closeMenuAria: 'Menyuni yopish',
  },
  menu: {
    title: 'Menyu',
    languageGroup: 'Til tanlash / Language',
    languageLabel: 'Ilova tili',
    languageSubtitle: 'Barcha ekranlar, namoz vaqtlari va ma’nolar tarjimasini o‘zgartiradi',
    showAllLanguages: 'Barcha tillarni ko‘rsatish',
    hideAllLanguages: 'Tillarni yashirish',
    searchLanguagePlaceholder: 'Til qidirish...',
    groupTools: 'Namoz Vaqtlari & Vositalar',
    groupLibrary: 'Qur’oni Karim & Kutubxona',
    groupSettings: 'Bildirishnomalar & Sozlamalar',
    nav: {
      vakitler: {
        title: 'Namoz Vaqtlari (Bosh ekran)',
        subtitle: 'Namoz vaqtlari, karohiyat, kun hadisi va tarix',
      },
      kible: {
        title: 'Qibla Kompasi',
        subtitle: 'Jonli Ka’ba yo‘nalishi, burchak va masofa',
      },
      imsakiye: {
        title: '30 Kunlik Taqvim',
        subtitle: 'Oylik jadval va Ramazon taqvimi PDF',
      },
      zikirmatik: {
        title: 'Zikrmatik (Tasbeh)',
        subtitle: 'Tasbeh zanjiri va kunlik zikr hisoblagichi',
        todayPrefix: 'Bugun',
      },
      takvim: {
        title: 'Hijriy Taqvim & Muborak Kunlar',
        subtitle: 'Hijriy oylar, muborak kechalar va hayitlar',
      },
      namazogretici: {
        title: 'To‘liq Namoz Qo‘llanmasi',
        subtitle: 'Namoz o‘qish tartibi, tahorat, suralar va qoidalar',
      },
      kuran: {
        title: 'Qur’oni Karim',
        subtitle: 'Zarhal Mushaf sahifasi, tarjima, audio va so‘z ko‘rsatkichi',
      },
      bildirimler: {
        title: 'Bildirishnomalar',
        subtitle: 'Vaqt eslatmalari va azon ovozi',
      },
      konum: { title: 'Joylashuvni tanlash' },
      design: {
        title: 'Dizayn & Mavzu Studiyasi',
        subtitlePrefix: 'Faol',
        subtitleSuffix: 'Ranglar, shrift va fon',
      },
    },
  },
  sections: {
    namazogretici: 'To‘liq Namoz Qo‘llanmasi',
  },
  prayer: {
    localTime: 'Mahalliy vaqt',
    currentTimeLabel: 'Hozirgi vaqt: {prayer}',
    nextAdhan: 'Keyingi azon',
    timeRemainingHeadline: '{prayer} vaqtigacha',
    remainingShort: 'Qoldi',
    nextPrayerShort: 'Keyingi namoz',
    percentCompleted: '{percent}% o‘tdi',
    kerahatCardTitle: 'Karohiyat Vaqtlari',
    kerahatMinutesShort: 'daq',
  },
  wisdom: {
    dailyHadith: 'Kunning Hadisi Sharifi',
    dailyAyah: 'Kunning Oyati Karimasi',
    topic: 'Mavzu',
    openQuran: 'Qur’onni ochish',
  },
  history: {
    title: 'Tarixda Bugun',
    prevDay: 'Oldingi kun',
    nextDay: 'Keyingi kun',
    backToToday: 'Bugunga qaytish',
    hijriCalendar: 'Hijriy Taqvim',
    inIslamicHistory: 'Islom tarixida · {hijri}',
  },
  quran: {
    modeBoth: 'Tarjima + Arabcha',
    modeMushaf: 'Mushaf Sahifasi',
    modeTurkish: 'Faqat Tarjima',
    modeArabic: 'Faqat Arabcha',
    mushafPaged: 'Bir Sahifa (Kitob)',
    mushafScroll: 'Barcha Sahifalar',
    prevPage: 'Oldingi',
    nextPage: 'Keyingi',
    selectedAyah: 'Tanlangan Oyat',
    listenAyah: 'Tinglash',
    pause: 'To‘xtatish',
    bookmarkHere: 'Xatcho‘p',
    pageWord: 'Sahifa',
    juzWord: 'Juz',
  },
});

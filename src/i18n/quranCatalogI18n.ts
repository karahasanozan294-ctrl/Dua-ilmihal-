import { AppLanguage } from './languages';
import { QuranReciter } from '../data/quranCatalog';

// 114 Surah names indexed 0..113 (Surah 1..114)
// Standard Latin/English names, Russian Cyrillic Islamic names, Uzbek, Azerbaijani, Bosnian, Indonesian, German, French, Spanish
const SURAH_NAMES_EN: readonly string[] = [
  'Al-Fatihah', 'Al-Baqarah', 'Ali ‘Imran', 'An-Nisa', 'Al-Ma’idah', 'Al-An‘am', 'Al-A‘raf', 'Al-Anfal', 'At-Tawbah', 'Yunus',
  'Hud', 'Yusuf', 'Ar-Ra‘d', 'Ibrahim', 'Al-Hijr', 'An-Nahl', 'Al-Isra', 'Al-Kahf', 'Maryam', 'Taha',
  'Al-Anbiya', 'Al-Hajj', 'Al-Mu’minun', 'An-Nur', 'Al-Furqan', 'Ash-Shu‘ara', 'An-Naml', 'Al-Qasas', 'Al-‘Ankabut', 'Ar-Rum',
  'Luqman', 'As-Sajdah', 'Al-Ahzab', 'Saba', 'Fatir', 'Ya-Sin', 'As-Saffat', 'Sad', 'Az-Zumar', 'Ghafir',
  'Fussilat', 'Ash-Shuraa', 'Az-Zukhruf', 'Ad-Dukhan', 'Al-Jathiyah', 'Al-Ahqaf', 'Muhammad', 'Al-Fath', 'Al-Hujurat', 'Qaf',
  'Adh-Dhariyat', 'At-Tur', 'An-Najm', 'Al-Qamar', 'Ar-Rahman', 'Al-Waqi‘ah', 'Al-Hadid', 'Al-Mujadila', 'Al-Hashr', 'Al-Mumtahanah',
  'As-Saf', 'Al-Jumu‘ah', 'Al-Munafiqun', 'At-Taghabun', 'At-Talaq', 'At-Tahrim', 'Al-Mulk', 'Al-Qalam', 'Al-Haqqah', 'Al-Ma‘arij',
  'Nuh', 'Al-Jinn', 'Al-Muzzammil', 'Al-Muddaththir', 'Al-Qiyamah', 'Al-Insan', 'Al-Mursalat', 'An-Naba', 'An-Nazi‘at', '‘Abasa',
  'At-Takwir', 'Al-Infitar', 'Al-Mutaffifin', 'Al-Inshiqaq', 'Al-Buruj', 'At-Tariq', 'Al-A‘la', 'Al-Ghashiyah', 'Al-Fajr', 'Al-Balad',
  'Ash-Shams', 'Al-Layl', 'Ad-Duhaa', 'Ash-Sharh', 'At-Tin', 'Al-‘Alaq', 'Al-Qadr', 'Al-Bayyinah', 'Az-Zalzalah', 'Al-‘Adiyat',
  'Al-Qari‘ah', 'At-Takathur', 'Al-‘Asr', 'Al-Humazah', 'Al-Fil', 'Quraysh', 'Al-Ma‘un', 'Al-Kawthar', 'Al-Kafirun', 'An-Nasr',
  'Al-Masad', 'Al-Ikhlas', 'Al-Falaq', 'An-Nas',
];

const SURAH_NAMES_RU: readonly string[] = [
  'Аль-Фатиха', 'Аль-Бакара', 'Али Имран', 'Ан-Ниса', 'Аль-Маида', 'Аль-Анам', 'Аль-Араф', 'Аль-Анфаль', 'Ат-Тауба', 'Юнус',
  'Худ', 'Юсуф', 'Ар-Рад', 'Ибрахим', 'Аль-Хиджр', 'Ан-Нахль', 'Аль-Исра', 'Аль-Кахф', 'Марьям', 'Та Ха',
  'Аль-Анбия', 'Аль-Хаджж', 'Аль-Муминун', 'Ан-Нур', 'Аль-Фуркан', 'Аш-Шуара', 'Ан-Намль', 'Аль-Касас', 'Аль-Анкабут', 'Ар-Рум',
  'Лукман', 'Ас-Саджда', 'Аль-Ахзаб', 'Саба', 'Фатыр', 'Я Син', 'Ас-Саффат', 'Сад', 'Аз-Зумар', 'Гафир',
  'Фуссылят', 'Аш-Шура', 'Аз-Зухруф', 'Ад-Духан', 'Аль-Джасия', 'Аль-Ахкаф', 'Мухаммад', 'Аль-Фатх', 'Аль-Худжурат', 'Каф',
  'Аз-Зарият', 'Ат-Тур', 'Ан-Наджм', 'Аль-Камар', 'Ар-Рахман', 'Аль-Вакиа', 'Аль-Хадид', 'Аль-Муджадиля', 'Аль-Хашр', 'Аль-Мумтахана',
  'Ас-Сафф', 'Аль-Джумуа', 'Аль-Мунафикун', 'Ат-Тагабун', 'Ат-Таляк', 'Ат-Тахрим', 'Аль-Мульк', 'Аль-Калям', 'Аль-Хакка', 'Аль-Мааридж',
  'Нух', 'Аль-Джинн', 'Аль-Муззаммиль', 'Аль-Муддассир', 'Аль-Кияма', 'Аль-Инсан', 'Аль-Мурсалят', 'Ан-Наба', 'Ан-Назиат', 'Абаса',
  'Ат-Таквир', 'Аль-Инфитар', 'Аль-Мутаффифин', 'Аль-Иншикак', 'Аль-Бурудж', 'Ат-Тарик', 'Аль-Аля', 'Аль-Гашия', 'Аль-Фаджр', 'Аль-Балад',
  'Аш-Шамс', 'Аль-Ляйль', 'Ад-Духа', 'Аш-Шарх', 'Ат-Тин', 'Аль-Аляк', 'Аль-Кадр', 'Аль-Баййина', 'Аз-Зальзаля', 'Аль-Адият',
  'Аль-Кариа', 'Ат-Такасур', 'Аль-Аср', 'Аль-Хумаза', 'Аль-Филь', 'Курайш', 'Аль-Маун', 'Аль-Каусар', 'Аль-Кафирун', 'Ан-Наср',
  'Аль-Масад', 'Аль-Ихлас', 'Аль-Фаляк', 'Ан-Нас',
];

const SURAH_NAMES_AZ: readonly string[] = [
  'Fatihə', 'Bəqərə', 'Ali-İmran', 'Nisa', 'Maidə', 'Ənam', 'Əraf', 'Ənfal', 'Tövbə', 'Yunus',
  'Hud', 'Yusuf', 'Rəd', 'İbrahim', 'Hicr', 'Nəhl', 'İsra', 'Kəhf', 'Məryəm', 'Taha',
  'Ənbiya', 'Həcc', 'Muminun', 'Nur', 'Furqan', 'Şuəra', 'Nəml', 'Qəsəs', 'Ənkəbut', 'Rum',
  'Loğman', 'Səcdə', 'Əhzab', 'Səba', 'Fatir', 'Yasin', 'Saffat', 'Sad', 'Zumər', 'Ğafir',
  'Fussilət', 'Şura', 'Zuxruf', 'Duxan', 'Casiyə', 'Əhqaf', 'Məhəmməd', 'Fəth', 'Hucurat', 'Qaf',
  'Zariyat', 'Tur', 'Nəcm', 'Qəmər', 'Rəhman', 'Vaqiə', 'Hədid', 'Mucadələ', 'Həşr', 'Mumtəhinə',
  'Saff', 'Cümə', 'Munafiqun', 'Təğabun', 'Təlaq', 'Təhrim', 'Mülk', 'Qələm', 'Haqqə', 'Məaric',
  'Nuh', 'Cin', 'Muzzəmmil', 'Muddəssir', 'Qiyamət', 'İnsan', 'Mursəlat', 'Nəbə', 'Naziat', 'Əbəsə',
  'Təkvir', 'İnfitar', 'Mutəffifin', 'İnşiqaq', 'Buruc', 'Tariq', 'Əla', 'Ğaşiyə', 'Fəcr', 'Bələd',
  'Şəms', 'Leyl', 'Duha', 'İnşirah', 'Tin', 'Ələq', 'Qədr', 'Bəyyinə', 'Zilzal', 'Adiyat',
  'Qariə', 'Təkasur', 'Əsr', 'Huməzə', 'Fil', 'Qüreyş', 'Maun', 'Kövsər', 'Kafirun', 'Nəsr',
  'Məsəd (Təbbət)', 'İxlas', 'Fələq', 'Nas',
];

const SURAH_NAMES_UZ: readonly string[] = [
  'Fotiha', 'Baqara', 'Oli Imron', 'Niso', 'Moida', 'An’om', 'A’rof', 'Anfol', 'Tavba', 'Yunus',
  'Hud', 'Yusuf', 'Ra’d', 'Ibrohim', 'Hijr', 'Nahl', 'Isro', 'Kahf', 'Maryam', 'Toho',
  'Anbiyo', 'Haj', 'Mu’minun', 'Nur', 'Furqon', 'Shuaro', 'Naml', 'Qasas', 'Ankabut', 'Rum',
  'Luqmon', 'Sajda', 'Ahzob', 'Saba', 'Fotir', 'Yosin', 'Soffat', 'Sod', 'Zumar', 'G‘ofir',
  'Fussilat', 'Sho‘ro', 'Zuxruf', 'Duxon', 'Josiya', 'Ahqof', 'Muhammad', 'Fath', 'Hujurot', 'Qof',
  'Zoriyot', 'Tur', 'Najm', 'Qamar', 'Rahmon', 'Voqea', 'Hadid', 'Mujodala', 'Hashr', 'Mumtahana',
  'Sof', 'Juma', 'Munofiqun', 'Tag‘obun', 'Taloq', 'Tahrim', 'Mulk', 'Qalam', 'Haqqa', 'Maorij',
  'Nuh', 'Jin', 'Muzzammil', 'Muddassir', 'Qiyomat', 'Inson', 'Mursalat', 'Naba', 'Nazi’at', 'Abasa',
  'Takvir', 'Infitor', 'Mutoffifin', 'Inshiqoq', 'Buruj', 'Toriq', 'A’lo', 'G‘oshiya', 'Fajr', 'Balad',
  'Shams', 'Layl', 'Zuho', 'Sharh', 'Tin', 'Alaq', 'Qadr', 'Bayyina', 'Zalzala', 'Odiyot',
  'Qoria', 'Takosur', 'Asr', 'Humaza', 'Fil', 'Quraysh', 'Mo‘un', 'Kavsar', 'Kofirun', 'Nasr',
  'Masad', 'Ixlos', 'Falaq', 'Nos',
];

export function getLocalizedSurahName(
  surahNumber: number,
  nameTr: string,
  nameAr: string,
  lang: AppLanguage
): string {
  const idx = surahNumber - 1;
  if (lang === 'tr') return nameTr;
  if (lang === 'ar' || lang === 'ur') return nameAr;
  if (lang === 'ru') return SURAH_NAMES_RU[idx] ?? nameTr;
  if (lang === 'az') return SURAH_NAMES_AZ[idx] ?? nameTr;
  if (lang === 'uz') return SURAH_NAMES_UZ[idx] ?? nameTr;
  if (lang === 'bs') return SURAH_NAMES_EN[idx]?.replace(/^Al-|^An-|^Ar-|^As-|^Ash-|^At-|^Az-|^Ad-|^Adh-/, '') ?? nameTr;
  return SURAH_NAMES_EN[idx] ?? nameTr;
}

export function getLocalizedSurahSelectLabel(
  surahNumber: number,
  nameTr: string,
  nameAr: string,
  ayahCount: number,
  lang: AppLanguage,
  surahWord: string,
  ayahWord: string
): string {
  const name = getLocalizedSurahName(surahNumber, nameTr, nameAr, lang);
  if (lang === 'ar' || lang === 'ur') {
    return `${surahNumber}. ${surahWord} ${name} (${ayahCount} ${ayahWord})`;
  }
  if (lang === 'ru') {
    return `${surahNumber}. ${surahWord} ${name} (${ayahCount} ${ayahWord})`;
  }
  if (lang === 'tr' || lang === 'az' || lang === 'uz') {
    return `${surahNumber}. ${name} ${surahWord} (${ayahCount} ${ayahWord})`;
  }
  return `${surahNumber}. ${surahWord} ${name} (${ayahCount} ${ayahWord})`;
}

const RECITER_I18N: Record<
  string,
  Partial<Record<'en' | 'ru' | 'ar' | 'ur' | 'az' | 'uz' | 'de' | 'fr' | 'id' | 'bs' | 'es', { name: string; origin: string; style: string }>>
> = {
  alafasy: {
    en: { name: 'Mishary Rashid Alafasy', origin: 'Kuwait', style: 'Murattal' },
    ru: { name: 'Мишари Рашид аль-Афаси', origin: 'Кувейт', style: 'Муратталь' },
    ar: { name: 'مشاري راشد العفاسي', origin: 'الكويت', style: 'مرتل' },
    ur: { name: 'مشاری راشد العفاسی', origin: 'کویت', style: 'مرتل' },
    az: { name: 'Mişari Rəşid əl-Əfasi', origin: 'Küveyt', style: 'Mürəttəl' },
    uz: { name: 'Mishoriy Roshid al-Afosiy', origin: 'Quvayt', style: 'Murattal' },
  },
  husary: {
    en: { name: 'Mahmoud Khalil Al-Husary', origin: 'Egypt · Master Qari', style: 'Murattal' },
    ru: { name: 'Махмуд Халиль аль-Хусари', origin: 'Египет · Курра', style: 'Муратталь' },
    ar: { name: 'محمود خليل الحصري', origin: 'مصر · شيخ المقارئ', style: 'مرتل' },
    ur: { name: 'محمود خلیل الحصری', origin: 'مصر', style: 'مرتل' },
    az: { name: 'Mahmud Xəlil əl-Hüsəri', origin: 'Misir', style: 'Mürəttəl' },
    uz: { name: 'Mahmud Xalil al-Husariy', origin: 'Misr', style: 'Murattal' },
  },
  'husary-muallim': {
    en: { name: 'Mahmoud Khalil Al-Husary (Muallim)', origin: 'Egypt · Teacher', style: 'Teaching / Slow' },
    ru: { name: 'Махмуд Халиль аль-Хусари (Муаллим)', origin: 'Египет · Учитель', style: 'Обучающий / Медленный' },
    ar: { name: 'محمود خليل الحصري (المعلم)', origin: 'مصر · تعليم التلاوة', style: 'معلم / متأنٍ' },
    ur: { name: 'محمود خلیل الحصری (معلم)', origin: 'مصر · تعلیمی', style: 'معلم / ٹھہر کر' },
    az: { name: 'Mahmud Xəlil əl-Hüsəri (Müəllim)', origin: 'Misir · Təlim', style: 'Təlim / Yavaş' },
    uz: { name: 'Mahmud Xalil al-Husariy (Muallim)', origin: 'Misr · Ta’limiy', style: 'Ta’lim / Sekin' },
  },
  'abdulbasit-murattal': {
    en: { name: 'Abdul Basit Abdus Samad (Murattal)', origin: 'Egypt · Qari', style: 'Murattal' },
    ru: { name: 'Абдуль-Басит Абдус-Самад (Муратталь)', origin: 'Египет', style: 'Муратталь' },
    ar: { name: 'عبد الباسط عبد الصمد (مرتل)', origin: 'مصر', style: 'مرتل' },
    ur: { name: 'عبدالباسط عبدالصمد (مرتل)', origin: 'مصر', style: 'مرتل' },
    az: { name: 'Əbdülbasit Əbdüssəməd (Mürəttəl)', origin: 'Misir', style: 'Mürəttəl' },
    uz: { name: 'Abdulbosit Abdussamad (Murattal)', origin: 'Misr', style: 'Murattal' },
  },
  'abdulbasit-mujawwad': {
    en: { name: 'Abdul Basit Abdus Samad (Mujawwad)', origin: 'Egypt · Qari', style: 'Melodic / Tajwid' },
    ru: { name: 'Абдуль-Басит Абдус-Самад (Муджаввад)', origin: 'Египет', style: 'Мелодичный / Таджвид' },
    ar: { name: 'عبد الباسط عبد الصمد (مجود)', origin: 'مصر', style: 'مجود / مقامات' },
    ur: { name: 'عبدالباسط عبدالصمد (مجود)', origin: 'مصر', style: 'مجود / تجویدی' },
    az: { name: 'Əbdülbasit Əbdüssəməd (Mücəvvəd)', origin: 'Misir', style: 'Məqamlı / Təcvidli' },
    uz: { name: 'Abdulbosit Abdussamad (Mujavvad)', origin: 'Misr', style: 'Maqomli / Tajvidli' },
  },
  'minshawi-murattal': {
    en: { name: 'Muhammad Siddiq Al-Minshawi', origin: 'Egypt · Qari', style: 'Murattal' },
    ru: { name: 'Мухаммад Сиддик аль-Миншави', origin: 'Египет', style: 'Муратталь' },
    ar: { name: 'محمد صديق المنشاوي', origin: 'مصر', style: 'مرتل' },
    ur: { name: 'محمد صدیق المنشاوی', origin: 'مصر', style: 'مرتل' },
    az: { name: 'Məhəmməd Siddiq əl-Minşavi', origin: 'Misir', style: 'Mürəttəl' },
    uz: { name: 'Muhammad Siddiq al-Minshaviy', origin: 'Misr', style: 'Murattal' },
  },
  'minshawi-mujawwad': {
    en: { name: 'Muhammad Siddiq Al-Minshawi (Mujawwad)', origin: 'Egypt · Qari', style: 'Mujawwad' },
    ru: { name: 'Мухаммад Сиддик аль-Миншави (Муджаввад)', origin: 'Египет', style: 'Муджаввад' },
    ar: { name: 'محمد صديق المنشاوي (مجود)', origin: 'مصر', style: 'مجود' },
    ur: { name: 'محمد صدیق المنشاوی (مجود)', origin: 'مصر', style: 'مجود' },
    az: { name: 'Məhəmməd Siddiq əl-Minşavi (Mücəvvəd)', origin: 'Misir', style: 'Məqamlı' },
    uz: { name: 'Muhammad Siddiq al-Minshaviy (Mujavvad)', origin: 'Misr', style: 'Maqomli' },
  },
  'mustafa-ismail': {
    en: { name: 'Mustafa Ismail', origin: 'Egypt · Shaykh al-Qurra', style: 'Mujawwad' },
    ru: { name: 'Мустафа Исмаиль', origin: 'Египет · Шейх чтецов', style: 'Мелодичный' },
    ar: { name: 'مصطفى إسماعيل', origin: 'مصر · شيخ القراء', style: 'مجود' },
    ur: { name: 'مصطفی اسماعیل', origin: 'مصر', style: 'مجود' },
  },
  tablawi: {
    en: { name: 'Muhammad Mahmoud At-Tablawi', origin: 'Egypt · Qari', style: 'Mujawwad' },
    ru: { name: 'Мухаммад ат-Таблави', origin: 'Египет', style: 'Мелодичный' },
    ar: { name: 'محمد محمود الطبلاوي', origin: 'مصر', style: 'مجود' },
    ur: { name: 'محمد الطبلوی', origin: 'مصر', style: 'مجود' },
  },
  banna: {
    en: { name: 'Mahmoud Ali Al-Banna', origin: 'Egypt · Qari', style: 'Murattal' },
    ru: { name: 'Махмуд Али аль-Банна', origin: 'Египет', style: 'Муратталь' },
    ar: { name: 'محمود علي البنا', origin: 'مصر', style: 'مرتل' },
    ur: { name: 'محمود علی البنا', origin: 'مصر', style: 'مرتل' },
  },
  sudais: {
    en: { name: 'Abdurrahman As-Sudais', origin: 'Makkah · Imam of Al-Haram', style: 'Murattal' },
    ru: { name: 'Абдуррахман ас-Судейс', origin: 'Мекка · Имам аль-Харама', style: 'Муратталь' },
    ar: { name: 'عبد الرحمن السديس', origin: 'مكة · إمام الحرم', style: 'مرتل' },
    ur: { name: 'عبدالرحمن السدیس', origin: 'مکہ مکرمہ · امام حرم', style: 'مرتل' },
  },
  shuraim: {
    en: { name: 'Saud Ash-Shuraim', origin: 'Makkah · Imam of Al-Haram', style: 'Fluent / Hadr' },
    ru: { name: 'Сауд аш-Шурейм', origin: 'Мекка · Имам аль-Харама', style: 'Быстрый (Хадр)' },
    ar: { name: 'سعود الشريم', origin: 'مكة · إمام الحرم', style: 'حدر / متدفق' },
    ur: { name: 'سعود الشریم', origin: 'مکہ مکرمہ · امام حرم', style: 'مرتل / رواں' },
  },
  maher: {
    en: { name: 'Maher Al-Muaiqly', origin: 'Makkah · Imam of Al-Haram', style: 'Murattal' },
    ru: { name: 'Махер аль-Муайкли', origin: 'Мекка · Имам аль-Харама', style: 'Муратталь' },
    ar: { name: 'ماهر المعيقلي', origin: 'مكة · إمام الحرم', style: 'مرتل' },
    ur: { name: 'ماہر المعیقلی', origin: 'مکہ مکرمہ · امام حرم', style: 'مرتل' },
  },
  dossari: {
    en: { name: 'Yasser Ad-Dosari', origin: 'Makkah · Imam of Al-Haram', style: 'Murattal' },
    ru: { name: 'Ясир ад-Досари', origin: 'Мекка · Имам аль-Харама', style: 'Муратталь' },
    ar: { name: 'ياسر الدوسري', origin: 'مكة · إمام الحرم', style: 'مرتل' },
    ur: { name: 'یاسر الدوسری', origin: 'مکہ مکرمہ', style: 'مرتل' },
  },
  hudhaify: {
    en: { name: 'Ali Al-Hudhaify', origin: 'Madinah · Masjid an-Nabawi', style: 'Murattal' },
    ru: { name: 'Али аль-Хузайфи', origin: 'Медина · Мечеть Пророка', style: 'Муратталь' },
    ar: { name: 'علي الحذيفي', origin: 'المدينة · المسجد النبوي', style: 'مرتل' },
    ur: { name: 'علی الحذیفی', origin: 'مدینہ منورہ', style: 'مرتل' },
  },
  ayyoub: {
    en: { name: 'Muhammad Ayyoub', origin: 'Madinah · Masjid an-Nabawi', style: 'Hijaz Maqam' },
    ru: { name: 'Мухаммад Айюб', origin: 'Медина · Мечеть Пророка', style: 'Макам Хиджаз' },
    ar: { name: 'محمد أيوب', origin: 'المدينة · المسجد النبوي', style: 'مقام الحجاز' },
    ur: { name: 'محمد ایوب', origin: 'مدینہ منورہ', style: 'حجاز مقام' },
  },
  ghamadi: {
    en: { name: 'Saad Al-Ghamdi', origin: 'Saudi Arabia', style: 'Murattal' },
    ru: { name: 'Саад аль-Гамиди', origin: 'Саудовская Аравия', style: 'Муратталь' },
    ar: { name: 'سعد الغامدي', origin: 'السعودية', style: 'مرتل' },
    ur: { name: 'سعد الغامدی', origin: 'سعودی عرب', style: 'مرتل' },
  },
  shatri: {
    en: { name: 'Abu Bakr Ash-Shatri', origin: 'Jeddah · Qari', style: 'Murattal' },
    ru: { name: 'Абу Бакр аш-Шатри', origin: 'Джидда', style: 'Муратталь' },
    ar: { name: 'أبو بكر الشاطري', origin: 'جدة', style: 'مرتل' },
    ur: { name: 'ابوبکر الشاطری', origin: 'جدہ', style: 'مرتل' },
  },
  qatami: {
    en: { name: 'Nasser Al-Qatami', origin: 'Riyadh', style: 'Murattal' },
    ru: { name: 'Насир аль-Катами', origin: 'Эр-Рияд', style: 'Муратталь' },
    ar: { name: 'ناصر القطامي', origin: 'الرياض', style: 'مرتل' },
    ur: { name: 'ناصر القطامی', origin: 'ریاض', style: 'مرتل' },
  },
  rifai: {
    en: { name: 'Hani Ar-Rifai', origin: 'Jeddah', style: 'Soulful Murattal' },
    ru: { name: 'Хани ар-Рифаи', origin: 'Джидда', style: 'Душевный муратталь' },
    ar: { name: 'هاني الرفاعي', origin: 'جدة', style: 'مرتل خاشع' },
    ur: { name: 'ہانی الرفاعی', origin: 'جدہ', style: 'مرتل' },
  },
};

export function getLocalizedReciter(
  reciter: QuranReciter,
  lang: AppLanguage
): { name: string; origin: string; style: string } {
  if (lang === 'tr') {
    return { name: reciter.nameTr, origin: reciter.originTr, style: reciter.styleTr };
  }
  const map = RECITER_I18N[reciter.id];
  const direct = map?.[lang as keyof typeof map];
  if (direct) return direct;
  const fallbackEn = map?.en;
  if (fallbackEn) return fallbackEn;
  return { name: reciter.nameTr, origin: reciter.originTr, style: reciter.styleTr };
}

const LEARNING_PASSAGE_TITLES: Record<
  string,
  Partial<Record<AppLanguage, string>>
> = {
  fatiha: {
    tr: 'Fâtiha Suresi',
    en: 'Surah Al-Fatihah',
    ru: 'Сура Аль-Фатиха',
    ar: 'سورة الفاتحة',
    ur: 'سورۃ الفاتحہ',
    az: 'Fatihə surəsi',
    uz: 'Fotiha surasi',
    bs: 'Sura Fatiha',
    de: 'Sure Al-Fatiha',
    fr: 'Sourate Al-Fatiha',
    id: 'Surah Al-Fatihah',
    es: 'Sura Al-Fatiha',
  },
  ihlas: {
    tr: 'İhlâs Suresi',
    en: 'Surah Al-Ikhlas',
    ru: 'Сура Аль-Ихлас',
    ar: 'سورة الإخلاص',
    ur: 'سورۃ الاخلاص',
    az: 'İxlas surəsi',
    uz: 'Ixlos surasi',
    bs: 'Sura Ihlas',
    de: 'Sure Al-Ichlas',
    fr: 'Sourate Al-Ikhlas',
    id: 'Surah Al-Ikhlas',
    es: 'Sura Al-Ijlas',
  },
  kevser: {
    tr: 'Kevser Suresi',
    en: 'Surah Al-Kawthar',
    ru: 'Сура Аль-Каусар',
    ar: 'سورة الكوثر',
    ur: 'سورۃ الکوثر',
    az: 'Kövsər surəsi',
    uz: 'Kavsar surasi',
    bs: 'Sura Kevser',
    de: 'Sure Al-Kauthar',
    fr: 'Sourate Al-Kawthar',
    id: 'Surah Al-Kautsar',
    es: 'Sura Al-Káuzar',
  },
  asr: {
    tr: 'Asr Suresi',
    en: 'Surah Al-‘Asr',
    ru: 'Сура Аль-Аср',
    ar: 'سورة العصر',
    ur: 'سورۃ العصر',
    az: 'Əsr surəsi',
    uz: 'Asr surasi',
    bs: 'Sura Asr',
    de: 'Sure Al-Asr',
    fr: 'Sourate Al-Asr',
    id: 'Surah Al-Asr',
    es: 'Sura Al-Asr',
  },
  felak: {
    tr: 'Felak Suresi',
    en: 'Surah Al-Falaq',
    ru: 'Сура Аль-Фаляк',
    ar: 'سورة الفلق',
    ur: 'سورۃ الفلق',
    az: 'Fələq surəsi',
    uz: 'Falaq surasi',
    bs: 'Sura Felek',
    de: 'Sure Al-Falaq',
    fr: 'Sourate Al-Falaq',
    id: 'Surah Al-Falaq',
    es: 'Sura Al-Falaq',
  },
  nas: {
    tr: 'Nâs Suresi',
    en: 'Surah An-Nas',
    ru: 'Сура Ан-Нас',
    ar: 'سورة الناس',
    ur: 'سورۃ الناس',
    az: 'Nas surəsi',
    uz: 'Nos surasi',
    bs: 'Sura Nas',
    de: 'Sure An-Nas',
    fr: 'Sourate An-Nas',
    id: 'Surah An-Nas',
    es: 'Sura An-Nas',
  },
  fil: {
    tr: 'Fîl Suresi',
    en: 'Surah Al-Fil',
    ru: 'Сура Аль-Филь',
    ar: 'سورة الفيل',
    ur: 'سورۃ الفیل',
    az: 'Fil surəsi',
    uz: 'Fil surasi',
    bs: 'Sura Fil',
    de: 'Sure Al-Fil',
    fr: 'Sourate Al-Fil',
    id: 'Surah Al-Fil',
    es: 'Sura Al-Fil',
  },
  kureys: {
    tr: 'Kureyş Suresi',
    en: 'Surah Quraysh',
    ru: 'Сура Курайш',
    ar: 'سورة قريش',
    ur: 'سورۃ قریش',
    az: 'Qüreyş surəsi',
    uz: 'Quraysh surasi',
    bs: 'Sura Kurejš',
    de: 'Sure Quraisch',
    fr: 'Sourate Quraysh',
    id: 'Surah Quraisy',
    es: 'Sura Quraish',
  },
  maun: {
    tr: 'Mâûn Suresi',
    en: 'Surah Al-Ma‘un',
    ru: 'Сура Аль-Маун',
    ar: 'سورة الماعون',
    ur: 'سورۃ الماعون',
    az: 'Maun surəsi',
    uz: 'Mo‘un surasi',
    bs: 'Sura Ma’un',
    de: 'Sure Al-Ma’un',
    fr: 'Sourate Al-Maun',
    id: 'Surah Al-Ma’un',
    es: 'Sura Al-Maún',
  },
  kafirun: {
    tr: 'Kâfirûn Suresi',
    en: 'Surah Al-Kafirun',
    ru: 'Сура Аль-Кафирун',
    ar: 'سورة الكافرون',
    ur: 'سورۃ الکافرون',
    az: 'Kafirun surəsi',
    uz: 'Kofirun surasi',
    bs: 'Sura Kafirun',
    de: 'Sure Al-Kafirun',
    fr: 'Sourate Al-Kafirun',
    id: 'Surah Al-Kafirun',
    es: 'Sura Al-Kafirún',
  },
  nasr: {
    tr: 'Nasr Suresi',
    en: 'Surah An-Nasr',
    ru: 'Сура Ан-Наср',
    ar: 'سورة النصر',
    ur: 'سورۃ النصر',
    az: 'Nəsr surəsi',
    uz: 'Nasr surasi',
    bs: 'Sura Nasr',
    de: 'Sure An-Nasr',
    fr: 'Sourate An-Nasr',
    id: 'Surah An-Nasr',
    es: 'Sura An-Nasr',
  },
  tebbet: {
    tr: 'Tebbet Suresi',
    en: 'Surah Al-Masad',
    ru: 'Сура Аль-Масад (Таббат)',
    ar: 'سورة المسد',
    ur: 'سورۃ اللھب',
    az: 'Məsəd (Təbbət) surəsi',
    uz: 'Masad surasi',
    bs: 'Sura Tebbet',
    de: 'Sure Al-Masad',
    fr: 'Sourate Al-Masad',
    id: 'Surah Al-Lahab',
    es: 'Sura Al-Masad',
  },
  'ayetel-kursi': {
    tr: 'Âyetü’l-Kürsî',
    en: 'Ayat al-Kursi',
    ru: 'Аят аль-Курси',
    ar: 'آية الكرسي',
    ur: 'آیت الکرسی',
    az: 'Ayətül-Kürsi',
    uz: 'Oyatul Kursiy',
    bs: 'Ajetul-Kursija',
    de: 'Ayat al-Kursi',
    fr: 'Ayat al-Kursi',
    id: 'Ayat Kursi',
    es: 'Ayat al-Kursi',
  },
  amenerrasulu: {
    tr: 'Âmenerrasûlü',
    en: 'Amana ar-Rasul (2:285–286)',
    ru: 'Амана-р-Расуль (2:285–286)',
    ar: 'آمن الرسول (البقرة ٢٨٥-٢٨٦)',
    ur: 'آمن الرسول (البقرہ ٢٨٥-٢٨٦)',
    az: 'Amənərrəsulu',
    uz: 'Amanar-Rasul (2:285–286)',
    bs: 'Amener-Resulu',
    de: 'Amana ar-Rasul (2:285–286)',
    fr: 'Amana ar-Rasul (2:285–286)',
    id: 'Amanar-Rasul (2:285–286)',
    es: 'Amana ar-Rasul (2:285–286)',
  },
  huvallahullezi: {
    tr: 'Hüvallâhüllezî',
    en: 'Huwallahullazi (59:22–24)',
    ru: 'Хуваллаху-ллязи (59:22–24)',
    ar: 'هو الله الذي (الحشر ٢٢-٢٤)',
    ur: 'ھو اللہ الذی (الحشر ٢٢-٢٤)',
    az: 'Hüvəllahülləzi',
    uz: 'Huvallohullaziy (59:22–24)',
    bs: 'Huvallahullezi (59:22–24)',
    de: 'Huwallahullazi (59:22–24)',
    fr: 'Huwallahullazi (59:22–24)',
    id: 'Huwallahullazi (59:22–24)',
    es: 'Huwallahullazi (59:22–24)',
  },
  'yasin-bas': {
    tr: 'Yâsîn Suresi (Başlangıç)',
    en: 'Surah Ya-Sin (Opening)',
    ru: 'Сура Я Син (Начало)',
    ar: 'سورة يس (البداية)',
    ur: 'سورۃ یٰسین (ابتدائی آیات)',
    az: 'Yasin surəsi (Başlanğıc)',
    uz: 'Yosin surasi (Boshlanishi)',
    bs: 'Sura Jasin (Početak)',
    de: 'Sure Ya-Sin (Anfang)',
    fr: 'Sourate Ya-Sin (Début)',
    id: 'Surah Yasin (Awal)',
    es: 'Sura Ya-Sin (Inicio)',
  },
};

export function getLocalizedPassageTitle(
  presetId: string,
  fallbackTr: string,
  lang: AppLanguage
): string {
  const row = LEARNING_PASSAGE_TITLES[presetId];
  if (!row) return fallbackTr;
  return row[lang] ?? row.en ?? fallbackTr;
}

const FEATURED_PASSAGE_BY_SURAH_AYAH: Record<
  string,
  Partial<Record<AppLanguage, { title: string; subtitle: string }>>
> = {
  '2:255': {
    en: { title: 'Ayat al-Kursi', subtitle: 'Al-Baqarah 255' },
    ru: { title: 'Аят аль-Курси', subtitle: 'Аль-Бакара 255' },
    ar: { title: 'آية الكرسي', subtitle: 'البقرة ٢٥٥' },
    ur: { title: 'آیت الکرسی', subtitle: 'البقرہ ٢٥٥' },
  },
  '2:285': {
    en: { title: 'Amana ar-Rasul', subtitle: 'Al-Baqarah 285–286' },
    ru: { title: 'Амана-р-Расуль', subtitle: 'Аль-Бакара 285–286' },
    ar: { title: 'آمن الرسول', subtitle: 'البقرة ٢٨٥-٢٨٦' },
    ur: { title: 'آمن الرسول', subtitle: 'البقرہ ٢٨٥-٢٨٦' },
  },
  '59:22': {
    en: { title: 'Huwallahullazi', subtitle: 'Al-Hashr 22–24' },
    ru: { title: 'Хуваллаху-ллязи', subtitle: 'Аль-Хашр 22–24' },
    ar: { title: 'هو الله الذي', subtitle: 'الحشر ٢٢-٢٤' },
    ur: { title: 'ھو اللہ الذی', subtitle: 'الحشر ٢٢-٢٤' },
  },
  '36:1': {
    en: { title: 'Surah Ya-Sin', subtitle: 'Surah 36' },
    ru: { title: 'Сура Я Син', subtitle: '36-я сура' },
    ar: { title: 'سورة يس', subtitle: 'السورة ٣٦' },
    ur: { title: 'سورۃ یٰسین', subtitle: 'سورہ ٣٦' },
  },
  '18:1': {
    en: { title: 'Surah Al-Kahf', subtitle: 'Recommended on Friday' },
    ru: { title: 'Сура Аль-Кахф', subtitle: 'Пятничная сура' },
    ar: { title: 'سورة الكهف', subtitle: 'سورة يوم الجمعة' },
    ur: { title: 'سورۃ الکہف', subtitle: 'جمعہ کی فضیلت' },
  },
  '48:1': {
    en: { title: 'Surah Al-Fath', subtitle: 'Surah 48' },
    ru: { title: 'Сура Аль-Фатх', subtitle: '48-я сура' },
    ar: { title: 'سورة الفتح', subtitle: 'السورة ٤٨' },
    ur: { title: 'سورۃ الفتح', subtitle: 'سورہ ٤٨' },
  },
  '55:1': {
    en: { title: 'Surah Ar-Rahman', subtitle: 'Surah 55' },
    ru: { title: 'Сура Ар-Рахман', subtitle: '55-я сура' },
    ar: { title: 'سورة الرحمن', subtitle: 'السورة ٥٥' },
    ur: { title: 'سورۃ الرحمن', subtitle: 'سورہ ٥٥' },
  },
  '67:1': {
    en: { title: 'Surah Al-Mulk', subtitle: 'Nightly Protection' },
    ru: { title: 'Сура Аль-Мульк', subtitle: 'Защита перед сном' },
    ar: { title: 'سورة الملك', subtitle: 'المنجية قبل النوم' },
    ur: { title: 'سورۃ الملک', subtitle: 'رات کی سورہ' },
  },
};

export function getLocalizedFeaturedPassage(
  surah: number,
  ayah: number,
  titleTr: string,
  subtitleTr: string,
  lang: AppLanguage
): { title: string; subtitle: string } {
  if (lang === 'tr') return { title: titleTr, subtitle: subtitleTr };
  const row = FEATURED_PASSAGE_BY_SURAH_AYAH[`${surah}:${ayah}`];
  return row?.[lang] ?? row?.en ?? { title: titleTr, subtitle: subtitleTr };
}

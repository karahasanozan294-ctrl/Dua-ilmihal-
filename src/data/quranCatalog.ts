import { AppLanguage } from '../i18n/languages';
import { normalizeTurkish } from './cities';
import {
  getAllCachedSurahsFromDb,
  getCachedSurahFromDb,
  getCachedSurahNumbersFromDb,
  getCachedWordTimingsFromDb,
  saveSurahToDb,
  saveWordTimingsToDb,
} from '../utils/quranOfflineDb';

export type MealSourceId = 'diyanet' | 'vakfi' | 'elmalili' | 'yildirim';

export const MEAL_OPTIONS: {
  id: MealSourceId;
  label: string;
  shortLabel: string;
}[] = [
  { id: 'diyanet', label: 'Diyanet İşleri', shortLabel: 'Diyanet' },
  { id: 'vakfi', label: 'Diyanet Vakfı', shortLabel: 'D. Vakfı' },
  { id: 'elmalili', label: 'Elmalılı Hamdi Yazır', shortLabel: 'Elmalılı' },
  { id: 'yildirim', label: 'Suat Yıldırım', shortLabel: 'S. Yıldırım' },
];

export interface SurahMeta {
  number: number;
  nameTr: string;
  nameAr: string;
  ayahCount: number;
  revelation: 'Mekke' | 'Medine';
  meaningTr: string;
}

export interface QuranAyah {
  numberInSurah: number;
  arabic: string;
  turkish: string;
  vakfi?: string;
  elmalili?: string;
  yildirim?: string;
  transliteration?: string;
  juz?: number;
  page?: number;
  hizbQuarter?: number;
  sajda?: boolean;
  audioUrl?: string;
}

export interface SurahContent {
  meta: SurahMeta;
  ayahs: QuranAyah[];
  version?: number;
  isOfflineFallback?: boolean;
}

export function getAyahMealText(ayah: QuranAyah, mealId: MealSourceId): string {
  switch (mealId) {
    case 'vakfi':
      return ayah.vakfi || ayah.turkish;
    case 'elmalili':
      return ayah.elmalili || ayah.turkish;
    case 'yildirim':
      return ayah.yildirim || ayah.turkish;
    default:
      return ayah.turkish;
  }
}

export interface QuranReciter {
  id: string;
  nameTr: string;
  originTr: string;
  styleTr: string;
  everyAyahFolder: string;
  quranComId?: number;
}

export const BESMELE_ARABIC = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
export const BESMELE_TURKISH = 'Rahmân ve Rahîm olan Allah’ın adıyla.';

export function getBesmeleTranslation(lang: AppLanguage = 'tr'): string {
  switch (lang) {
    case 'tr':
      return BESMELE_TURKISH;
    case 'ar':
      return 'بسم الله الرحمن الرحيم';
    case 'ru':
      return 'С именем Аллаха, Милостивого, Милосердного!';
    case 'de':
      return 'Im Namen Allahs, des Allerbarmers, des Barmherzigen.';
    case 'fr':
      return 'Au nom d’Allah, le Tout Miséricordieux, le Très Miséricordieux.';
    case 'id':
      return 'Dengan menyebut nama Allah Yang Maha Pengasih lagi Maha Penyayang.';
    case 'ur':
      return 'شروع اللہ کے نام سے جو بڑا مہربان نہایت رحم والا ہے۔';
    case 'az':
      return 'Mərhəmətli və Rəhmli Allahın adı ilə.';
    case 'bs':
      return 'U ime Allaha, Milostivog, Samilosnog!';
    case 'es':
      return 'En el nombre de Alá, el Compasivo, el Misericordioso.';
    case 'uz':
      return 'Mehribon va rahmli Allohning nomi bilan.';
    default:
      return 'In the name of Allah, the Entirely Merciful, the Especially Merciful.';
  }
}

export function getRevelationLabel(
  revelation: 'Mekke' | 'Medine',
  lang: AppLanguage = 'tr'
): string {
  if (lang === 'tr') return revelation;
  if (lang === 'ar' || lang === 'ur') {
    return revelation === 'Mekke' ? 'مكية' : 'مدنية';
  }
  if (lang === 'ru') {
    return revelation === 'Mekke' ? 'Мекканская' : 'Мединская';
  }
  if (lang === 'de') return revelation === 'Mekke' ? 'Mekkanisch' : 'Medinensisch';
  if (lang === 'fr') return revelation === 'Mekke' ? 'Mecquoise' : 'Médinoise';
  if (lang === 'es') return revelation === 'Mekke' ? 'Mequí' : 'Mediní';
  if (lang === 'id') return revelation === 'Mekke' ? 'Makkiyah' : 'Madaniyah';
  if (lang === 'az') return revelation === 'Mekke' ? 'Məkkə' : 'Mədinə';
  return revelation === 'Mekke' ? 'Meccan' : 'Medinan';
}

const localizedEditionMemCache = new Map<string, Record<number, string>>();

export async function fetchSurahTranslationEdition(
  surahNumber: number,
  edition: string,
  signal?: AbortSignal
): Promise<Record<number, string>> {
  const key = `${edition}:${surahNumber}`;
  const mem = localizedEditionMemCache.get(key);
  if (mem) return mem;

  if (typeof window !== 'undefined') {
    try {
      const saved = window.localStorage.getItem(`mihrab_qtr_${key}`);
      if (saved) {
        const parsed = JSON.parse(saved) as Record<number, string>;
        localizedEditionMemCache.set(key, parsed);
        return parsed;
      }
    } catch {
      // ignore
    }
  }

  const res = await fetch(
    `https://api.alquran.cloud/v1/surah/${surahNumber}/${edition}`,
    { signal }
  );
  if (!res.ok) throw new Error('Edition load failed');
  const json = (await res.json()) as {
    data?: { ayahs?: { numberInSurah: number; text: string }[] };
  };
  const map: Record<number, string> = {};
  for (const a of json.data?.ayahs ?? []) {
    map[a.numberInSurah] = a.text;
  }
  localizedEditionMemCache.set(key, map);
  if (typeof window !== 'undefined' && Object.keys(map).length > 0) {
    try {
      window.localStorage.setItem(`mihrab_qtr_${key}`, JSON.stringify(map));
    } catch {
      // ignore quota
    }
  }
  return map;
}

export const QURAN_RECITERS: QuranReciter[] = [
  {
    id: 'alafasy',
    nameTr: 'Mişâri Râşid el-Afâsî',
    originTr: 'Kuveyt',
    styleTr: 'Mürattel',
    everyAyahFolder: 'Alafasy_128kbps',
    quranComId: 7,
  },
  {
    id: 'husary',
    nameTr: 'Mahmûd Halîl el-Husarî',
    originTr: 'Mısır · Kurra',
    styleTr: 'Mürattel',
    everyAyahFolder: 'Husary_128kbps',
    quranComId: 6,
  },
  {
    id: 'husary-muallim',
    nameTr: 'Mahmûd Halîl el-Husarî (Muallim)',
    originTr: 'Mısır · Kurra',
    styleTr: 'Talimli / Ağır',
    everyAyahFolder: 'Husary_Muallim_128kbps',
    quranComId: 12,
  },
  {
    id: 'abdulbasit-murattal',
    nameTr: 'Abdülbâsit Abdüssamed (Mürattel)',
    originTr: 'Mısır · Kurra',
    styleTr: 'Mürattel',
    everyAyahFolder: 'Abdul_Basit_Murattal_192kbps',
    quranComId: 2,
  },
  {
    id: 'abdulbasit-mujawwad',
    nameTr: 'Abdülbâsit Abdüssamed (Mücevved)',
    originTr: 'Mısır · Kurra',
    styleTr: 'Makamlı / Tecvidli',
    everyAyahFolder: 'Abdul_Basit_Mujawwad_128kbps',
    quranComId: 1,
  },
  {
    id: 'minshawi-murattal',
    nameTr: 'Muhammed Sıddîk el-Minşâvî',
    originTr: 'Mısır · Kurra',
    styleTr: 'Mürattel',
    everyAyahFolder: 'Minshawy_Murattal_128kbps',
    quranComId: 9,
  },
  {
    id: 'minshawi-mujawwad',
    nameTr: 'Muhammed Sıddîk el-Minşâvî (Mücevved)',
    originTr: 'Mısır · Kurra',
    styleTr: 'Makamlı',
    everyAyahFolder: 'Minshawy_Mujawwad_192kbps',
    quranComId: 8,
  },
  {
    id: 'mustafa-ismail',
    nameTr: 'Mustafa İsmail',
    originTr: 'Mısır · Şeyhü’l-Kurra',
    styleTr: 'Makamlı',
    everyAyahFolder: 'Mustafa_Ismail_48kbps',
  },
  {
    id: 'tablawi',
    nameTr: 'Muhammed et-Tablâvî',
    originTr: 'Mısır · Kurra',
    styleTr: 'Makamlı',
    everyAyahFolder: 'Mohammad_al_Tablaway_128kbps',
  },
  {
    id: 'banna',
    nameTr: 'Mahmûd Ali el-Bennâ',
    originTr: 'Mısır · Kurra',
    styleTr: 'Mürattel',
    everyAyahFolder: 'mahmoud_ali_al_banna_32kbps',
  },
  {
    id: 'sudais',
    nameTr: 'Abdurrahman es-Südeys',
    originTr: 'Mekke · Kâbe İmamı',
    styleTr: 'Mürattel',
    everyAyahFolder: 'Abdurrahmaan_As-Sudais_192kbps',
    quranComId: 3,
  },
  {
    id: 'shuraim',
    nameTr: 'Suûd eş-Şureym',
    originTr: 'Mekke · Kâbe İmamı',
    styleTr: 'Hadr / Akıcı',
    everyAyahFolder: 'Saood_ash-Shuraym_128kbps',
    quranComId: 10,
  },
  {
    id: 'maher',
    nameTr: 'Mâhir el-Muaykılî',
    originTr: 'Mekke · Kâbe İmamı',
    styleTr: 'Mürattel',
    everyAyahFolder: 'MaherAlMuaiqly128kbps',
  },
  {
    id: 'dossari',
    nameTr: 'Yâsir ed-Devserî',
    originTr: 'Mekke · Kâbe İmamı',
    styleTr: 'Mürattel',
    everyAyahFolder: 'Yasser_Ad-Dussary_128kbps',
  },
  {
    id: 'hudhaify',
    nameTr: 'Ali el-Huzeyfî',
    originTr: 'Medine · Mescid-i Nebevî',
    styleTr: 'Mürattel',
    everyAyahFolder: 'Hudhaify_128kbps',
  },
  {
    id: 'ayyoub',
    nameTr: 'Muhammed Eyyûb',
    originTr: 'Medine · Mescid-i Nebevî',
    styleTr: 'Hicaz Makamı',
    everyAyahFolder: 'Muhammad_Ayyoub_128kbps',
  },
  {
    id: 'ghamadi',
    nameTr: 'Sa’d el-Ğâmidî',
    originTr: 'Suudi Arabistan',
    styleTr: 'Mürattel',
    everyAyahFolder: 'Ghamadi_40kbps',
  },
  {
    id: 'shatri',
    nameTr: 'Ebû Bekir eş-Şâtırî',
    originTr: 'Cidde · Kurra',
    styleTr: 'Mürattel',
    everyAyahFolder: 'Abu_Bakr_Ash-Shaatree_128kbps',
    quranComId: 4,
  },
  {
    id: 'qatami',
    nameTr: 'Nâsır el-Katâmî',
    originTr: 'Riyad',
    styleTr: 'Mürattel',
    everyAyahFolder: 'Nasser_Alqatami_128kbps',
  },
  {
    id: 'rifai',
    nameTr: 'Hânî er-Rifâî',
    originTr: 'Cidde',
    styleTr: 'Hüzünlü Mürattel',
    everyAyahFolder: 'Hani_Rifai_192kbps',
    quranComId: 5,
  },
];

export function getReciterById(reciterId: string): QuranReciter {
  return QURAN_RECITERS.find((r) => r.id === reciterId) ?? QURAN_RECITERS[0];
}

function pad3(n: number): string {
  return String(n).padStart(3, '0');
}

export function getAyahAudioUrl(
  reciterId: string,
  surahNumber: number,
  ayahNumber: number
): string {
  const reciter = getReciterById(reciterId);
  return `https://everyayah.com/data/${reciter.everyAyahFolder}/${pad3(surahNumber)}${pad3(ayahNumber)}.mp3`;
}

export function getBesmeleAudioUrl(reciterId: string): string {
  const reciter = getReciterById(reciterId);
  return `https://everyayah.com/data/${reciter.everyAyahFolder}/001001.mp3`;
}

export function getAudioTrackKey(
  reciterId: string,
  surahNumber: number,
  ayahNumber: number
): string {
  const reciter = getReciterById(reciterId);
  return `${reciter.id}/${pad3(surahNumber)}${pad3(ayahNumber)}`;
}

export function stripLeadingBesmele(
  surahNumber: number,
  ayahNumber: number,
  arabicText: string
): string {
  if (surahNumber === 1 || surahNumber === 9 || ayahNumber !== 1) {
    return arabicText;
  }
  const stripped = arabicText
    .replace(
      /^بِسْمِ\s+ٱللَّهِ\s+ٱلرَّحْمَٰنِ\s+ٱلرَّحِيمِ\s*/u,
      ''
    )
    .replace(
      /^بِسْمِ\s+اللَّهِ\s+الرَّحْمَنِ\s+الرَّحِيمِ\s*/u,
      ''
    )
    .trim();
  return stripped || arabicText;
}

export interface ArabicWordToken {
  text: string;
  wordIndex: number | null;
}

const ARABIC_LETTER_RE = /[\u0621-\u064A\u0671-\u06D3]/;

export function tokenizeArabicAyah(arabic: string): ArabicWordToken[] {
  const rawTokens = arabic.trim().split(/\s+/).filter(Boolean);
  let idx = 0;
  return rawTokens.map((text) => {
    if (ARABIC_LETTER_RE.test(text)) {
      const token: ArabicWordToken = { text, wordIndex: idx };
      idx += 1;
      return token;
    }
    return { text, wordIndex: null };
  });
}

export function estimateWordWeights(tokens: ArabicWordToken[]): number[] {
  const words = tokens.filter((t) => t.wordIndex !== null);
  if (words.length === 0) return [];
  const rawWeights = words.map((w) => {
    let score = 0;
    for (const ch of w.text) {
      if (ch === '\u0653') {
        score += 3.2; // Maddah elongation
      } else if (ch === '\u0651') {
        score += 0.9; // Shaddah emphasis
      } else if (
        ch === '\u0627' ||
        ch === '\u0648' ||
        ch === '\u064A' ||
        ch === '\u0649' ||
        ch === '\u0670'
      ) {
        score += 1.4; // Vowel/elongation letter
      } else if (ARABIC_LETTER_RE.test(ch)) {
        score += 1.0;
      } else {
        score += 0.15;
      }
    }
    return Math.max(1.2, score);
  });
  const total = rawWeights.reduce((acc, v) => acc + v, 0);
  let cumulative = 0;
  return rawWeights.map((w) => {
    cumulative += w / total;
    return cumulative;
  });
}

export type WordTimingSegment = [number, number, number]; // [wordIndex0Based, startRatio, endRatio]
export type ChapterWordTimings = Record<number, WordTimingSegment[]>;

export const SURAH_CATALOG: SurahMeta[] = [
  { number: 1, nameTr: 'Fâtiha', nameAr: 'الفاتحة', ayahCount: 7, revelation: 'Mekke', meaningTr: 'Açılış' },
  { number: 2, nameTr: 'Bakara', nameAr: 'البقرة', ayahCount: 286, revelation: 'Medine', meaningTr: 'İnek' },
  { number: 3, nameTr: 'Âl-i İmrân', nameAr: 'آل عمران', ayahCount: 200, revelation: 'Medine', meaningTr: 'İmrân Ailesi' },
  { number: 4, nameTr: 'Nisâ', nameAr: 'النساء', ayahCount: 176, revelation: 'Medine', meaningTr: 'Kadınlar' },
  { number: 5, nameTr: 'Mâide', nameAr: 'المائدة', ayahCount: 120, revelation: 'Medine', meaningTr: 'Sofra' },
  { number: 6, nameTr: 'En’âm', nameAr: 'الأنعام', ayahCount: 165, revelation: 'Mekke', meaningTr: 'Hayvanlar' },
  { number: 7, nameTr: 'A’râf', nameAr: 'الأعراف', ayahCount: 206, revelation: 'Mekke', meaningTr: 'Surlar' },
  { number: 8, nameTr: 'Enfâl', nameAr: 'الأنفال', ayahCount: 75, revelation: 'Medine', meaningTr: 'Savaş Ganimetleri' },
  { number: 9, nameTr: 'Tevbe', nameAr: 'التوبة', ayahCount: 129, revelation: 'Medine', meaningTr: 'Tövbe' },
  { number: 10, nameTr: 'Yûnus', nameAr: 'يونس', ayahCount: 109, revelation: 'Mekke', meaningTr: 'Hz. Yûnus' },
  { number: 11, nameTr: 'Hûd', nameAr: 'هود', ayahCount: 123, revelation: 'Mekke', meaningTr: 'Hz. Hûd' },
  { number: 12, nameTr: 'Yûsuf', nameAr: 'يوسف', ayahCount: 111, revelation: 'Mekke', meaningTr: 'Hz. Yûsuf' },
  { number: 13, nameTr: 'Ra’d', nameAr: 'الرعد', ayahCount: 43, revelation: 'Medine', meaningTr: 'Gök Gürültüsü' },
  { number: 14, nameTr: 'İbrâhîm', nameAr: 'إبراهيم', ayahCount: 52, revelation: 'Mekke', meaningTr: 'Hz. İbrâhîm' },
  { number: 15, nameTr: 'Hicr', nameAr: 'الحجر', ayahCount: 99, revelation: 'Mekke', meaningTr: 'Hicr Bölgesi' },
  { number: 16, nameTr: 'Nahl', nameAr: 'النحل', ayahCount: 128, revelation: 'Mekke', meaningTr: 'Arı' },
  { number: 17, nameTr: 'İsrâ', nameAr: 'الإسراء', ayahCount: 111, revelation: 'Mekke', meaningTr: 'Gece Yürüyüşü' },
  { number: 18, nameTr: 'Kehf', nameAr: 'الكهف', ayahCount: 110, revelation: 'Mekke', meaningTr: 'Mağara' },
  { number: 19, nameTr: 'Meryem', nameAr: 'مريم', ayahCount: 98, revelation: 'Mekke', meaningTr: 'Hz. Meryem' },
  { number: 20, nameTr: 'Tâhâ', nameAr: 'طه', ayahCount: 135, revelation: 'Mekke', meaningTr: 'Tâhâ' },
  { number: 21, nameTr: 'Enbiyâ', nameAr: 'الأنبياء', ayahCount: 112, revelation: 'Mekke', meaningTr: 'Peygamberler' },
  { number: 22, nameTr: 'Hac', nameAr: 'الحج', ayahCount: 78, revelation: 'Medine', meaningTr: 'Hac' },
  { number: 23, nameTr: 'Mü’minûn', nameAr: 'المؤمنون', ayahCount: 118, revelation: 'Mekke', meaningTr: 'Müminler' },
  { number: 24, nameTr: 'Nûr', nameAr: 'النور', ayahCount: 64, revelation: 'Medine', meaningTr: 'Nur' },
  { number: 25, nameTr: 'Furkân', nameAr: 'الفرقان', ayahCount: 77, revelation: 'Mekke', meaningTr: 'Hak ile Batılı Ayıran' },
  { number: 26, nameTr: 'Şuarâ', nameAr: 'الشعراء', ayahCount: 227, revelation: 'Mekke', meaningTr: 'Şairler' },
  { number: 27, nameTr: 'Neml', nameAr: 'النمل', ayahCount: 93, revelation: 'Mekke', meaningTr: 'Karınca' },
  { number: 28, nameTr: 'Kasas', nameAr: 'القصص', ayahCount: 88, revelation: 'Mekke', meaningTr: 'Kıssalar' },
  { number: 29, nameTr: 'Ankebût', nameAr: 'العنكبوت', ayahCount: 69, revelation: 'Mekke', meaningTr: 'Örümcek' },
  { number: 30, nameTr: 'Rûm', nameAr: 'الروم', ayahCount: 60, revelation: 'Mekke', meaningTr: 'Rûmlar' },
  { number: 31, nameTr: 'Lokmân', nameAr: 'لقمان', ayahCount: 34, revelation: 'Mekke', meaningTr: 'Hz. Lokmân' },
  { number: 32, nameTr: 'Secde', nameAr: 'السجدة', ayahCount: 30, revelation: 'Mekke', meaningTr: 'Secde' },
  { number: 33, nameTr: 'Ahzâb', nameAr: 'الأحزاب', ayahCount: 73, revelation: 'Medine', meaningTr: 'Gruplar' },
  { number: 34, nameTr: 'Sebe’', nameAr: 'سبأ', ayahCount: 54, revelation: 'Mekke', meaningTr: 'Sebe Halkı' },
  { number: 35, nameTr: 'Fâtır', nameAr: 'فاطر', ayahCount: 45, revelation: 'Mekke', meaningTr: 'Yaratan' },
  { number: 36, nameTr: 'Yâsîn', nameAr: 'يس', ayahCount: 83, revelation: 'Mekke', meaningTr: 'Yâsîn' },
  { number: 37, nameTr: 'Sâffât', nameAr: 'الصافات', ayahCount: 182, revelation: 'Mekke', meaningTr: 'Saf Tutanlar' },
  { number: 38, nameTr: 'Sâd', nameAr: 'ص', ayahCount: 88, revelation: 'Mekke', meaningTr: 'Sâd' },
  { number: 39, nameTr: 'Zümer', nameAr: 'الزمر', ayahCount: 75, revelation: 'Mekke', meaningTr: 'Zümreler' },
  { number: 40, nameTr: 'Mü’min (Gâfir)', nameAr: 'غافر', ayahCount: 85, revelation: 'Mekke', meaningTr: 'Bağışlayan' },
  { number: 41, nameTr: 'Fussilet', nameAr: 'فصلت', ayahCount: 54, revelation: 'Mekke', meaningTr: 'Açıklanmış' },
  { number: 42, nameTr: 'Şûrâ', nameAr: 'الشورى', ayahCount: 53, revelation: 'Mekke', meaningTr: 'Danışma' },
  { number: 43, nameTr: 'Zuhruf', nameAr: 'الزخرف', ayahCount: 89, revelation: 'Mekke', meaningTr: 'Altın Süs' },
  { number: 44, nameTr: 'Duhân', nameAr: 'الدخان', ayahCount: 59, revelation: 'Mekke', meaningTr: 'Duman' },
  { number: 45, nameTr: 'Câsiye', nameAr: 'الجاثية', ayahCount: 37, revelation: 'Mekke', meaningTr: 'Diz Çöken' },
  { number: 46, nameTr: 'Ahkâf', nameAr: 'الأحقاف', ayahCount: 35, revelation: 'Mekke', meaningTr: 'Kum Tepeleri' },
  { number: 47, nameTr: 'Muhammed', nameAr: 'محمد', ayahCount: 38, revelation: 'Medine', meaningTr: 'Hz. Muhammed' },
  { number: 48, nameTr: 'Fetih', nameAr: 'الفتح', ayahCount: 29, revelation: 'Medine', meaningTr: 'Fetih' },
  { number: 49, nameTr: 'Hucurât', nameAr: 'الحجرات', ayahCount: 18, revelation: 'Medine', meaningTr: 'Odalar' },
  { number: 50, nameTr: 'Kâf', nameAr: 'ق', ayahCount: 45, revelation: 'Mekke', meaningTr: 'Kâf' },
  { number: 51, nameTr: 'Zâriyât', nameAr: 'الذاريات', ayahCount: 60, revelation: 'Mekke', meaningTr: 'Savuran Rüzgârlar' },
  { number: 52, nameTr: 'Tûr', nameAr: 'الطور', ayahCount: 49, revelation: 'Mekke', meaningTr: 'Tûr Dağı' },
  { number: 53, nameTr: 'Necm', nameAr: 'النجم', ayahCount: 62, revelation: 'Mekke', meaningTr: 'Yıldız' },
  { number: 54, nameTr: 'Kamer', nameAr: 'القمر', ayahCount: 55, revelation: 'Mekke', meaningTr: 'Ay' },
  { number: 55, nameTr: 'Rahmân', nameAr: 'الرحمن', ayahCount: 78, revelation: 'Medine', meaningTr: 'Rahmân' },
  { number: 56, nameTr: 'Vâkıa', nameAr: 'الواقعة', ayahCount: 96, revelation: 'Mekke', meaningTr: 'Kıyamet Olayı' },
  { number: 57, nameTr: 'Hadîd', nameAr: 'الحديد', ayahCount: 29, revelation: 'Medine', meaningTr: 'Demir' },
  { number: 58, nameTr: 'Mücâdele', nameAr: 'المجادلة', ayahCount: 22, revelation: 'Medine', meaningTr: 'Mücadele' },
  { number: 59, nameTr: 'Haşr', nameAr: 'الحشر', ayahCount: 24, revelation: 'Medine', meaningTr: 'Toplanma' },
  { number: 60, nameTr: 'Mümtehine', nameAr: 'الممتحنة', ayahCount: 13, revelation: 'Medine', meaningTr: 'İmtihan Edilen' },
  { number: 61, nameTr: 'Saf', nameAr: 'الصف', ayahCount: 14, revelation: 'Medine', meaningTr: 'Saf' },
  { number: 62, nameTr: 'Cuma', nameAr: 'الجمعة', ayahCount: 11, revelation: 'Medine', meaningTr: 'Cuma' },
  { number: 63, nameTr: 'Münâfikûn', nameAr: 'المنافقون', ayahCount: 11, revelation: 'Medine', meaningTr: 'Münafıklar' },
  { number: 64, nameTr: 'Teğâbün', nameAr: 'التغابن', ayahCount: 18, revelation: 'Medine', meaningTr: 'Aldanma' },
  { number: 65, nameTr: 'Talâk', nameAr: 'الطلاق', ayahCount: 12, revelation: 'Medine', meaningTr: 'Boşanma' },
  { number: 66, nameTr: 'Tahrîm', nameAr: 'التحريم', ayahCount: 12, revelation: 'Medine', meaningTr: 'Haram Kılma' },
  { number: 67, nameTr: 'Mülk', nameAr: 'الملك', ayahCount: 30, revelation: 'Mekke', meaningTr: 'Mülk / Hükümranlık' },
  { number: 68, nameTr: 'Kalem', nameAr: 'القلم', ayahCount: 52, revelation: 'Mekke', meaningTr: 'Kalem' },
  { number: 69, nameTr: 'Hâkka', nameAr: 'الحاقة', ayahCount: 52, revelation: 'Mekke', meaningTr: 'Gerçekleşecek Olan' },
  { number: 70, nameTr: 'Meâric', nameAr: 'المعارج', ayahCount: 44, revelation: 'Mekke', meaningTr: 'Yükselme Dereceleri' },
  { number: 71, nameTr: 'Nûh', nameAr: 'نوح', ayahCount: 28, revelation: 'Mekke', meaningTr: 'Hz. Nûh' },
  { number: 72, nameTr: 'Cin', nameAr: 'الجن', ayahCount: 28, revelation: 'Mekke', meaningTr: 'Cinler' },
  { number: 73, nameTr: 'Müzzemmil', nameAr: 'المزمل', ayahCount: 20, revelation: 'Mekke', meaningTr: 'Örtünüp Bürünen' },
  { number: 74, nameTr: 'Müddessir', nameAr: 'المدثر', ayahCount: 56, revelation: 'Mekke', meaningTr: 'Bürünüp Sarınan' },
  { number: 75, nameTr: 'Kıyâmet', nameAr: 'القيامة', ayahCount: 40, revelation: 'Mekke', meaningTr: 'Kıyamet' },
  { number: 76, nameTr: 'İnsân', nameAr: 'الإنسان', ayahCount: 31, revelation: 'Medine', meaningTr: 'İnsan' },
  { number: 77, nameTr: 'Mürselât', nameAr: 'المرسلات', ayahCount: 50, revelation: 'Mekke', meaningTr: 'Gönderilenler' },
  { number: 78, nameTr: 'Nebe’', nameAr: 'النبأ', ayahCount: 40, revelation: 'Mekke', meaningTr: 'Büyük Haber' },
  { number: 79, nameTr: 'Nâziât', nameAr: 'النازعات', ayahCount: 46, revelation: 'Mekke', meaningTr: 'Söküp Çıkaranlar' },
  { number: 80, nameTr: 'Abese', nameAr: 'عبس', ayahCount: 42, revelation: 'Mekke', meaningTr: 'Yüzünü Ekşitti' },
  { number: 81, nameTr: 'Tekvîr', nameAr: 'التكوير', ayahCount: 29, revelation: 'Mekke', meaningTr: 'Dürülme' },
  { number: 82, nameTr: 'İnfitâr', nameAr: 'الانفطار', ayahCount: 19, revelation: 'Mekke', meaningTr: 'Yarılma' },
  { number: 83, nameTr: 'Mutaffifîn', nameAr: 'المطففين', ayahCount: 36, revelation: 'Mekke', meaningTr: 'Ölçüde Hile Yapanlar' },
  { number: 84, nameTr: 'İnşikâk', nameAr: 'الانشقاق', ayahCount: 25, revelation: 'Mekke', meaningTr: 'Yarılma' },
  { number: 85, nameTr: 'Burûc', nameAr: 'البروج', ayahCount: 22, revelation: 'Mekke', meaningTr: 'Burçlar' },
  { number: 86, nameTr: 'Târık', nameAr: 'الطارق', ayahCount: 17, revelation: 'Mekke', meaningTr: 'Gece Gelen Yıldız' },
  { number: 87, nameTr: 'A’lâ', nameAr: 'الأعلى', ayahCount: 19, revelation: 'Mekke', meaningTr: 'En Yüce' },
  { number: 88, nameTr: 'Gâşiye', nameAr: 'الغاشية', ayahCount: 26, revelation: 'Mekke', meaningTr: 'Kaplayıp Bürüyecek Olan' },
  { number: 89, nameTr: 'Fecr', nameAr: 'الفجر', ayahCount: 30, revelation: 'Mekke', meaningTr: 'Şafak' },
  { number: 90, nameTr: 'Beled', nameAr: 'البلد', ayahCount: 20, revelation: 'Mekke', meaningTr: 'Şehir (Mekke)' },
  { number: 91, nameTr: 'Şems', nameAr: 'الشمس', ayahCount: 15, revelation: 'Mekke', meaningTr: 'Güneş' },
  { number: 92, nameTr: 'Leyl', nameAr: 'الليل', ayahCount: 21, revelation: 'Mekke', meaningTr: 'Gece' },
  { number: 93, nameTr: 'Duhâ', nameAr: 'الضحى', ayahCount: 11, revelation: 'Mekke', meaningTr: 'Kuşluk Vakti' },
  { number: 94, nameTr: 'İnşirâh', nameAr: 'الشرح', ayahCount: 8, revelation: 'Mekke', meaningTr: 'Gönül Ferahlığı' },
  { number: 95, nameTr: 'Tîn', nameAr: 'التين', ayahCount: 8, revelation: 'Mekke', meaningTr: 'İncir' },
  { number: 96, nameTr: 'Alak', nameAr: 'العلق', ayahCount: 19, revelation: 'Mekke', meaningTr: 'Alak / İlk Vahiy' },
  { number: 97, nameTr: 'Kadir', nameAr: 'القدر', ayahCount: 5, revelation: 'Mekke', meaningTr: 'Kadir Gecesi' },
  { number: 98, nameTr: 'Beyyine', nameAr: 'البينة', ayahCount: 8, revelation: 'Medine', meaningTr: 'Apaçık Delil' },
  { number: 99, nameTr: 'Zilzâl', nameAr: 'الزلزلة', ayahCount: 8, revelation: 'Medine', meaningTr: 'Deprem' },
  { number: 100, nameTr: 'Âdiyât', nameAr: 'العاديات', ayahCount: 11, revelation: 'Mekke', meaningTr: 'Koşan Atlar' },
  { number: 101, nameTr: 'Kâria', nameAr: 'القارعة', ayahCount: 11, revelation: 'Mekke', meaningTr: 'Kapıyı Çalan Kıyamet' },
  { number: 102, nameTr: 'Tekâsür', nameAr: 'التكاثر', ayahCount: 8, revelation: 'Mekke', meaningTr: 'Çoğalma Yarışı' },
  { number: 103, nameTr: 'Asr', nameAr: 'العصر', ayahCount: 3, revelation: 'Mekke', meaningTr: 'İkindi / Zaman' },
  { number: 104, nameTr: 'Hümeze', nameAr: 'الهمزة', ayahCount: 9, revelation: 'Mekke', meaningTr: 'Kınayan' },
  { number: 105, nameTr: 'Fîl', nameAr: 'الفيل', ayahCount: 5, revelation: 'Mekke', meaningTr: 'Fil' },
  { number: 106, nameTr: 'Kureyş', nameAr: 'قريش', ayahCount: 4, revelation: 'Mekke', meaningTr: 'Kureyş Kabilesi' },
  { number: 107, nameTr: 'Mâûn', nameAr: 'الماعون', ayahCount: 7, revelation: 'Mekke', meaningTr: 'Yardımlaşma' },
  { number: 108, nameTr: 'Kevser', nameAr: 'الكوثر', ayahCount: 3, revelation: 'Mekke', meaningTr: 'Kevser / Bol Nimet' },
  { number: 109, nameTr: 'Kâfirûn', nameAr: 'الكافرون', ayahCount: 6, revelation: 'Mekke', meaningTr: 'İnkârcılar' },
  { number: 110, nameTr: 'Nasr', nameAr: 'النصر', ayahCount: 3, revelation: 'Medine', meaningTr: 'Yardım' },
  { number: 111, nameTr: 'Tebbet', nameAr: 'المسد', ayahCount: 5, revelation: 'Mekke', meaningTr: 'Alev / Tebbet' },
  { number: 112, nameTr: 'İhlâs', nameAr: 'الإخلاص', ayahCount: 4, revelation: 'Mekke', meaningTr: 'Samimi Tevhid' },
  { number: 113, nameTr: 'Felak', nameAr: 'الفلق', ayahCount: 5, revelation: 'Mekke', meaningTr: 'Sabah Aydınlığı' },
  { number: 114, nameTr: 'Nâs', nameAr: 'الناس', ayahCount: 6, revelation: 'Mekke', meaningTr: 'İnsanlar' },
];

export interface JuzMeta {
  number: number;
  nameTr: string;
  surah: number;
  ayah: number;
}

export const JUZ_CATALOG: JuzMeta[] = [
  { number: 1, nameTr: 'Elif Lâm Mîm', surah: 1, ayah: 1 },
  { number: 2, nameTr: 'Seyekûl', surah: 2, ayah: 142 },
  { number: 3, nameTr: 'Tilke’r-Rusül', surah: 2, ayah: 253 },
  { number: 4, nameTr: 'Len Tenâlû', surah: 3, ayah: 93 },
  { number: 5, nameTr: 'Vel-Muhsanât', surah: 4, ayah: 24 },
  { number: 6, nameTr: 'Lâ Yuhibbullâh', surah: 4, ayah: 148 },
  { number: 7, nameTr: 'Ve İzâ Semiû', surah: 5, ayah: 82 },
  { number: 8, nameTr: 'Ve Lev Ennenâ', surah: 6, ayah: 111 },
  { number: 9, nameTr: 'Kâle’l-Meleü', surah: 7, ayah: 88 },
  { number: 10, nameTr: 'Va’lemû', surah: 8, ayah: 41 },
  { number: 11, nameTr: 'Ya’tezirûn', surah: 9, ayah: 93 },
  { number: 12, nameTr: 'Ve Mâ Min Dâbbe', surah: 11, ayah: 6 },
  { number: 13, nameTr: 'Ve Mâ Uberriü', surah: 12, ayah: 53 },
  { number: 14, nameTr: 'Rubemâ', surah: 15, ayah: 1 },
  { number: 15, nameTr: 'Sübhânellezî', surah: 17, ayah: 1 },
  { number: 16, nameTr: 'Kâle Elem', surah: 18, ayah: 75 },
  { number: 17, nameTr: 'İkterabe', surah: 21, ayah: 1 },
  { number: 18, nameTr: 'Kad Efleha', surah: 23, ayah: 1 },
  { number: 19, nameTr: 'Ve Kâlellezîne', surah: 25, ayah: 21 },
  { number: 20, nameTr: 'Emmen Halaka', surah: 27, ayah: 56 },
  { number: 21, nameTr: 'Ütlü Mâ Ühiye', surah: 29, ayah: 46 },
  { number: 22, nameTr: 'Ve Men Yaknut', surah: 33, ayah: 31 },
  { number: 23, nameTr: 'Ve Mâ Liye', surah: 36, ayah: 28 },
  { number: 24, nameTr: 'Femen Azlemü', surah: 39, ayah: 32 },
  { number: 25, nameTr: 'İleyhi Yuraddu', surah: 41, ayah: 47 },
  { number: 26, nameTr: 'Hâ Mîm', surah: 46, ayah: 1 },
  { number: 27, nameTr: 'Kâle Femâ Hatbuküm', surah: 51, ayah: 31 },
  { number: 28, nameTr: 'Kad Semiallâh', surah: 58, ayah: 1 },
  { number: 29, nameTr: 'Tebârekellezî', surah: 67, ayah: 1 },
  { number: 30, nameTr: 'Amme', surah: 78, ayah: 1 },
];

export const ESSENTIAL_OFFLINE_SURAH_NUMBERS: number[] = [
  1, 18, 36, 48, 55, 56, 67, 78, 87, 93, 94, 95, 96, 97, 99, 100, 101, 102, 103,
  104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114,
];

export function getSurahsForJuz(juzNumber: number): number[] {
  const idx = JUZ_CATALOG.findIndex((j) => j.number === juzNumber);
  if (idx === -1) return [];
  const startSurah = JUZ_CATALOG[idx].surah;
  const nextJuz = JUZ_CATALOG[idx + 1];
  const endSurah = nextJuz
    ? nextJuz.ayah === 1
      ? nextJuz.surah - 1
      : nextJuz.surah
    : 114;
  const list: number[] = [];
  for (let s = startSurah; s <= endSurah; s++) {
    list.push(s);
  }
  return list;
}

export const SAJDA_AYAH_LIST: {
  surah: number;
  ayah: number;
  obligatory: boolean;
}[] = [
  { surah: 7, ayah: 206, obligatory: false },
  { surah: 13, ayah: 15, obligatory: false },
  { surah: 16, ayah: 50, obligatory: false },
  { surah: 17, ayah: 109, obligatory: false },
  { surah: 19, ayah: 58, obligatory: false },
  { surah: 22, ayah: 18, obligatory: false },
  { surah: 22, ayah: 77, obligatory: false },
  { surah: 25, ayah: 60, obligatory: false },
  { surah: 27, ayah: 26, obligatory: false },
  { surah: 32, ayah: 15, obligatory: true },
  { surah: 38, ayah: 24, obligatory: false },
  { surah: 41, ayah: 38, obligatory: true },
  { surah: 53, ayah: 62, obligatory: true },
  { surah: 84, ayah: 21, obligatory: false },
  { surah: 96, ayah: 19, obligatory: true },
];

export const FEATURED_PASSAGES: {
  title: string;
  subtitle: string;
  surah: number;
  ayah: number;
}[] = [
  { title: 'Âyetü’l-Kürsî', subtitle: 'Bakara 255', surah: 2, ayah: 255 },
  { title: 'Âmenerrasûlü', subtitle: 'Bakara 285-286', surah: 2, ayah: 285 },
  { title: 'Hüvallâhüllezî', subtitle: 'Haşr 22-24', surah: 59, ayah: 22 },
  { title: 'Yâsîn Suresi', subtitle: '36. Sure', surah: 36, ayah: 1 },
  { title: 'Kehf Suresi', subtitle: 'Cuma Günü', surah: 18, ayah: 1 },
  { title: 'Fetih Suresi', subtitle: '48. Sure', surah: 48, ayah: 1 },
  { title: 'Rahmân Suresi', subtitle: '55. Sure', surah: 55, ayah: 1 },
  { title: 'Mülk (Tebâreke)', subtitle: 'Gece Suresi', surah: 67, ayah: 1 },
];

// Built-in offline fallback for core short surahs so reading works instantaneously even without network
const OFFLINE_SURAHS: Record<number, QuranAyah[]> = {
  1: [
    { numberInSurah: 1, juz: 1, page: 1, arabic: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ', turkish: 'Rahmân ve Rahîm olan Allah’ın adıyla.', vakfi: 'Rahmân ve Rahîm olan Allah’ın adıyla.', elmalili: 'Rahmân ve Rahîm olan Allah’ın ismiyle.', yildirim: 'Rahmân ve Rahîm Allah’ın adıyla.', transliteration: 'Bismillâhirrahmânirrahîm.' },
    { numberInSurah: 2, juz: 1, page: 1, arabic: 'ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَٰلَمِينَ', turkish: 'Hamd, âlemlerin Rabbi Allah’a mahsustur.', vakfi: 'Hamd (övme ve övülme), âlemlerin Rabbi Allah’a mahsustur.', elmalili: 'Hamd o âlemlerin Rabbi,', yildirim: 'Hamd, âlemlerin Rabbi Allah’a mahsustur.', transliteration: 'Elhamdü lillâhi rabbil âlemîn.' },
    { numberInSurah: 3, juz: 1, page: 1, arabic: 'ٱلرَّحْمَٰنِ ٱلرَّحِيمِ', turkish: 'O, Rahmân’dır, Rahîm’dir.', vakfi: 'O, Rahmân’dır ve Rahîm’dir.', elmalili: 'O Rahmân ve Rahîm,', yildirim: 'O Rahmân’dır, Rahîm’dir.', transliteration: 'Errahmânirrahîm.' },
    { numberInSurah: 4, juz: 1, page: 1, arabic: 'مَٰلِكِ يَوْمِ ٱلدِّينِ', turkish: 'Din (hesap) gününün mâlikidir.', vakfi: 'Ceza (hesap) gününün mâlikidir.', elmalili: 'O, din gününün mâliki Allah’ın.', yildirim: 'Din gününün hâkimidir.', transliteration: 'Mâliki yevmiddîn.' },
    { numberInSurah: 5, juz: 1, page: 1, arabic: 'إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ', turkish: '(Rabbimiz!) Ancak sana kulluk eder ve yalnız senden yardım dileriz.', vakfi: '(Rabbimiz!) Ancak sana kulluk ederiz ve yalnız senden medet umarız.', elmalili: 'Ancak sana ederiz kulluğu, ibadeti ve ancak senden dileriz yardımı, inayeti. (Yâ Rab!)', yildirim: 'Yalnız sana ibadet eder, yalnız senden yardım dileriz.', transliteration: 'İyyâke na’büdü ve iyyâke nesteîn.' },
    { numberInSurah: 6, juz: 1, page: 1, arabic: 'ٱهْدِنَا ٱلصِّرَٰطَ ٱلْمُسْتَقِيمَ', turkish: 'Bizi dosdoğru yola ilet;', vakfi: 'Bize doğru yolu göster.', elmalili: 'Hidayet eyle bizi doğru yola,', yildirim: 'Bizi doğru yola, dosdoğru yola ilet.', transliteration: 'İhdinas sırâtal müstekîm.' },
    { numberInSurah: 7, juz: 1, page: 1, arabic: 'صِرَٰطَ ٱلَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ ٱلْمَغْضُوبِ عَلَيْهِمْ وَلَا ٱلضَّآلِّينَ', turkish: 'Kendilerine nimet verdiklerinin yoluna; gazaba uğrayanların ve sapkınların yoluna değil.', vakfi: 'Kendilerine lütuf ve ikramda bulunduğun kimselerin yolunu; gazaba uğramışların ve sapmışların yolunu değil!', elmalili: 'O kendilerine nimet verdiğin mutlu kimselerin yoluna; o gazaba uğramışların ve o sapmışların yoluna değil.', yildirim: 'Kendilerine nimet verdiğin kimselerin yoluna; gazaba uğrayanların ve sapıkların yoluna değil.', transliteration: 'Sırâtallezîne en’amte aleyhim ğayril mağdûbi aleyhim ve leddâllîn.' },
  ],
  103: [
    { numberInSurah: 1, juz: 30, page: 601, arabic: 'وَٱلْعَصْرِ', turkish: 'Asra (zamana) yemin olsun ki,', elmalili: 'Asra yemin olsun ki,', transliteration: 'Vel asr.' },
    { numberInSurah: 2, juz: 30, page: 601, arabic: 'إِنَّ ٱلْإِنسَٰنَ لَفِى خُسْرٍ', turkish: 'İnsan gerçekten ziyan içindedir.', elmalili: 'İnsan mutlaka ziyandadır.', transliteration: 'İnnel insâne lefî husr.' },
    { numberInSurah: 3, juz: 30, page: 601, arabic: 'إِلَّا ٱلَّذِينَ ءَامَنُوا۟ وَعَمِلُوا۟ ٱلصَّٰلِحَٰتِ وَتَوَاصَوْا۟ بِٱلْحَقِّ وَتَوَاصَوْا۟ بِٱلصَّبْرِ', turkish: 'Ancak iman edip salih ameller işleyenler, birbirlerine hakkı tavsiye edenler ve birbirlerine sabrı tavsiye edenler başka.', elmalili: 'Ancak iman edenler, salih amel (iyi işler) işleyenler, birbirlerine hakkı tavsiye eden ve sabrı tavsiye edenler bunun dışındadır.', transliteration: 'İllellezîne âmenû ve amilus sâlihâti ve tevâsav bil hakkı ve tevâsav bis sabr.' },
  ],
  108: [
    { numberInSurah: 1, juz: 30, page: 602, arabic: 'إِنَّآ أَعْطَيْنَٰكَ ٱلْكَوْثَرَ', turkish: 'Şüphesiz biz sana Kevser’i verdik.', elmalili: 'Muhakkak biz sana Kevser’i verdik.', transliteration: 'İnnâ a’taynâkel kevser.' },
    { numberInSurah: 2, juz: 30, page: 602, arabic: 'فَصَلِّ لِرَبِّكَ وَٱنْحَرْ', turkish: 'Öyleyse Rabbin için namaz kıl ve kurban kes.', elmalili: 'Sen de Rabbin için namaz kıl ve kurban kes!', transliteration: 'Fesalli lirabbike venhar.' },
    { numberInSurah: 3, juz: 30, page: 602, arabic: 'إِنَّ شَانِئَكَ هُوَ ٱلْأَبْتَرُ', turkish: 'Doğrusu sana kin besleyen asıl soyu kesik olanın ta kendisidir.', elmalili: 'Doğrusu sana buğzeden, soyu kesik olanın ta kendisidir.', transliteration: 'İnne şânieke hüvel ebter.' },
  ],
  112: [
    { numberInSurah: 1, juz: 30, page: 604, arabic: 'قُلْ هُوَ ٱللَّهُ أَحَدٌ', turkish: 'De ki: O, Allah’tır, bir tektir.', elmalili: 'De ki: O, Allah bir tektir.', transliteration: 'Kul hüvallâhü ehad.' },
    { numberInSurah: 2, juz: 30, page: 604, arabic: 'ٱللَّهُ ٱلصَّمَدُ', turkish: 'Allah Samed’dir (her şey O’na muhtaçtır, O hiçbir şeye muhtaç değildir).', elmalili: 'Allah Samed’dir (her şey O’na muhtaç, O hiçbir şeye muhtaç değildir).', transliteration: 'Allâhüs samed.' },
    { numberInSurah: 3, juz: 30, page: 604, arabic: 'لَمْ يَلِدْ وَلَمْ يُولَدْ', turkish: 'O doğurmamış ve doğmamıştır.', elmalili: 'O doğurmadı ve doğurulmadı.', transliteration: 'Lem yelid ve lem yûled.' },
    { numberInSurah: 4, juz: 30, page: 604, arabic: 'وَلَمْ يَكُن لَّهُۥ كُفُوًا أَحَدٌ', turkish: 'O’nun hiçbir dengi de yoktur.', elmalili: 'O’na bir denk de olmadı.', transliteration: 'Ve lem yekün lehû küfüven ehad.' },
  ],
  113: [
    { numberInSurah: 1, juz: 30, page: 604, arabic: 'قُلْ أَعُوذُ بِرَبِّ ٱلْفَلَقِ', turkish: 'De ki: Yaratılmışların şerrinden sabahın Rabbine sığınırım;', elmalili: 'De ki: Sığınırım o sabahın Rabbine,', transliteration: 'Kul eûzü birabbil felak.' },
    { numberInSurah: 2, juz: 30, page: 604, arabic: 'مِن شَرِّ مَا خَلَقَ', turkish: 'Yarattığı şeylerin şerrinden,', elmalili: 'Yarattığı şeylerin şerrinden,', transliteration: 'Min şerri mâ halak.' },
    { numberInSurah: 3, juz: 30, page: 604, arabic: 'وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ', turkish: 'Karanlığı çöktüğü zaman gecenin şerrinden,', elmalili: 'Karanlığı çöküp bastırdığı zaman gecenin şerrinden,', transliteration: 'Ve min şerri ğâsikın izâ vekab.' },
    { numberInSurah: 4, juz: 30, page: 604, arabic: 'وَمِن شَرِّ ٱلنَّفَّٰثَٰتِ فِى ٱلْعُقَدِ', turkish: 'Düğümlere üfleyen büyücülerin şerrinden,', elmalili: 'O düğümlere üfleyen üfürükçülerin şerrinden,', transliteration: 'Ve min şerrin neffâsâti fil ukad.' },
    { numberInSurah: 5, juz: 30, page: 604, arabic: 'وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ', turkish: 'Ve haset ettiği zaman hasetçinin şerrinden (Allah’a sığınırım).', elmalili: 'Ve haset ettiği zaman hasetçinin şerrinden!', transliteration: 'Ve min şerri hâsidin izâ hased.' },
  ],
  114: [
    { numberInSurah: 1, juz: 30, page: 604, arabic: 'قُلْ أَعُوذُ بِرَبِّ ٱلنَّاسِ', turkish: 'De ki: İnsanların Rabbine sığınırım,', elmalili: 'De ki: Sığınırım ben insanların Rabbine,', transliteration: 'Kul eûzü birabbin nâs.' },
    { numberInSurah: 2, juz: 30, page: 604, arabic: 'مَلِكِ ٱلنَّاسِ', turkish: 'İnsanların Melikine (hükümdarına),', elmalili: 'İnsanların hükümdarına,', transliteration: 'Melikin nâs.' },
    { numberInSurah: 3, juz: 30, page: 604, arabic: 'إِلَٰهِ ٱلنَّاسِ', turkish: 'İnsanların İlâhına;', elmalili: 'İnsanların ilâhına,', transliteration: 'İlâhin nâs.' },
    { numberInSurah: 4, juz: 30, page: 604, arabic: 'مِن شَرِّ ٱلْوَسْوَاسِ ٱلْخَنَّاسِ', turkish: 'Sinsi vesvesecinin şerrinden;', elmalili: 'O sinsi vesvesecinin şerrinden!', transliteration: 'Min şerril vesvâsil hannâs.' },
    { numberInSurah: 5, juz: 30, page: 604, arabic: 'ٱلَّذِى يُوَسْوِسُ فِى صُدُورِ ٱلنَّاسِ', turkish: 'O ki insanların göğüslerine vesvese verir;', elmalili: 'Ki o, insanların göğüslerine vesvese verir durur;', transliteration: 'Ellezî yüvesvisü fî sudûrin nâs.' },
    { numberInSurah: 6, juz: 30, page: 604, arabic: 'مِنَ ٱلْجِنَّةِ وَٱلنَّاسِ', turkish: 'Gerek cinlerden gerek insanlardan (olan vesvesecinin şerrinden).', elmalili: 'Gerek cinlerden, gerek insanlardan.', transliteration: 'Minel cinneti ven nâs.' },
  ],
};

const SURAH_CONTENT_VERSION = 3;
const surahMemoryCache = new Map<number, SurahContent>();
const wordTimingsCache = new Map<string, ChapterWordTimings>();

interface AlQuranApiEdition {
  ayahs: {
    numberInSurah: number;
    text: string;
    juz?: number;
    page?: number;
    hizbQuarter?: number;
    sajda?: boolean | { id?: number; recommended?: boolean; obligatory?: boolean };
  }[];
}

function normalizeSurahContent(
  surahNumber: number,
  content: SurahContent
): SurahContent {
  return {
    ...content,
    ayahs: content.ayahs.map((a) => ({
      ...a,
      arabic: stripLeadingBesmele(surahNumber, a.numberInSurah, a.arabic),
    })),
  };
}

export async function getOfflineCachedSurahNumbers(): Promise<number[]> {
  const dbKeys = await getCachedSurahNumbersFromDb();
  const set = new Set<number>(dbKeys);
  for (const k of Object.keys(OFFLINE_SURAHS)) {
    set.add(Number(k));
  }
  return Array.from(set).sort((a, b) => a - b);
}

export async function fetchSurahContent(
  surahNumber: number,
  signal?: AbortSignal
): Promise<SurahContent> {
  const meta =
    SURAH_CATALOG.find((s) => s.number === surahNumber) ?? SURAH_CATALOG[0];

  const memCached = surahMemoryCache.get(surahNumber);
  if (memCached && memCached.version === SURAH_CONTENT_VERSION) {
    return memCached;
  }

  // 1. Check IndexedDB v3 cache
  const dbCached = await getCachedSurahFromDb<SurahContent>(surahNumber);
  if (
    dbCached &&
    dbCached.version === SURAH_CONTENT_VERSION &&
    dbCached.ayahs?.length > 0
  ) {
    const normalized = normalizeSurahContent(surahNumber, dbCached);
    surahMemoryCache.set(surahNumber, normalized);
    return normalized;
  }

  // 2. Fetch full multi-edition bundle (Uthmani + 4 Turkish meals + Türkçe Okunuş + Juz/Page/Sajda)
  try {
    const url = `https://api.alquran.cloud/v1/surah/${surahNumber}/editions/quran-uthmani,tr.diyanet,tr.vakfi,tr.yazir,tr.yildirim,tr.transliteration`;
    const response = await fetch(url, { signal });
    if (!response.ok) {
      throw new Error('Sure metni sunucudan alınamadı');
    }
    const json = (await response.json()) as {
      code: number;
      data?: AlQuranApiEdition[];
    };

    if (!json.data || json.data.length < 4) {
      throw new Error('Beklenmeyen Kur’an API yanıtı');
    }

    const arabicEdition = json.data[0];
    const diyanetEdition = json.data[1];
    const vakfiEdition = json.data[2];
    const elmaliliEdition = json.data[3];
    const yildirimEdition = json.data[4];
    const translitEdition = json.data[5];

    const ayahs: QuranAyah[] = arabicEdition.ayahs.map((arAyah, idx) => ({
      numberInSurah: arAyah.numberInSurah,
      arabic: stripLeadingBesmele(
        surahNumber,
        arAyah.numberInSurah,
        arAyah.text
      ),
      turkish: diyanetEdition?.ayahs[idx]?.text ?? '',
      vakfi: vakfiEdition?.ayahs[idx]?.text ?? '',
      elmalili: elmaliliEdition?.ayahs[idx]?.text ?? '',
      yildirim: yildirimEdition?.ayahs[idx]?.text ?? '',
      transliteration: translitEdition?.ayahs[idx]?.text ?? '',
      juz: arAyah.juz,
      page: arAyah.page,
      hizbQuarter: arAyah.hizbQuarter,
      sajda: Boolean(arAyah.sajda),
    }));

    const result: SurahContent = {
      meta,
      ayahs,
      version: SURAH_CONTENT_VERSION,
      isOfflineFallback: false,
    };

    surahMemoryCache.set(surahNumber, result);
    saveSurahToDb(surahNumber, result).catch(() => {});

    return result;
  } catch (err) {
    if ((err as Error).name === 'AbortError') throw err;

    // Fallback to any older cached IndexedDB or localStorage version when offline
    if (dbCached && dbCached.ayahs?.length > 0) {
      return {
        ...normalizeSurahContent(surahNumber, dbCached),
        isOfflineFallback: true,
      };
    }

    if (typeof window !== 'undefined') {
      try {
        const legacy = window.localStorage.getItem(
          `mihrab_surah_v2_${surahNumber}`
        );
        if (legacy) {
          const parsed = normalizeSurahContent(
            surahNumber,
            JSON.parse(legacy) as SurahContent
          );
          if (parsed.ayahs?.length > 0) {
            return { ...parsed, isOfflineFallback: true };
          }
        }
      } catch {
        // Ignore storage read errors
      }
    }

    const fallback = OFFLINE_SURAHS[surahNumber];
    if (fallback) {
      return { meta, ayahs: fallback, isOfflineFallback: true };
    }
    throw err;
  }
}

export interface QuranSearchMatch {
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  text: string;
  source: 'online' | 'offline';
}

export async function searchQuranText(
  query: string,
  signal?: AbortSignal,
  edition: string = 'tr.diyanet'
): Promise<QuranSearchMatch[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const normQuery = normalizeTurkish(trimmed);
  const matches: QuranSearchMatch[] = [];
  const seen = new Set<string>();

  const pushMatch = (m: QuranSearchMatch) => {
    const key = `${m.surahNumber}:${m.ayahNumber}`;
    if (seen.has(key)) return;
    seen.add(key);
    matches.push(m);
  };

  // Search online across all 114 surahs first
  try {
    const url = `https://api.alquran.cloud/v1/search/${encodeURIComponent(
      trimmed
    )}/all/${edition}`;
    const res = await fetch(url, { signal });
    if (res.ok) {
      const json = (await res.json()) as {
        data?: {
          matches?: {
            numberInSurah: number;
            text: string;
            surah: { number: number };
          }[];
        };
      };
      const list = json.data?.matches ?? [];
      for (const item of list.slice(0, 60)) {
        const sMeta = SURAH_CATALOG.find((s) => s.number === item.surah.number);
        pushMatch({
          surahNumber: item.surah.number,
          surahName: sMeta?.nameTr ?? `Sure ${item.surah.number}`,
          ayahNumber: item.numberInSurah,
          text: item.text,
          source: 'online',
        });
      }
      if (matches.length > 0) return matches;
    }
  } catch (err) {
    if ((err as Error).name === 'AbortError') throw err;
  }

  // Fallback: Search all cached IndexedDB surahs + built-in offline surahs
  const cachedList = await getAllCachedSurahsFromDb<SurahContent>();
  for (const content of cachedList) {
    for (const ayah of content.ayahs) {
      const hay = normalizeTurkish(
        `${ayah.turkish} ${ayah.vakfi ?? ''} ${ayah.elmalili ?? ''} ${ayah.yildirim ?? ''}`
      );
      if (hay.includes(normQuery)) {
        pushMatch({
          surahNumber: content.meta.number,
          surahName: content.meta.nameTr,
          ayahNumber: ayah.numberInSurah,
          text: ayah.turkish,
          source: 'offline',
        });
      }
      if (matches.length >= 60) return matches;
    }
  }

  for (const [surahStr, ayahs] of Object.entries(OFFLINE_SURAHS)) {
    const surahNum = Number(surahStr);
    const sMeta = SURAH_CATALOG.find((s) => s.number === surahNum);
    for (const ayah of ayahs) {
      if (normalizeTurkish(ayah.turkish).includes(normQuery)) {
        pushMatch({
          surahNumber: surahNum,
          surahName: sMeta?.nameTr ?? `Sure ${surahNum}`,
          ayahNumber: ayah.numberInSurah,
          text: ayah.turkish,
          source: 'offline',
        });
      }
    }
  }

  return matches;
}

export async function precacheAllSurahs(
  onProgress: (completedCount: number, totalCount: number) => void,
  signal?: AbortSignal
): Promise<number> {
  const existingKeys = new Set(await getCachedSurahNumbersFromDb());
  let completed = existingKeys.size;
  onProgress(completed, 114);

  const missing = SURAH_CATALOG.map((s) => s.number).filter(
    (n) => !existingKeys.has(n)
  );

  const BATCH_SIZE = 4;
  for (let i = 0; i < missing.length; i += BATCH_SIZE) {
    if (signal?.aborted) break;
    const batch = missing.slice(i, i + BATCH_SIZE);
    await Promise.all(
      batch.map(async (surahNum) => {
        if (signal?.aborted) return;
        try {
          await fetchSurahContent(surahNum, signal);
          completed += 1;
          onProgress(Math.min(114, completed), 114);
        } catch {
          // Continue batch even if one item transiently fails
        }
      })
    );
  }

  const finalKeys = await getCachedSurahNumbersFromDb();
  onProgress(finalKeys.length, 114);
  return finalKeys.length;
}

interface QuranComTimestamp {
  verse_key: string;
  timestamp_from: number;
  timestamp_to: number;
  segments?: number[][];
}

export async function fetchChapterWordTimings(
  reciterId: string,
  surahNumber: number,
  signal?: AbortSignal
): Promise<ChapterWordTimings> {
  const reciter = getReciterById(reciterId);
  if (!reciter.quranComId) return {};

  const cacheKey = `${reciter.quranComId}:${surahNumber}`;
  const cached = wordTimingsCache.get(cacheKey);
  if (cached) return cached;

  const dbCached = await getCachedWordTimingsFromDb<ChapterWordTimings>(cacheKey);
  if (dbCached && Object.keys(dbCached).length > 0) {
    wordTimingsCache.set(cacheKey, dbCached);
    return dbCached;
  }

  try {
    const res = await fetch(
      `https://api.quran.com/api/v4/chapter_recitations/${reciter.quranComId}/${surahNumber}?segments=true`,
      { signal }
    );
    if (!res.ok) return {};
    const data = (await res.json()) as {
      audio_file?: { timestamps?: QuranComTimestamp[] };
    };
    const list = data.audio_file?.timestamps;
    if (!Array.isArray(list)) return {};

    const result: ChapterWordTimings = {};
    for (const ts of list) {
      const ayahStr = ts.verse_key?.split(':')[1];
      const ayahNum = ayahStr ? Number(ayahStr) : NaN;
      if (!Number.isFinite(ayahNum) || !ts.segments?.length) continue;

      const validSegs = ts.segments.filter(
        (s) => s.length >= 3 && s[0] >= 1 && s[2] >= s[1]
      );
      if (validSegs.length === 0) continue;

      const baseStart = Math.min(ts.timestamp_from, validSegs[0][1]);
      const baseEnd = Math.max(
        ts.timestamp_to,
        validSegs[validSegs.length - 1][2]
      );
      const span = Math.max(1, baseEnd - baseStart);

      result[ayahNum] = validSegs.map((s) => [
        s[0] - 1,
        Math.max(0, (s[1] - baseStart) / span),
        Math.min(1, (s[2] - baseStart) / span),
      ]);
    }

    wordTimingsCache.set(cacheKey, result);
    if (Object.keys(result).length > 0) {
      saveWordTimingsToDb(cacheKey, result).catch(() => {});
    }
    return result;
  } catch {
    return {};
  }
}

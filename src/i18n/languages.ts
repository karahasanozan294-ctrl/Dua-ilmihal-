export type AppLanguage =
  | 'tr'
  | 'en'
  | 'ar'
  | 'ru'
  | 'de'
  | 'fr'
  | 'id'
  | 'ur'
  | 'az'
  | 'bs'
  | 'es'
  | 'uz';

export interface LanguageMeta {
  code: AppLanguage;
  nativeName: string;
  englishName: string;
  shortCode: string;
  dir: 'ltr' | 'rtl';
  bcp47: string;
  quranEdition: string;
  quranEditionLabel: string;
  wikiLang: string;
}

export const DEFAULT_LANGUAGE: AppLanguage = 'tr';

export const LANGUAGE_OPTIONS: LanguageMeta[] = [
  {
    code: 'tr',
    nativeName: 'Türkçe',
    englishName: 'Turkish',
    shortCode: 'TR',
    dir: 'ltr',
    bcp47: 'tr-TR',
    quranEdition: 'tr.diyanet',
    quranEditionLabel: 'Diyanet İşleri',
    wikiLang: 'tr',
  },
  {
    code: 'en',
    nativeName: 'English',
    englishName: 'English',
    shortCode: 'EN',
    dir: 'ltr',
    bcp47: 'en-US',
    quranEdition: 'en.sahih',
    quranEditionLabel: 'Sahih International',
    wikiLang: 'en',
  },
  {
    code: 'ar',
    nativeName: 'العربية',
    englishName: 'Arabic',
    shortCode: 'AR',
    dir: 'rtl',
    bcp47: 'ar-SA',
    quranEdition: 'ar.muyassar',
    quranEditionLabel: 'التفسير الميسر',
    wikiLang: 'ar',
  },
  {
    code: 'ru',
    nativeName: 'Русский',
    englishName: 'Russian',
    shortCode: 'RU',
    dir: 'ltr',
    bcp47: 'ru-RU',
    quranEdition: 'ru.kuliev',
    quranEditionLabel: 'Эльмир Кулиев',
    wikiLang: 'ru',
  },
  {
    code: 'de',
    nativeName: 'Deutsch',
    englishName: 'German',
    shortCode: 'DE',
    dir: 'ltr',
    bcp47: 'de-DE',
    quranEdition: 'de.aburida',
    quranEditionLabel: 'Abu Rida',
    wikiLang: 'de',
  },
  {
    code: 'fr',
    nativeName: 'Français',
    englishName: 'French',
    shortCode: 'FR',
    dir: 'ltr',
    bcp47: 'fr-FR',
    quranEdition: 'fr.hamidullah',
    quranEditionLabel: 'Muhammad Hamidullah',
    wikiLang: 'fr',
  },
  {
    code: 'id',
    nativeName: 'Bahasa Indonesia',
    englishName: 'Indonesian',
    shortCode: 'ID',
    dir: 'ltr',
    bcp47: 'id-ID',
    quranEdition: 'id.indonesian',
    quranEditionLabel: 'Kemenag RI',
    wikiLang: 'id',
  },
  {
    code: 'ur',
    nativeName: 'اردو',
    englishName: 'Urdu',
    shortCode: 'UR',
    dir: 'rtl',
    bcp47: 'ur-PK',
    quranEdition: 'ur.jalandhry',
    quranEditionLabel: 'فتح محمد جالندھری',
    wikiLang: 'ur',
  },
  {
    code: 'az',
    nativeName: 'Azərbaycan dili',
    englishName: 'Azerbaijani',
    shortCode: 'AZ',
    dir: 'ltr',
    bcp47: 'az-AZ',
    quranEdition: 'az.mammadaliyev',
    quranEditionLabel: 'Məmmədəliyev & Bünyadov',
    wikiLang: 'az',
  },
  {
    code: 'bs',
    nativeName: 'Bosanski',
    englishName: 'Bosnian',
    shortCode: 'BS',
    dir: 'ltr',
    bcp47: 'bs-BA',
    quranEdition: 'bs.korkut',
    quranEditionLabel: 'Besim Korkut',
    wikiLang: 'bs',
  },
  {
    code: 'es',
    nativeName: 'Español',
    englishName: 'Spanish',
    shortCode: 'ES',
    dir: 'ltr',
    bcp47: 'es-ES',
    quranEdition: 'es.cortes',
    quranEditionLabel: 'Julio Cortés',
    wikiLang: 'es',
  },
  {
    code: 'uz',
    nativeName: 'Oʻzbekcha',
    englishName: 'Uzbek',
    shortCode: 'UZ',
    dir: 'ltr',
    bcp47: 'uz-UZ',
    quranEdition: 'uz.sodik',
    quranEditionLabel: 'Muhammad Sodiq',
    wikiLang: 'uz',
  },
];

export function isValidAppLanguage(val: unknown): val is AppLanguage {
  return (
    typeof val === 'string' &&
    LANGUAGE_OPTIONS.some((opt) => opt.code === val)
  );
}

export function getLanguageMeta(code: AppLanguage): LanguageMeta {
  return (
    LANGUAGE_OPTIONS.find((opt) => opt.code === code) ?? LANGUAGE_OPTIONS[0]
  );
}

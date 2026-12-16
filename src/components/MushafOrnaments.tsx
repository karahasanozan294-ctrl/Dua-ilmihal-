import { useId } from 'react';
import { getRevelationLabel } from '../data/quranCatalog';
import { useLanguage } from '../i18n/LanguageContext';
import { getLocalizedSurahName } from '../i18n/quranCatalogI18n';

const ARABIC_INDIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'] as const;

export function toArabicIndic(value: number | string): string {
  return String(value).replace(/\d/g, (d) => ARABIC_INDIC_DIGITS[Number(d)] ?? d);
}

interface MushafCornerSpandrelProps {
  position: 'tl' | 'tr' | 'bl' | 'br';
}

export function MushafCornerSpandrel({ position }: MushafCornerSpandrelProps) {
  const gradId = useId();
  const transformClass =
    position === 'tr'
      ? 'scale-x-[-1]'
      : position === 'bl'
        ? 'scale-y-[-1]'
        : position === 'br'
          ? 'scale-x-[-1] scale-y-[-1]'
          : '';
  const posClass =
    position === 'tl'
      ? 'top-1.5 left-1.5'
      : position === 'tr'
        ? 'top-1.5 right-1.5'
        : position === 'bl'
          ? 'bottom-1.5 left-1.5'
          : 'bottom-1.5 right-1.5';

  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden="true"
      className={`pointer-events-none absolute ${posClass} h-9 w-9 sm:h-11 sm:w-11 ${transformClass}`}
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--mushaf-gold-shine)" />
          <stop offset="48%" stopColor="var(--mushaf-gold)" />
          <stop offset="100%" stopColor="var(--mushaf-gold-deep)" />
        </linearGradient>
      </defs>
      {/* Outer gilded bracket */}
      <path
        d="M4 58V14C4 8.5 8.5 4 14 4H58"
        fill="none"
        stroke={`url(#${gradId})`}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Corner rosette */}
      <path
        d="M8 38C10 24 24 10 38 8C30 14 25 22 23 30C20 26 14 25 8 38Z"
        fill={`url(#${gradId})`}
        fillOpacity="0.22"
        stroke={`url(#${gradId})`}
        strokeWidth="1.2"
      />
      <circle cx="14" cy="14" r="4.2" fill={`url(#${gradId})`} fillOpacity="0.88" />
      <circle cx="14" cy="14" r="1.8" fill="var(--mushaf-paper-top)" />
      {/* Inner delicate filigree curl */}
      <path
        d="M11 46C11 30 22 18 46 11"
        fill="none"
        stroke={`url(#${gradId})`}
        strokeWidth="1"
        strokeDasharray="2 2.5"
        opacity="0.75"
      />
      <circle cx="28" cy="12" r="1.6" fill={`url(#${gradId})`} />
      <circle cx="12" cy="28" r="1.6" fill={`url(#${gradId})`} />
    </svg>
  );
}

interface MushafSurahSerlevhaProps {
  nameAr: string;
  nameTr: string;
  revelation: 'Mekke' | 'Medine';
  ayahCount: number;
  surahNumber: number;
}

export function MushafSurahSerlevha({
  nameAr,
  nameTr,
  revelation,
  ayahCount,
  surahNumber,
}: MushafSurahSerlevhaProps) {
  const { lang, dict } = useLanguage();
  const gradId = useId();
  const wingLeftId = useId();
  const wingRightId = useId();
  const revLabel = getRevelationLabel(revelation, lang);
  const localizedName = getLocalizedSurahName(surahNumber, nameTr, nameAr, lang);
  const displayTitle =
    lang === 'ar' || lang === 'ur'
      ? localizedName
      : lang === 'tr' || lang === 'az' || lang === 'uz'
        ? `${localizedName} ${dict.quran.surahWord}`
        : `${dict.quran.surahWord} ${localizedName}`;

  return (
    <div className="mb-5 sm:mb-6">
      {/* Illuminated Ottoman/Madinah Serlevha Cartouche */}
      <div
        className="relative overflow-hidden rounded-xl border px-3 py-3 sm:px-6 sm:py-3.5"
        style={{
          borderColor: 'color-mix(in oklab, var(--mushaf-gold) 78%, transparent)',
          background:
            'linear-gradient(90deg, color-mix(in oklab, var(--mushaf-gold) 22%, transparent) 0%, color-mix(in oklab, var(--mushaf-gold) 10%, transparent) 22%, color-mix(in oklab, var(--mushaf-gold) 6%, transparent) 50%, color-mix(in oklab, var(--mushaf-gold) 10%, transparent) 78%, color-mix(in oklab, var(--mushaf-gold) 22%, transparent) 100%)',
        }}
      >
        {/* Top & Bottom gilded hairline double rules */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-2 top-1 h-px"
          style={{
            background:
              'linear-gradient(90deg, transparent, var(--mushaf-gold), transparent)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-2 bottom-1 h-px"
          style={{
            background:
              'linear-gradient(90deg, transparent, var(--mushaf-gold), transparent)',
          }}
        />

        <div className="flex items-center justify-between gap-2 sm:gap-4">
          {/* Left Tezhip Medallion Wing */}
          <svg
            viewBox="0 0 88 44"
            aria-hidden="true"
            className="h-9 w-14 sm:h-11 sm:w-20 shrink-0"
          >
            <defs>
              <linearGradient id={wingLeftId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="var(--mushaf-gold-shine)" />
                <stop offset="55%" stopColor="var(--mushaf-gold)" />
                <stop offset="100%" stopColor="var(--mushaf-gold-deep)" />
              </linearGradient>
            </defs>
            <path
              d="M4 22C12 10 24 6 38 6H80C72 12 72 32 80 38H38C24 38 12 34 4 22Z"
              fill={`url(#${wingLeftId})`}
              fillOpacity="0.18"
              stroke={`url(#${wingLeftId})`}
              strokeWidth="1.4"
            />
            <polygon
              points="26,12 34,22 26,32 18,22"
              fill={`url(#${wingLeftId})`}
              fillOpacity="0.82"
            />
            <circle cx="26" cy="22" r="3" fill="var(--mushaf-paper-top)" />
            <circle cx="54" cy="22" r="5" fill="none" stroke={`url(#${wingLeftId})`} strokeWidth="1.2" />
            <circle cx="54" cy="22" r="2" fill={`url(#${wingLeftId})`} />
          </svg>

          {/* Center Arabic Surah Calligraphic Title */}
          <div className="min-w-0 flex-1 text-center">
            <div className="inline-flex flex-col items-center">
              <div
                dir="rtl"
                lang="ar"
                className="font-mushaf text-2xl sm:text-3xl font-bold leading-snug mushaf-gold-text"
              >
                سُورَةُ {nameAr}
              </div>
              <svg
                viewBox="0 0 180 10"
                aria-hidden="true"
                className="mt-0.5 h-2.5 w-32 sm:w-44"
              >
                <defs>
                  <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="transparent" />
                    <stop offset="20%" stopColor="var(--mushaf-gold)" />
                    <stop offset="50%" stopColor="var(--mushaf-gold-shine)" />
                    <stop offset="80%" stopColor="var(--mushaf-gold)" />
                    <stop offset="100%" stopColor="transparent" />
                  </linearGradient>
                </defs>
                <line x1="0" y1="5" x2="180" y2="5" stroke={`url(#${gradId})`} strokeWidth="1.2" />
                <polygon points="90,1 94,5 90,9 86,5" fill="var(--mushaf-gold)" />
              </svg>
              <div className="mt-1 text-[11px] sm:text-xs font-medium text-ink-secondary">
                {surahNumber}. {displayTitle} · {revLabel} · {ayahCount}{' '}
                {dict.quran.ayahWord}
              </div>
            </div>
          </div>

          {/* Right Tezhip Medallion Wing */}
          <svg
            viewBox="0 0 88 44"
            aria-hidden="true"
            className="h-9 w-14 sm:h-11 sm:w-20 shrink-0 scale-x-[-1]"
          >
            <defs>
              <linearGradient id={wingRightId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="var(--mushaf-gold-shine)" />
                <stop offset="55%" stopColor="var(--mushaf-gold)" />
                <stop offset="100%" stopColor="var(--mushaf-gold-deep)" />
              </linearGradient>
            </defs>
            <path
              d="M4 22C12 10 24 6 38 6H80C72 12 72 32 80 38H38C24 38 12 34 4 22Z"
              fill={`url(#${wingRightId})`}
              fillOpacity="0.18"
              stroke={`url(#${wingRightId})`}
              strokeWidth="1.4"
            />
            <polygon
              points="26,12 34,22 26,32 18,22"
              fill={`url(#${wingRightId})`}
              fillOpacity="0.82"
            />
            <circle cx="26" cy="22" r="3" fill="var(--mushaf-paper-top)" />
            <circle cx="54" cy="22" r="5" fill="none" stroke={`url(#${wingRightId})`} strokeWidth="1.2" />
            <circle cx="54" cy="22" r="2" fill={`url(#${wingRightId})`} />
          </svg>
        </div>
      </div>
    </div>
  );
}

interface MushafAyahMedallionProps {
  ayahNumber: number;
  isPlaying?: boolean;
  isSelected?: boolean;
}

export function MushafAyahMedallion({
  ayahNumber,
  isPlaying,
  isSelected,
}: MushafAyahMedallionProps) {
  const { dict } = useLanguage();
  const gradId = useId();
  const label = toArabicIndic(ayahNumber);
  const digits = String(ayahNumber).length;

  return (
    <span
      dir="ltr"
      title={`${dict.quran.ayahWord} ${ayahNumber}`}
      className={`relative mx-1 inline-flex items-center justify-center align-middle select-none transition-transform ${
        isPlaying ? 'scale-110' : isSelected ? 'scale-105' : ''
      }`}
      style={{
        width: digits >= 3 ? '2.1rem' : '1.85rem',
        height: digits >= 3 ? '2.1rem' : '1.85rem',
      }}
    >
      <svg
        viewBox="0 0 36 36"
        aria-hidden="true"
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--mushaf-gold-shine)" />
            <stop offset="50%" stopColor="var(--mushaf-gold)" />
            <stop offset="100%" stopColor="var(--mushaf-gold-deep)" />
          </linearGradient>
        </defs>
        {/* 8-Point Ottoman Tezhip Star Rosette */}
        <polygon
          points="18,1.5 22,7 29.5,6.5 29,14 34.5,18 29,22 29.5,29.5 22,29 18,34.5 14,29 6.5,29.5 7,22 1.5,18 7,14 6.5,6.5 14,7"
          fill={isPlaying ? `url(#${gradId})` : 'var(--mushaf-paper-top)'}
          fillOpacity={isPlaying ? '0.28' : '0.96'}
          stroke={`url(#${gradId})`}
          strokeWidth="1.5"
        />
        <circle
          cx="18"
          cy="18"
          r="10.2"
          fill="var(--mushaf-paper-top)"
          stroke={`url(#${gradId})`}
          strokeWidth="1"
        />
      </svg>
      <span
        className={`relative z-10 font-mushaf font-bold leading-none mushaf-gold-text ${
          digits >= 3 ? 'text-[11px]' : 'text-xs'
        }`}
      >
        {label}
      </span>
    </span>
  );
}

interface MushafPageFooterProps {
  pageNumber: number | null;
  juzNumber: number | null;
  ayahCount: number;
  hasSajda?: boolean;
}

export function MushafPageFooter({
  pageNumber,
  juzNumber,
  ayahCount,
  hasSajda,
}: MushafPageFooterProps) {
  const { dict } = useLanguage();
  const gradId = useId();
  const displayPage = pageNumber ? toArabicIndic(pageNumber) : toArabicIndic(ayahCount);

  return (
    <div className="mt-6 pt-3">
      <div className="relative flex items-center justify-center gap-3">
        <div
          aria-hidden="true"
          className="h-px flex-1"
          style={{
            background:
              'linear-gradient(90deg, transparent, color-mix(in oklab, var(--mushaf-gold) 70%, transparent))',
          }}
        />

        {/* Centered Gilded Page Number Medallion */}
        <div className="relative flex items-center gap-2">
          <div className="relative inline-flex h-9 w-16 items-center justify-center">
            <svg viewBox="0 0 72 36" aria-hidden="true" className="absolute inset-0 h-full w-full">
              <defs>
                <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="var(--mushaf-gold-shine)" />
                  <stop offset="50%" stopColor="var(--mushaf-gold)" />
                  <stop offset="100%" stopColor="var(--mushaf-gold-deep)" />
                </linearGradient>
              </defs>
              <path
                d="M6 18C14 8 24 4 36 4C48 4 58 8 66 18C58 28 48 32 36 32C24 32 14 28 6 18Z"
                fill={`url(#${gradId})`}
                fillOpacity="0.16"
                stroke={`url(#${gradId})`}
                strokeWidth="1.4"
              />
            </svg>
            <span className="relative z-10 font-mushaf text-base font-bold leading-none mushaf-gold-text">
              {displayPage}
            </span>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="h-px flex-1"
          style={{
            background:
              'linear-gradient(90deg, color-mix(in oklab, var(--mushaf-gold) 70%, transparent), transparent)',
          }}
        />
      </div>

      <div className="mt-1.5 flex items-center justify-between px-2 text-[11px] font-medium text-ink-muted">
        <span>
          {juzNumber
            ? `${dict.quran.juzWord} ${juzNumber}`
            : `${ayahCount} ${dict.quran.ayahWord}`}
        </span>
        {hasSajda && (
          <span className="font-semibold mushaf-gold-text">
            {dict.quran.sajdaNote}
          </span>
        )}
        <span>
          {pageNumber
            ? `${dict.quran.pageWord} ${pageNumber}`
            : dict.quran.mushafTitleNote}
        </span>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Shuffle,
} from 'lucide-react';
import {
  AYET_COLLECTION,
  getDayOfYearIndex,
  HADIS_COLLECTION,
} from '../data/versesAndHadiths';

interface DailyWisdomSectionProps {
  now?: Date;
  hadithOnly?: boolean;
  onOpenQuran?: () => void;
  onOpenTefsir?: () => void;
  onOpenRiyaz?: () => void;
  onOpenRamuz?: () => void;
  onOpenSahihayn?: () => void;
}

export function DailyWisdomSection({
  now,
  hadithOnly = false,
  onOpenQuran,
  onOpenTefsir,
  onOpenRiyaz,
  onOpenRamuz,
  onOpenSahihayn,
}: DailyWisdomSectionProps) {
  const refDate = now ?? new Date();
  const dayKey = `${refDate.getFullYear()}-${refDate.getMonth()}-${refDate.getDate()}`;
  const dayIdx = getDayOfYearIndex(refDate);
  const [ayetIdx, setAyetIdx] = useState<number>(
    dayIdx % AYET_COLLECTION.length
  );
  const [hadisIdx, setHadisIdx] = useState<number>(
    dayIdx % HADIS_COLLECTION.length
  );

  useEffect(() => {
    setAyetIdx(dayIdx % AYET_COLLECTION.length);
    setHadisIdx(dayIdx % HADIS_COLLECTION.length);
  }, [dayKey, dayIdx]);

  const [copiedType, setCopiedType] = useState<'ayet' | 'hadis' | null>(null);

  const ayet = AYET_COLLECTION[ayetIdx];
  const hadis = HADIS_COLLECTION[hadisIdx];

  const handleCopy = async (type: 'ayet' | 'hadis') => {
    const text =
      type === 'ayet'
        ? `${ayet.arabic}\n\n"${ayet.turkish}"\n— ${ayet.reference}`
        : `"${hadis.textTr}"\n— Hz. Muhammed (s.a.v.) (${hadis.source})`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(type);
      setTimeout(() => setCopiedType(null), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const hadisCard = (
    <article className="flex h-full flex-col justify-between theme-card rounded-2xl border border-border-subtle bg-surface p-6 ">
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2 border-b border-divider pb-3.5 ">
          <div>
            <h2 className="font-display text-lg font-semibold text-ink">
              Günün Hadis-i Şerifi
            </h2>
            <p className="text-xs text-ink-muted">
              Konu · {hadis.topic}
            </p>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() =>
                setHadisIdx(
                  (i) => (i - 1 + HADIS_COLLECTION.length) % HADIS_COLLECTION.length
                )
              }
              aria-label="Önceki hadis"
              className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg hover:bg-surface-hover"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() =>
                setHadisIdx(Math.floor(Math.random() * HADIS_COLLECTION.length))
              }
              aria-label="Rastgele hadis"
              className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg hover:bg-surface-hover"
            >
              <Shuffle className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() =>
                setHadisIdx((i) => (i + 1) % HADIS_COLLECTION.length)
              }
              aria-label="Sonraki hadis"
              className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg hover:bg-surface-hover"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <p className="font-display text-lg sm:text-xl leading-relaxed text-ink">
          “{hadis.textTr}”
        </p>

        <p className="text-xs text-ink-muted">
          Hz. Muhammed Mustafa (s.a.v.)
        </p>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-divider pt-4 text-xs ">
        <span className="font-medium text-gold">
          {hadis.source}
        </span>

        <div className="flex flex-wrap items-center gap-2">
          {onOpenRiyaz && (
            <button
              type="button"
              onClick={onOpenRiyaz}
              className="min-h-[36px] rounded-lg px-2.5 py-1 font-medium text-accent-text hover:bg-accent/10 whitespace-nowrap shrink-0"
            >
              Riyâzu’s-Sâlihîn
            </button>
          )}
          {onOpenRamuz && (
            <button
              type="button"
              onClick={onOpenRamuz}
              className="min-h-[36px] rounded-lg px-2.5 py-1 font-medium text-ink-secondary hover:bg-surface-muted hover:text-ink whitespace-nowrap shrink-0"
            >
              Râmûzü’l-Ehâdîs
            </button>
          )}
          {onOpenSahihayn && (
            <button
              type="button"
              onClick={onOpenSahihayn}
              className="min-h-[36px] rounded-lg px-2.5 py-1 font-medium text-ink-secondary hover:bg-surface-muted hover:text-ink whitespace-nowrap shrink-0"
            >
              Buhârî & Müslim
            </button>
          )}
          <button
            type="button"
            onClick={() => handleCopy('hadis')}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-border-strong px-2.5 py-1 font-medium text-ink-secondary hover:text-ink whitespace-nowrap shrink-0"
          >
            {copiedType === 'hadis' ? (
              <>
                <Check className="h-3.5 w-3.5 text-accent-text" />
                <span>Kopyalandı</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Kopyala</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );

  if (hadithOnly) {
    return hadisCard;
  }

  return (
    <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Günün Ayet-i Kerimesi */}
      <article className="flex flex-col justify-between theme-card rounded-2xl border border-border-subtle bg-surface p-6 ">
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
            <span>
              Günün Ayet-i Kerimesi · {ayet.topic}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() =>
                  setAyetIdx(
                    (i) => (i - 1 + AYET_COLLECTION.length) % AYET_COLLECTION.length
                  )
                }
                aria-label="Önceki ayet"
                className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg hover:bg-surface-hover"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setAyetIdx(Math.floor(Math.random() * AYET_COLLECTION.length))
                }
                aria-label="Rastgele ayet"
                className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg hover:bg-surface-hover"
              >
                <Shuffle className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setAyetIdx((i) => (i + 1) % AYET_COLLECTION.length)
                }
                aria-label="Sonraki ayet"
                className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg hover:bg-surface-hover"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <p
            dir="rtl"
            lang="ar"
            className="font-serif text-xl sm:text-2xl leading-[2.1] text-right text-ink"
          >
            {ayet.arabic}
          </p>

          <p className="text-sm sm:text-base leading-relaxed text-ink-secondary">
            “{ayet.turkish}”
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-divider pt-4 text-xs ">
          <span className="font-medium text-accent-text">
            {ayet.reference}
          </span>

          <div className="flex flex-wrap items-center gap-2">
            {onOpenTefsir && (
              <button
                type="button"
                onClick={onOpenTefsir}
                className="min-h-[36px] rounded-lg px-2.5 py-1 font-medium text-accent-text hover:bg-accent/10 whitespace-nowrap shrink-0"
              >
                Elmalılı Tefsiri
              </button>
            )}
            {onOpenQuran && (
              <button
                type="button"
                onClick={onOpenQuran}
                className="min-h-[36px] rounded-lg px-2.5 py-1 font-medium text-ink-secondary hover:bg-surface-muted hover:text-ink whitespace-nowrap shrink-0"
              >
                Kur’an’ı Aç
              </button>
            )}
            <button
              type="button"
              onClick={() => handleCopy('ayet')}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-border-strong px-2.5 py-1 font-medium text-ink-secondary hover:text-ink "
            >
              {copiedType === 'ayet' ? (
                <>
                  <Check className="h-3.5 w-3.5 text-accent-text" />
                  <span>Kopyalandı</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Kopyala</span>
                </>
              )}
            </button>
          </div>
        </div>
      </article>

      {hadisCard}
    </section>
  );
}

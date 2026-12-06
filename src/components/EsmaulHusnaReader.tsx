import { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  RotateCcw,
  Search,
  Sparkles,
} from 'lucide-react';
import { normalizeTurkish } from '../data/cities';
import { ESMAUL_HUSNA_LIST, EsmaulHusnaItem } from '../data/esmaulHusnaData';
import { getDayOfYearIndex } from '../data/versesAndHadiths';
import { useLanguage } from '../i18n/LanguageContext';

interface EsmaulHusnaReaderProps {
  onSendToZikirmatik?: (title: string, arabic: string, target: number) => void;
}

const FAVORITES_KEY = 'mihrab_esma_favorites';

function readFavorites(): number[] {
  try {
    const raw = window.localStorage.getItem(FAVORITES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((n) => typeof n === 'number') : [];
  } catch {
    return [];
  }
}

export function EsmaulHusnaReader({ onSendToZikirmatik }: EsmaulHusnaReaderProps) {
  const { lang, dict, dir } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [favorites, setFavorites] = useState<number[]>(() => readFavorites());
  const [selectedOrder, setSelectedOrder] = useState<number>(() => {
    const dayIdx = getDayOfYearIndex(new Date());
    return (dayIdx % ESMAUL_HUSNA_LIST.length) + 1;
  });
  const [quickTasbihCount, setQuickTasbihCount] = useState(0);
  const [copiedOrder, setCopiedOrder] = useState<number | null>(null);
  const [sentOrder, setSentOrder] = useState<number | null>(null);

  const dailyEsma = useMemo(() => {
    const dayIdx = getDayOfYearIndex(new Date());
    return ESMAUL_HUSNA_LIST[dayIdx % ESMAUL_HUSNA_LIST.length];
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    } catch {
      // Ignore storage errors
    }
  }, [favorites]);

  const selectedEsma: EsmaulHusnaItem = useMemo(() => {
    return (
      ESMAUL_HUSNA_LIST.find((e) => e.order === selectedOrder) ??
      ESMAUL_HUSNA_LIST[0]
    );
  }, [selectedOrder]);

  useEffect(() => {
    setQuickTasbihCount(0);
  }, [selectedOrder]);

  const normalizedQuery = useMemo(
    () => normalizeTurkish(searchQuery.trim()),
    [searchQuery]
  );

  const filteredList = useMemo(() => {
    return ESMAUL_HUSNA_LIST.filter((item) => {
      if (showFavoritesOnly && !favorites.includes(item.order)) {
        return false;
      }
      if (!normalizedQuery) return true;
      if (String(item.order) === normalizedQuery) return true;
      return (
        normalizeTurkish(item.nameTr).includes(normalizedQuery) ||
        normalizeTurkish(item.meaning).includes(normalizedQuery) ||
        item.arabic.includes(searchQuery.trim())
      );
    });
  }, [favorites, normalizedQuery, searchQuery, showFavoritesOnly]);

  const toggleFavorite = (order: number) => {
    setFavorites((prev) =>
      prev.includes(order) ? prev.filter((id) => id !== order) : [...prev, order]
    );
  };

  const handleCopy = async (item: EsmaulHusnaItem) => {
    const text = `${item.order}. ${item.nameTr} (${item.arabic})\n${item.meaning}\n(${item.source})`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedOrder(item.order);
      setTimeout(() => setCopiedOrder(null), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const formatZikirTitle = (item: EsmaulHusnaItem) => {
    const clean = item.nameTr.replace(/^(er-|el-|es-|eş-|et-|ez-|ed-|en-)/i, '');
    return `Yâ ${clean}`;
  };

  return (
    <section dir={dir} className="space-y-6">
      {/* Header + Daily Spotlight */}
      <div className="theme-card rounded-2xl border border-border-subtle bg-surface p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-divider pb-6">
          <div className="space-y-1.5">
            <div className="text-xs font-medium text-accent-text">
              {dict.library.esmaTitle}
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
              {dict.libraryTabs.esma}
            </h1>
            <p className="text-sm text-ink-secondary max-w-2xl">
              {dict.library.esmaSubtitle}
            </p>
            {lang !== 'tr' && (
              <p className="inline-block rounded-lg border border-border-subtle bg-surface-alt px-2.5 py-1 text-[11px] text-ink-muted">
                {dict.libraryTabs.originalTurkishNote}
              </p>
            )}
          </div>

          {/* Daily Esma Quick Jump */}
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border-subtle bg-surface-alt px-4 py-3">
            <Sparkles className="h-4 w-4 text-gold shrink-0" />
            <div className="text-xs">
              <div className="text-ink-muted">{dict.library.selectSurah.includes('Sure') ? 'Günün Esmâsı' : dict.hijriSummary.today}</div>
              <div className="font-semibold text-ink">
                {dailyEsma.order}. {dailyEsma.nameTr} ({dailyEsma.arabic})
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedOrder(dailyEsma.order)}
              className="min-h-[36px] rounded-lg border border-border-strong bg-surface px-3 text-xs font-medium text-accent-text hover:border-accent-text whitespace-nowrap"
            >
              {dict.library.nextPage}
            </button>
          </div>
        </div>

        {/* Selected Esma Detail Panel */}
        <div className="mt-6 theme-card rounded-2xl border border-accent-text/25 bg-surface-alt p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2.5 text-xs text-ink-muted">
                <span className="font-mono-tabular font-semibold text-accent-text">
                  {String(selectedEsma.order).padStart(2, '0')} / 99
                </span>
                <span>·</span>
                <span>{selectedEsma.source}</span>
                <span>·</span>
                <span className="font-mono-tabular">
                  {dict.library.dhikrCount}: {selectedEsma.ebced}
                </span>
              </div>

              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
                {selectedEsma.nameTr}
              </h2>

              <p className="text-sm sm:text-base leading-relaxed text-ink-secondary">
                {selectedEsma.meaning}
              </p>

              <p className="text-xs sm:text-sm leading-relaxed text-ink-secondary">
                {selectedEsma.reflection}
              </p>
            </div>

            <div className="flex flex-col items-end gap-3 shrink-0 self-stretch justify-between">
              <div
                dir="rtl"
                lang="ar"
                className="font-serif text-4xl sm:text-5xl leading-relaxed text-accent-text select-all"
              >
                {selectedEsma.arabic}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => toggleFavorite(selectedEsma.order)}
                  aria-label={dict.library.favorites}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors ${
                    favorites.includes(selectedEsma.order)
                      ? 'border-gold/50 bg-gold-soft text-gold-text'
                      : 'border-border-strong bg-surface-elevated text-ink-secondary'
                  }`}
                >
                  <Bookmark className="h-3.5 w-3.5" fill={favorites.includes(selectedEsma.order) ? 'currentColor' : 'none'} />
                  <span>{dict.library.favorites}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleCopy(selectedEsma)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-3 text-xs font-medium text-ink-secondary hover:text-ink"
                >
                  {copiedOrder === selectedEsma.order ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-accent-text" />
                      <span>{dict.library.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>{dict.library.copy}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Detail Actions: Quick Mini Counter + Send to Zikirmatik + Prev/Next */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setQuickTasbihCount((c) => c + 1)}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-accent px-4 py-2 text-xs font-medium text-on-accent hover:bg-accent-hover whitespace-nowrap"
              >
                <span>{formatZikirTitle(selectedEsma)}</span>
                <span className="font-mono-tabular rounded bg-white/20 px-1.5 py-0.5 text-[11px]">
                  {quickTasbihCount} / {selectedEsma.ebced}
                </span>
              </button>

              {quickTasbihCount > 0 && (
                <button
                  type="button"
                  onClick={() => setQuickTasbihCount(0)}
                  aria-label={dict.app.reset}
                  className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-border-strong bg-surface-elevated text-ink-secondary hover:text-ink"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              )}

              {onSendToZikirmatik && (
                <button
                  type="button"
                  onClick={() => {
                    onSendToZikirmatik(
                      formatZikirTitle(selectedEsma),
                      selectedEsma.arabic,
                      selectedEsma.ebced
                    );
                    setSentOrder(selectedEsma.order);
                    setTimeout(() => setSentOrder(null), 1800);
                  }}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-accent-text/40 bg-surface px-3.5 py-2 text-xs font-medium text-accent-text hover:bg-accent/10 whitespace-nowrap"
                >
                  <span>
                    {sentOrder === selectedEsma.order
                      ? dict.library.sentToZikir
                      : dict.library.sendToZikir}
                  </span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setSelectedOrder((o) => (o <= 1 ? 99 : o - 1))
                }
                className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-border-strong bg-surface px-3 text-xs font-medium text-ink-secondary hover:text-ink"
              >
                <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
                <span>{dict.library.prevPage}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setSelectedOrder((o) => (o >= 99 ? 1 : o + 1))
                }
                className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-border-strong bg-surface px-3 text-xs font-medium text-ink-secondary hover:text-ink"
              >
                <span>{dict.library.nextPage}</span>
                <ChevronRight className="h-4 w-4 rtl:rotate-180" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search
            className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={dict.library.searchPlaceholder}
            className="min-h-[44px] w-full rounded-xl border border-border-strong bg-surface ps-10 pe-4 text-sm text-ink placeholder:text-ink-muted focus:border-accent-text focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowFavoritesOnly(false)}
            className={`min-h-[40px] rounded-lg px-3.5 text-xs font-medium transition-colors whitespace-nowrap ${
              !showFavoritesOnly
                ? 'bg-accent text-on-accent'
                : 'border border-border-strong bg-surface text-ink-secondary'
            }`}
          >
            {dict.library.allCategories} (99)
          </button>
          <button
            type="button"
            onClick={() => setShowFavoritesOnly(true)}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3.5 text-xs font-medium transition-colors whitespace-nowrap ${
              showFavoritesOnly
                ? 'bg-accent text-on-accent'
                : 'border border-border-strong bg-surface text-ink-secondary'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" />
            <span>{dict.library.favorites} ({favorites.length})</span>
          </button>
        </div>
      </div>

      {/* 99 Names Grid */}
      {filteredList.length === 0 ? (
        <div className="theme-card rounded-2xl border border-border-subtle bg-surface p-10 text-center text-sm text-ink-muted">
          {dict.library.noResults}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredList.map((item) => {
            const isSelected = item.order === selectedEsma.order;
            const isFav = favorites.includes(item.order);
            return (
              <div
                key={item.order}
                onClick={() => setSelectedOrder(item.order)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedOrder(item.order);
                  }
                }}
                className={`group cursor-pointer rounded-2xl border p-4 transition-colors ${
                  isSelected
                    ? 'border-accent-text bg-accent/[0.04]'
                    : 'border-border-subtle bg-surface hover:border-border-strong'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="font-mono-tabular text-xs font-semibold text-accent-text">
                    {String(item.order).padStart(2, '0')}
                  </span>

                  <div
                    dir="rtl"
                    lang="ar"
                    className="font-serif text-2xl leading-relaxed text-ink"
                  >
                    {item.arabic}
                  </div>
                </div>

                <div className="mt-2 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-lg font-semibold text-ink">
                      {item.nameTr}
                    </h3>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(item.order);
                      }}
                      aria-label={`${item.nameTr} ${dict.library.favorites}`}
                      className={`rounded-md p-1.5 transition-colors ${
                        isFav
                          ? 'text-gold'
                          : 'text-ink-muted opacity-70 hover:opacity-100'
                      }`}
                    >
                      <Bookmark
                        className="h-3.5 w-3.5"
                        fill={isFav ? 'currentColor' : 'none'}
                      />
                    </button>
                  </div>

                  <p className="text-xs leading-relaxed text-ink-secondary line-clamp-2">
                    {item.meaning}
                  </p>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-divider pt-2.5 text-[11px] text-ink-muted">
                  <span className="truncate">{item.source}</span>
                  <span className="font-mono-tabular shrink-0">
                    {dict.library.dhikrCount}: {item.ebced}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

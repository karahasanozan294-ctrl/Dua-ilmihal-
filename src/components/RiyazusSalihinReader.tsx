import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Hash,
  Loader2,
  RotateCcw,
  Search,
} from 'lucide-react';
import { normalizeTurkish } from '../data/cities';
import {
  fetchFullRiyazusSalihin,
  MUKADDIMAT_MILESTONES,
  RIYAZ_BOOK_META,
  RIYAZ_COMMENTARY_BY_HADITH,
  RiyazFullBook,
  RiyazFullDataset,
  RiyazFullHadith,
} from '../data/riyazusSalihinData';
import { useLanguage } from '../i18n/LanguageContext';

type DisplayMode = 'both' | 'turkish' | 'arabic';

const PAGE_SIZE = 25;

export function RiyazusSalihinReader() {
  const { lang, dict, dir, bcp47 } = useLanguage();
  const [dataset, setDataset] = useState<RiyazFullDataset | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  const [selectedBookId, setSelectedBookId] = useState<number>(() => {
    try {
      const saved = window.localStorage.getItem('mihrab_riyaz_book');
      const num = saved !== null ? Number(saved) : 0;
      return num >= 0 && num <= 19 ? num : 0;
    } catch {
      return 0;
    }
  });
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [hadithJumpInput, setHadithJumpInput] = useState('');
  const [highlightedHadith, setHighlightedHadith] = useState<number | null>(null);
  const [displayMode, setDisplayMode] = useState<DisplayMode>('both');
  const [mobileBooksOpen, setMobileBooksOpen] = useState(false);

  const [bookmarkedHadith, setBookmarkedHadith] = useState<number | null>(() => {
    try {
      const saved = window.localStorage.getItem('mihrab_riyaz_bookmark');
      return saved ? Number(saved) : null;
    } catch {
      return null;
    }
  });
  const [copiedNo, setCopiedNo] = useState<number | null>(null);
  const [imageFailed, setImageFailed] = useState(false);

  const contentTopRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setLoadError(null);

    fetchFullRiyazusSalihin(controller.signal)
      .then((data) => {
        setDataset(data);
        setIsLoading(false);
      })
      .catch((err) => {
        if ((err as Error).name !== 'AbortError') {
          setLoadError(dict.library.errorLoad);
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [reloadNonce]);

  useEffect(() => {
    try {
      window.localStorage.setItem('mihrab_riyaz_book', String(selectedBookId));
    } catch {
      // Ignore storage errors
    }
  }, [selectedBookId]);

  const booksById = useMemo(() => {
    const map = new Map<number, RiyazFullBook>();
    dataset?.books.forEach((b) => map.set(b.id, b));
    return map;
  }, [dataset]);

  const activeBook = booksById.get(selectedBookId) ?? dataset?.books[0];

  const normalizedQuery = useMemo(
    () => normalizeTurkish(searchQuery.trim()),
    [searchQuery]
  );

  const filteredHadiths = useMemo<RiyazFullHadith[]>(() => {
    if (!dataset) return [];

    if (normalizedQuery) {
      return dataset.hadiths.filter((h) => {
        if (String(h.n) === normalizedQuery) return true;
        return normalizeTurkish(h.t).includes(normalizedQuery);
      });
    }

    return dataset.hadiths.filter((h) => h.b === selectedBookId);
  }, [dataset, normalizedQuery, selectedBookId]);

  const totalPages = Math.max(1, Math.ceil(filteredHadiths.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  const pageHadiths = useMemo(() => {
    const startIdx = (safePage - 1) * PAGE_SIZE;
    return filteredHadiths.slice(startIdx, startIdx + PAGE_SIZE);
  }, [filteredHadiths, safePage]);

  const jumpToHadithNumber = (hadithNo: number) => {
    if (!dataset) return;
    const clamped = Math.min(Math.max(1, hadithNo), dataset.hadiths.length);
    const target = dataset.hadiths.find((h) => h.n === clamped);
    if (!target) return;

    setSearchQuery('');
    setSelectedBookId(target.b);
    const bookHadiths = dataset.hadiths.filter((h) => h.b === target.b);
    const idx = bookHadiths.findIndex((h) => h.n === clamped);
    const targetPage = idx >= 0 ? Math.floor(idx / PAGE_SIZE) + 1 : 1;
    setCurrentPage(targetPage);
    setHighlightedHadith(clamped);
    setMobileBooksOpen(false);

    setTimeout(() => {
      const el = document.getElementById(`riyaz-hadith-${clamped}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else {
        contentTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 80);
  };

  const handleHadithJumpSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = Number(hadithJumpInput.trim());
    if (!Number.isFinite(parsed) || parsed < 1) return;
    jumpToHadithNumber(Math.floor(parsed));
  };

  const handleSelectBook = (bookId: number) => {
    setSearchQuery('');
    setHighlightedHadith(null);
    setSelectedBookId(bookId);
    setCurrentPage(1);
    setMobileBooksOpen(false);
    contentTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handlePageChange = (nextPage: number) => {
    const bounded = Math.min(Math.max(1, nextPage), totalPages);
    setCurrentPage(bounded);
    setHighlightedHadith(null);
    contentTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleBookmark = (hadithNo: number) => {
    setBookmarkedHadith(hadithNo);
    try {
      window.localStorage.setItem('mihrab_riyaz_bookmark', String(hadithNo));
    } catch {
      // Ignore storage errors
    }
  };

  const handleCopyHadith = async (h: RiyazFullHadith) => {
    const bk = booksById.get(h.b);
    const explanation = RIYAZ_COMMENTARY_BY_HADITH[h.n];
    const text = [
      h.a,
      '',
      h.t,
      `— Riyâzu’s-Sâlihîn, Hadis No: ${h.n}${bk ? ` (${bk.titleTr})` : ''}`,
      explanation ? `\n${explanation}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopiedNo(h.n);
      setTimeout(() => setCopiedNo(null), 1800);
    } catch {
      // Ignore clipboard errors
    }
  };

  return (
    <section dir={dir} className="space-y-6">
      {/* Book Metadata Header (Darussalam Complete Edition) */}
      <div className="theme-card rounded-2xl border border-border-subtle bg-surface p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row items-start gap-6">
          <div className="w-24 sm:w-28 shrink-0 overflow-hidden rounded-xl border border-border-subtle bg-surface-alt">
            {!imageFailed ? (
              <img
                src={RIYAZ_BOOK_META.coverImagePath}
                alt={dict.library.riyazTitle}
                referrerPolicy="no-referrer"
                onError={() => setImageFailed(true)}
                className="h-36 w-full object-cover"
              />
            ) : (
              <div className="flex h-36 w-full flex-col items-center justify-center p-2 text-center">
                <BookOpen className="h-6 w-6 text-accent-text" />
                <span className="mt-1.5 text-[10px] font-medium text-ink-secondary">
                  {dict.libraryTabs.riyaz}
                </span>
              </div>
            )}
          </div>

          <div className="flex-1 space-y-2.5">
            <div className="text-xs font-medium text-accent-text">
              {RIYAZ_BOOK_META.author} · {RIYAZ_BOOK_META.publisher}
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
              {dict.library.riyazTitle}
            </h1>
            <p className="text-sm font-medium text-ink-secondary">
              {dict.library.riyazSubtitle}
            </p>
            <p className="text-xs text-ink-muted">
              20 ·{' '}
              <span className="font-mono-tabular">
                {(dataset ? dataset.hadiths.length : RIYAZ_BOOK_META.totalHadiths).toLocaleString(bcp47)}
              </span>
            </p>
            {lang !== 'tr' && (
              <p className="inline-block rounded-lg border border-border-subtle bg-surface-alt px-2.5 py-1 text-[11px] text-ink-muted">
                {dict.libraryTabs.originalTurkishNote}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {bookmarkedHadith && (
                <button
                  type="button"
                  onClick={() => jumpToHadithNumber(bookmarkedHadith)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-accent-text/30 bg-accent/10 px-3.5 py-2 text-xs font-medium text-accent-text hover:bg-accent/15 whitespace-nowrap shrink-0"
                >
                  <Bookmark className="h-3.5 w-3.5" />
                  <span className="font-mono-tabular">#{bookmarkedHadith}</span>
                </button>
              )}

              <form
                onSubmit={handleHadithJumpSubmit}
                className="inline-flex items-center gap-1.5"
              >
                <div className="relative">
                  <Hash className="pointer-events-none absolute start-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
                  <input
                    type="number"
                    min={1}
                    max={dataset?.hadiths.length ?? 1900}
                    value={hadithJumpInput}
                    onChange={(e) => setHadithJumpInput(e.target.value)}
                    placeholder="1–1900"
                    aria-label="Hadith #"
                    className="w-32 min-h-[40px] rounded-lg border border-border-strong bg-surface-alt ps-8 pe-2.5 text-xs font-mono-tabular focus:border-accent-text focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="min-h-[40px] rounded-lg bg-accent px-3.5 py-2 text-xs font-medium text-on-accent hover:bg-accent-hover whitespace-nowrap shrink-0"
                >
                  {dict.library.nextPage}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Main Reader Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Sidebar: Full-Book Search + 20 Books Directory */}
        <aside className="lg:col-span-4 theme-card rounded-2xl border border-border-subtle bg-surface p-4 space-y-4">
          <div className="relative">
            <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder={dict.library.searchPlaceholder}
              className="w-full min-h-[42px] rounded-xl border border-border-strong bg-surface-alt ps-9 pe-3 text-xs focus:border-accent-text focus:outline-none"
            />
          </div>

          {/* Mobile Kitab Toggle */}
          <div className="lg:hidden">
            <button
              type="button"
              onClick={() => setMobileBooksOpen((v) => !v)}
              className="flex w-full min-h-[44px] items-center justify-between rounded-xl border border-border-strong bg-surface-alt px-3.5 py-2 text-xs font-medium"
            >
              <span className="truncate">
                {activeBook
                  ? `${activeBook.id + 1}. ${activeBook.titleTr}`
                  : dict.library.tocTitle}
              </span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 transition-transform ${
                  mobileBooksOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
          </div>

          <div
            className={`${
              mobileBooksOpen ? 'block' : 'hidden'
            } lg:block space-y-1 max-h-[480px] lg:max-h-[640px] overflow-y-auto pe-1`}
          >
            <h2 className="px-2 pb-1 text-xs font-semibold text-ink-muted">
              {dict.library.tocTitle} (20)
            </h2>

            {dataset?.books.map((bk) => {
              const isActive = !normalizedQuery && bk.id === selectedBookId;
              const count = bk.end - bk.start + 1;
              return (
                <button
                  key={bk.id}
                  type="button"
                  onClick={() => handleSelectBook(bk.id)}
                  className={`flex w-full min-h-[48px] items-center justify-between gap-2 rounded-xl px-3 py-2 text-start text-xs transition-colors ${
                    isActive
                      ? 'bg-accent/10 font-medium text-accent-text'
                      : 'hover:bg-surface-alt'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm">
                      {bk.id + 1}. {bk.titleTr}
                    </div>
                    <div className="mt-0.5 text-[11px] text-ink-muted font-mono-tabular">
                      #{bk.start}–{bk.end}
                    </div>
                  </div>
                  <span className="font-mono-tabular text-xs text-ink-muted shrink-0">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right Reading Canvas */}
        <div
          ref={contentTopRef}
          className="lg:col-span-8 theme-card rounded-2xl border border-border-subtle bg-surface p-5 sm:p-8 space-y-6"
        >
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-16 text-sm text-ink-muted">
              <Loader2 className="h-6 w-6 animate-spin text-accent-text" />
              <p className="mt-3">{dict.library.loading}</p>
            </div>
          ) : loadError ? (
            <div className="flex flex-col items-center justify-center py-12 text-center space-y-3">
              <p className="text-sm text-gold-text">{loadError}</p>
              <button
                type="button"
                onClick={() => setReloadNonce((n) => n + 1)}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-accent px-4 py-2 text-xs font-medium text-on-accent hover:bg-accent-hover"
              >
                <RotateCcw className="h-4 w-4" />
                <span>{dict.library.retry}</span>
              </button>
            </div>
          ) : (
            <>
              {/* Active Book / Search Header + Display Toggle */}
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-divider pb-4">
                <div>
                  {normalizedQuery ? (
                    <>
                      <div className="text-xs font-medium text-accent-text">
                        <span className="font-mono-tabular">
                          {filteredHadiths.length}
                        </span>
                      </div>
                      <h2 className="mt-1 font-display text-2xl font-semibold text-ink">
                        “{searchQuery}”
                      </h2>
                    </>
                  ) : (
                    activeBook && (
                      <>
                        <div className="text-xs font-medium text-accent-text">
                          {activeBook.id + 1} ·{' '}
                          <span className="font-mono-tabular">
                            #{activeBook.start}–{activeBook.end}
                          </span>{' '}
                          ·{' '}
                          <span className="font-mono-tabular">
                            {activeBook.end - activeBook.start + 1}
                          </span>
                        </div>
                        <h2 className="mt-1 font-display text-2xl font-semibold text-ink">
                          {activeBook.titleTr}
                        </h2>
                        <div
                          dir="rtl"
                          lang="ar"
                          className="mt-1 font-serif text-lg text-ink-secondary"
                        >
                          {activeBook.titleAr}
                        </div>
                      </>
                    )
                  )}
                </div>

                {/* Display Mode + Clear Search */}
                <div className="flex flex-wrap items-center gap-2">
                  {normalizedQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-medium text-accent-text hover:bg-accent/10"
                    >
                      {dict.library.clearFilter}
                    </button>
                  )}
                  <div className="inline-flex rounded-lg bg-surface-muted p-1">
                    {(
                      [
                        ['both', `${dict.library.arabicText} + TR`],
                        ['turkish', 'TR'],
                        ['arabic', dict.library.arabicText],
                      ] as [DisplayMode, string][]
                    ).map(([mode, label]) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setDisplayMode(mode)}
                        className={`min-h-[34px] rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          displayMode === mode
                            ? 'bg-surface-elevated text-ink shadow-xs'
                            : 'text-ink-secondary hover:text-ink'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Mukaddimat Topic Milestones when viewing Book 0 */}
              {!normalizedQuery && selectedBookId === 0 && (
                <div className="space-y-2 border-b border-divider pb-4">
                  <div className="text-xs font-medium text-ink-muted">
                    {dict.library.tocTitle}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {MUKADDIMAT_MILESTONES.map((m) => (
                      <button
                        key={m.hadithNo}
                        type="button"
                        onClick={() => jumpToHadithNumber(m.hadithNo)}
                        className="min-h-[36px] rounded-lg border border-border-subtle bg-surface-alt px-2.5 py-1.5 text-xs font-medium text-ink-secondary hover:border-accent-text hover:text-accent-text whitespace-nowrap shrink-0"
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Pagination Top */}
              {filteredHadiths.length > PAGE_SIZE && (
                <PaginationControls
                  safePage={safePage}
                  totalPages={totalPages}
                  totalItems={filteredHadiths.length}
                  onPageChange={handlePageChange}
                  prevLabel={dict.library.prevPage}
                  nextLabel={dict.library.nextPage}
                />
              )}

              {/* Hadith List */}
              {pageHadiths.length === 0 ? (
                <p className="py-12 text-center text-sm text-ink-muted">
                  {dict.library.noResults}
                </p>
              ) : (
                <div className="divide-y divide-divider">
                  {pageHadiths.map((h) => {
                    const isBookmarked = bookmarkedHadith === h.n;
                    const isHighlighted = highlightedHadith === h.n;
                    const bookMeta = booksById.get(h.b);
                    const commentary = RIYAZ_COMMENTARY_BY_HADITH[h.n];
                    const paragraphs = h.t.split('\n\n').filter(Boolean);

                    return (
                      <article
                        key={h.n}
                        id={`riyaz-hadith-${h.n}`}
                        className={`py-6 space-y-4 first:pt-2 transition-colors ${
                          isHighlighted
                            ? 'bg-accent/8 -mx-3 px-3 rounded-xl'
                            : ''
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="text-xs text-ink-muted">
                            <span className="font-mono-tabular font-semibold text-accent-text">
                              #{h.n}
                            </span>
                            {bookMeta && (
                              <>
                                {' '}
                                · <span>{bookMeta.titleTr}</span>
                              </>
                            )}
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleBookmark(h.n)}
                              aria-label={`${dict.library.favorites} #${h.n}`}
                              className={`inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg transition-colors ${
                                isBookmarked
                                  ? 'text-gold bg-gold-soft'
                                  : 'text-ink-secondary hover:bg-surface-muted'
                              }`}
                            >
                              <Bookmark className="h-4 w-4" fill={isBookmarked ? 'currentColor' : 'none'} />
                            </button>

                            <button
                              type="button"
                              onClick={() => handleCopyHadith(h)}
                              aria-label={`${dict.library.copy} #${h.n}`}
                              className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg text-ink-secondary hover:bg-surface-muted"
                            >
                              {copiedNo === h.n ? (
                                <Check className="h-4 w-4 text-accent-text" />
                              ) : (
                                <Copy className="h-4 w-4" />
                              )}
                            </button>
                          </div>
                        </div>

                        {displayMode !== 'turkish' && (
                          <p
                            dir="rtl"
                            lang="ar"
                            className="font-serif text-xl sm:text-2xl leading-[2.2] text-right text-ink"
                          >
                            {h.a}
                          </p>
                        )}

                        {displayMode !== 'arabic' && (
                          <div className="space-y-2.5 text-sm sm:text-base leading-relaxed text-ink">
                            {paragraphs.map((para, idx) => {
                              const isLast =
                                paragraphs.length > 1 &&
                                idx === paragraphs.length - 1 &&
                                /(Buhârî|Müslim|Tirmizî|Ebû Dâvûd|Nesâî|İbni Mâce|Muvatta|Riyâz)/i.test(
                                  para
                                );
                              return (
                                <p
                                  key={idx}
                                  className={
                                    isLast
                                      ? 'text-xs font-medium text-gold'
                                      : ''
                                  }
                                >
                                  {para}
                                </p>
                              );
                            })}
                          </div>
                        )}

                        {commentary && (
                          <p className="rounded-xl bg-surface-alt p-4 text-xs sm:text-sm leading-relaxed text-ink-secondary">
                            {commentary}
                          </p>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}

              {/* Pagination Bottom */}
              {filteredHadiths.length > PAGE_SIZE && (
                <div className="border-t border-divider pt-4">
                  <PaginationControls
                    safePage={safePage}
                    totalPages={totalPages}
                    totalItems={filteredHadiths.length}
                    onPageChange={handlePageChange}
                    prevLabel={dict.library.prevPage}
                    nextLabel={dict.library.nextPage}
                  />
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}

interface PaginationControlsProps {
  safePage: number;
  totalPages: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  prevLabel: string;
  nextLabel: string;
}

function PaginationControls({
  safePage,
  totalPages,
  totalItems,
  onPageChange,
  prevLabel,
  nextLabel,
}: PaginationControlsProps) {
  const startItem = (safePage - 1) * PAGE_SIZE + 1;
  const endItem = Math.min(safePage * PAGE_SIZE, totalItems);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
      <span className="text-ink-muted font-mono-tabular">
        {startItem}–{endItem} / {totalItems} · {safePage}/{totalPages}
      </span>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(safePage - 1)}
          disabled={safePage <= 1}
          className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-border-strong px-3 py-1.5 font-medium text-ink-secondary hover:bg-surface-alt disabled:opacity-40 whitespace-nowrap shrink-0"
        >
          <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
          <span>{prevLabel}</span>
        </button>
        <button
          type="button"
          onClick={() => onPageChange(safePage + 1)}
          disabled={safePage >= totalPages}
          className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-border-strong px-3 py-1.5 font-medium text-ink-secondary hover:bg-surface-alt disabled:opacity-40 whitespace-nowrap shrink-0"
        >
          <span>{nextLabel}</span>
          <ChevronRight className="h-4 w-4 rtl:rotate-180" />
        </button>
      </div>
    </div>
  );
}

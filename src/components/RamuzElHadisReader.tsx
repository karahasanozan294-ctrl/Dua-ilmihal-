import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  FileText,
  Library,
  Loader2,
  RotateCcw,
  Search,
} from 'lucide-react';
import { normalizeTurkish } from '../data/cities';
import { BUILTIN_PDF_BOOKS } from '../data/pdfBooksData';
import {
  fetchRamuzDataset,
  RAMUZ_BOOK_META,
  RAMUZ_FEATURED_HADITHS,
  RAMUZ_PREFACE,
  RAMUZ_SOURCE_REMIZLERI,
  RamuzChapter,
  RamuzDataset,
} from '../data/ramuzElHadisData';
import { useLanguage } from '../i18n/LanguageContext';
import { PdfBookReader } from './PdfBookReader';

type RamuzViewMode = 'text' | 'selected' | 'pdf1' | 'pdf2';

interface SavedBookmark {
  chapterId: string;
  page: number;
  title: string;
}

const BOOKMARK_KEY = 'mihrab_ramuz_bookmark';
const ACTIVE_CHAPTER_KEY = 'mihrab_ramuz_chapter';
const PAGES_PER_BATCH = 8;

function readSavedBookmark(): SavedBookmark | null {
  try {
    const raw = window.localStorage.getItem(BOOKMARK_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedBookmark;
    return parsed?.chapterId && typeof parsed.page === 'number' ? parsed : null;
  } catch {
    return null;
  }
}

export function RamuzElHadisReader() {
  const { lang, dict, dir, bcp47 } = useLanguage();
  const [viewMode, setViewMode] = useState<RamuzViewMode>('text');
  const [dataset, setDataset] = useState<RamuzDataset | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  const [volumeFilter, setVolumeFilter] = useState<'all' | 1 | 2>('all');
  const [selectedChapterId, setSelectedChapterId] = useState<string>(() => {
    try {
      return window.localStorage.getItem(ACTIVE_CHAPTER_KEY) || 'preface';
    } catch {
      return 'preface';
    }
  });
  const [pageBatch, setPageBatch] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileChaptersOpen, setMobileChaptersOpen] = useState(false);

  const [bookmark, setBookmark] = useState<SavedBookmark | null>(() =>
    readSavedBookmark()
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [pdfJumpPage, setPdfJumpPage] = useState<number | undefined>(undefined);

  const contentTopRef = useRef<HTMLDivElement | null>(null);

  const cilt1PdfBook = useMemo(
    () =>
      BUILTIN_PDF_BOOKS.find((b) => b.id === 'ramuz-el-hadis-cilt-1') ??
      BUILTIN_PDF_BOOKS[0],
    []
  );
  const cilt2PdfBook = useMemo(
    () =>
      BUILTIN_PDF_BOOKS.find((b) => b.id === 'ramuz-el-hadis-cilt-2') ??
      BUILTIN_PDF_BOOKS[0],
    []
  );

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setLoadError(null);

    fetchRamuzDataset(controller.signal)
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
      window.localStorage.setItem(ACTIVE_CHAPTER_KEY, selectedChapterId);
    } catch {
      // Ignore storage failures
    }
  }, [selectedChapterId]);

  const filteredChapters = useMemo(() => {
    if (!dataset) return [];
    if (volumeFilter === 'all') return dataset.chapters;
    return dataset.chapters.filter((ch) => ch.volume === volumeFilter);
  }, [dataset, volumeFilter]);

  const activeChapter: RamuzChapter | null = useMemo(() => {
    if (!dataset || selectedChapterId === 'preface') return null;
    return (
      dataset.chapters.find((ch) => ch.id === selectedChapterId) ??
      dataset.chapters[0] ??
      null
    );
  }, [dataset, selectedChapterId]);

  const normalizedQuery = useMemo(
    () => normalizeTurkish(searchQuery.trim()),
    [searchQuery]
  );

  const searchResults = useMemo(() => {
    if (!dataset || normalizedQuery.length < 2) return null;
    const matches: {
      chapter: RamuzChapter;
      page: number;
      snippet: string;
    }[] = [];

    for (const ch of dataset.chapters) {
      if (volumeFilter !== 'all' && ch.volume !== volumeFilter) continue;
      for (const pg of ch.pages) {
        const joined = pg.paragraphs.join(' ');
        const norm = normalizeTurkish(joined);
        const idx = norm.indexOf(normalizedQuery);
        if (idx !== -1) {
          const start = Math.max(0, idx - 60);
          const end = Math.min(joined.length, idx + 190);
          const rawSlice = joined.slice(start, end).trim();
          matches.push({
            chapter: ch,
            page: pg.p,
            snippet: `${start > 0 ? '…' : ''}${rawSlice}${end < joined.length ? '…' : ''}`,
          });
          if (matches.length >= 60) return matches;
        }
      }
    }
    return matches;
  }, [dataset, normalizedQuery, volumeFilter]);

  const totalBatches = activeChapter
    ? Math.max(1, Math.ceil(activeChapter.pages.length / PAGES_PER_BATCH))
    : 1;
  const safeBatch = Math.min(pageBatch, totalBatches);

  const visiblePages = useMemo(() => {
    if (!activeChapter) return [];
    const startIdx = (safeBatch - 1) * PAGES_PER_BATCH;
    return activeChapter.pages.slice(startIdx, startIdx + PAGES_PER_BATCH);
  }, [activeChapter, safeBatch]);

  const handleSelectChapter = (chapterId: string, targetPage?: number) => {
    setSearchQuery('');
    setSelectedChapterId(chapterId);
    setMobileChaptersOpen(false);

    if (chapterId !== 'preface' && dataset && targetPage) {
      const ch = dataset.chapters.find((c) => c.id === chapterId);
      if (ch) {
        const idx = ch.pages.findIndex((pg) => pg.p >= targetPage);
        const batch = idx >= 0 ? Math.floor(idx / PAGES_PER_BATCH) + 1 : 1;
        setPageBatch(batch);
        setTimeout(() => {
          document
            .getElementById(`ramuz-page-${targetPage}`)
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 70);
        return;
      }
    }

    setPageBatch(1);
    contentTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleOpenPdfAtPage = (volume: 1 | 2, page?: number) => {
    setPdfJumpPage(page);
    setViewMode(volume === 1 ? 'pdf1' : 'pdf2');
    contentTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleBookmarkPage = (chapter: RamuzChapter, page: number) => {
    const next: SavedBookmark = {
      chapterId: chapter.id,
      page,
      title: `Cilt ${chapter.volume} · ${String(chapter.chapterNo).padStart(2, '0')}. ${chapter.title}`,
    };
    setBookmark(next);
    try {
      window.localStorage.setItem(BOOKMARK_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  const handleCopyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const activeChapterIndex = useMemo(() => {
    if (!dataset || !activeChapter) return -1;
    return dataset.chapters.findIndex((c) => c.id === activeChapter.id);
  }, [dataset, activeChapter]);

  return (
    <section dir={dir} className="space-y-6">
      {/* Archival Book Header */}
      <div className="theme-card rounded-2xl border border-border-subtle bg-surface p-6 sm:p-8 ">
        <div className="flex flex-col sm:flex-row items-start gap-6">
          <div className="flex h-36 w-28 shrink-0 flex-col items-center justify-center rounded-xl border border-border-subtle bg-surface-alt p-3 text-center ">
            <Library className="h-7 w-7 text-accent-text" />
            <span className="mt-2 font-display text-xs font-semibold leading-tight text-ink">
              {dict.library.ramuzTitle}
            </span>
            <span className="mt-0.5 text-[10px] text-ink-muted">
              Gümüşhânevî (k.s.)
            </span>
          </div>

          <div className="flex-1 space-y-2.5">
            <div className="text-xs font-medium text-accent-text">
              {RAMUZ_BOOK_META.author}
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-ink [text-wrap:balance]">
              {dict.library.ramuzTitle}
            </h1>
            <p className="text-sm font-medium text-ink-secondary">
              {dict.library.ramuzSubtitle}
            </p>
            <p className="text-xs leading-relaxed text-ink-muted">
              {RAMUZ_BOOK_META.commentator} ·{' '}
              <span className="font-mono-tabular">
                {RAMUZ_BOOK_META.totalVolumes}
              </span>{' '}
              ·{' '}
              <span className="font-mono-tabular">
                {RAMUZ_BOOK_META.totalChapters}
              </span>{' '}
              ·{' '}
              <span className="font-mono-tabular">
                {RAMUZ_BOOK_META.totalPages.toLocaleString(bcp47)}
              </span>
            </p>
            {lang !== 'tr' && (
              <p className="text-xs text-accent-text">
                {dict.libraryTabs.originalTurkishNote}
              </p>
            )}

            {/* View Mode Segmented Switch */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <div
                role="tablist"
                aria-label={dict.library.ramuzTitle}
                className="inline-flex flex-wrap rounded-lg bg-surface-muted p-1 "
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'text'}
                  onClick={() => setViewMode('text')}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    viewMode === 'text'
                      ? 'bg-surface-elevated text-ink shadow-xs '
                      : 'text-ink-secondary hover:text-ink '
                  }`}
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>{dict.library.tocTitle} ({RAMUZ_BOOK_META.totalChapters})</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'selected'}
                  onClick={() => setViewMode('selected')}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    viewMode === 'selected'
                      ? 'bg-surface-elevated text-ink shadow-xs '
                      : 'text-ink-secondary hover:text-ink '
                  }`}
                >
                  <Library className="h-3.5 w-3.5" />
                  <span>{dict.library.favorites} & Remizler</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'pdf1'}
                  onClick={() => {
                    setPdfJumpPage(undefined);
                    setViewMode('pdf1');
                  }}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    viewMode === 'pdf1'
                      ? 'bg-surface-elevated text-ink shadow-xs '
                      : 'text-ink-secondary hover:text-ink '
                  }`}
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>PDF 1 (647)</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'pdf2'}
                  onClick={() => {
                    setPdfJumpPage(undefined);
                    setViewMode('pdf2');
                  }}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    viewMode === 'pdf2'
                      ? 'bg-surface-elevated text-ink shadow-xs '
                      : 'text-ink-secondary hover:text-ink '
                  }`}
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>PDF 2 (636)</span>
                </button>
              </div>
            </div>

            {viewMode === 'text' && (
              <div className="pt-2 flex flex-col md:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={dict.library.searchPlaceholder}
                    className="w-full min-h-[44px] rounded-xl border border-border-strong bg-surface-alt ps-9 pe-3 text-sm text-ink outline-none focus:border-accent-text "
                  />
                </div>
                {bookmark && (
                  <button
                    type="button"
                    onClick={() =>
                      handleSelectChapter(bookmark.chapterId, bookmark.page)
                    }
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-border-strong px-3.5 text-xs font-medium text-accent-text hover:bg-surface-alt whitespace-nowrap shrink-0"
                  >
                    <Bookmark className="h-3.5 w-3.5" />
                    <span>
                      {dict.quran.bookmarkHere} (#{bookmark.page})
                    </span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mode: Selected Hadiths + Gümüşhanevî Source Remizleri */}
      {viewMode === 'selected' && (
        <div className="space-y-6">
          <div className="theme-card rounded-2xl border border-border-subtle bg-surface p-6 space-y-5">
            <div className="border-b border-divider pb-4 ">
              <div className="text-xs font-medium text-accent-text">
                {dict.library.arabicText} · {dict.library.sourceLabel}
              </div>
              <h2 className="mt-1 font-display text-xl sm:text-2xl font-semibold text-ink">
                {dict.library.ramuzTitle}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                {dict.library.ramuzSubtitle}
              </p>
            </div>

            <div className="space-y-4">
              {RAMUZ_FEATURED_HADITHS.map((item) => (
                <article
                  key={item.id}
                  className="rounded-xl border border-border-subtle bg-surface-alt p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-accent-text">
                        {item.letterGroup}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{item.ramuzRef}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {item.lessonVolume && item.lessonPage && (
                        <button
                          type="button"
                          onClick={() =>
                            handleOpenPdfAtPage(
                              item.lessonVolume!,
                              item.lessonPage
                            )
                          }
                          className="min-h-[32px] rounded-lg border border-border-strong px-2.5 py-1 text-[11px] font-medium text-accent-text hover:bg-surface whitespace-nowrap"
                        >
                          PDF #{item.lessonPage}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyText(
                            item.id,
                            `${item.arabic}\n\n${item.turkish}\n— ${item.narrator} (${item.sourceDetail} · ${item.ramuzRef})`
                          )
                        }
                        className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-border-strong px-2.5 py-1 text-[11px] font-medium text-ink-secondary hover:bg-surface "
                      >
                        {copiedKey === item.id ? (
                          <>
                            <Check className="h-3 w-3 text-accent-text" />
                            <span>{dict.library.copied}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            <span>{dict.library.copy}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <p
                    dir="rtl"
                    lang="ar"
                    className="font-serif text-xl sm:text-2xl leading-[2.1] text-right text-ink"
                  >
                    {item.arabic}
                  </p>

                  <p className="text-xs italic text-ink-muted">
                    ({item.transliteration})
                  </p>

                  <p className="max-w-prose text-sm sm:text-base leading-relaxed text-ink">
                    “{item.turkish}”
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3 text-xs ">
                    <span className="font-medium text-ink-secondary">
                      {dict.library.sourceLabel}: {item.narrator}
                    </span>
                    <span className="text-gold">
                      {item.remiz} · {item.sourceDetail}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Gümüşhanevî Source Abbreviation Glossary */}
          <div className="theme-card rounded-2xl border border-border-subtle bg-surface p-6 space-y-4">
            <div className="border-b border-divider pb-4 ">
              <div className="text-xs font-medium text-gold">
                {dict.library.sourceLabel}
              </div>
              <h2 className="mt-1 font-display text-xl font-semibold text-ink">
                Râmûzü’l-Ehâdîs Kaynak Remizleri
              </h2>
              <p className="mt-1 text-xs text-ink-muted">
                {RAMUZ_BOOK_META.author}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {RAMUZ_SOURCE_REMIZLERI.map((r) => (
                <div
                  key={r.symbol}
                  className="flex items-center gap-3 rounded-xl border border-border-subtle bg-surface-alt px-3.5 py-2.5 "
                >
                  <span
                    dir="rtl"
                    lang="ar"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border-strong bg-surface font-serif text-lg font-bold text-accent-text "
                  >
                    ({r.symbol})
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-ink">
                      {r.scholar}
                    </div>
                    <div className="truncate text-xs text-ink-muted">
                      {r.bookTitle}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Mode: Original Volume 1 PDF */}
      {viewMode === 'pdf1' && (
        <PdfBookReader
          mode="embedded"
          embeddedBook={cilt1PdfBook}
          initialPage={pdfJumpPage}
        />
      )}

      {/* Mode: Original Volume 2 PDF */}
      {viewMode === 'pdf2' && (
        <PdfBookReader
          mode="embedded"
          embeddedBook={cilt2PdfBook}
          initialPage={pdfJumpPage}
        />
      )}

      {/* Mode: Full Text & Chapters Reader */}
      {viewMode === 'text' && (
        <div
          ref={contentTopRef}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
        >
          {/* Sidebar: Volume Filter & Chapter Index */}
          <aside className="lg:col-span-4 theme-card rounded-2xl border border-border-subtle bg-surface p-4 space-y-3">
            <div className="flex items-center justify-between gap-2 px-1">
              <span className="text-xs font-semibold text-ink-muted">
                {dict.library.tocTitle} ({dataset ? dataset.totalChapters : 34})
              </span>
              <div className="inline-flex rounded-lg bg-surface-muted p-0.5 ">
                {(['all', 1, 2] as const).map((vol) => (
                  <button
                    key={String(vol)}
                    type="button"
                    onClick={() => setVolumeFilter(vol)}
                    className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
                      volumeFilter === vol
                        ? 'bg-surface-elevated text-ink shadow-xs '
                        : 'text-ink-secondary hover:text-ink '
                    }`}
                  >
                    {vol === 'all' ? dict.library.allCategories : `#${vol}`}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setMobileChaptersOpen((o) => !o)}
              className="flex w-full min-h-[44px] items-center justify-between rounded-xl border border-border-strong px-3 py-2 text-sm font-medium lg:hidden "
            >
              <span className="truncate">
                {selectedChapterId === 'preface'
                  ? RAMUZ_PREFACE.biographyTitle
                  : activeChapter
                    ? `${activeChapter.volume} · ${String(activeChapter.chapterNo).padStart(2, '0')}. ${activeChapter.title}`
                    : dict.library.tocTitle}
              </span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 transition-transform ${
                  mobileChaptersOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            <div
              className={`${
                mobileChaptersOpen ? 'block' : 'hidden'
              } lg:block max-h-[580px] overflow-y-auto space-y-1 pe-1`}
            >
              <button
                type="button"
                onClick={() => handleSelectChapter('preface')}
                className={`w-full min-h-[44px] rounded-xl px-3 py-2.5 text-start transition-colors ${
                  selectedChapterId === 'preface' && !normalizedQuery
                    ? 'bg-accent/12 text-accent-text font-medium '
                    : 'hover:bg-surface-alt text-ink '
                }`}
              >
                <div className="text-sm font-medium">
                  {RAMUZ_PREFACE.biographyTitle}
                </div>
                <div className="text-[11px] text-ink-muted">
                  Ahmed Ziyâeddin Gümüşhânevî (k.s.)
                </div>
              </button>

              {filteredChapters.map((ch) => {
                const isSelected =
                  activeChapter?.id === ch.id && !normalizedQuery;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => handleSelectChapter(ch.id)}
                    className={`w-full min-h-[44px] rounded-xl px-3 py-2.5 text-start transition-colors ${
                      isSelected
                        ? 'bg-accent/12 text-accent-text '
                        : 'hover:bg-surface-alt text-ink '
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-medium leading-snug">
                        <span className="font-mono-tabular text-xs opacity-75">
                          {String(ch.chapterNo).padStart(2, '0')}.
                        </span>{' '}
                        {ch.title}
                      </span>
                      <span className="font-mono-tabular shrink-0 text-[11px] text-ink-muted">
                        {ch.volume} · #{ch.startPage}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Main Reading Pane */}
          <div className="lg:col-span-8 space-y-4">
            {isLoading ? (
              <div className="flex min-h-[320px] flex-col items-center justify-center theme-card rounded-2xl border border-border-subtle bg-surface p-8 text-center ">
                <Loader2 className="h-7 w-7 animate-spin text-accent-text" />
                <p className="mt-3 text-sm font-medium text-ink">
                  {dict.library.loading}
                </p>
                <p className="mt-1 text-xs text-ink-muted">
                  {dict.library.ramuzTitle}
                </p>
              </div>
            ) : loadError ? (
              <div className="theme-card rounded-2xl border border-border-subtle bg-surface p-8 text-center ">
                <p className="text-sm font-medium text-ink">
                  {loadError}
                </p>
                <button
                  type="button"
                  onClick={() => setReloadNonce((n) => n + 1)}
                  className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-medium text-on-accent hover:bg-accent-hover"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{dict.library.retry}</span>
                </button>
              </div>
            ) : searchResults !== null ? (
              /* Search Results View */
              <div className="theme-card rounded-2xl border border-border-subtle bg-surface p-6 sm:p-8 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-divider pb-4 ">
                  <div>
                    <div className="text-xs font-medium text-accent-text">
                      {dict.locationModal.searchResults}
                    </div>
                    <h2 className="font-display text-xl font-semibold text-ink">
                      “{searchQuery.trim()}” ·{' '}
                      <span className="font-mono-tabular">
                        {searchResults.length.toLocaleString(bcp47)}
                      </span>
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="min-h-[36px] rounded-lg border border-border-strong px-3 text-xs font-medium text-ink-secondary hover:bg-surface-alt "
                  >
                    {dict.library.clearFilter}
                  </button>
                </div>

                {searchResults.length === 0 ? (
                  <p className="py-8 text-center text-sm text-ink-muted">
                    {dict.library.noResults}
                  </p>
                ) : (
                  <div className="space-y-3">
                    {searchResults.map((match, idx) => (
                      <div
                        key={`${match.chapter.id}-${match.page}-${idx}`}
                        className="rounded-xl border border-border-subtle bg-surface-alt p-4 space-y-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-medium text-accent-text">
                            {match.chapter.volume} ·{' '}
                            {String(match.chapter.chapterNo).padStart(2, '0')}.{' '}
                            {match.chapter.title} · #{match.page}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                handleSelectChapter(match.chapter.id, match.page)
                              }
                              className="rounded-lg border border-border-strong px-2.5 py-1 text-[11px] font-medium text-ink hover:bg-surface "
                            >
                              {dict.library.pdfOpenFile}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleOpenPdfAtPage(
                                  match.chapter.volume,
                                  match.page
                                )
                              }
                              className="rounded-lg border border-border-strong px-2.5 py-1 text-[11px] font-medium text-accent-text hover:bg-surface "
                            >
                              PDF #{match.page}
                            </button>
                          </div>
                        </div>
                        <p className="text-sm leading-relaxed text-ink-secondary">
                          {match.snippet}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : selectedChapterId === 'preface' || !activeChapter ? (
              /* Author & Work Preface View */
              <div className="theme-card rounded-2xl border border-border-subtle bg-surface p-6 sm:p-8 space-y-6">
                <div className="border-b border-divider pb-4 ">
                  <div className="text-xs font-medium text-accent-text">
                    {dict.library.ramuzTitle}
                  </div>
                  <h2 className="mt-1 font-display text-2xl font-semibold text-ink">
                    {RAMUZ_PREFACE.biographyTitle}
                  </h2>
                </div>

                <div className="max-w-prose space-y-4 text-sm sm:text-base leading-relaxed text-ink-secondary">
                  {RAMUZ_PREFACE.paragraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3 border-t border-divider pt-5 ">
                  {dataset?.chapters[0] && (
                    <button
                      type="button"
                      onClick={() =>
                        handleSelectChapter(dataset.chapters[0].id)
                      }
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-medium text-on-accent hover:bg-accent-hover"
                    >
                      <span>{dataset.chapters[0].title}</span>
                      <ChevronRight className="h-4 w-4 rtl:rotate-180" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setViewMode('selected')}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-border-strong px-4 py-2 text-xs font-medium text-ink hover:bg-surface-alt "
                  >
                    <span>{dict.library.favorites} & Remizler</span>
                  </button>
                </div>
              </div>
            ) : (
              /* Active Chapter Reading View */
              <div className="theme-card rounded-2xl border border-border-subtle bg-surface p-6 sm:p-8 space-y-6">
                <div className="border-b border-divider pb-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
                    <span className="font-medium text-accent-text">
                      #{activeChapter.volume} ·{' '}
                      {String(activeChapter.chapterNo).padStart(2, '0')} ·{' '}
                      {dict.quran.pageWord} {activeChapter.startPage}–{activeChapter.endPage}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleOpenPdfAtPage(
                          activeChapter.volume,
                          activeChapter.startPage
                        )
                      }
                      className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border border-border-strong px-2.5 py-1 text-xs font-medium text-accent-text hover:bg-surface-alt "
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>
                        PDF (#{activeChapter.volume} · {activeChapter.startPage})
                      </span>
                    </button>
                  </div>

                  <h2 className="font-display text-2xl font-semibold text-ink">
                    {String(activeChapter.chapterNo).padStart(2, '0')}.{' '}
                    {activeChapter.title}
                  </h2>

                  {activeChapter.subsections.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {activeChapter.subsections.map((sub, i) => (
                        <button
                          key={`${sub.page}-${i}`}
                          type="button"
                          onClick={() =>
                            handleSelectChapter(activeChapter.id, sub.page)
                          }
                          className="rounded-lg border border-border-subtle bg-surface-alt px-2.5 py-1 text-[11px] font-medium text-ink-secondary hover:border-accent-text hover:text-accent-text "
                        >
                          {sub.label}{' '}
                          <span className="font-mono-tabular opacity-70">
                            (#{sub.page})
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Pages Batch */}
                <div className="space-y-6">
                  {visiblePages.map((pg) => {
                    const isBookmarked =
                      bookmark?.chapterId === activeChapter.id &&
                      bookmark?.page === pg.p;
                    return (
                      <article
                        key={pg.p}
                        id={`ramuz-page-${pg.p}`}
                        className="rounded-xl border border-divider bg-surface-alt/70 p-5 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-2.5 text-xs text-ink-muted ">
                          <span className="font-mono-tabular font-medium text-ink">
                            #{activeChapter.volume} · {dict.quran.pageWord} {pg.p}
                          </span>
                          <div className="flex items-center gap-2">
                            {pg.hasArabic && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleOpenPdfAtPage(activeChapter.volume, pg.p)
                                }
                                className="rounded-md px-2 py-1 text-[11px] font-medium text-accent-text hover:bg-accent/10 "
                              >
                                {dict.library.arabicText} (PDF)
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                handleBookmarkPage(activeChapter, pg.p)
                              }
                              aria-label={`${dict.quran.bookmarkHere} ${pg.p}`}
                              className={`inline-flex min-h-[30px] items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
                                isBookmarked
                                  ? 'bg-accent/15 text-accent-text '
                                  : 'hover:bg-surface-elevated text-ink-secondary '
                              }`}
                            >
                              <Bookmark className="h-3 w-3" />
                              <span>{dict.quran.bookmarkHere}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleCopyText(
                                  `pg-${activeChapter.id}-${pg.p}`,
                                  `${pg.paragraphs.join('\n\n')}\n\n— Râmûzü’l-Ehâdîs Dersleri (Cilt ${activeChapter.volume}, s. ${pg.p})`
                                )
                              }
                              className="inline-flex min-h-[30px] items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-ink-secondary hover:bg-surface "
                            >
                              {copiedKey === `pg-${activeChapter.id}-${pg.p}` ? (
                                <>
                                  <Check className="h-3 w-3 text-accent-text" />
                                  <span>{dict.library.copied}</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3 w-3" />
                                  <span>{dict.library.copy}</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>

                        <div className="max-w-prose space-y-3 text-sm sm:text-base leading-relaxed text-ink-secondary">
                          {pg.paragraphs.map((para, pIdx) => {
                            const isSub =
                              /^[a-zçğıöşü]{1,2}\.\s+[A-ZÇĞİÖŞÜÂÎÛ]/.test(para) &&
                              para.length < 100;
                            const isRef = /^(RE\.|ME\.|RS\.)/.test(para);

                            if (isSub) {
                              return (
                                <h3
                                  key={pIdx}
                                  className="pt-2 font-display text-base sm:text-lg font-semibold text-accent-text"
                                >
                                  {para}
                                </h3>
                              );
                            }

                            if (isRef) {
                              return (
                                <p
                                  key={pIdx}
                                  className="rounded-lg border border-border-subtle bg-surface px-3.5 py-2.5 text-sm font-medium text-ink "
                                >
                                  {para}
                                </p>
                              );
                            }

                            return <p key={pIdx}>{para}</p>;
                          })}
                        </div>
                      </article>
                    );
                  })}
                </div>

                {/* Page Batch & Chapter Navigation */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-divider pt-4 ">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={safeBatch <= 1}
                      onClick={() => {
                        setPageBatch((b) => Math.max(1, b - 1));
                        contentTopRef.current?.scrollIntoView({
                          behavior: 'smooth',
                          block: 'start',
                        });
                      }}
                      className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-border-strong px-3 text-xs font-medium text-ink hover:bg-surface-alt disabled:opacity-40 "
                    >
                      <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
                      <span>{dict.library.prevPage}</span>
                    </button>
                    <span className="font-mono-tabular px-2 text-xs text-ink-muted">
                      {safeBatch} / {totalBatches}
                    </span>
                    <button
                      type="button"
                      disabled={safeBatch >= totalBatches}
                      onClick={() => {
                        setPageBatch((b) => Math.min(totalBatches, b + 1));
                        contentTopRef.current?.scrollIntoView({
                          behavior: 'smooth',
                          block: 'start',
                        });
                      }}
                      className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-border-strong px-3 text-xs font-medium text-ink hover:bg-surface-alt disabled:opacity-40 "
                    >
                      <span>{dict.library.nextPage}</span>
                      <ChevronRight className="h-4 w-4 rtl:rotate-180" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    {dataset && activeChapterIndex > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          handleSelectChapter(
                            dataset.chapters[activeChapterIndex - 1].id
                          )
                        }
                        className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-border-strong px-3 text-xs font-medium text-ink-secondary hover:bg-surface-alt "
                      >
                        <ChevronLeft className="h-3.5 w-3.5 rtl:rotate-180" />
                        <span>{dict.library.prevPage}</span>
                      </button>
                    )}
                    {dataset &&
                      activeChapterIndex >= 0 &&
                      activeChapterIndex < dataset.chapters.length - 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            handleSelectChapter(
                              dataset.chapters[activeChapterIndex + 1].id
                            )
                          }
                          className="inline-flex min-h-[38px] items-center gap-1 rounded-xl bg-accent px-3.5 text-xs font-medium text-on-accent hover:bg-accent-hover"
                        >
                          <span>{dict.library.nextPage}</span>
                          <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" />
                        </button>
                      )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

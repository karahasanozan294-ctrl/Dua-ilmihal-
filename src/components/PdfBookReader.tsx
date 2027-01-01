import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist/types/src/display/api';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  Bookmark,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  FolderPlus,
  Loader2,
  Trash2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { BUILTIN_PDF_BOOKS, BuiltInPdfBook } from '../data/pdfBooksData';
import { useLanguage } from '../i18n/LanguageContext';
import { saveBlobToDevice } from '../utils/fileDownload';
import {
  deleteStoredPdf,
  formatFileSize,
  listStoredPdfs,
  saveStoredPdf,
  StoredPdfBook,
} from '../utils/pdfStorage';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

interface PdfBookReaderProps {
  mode?: 'library' | 'embedded';
  embeddedBook?: BuiltInPdfBook;
  initialPage?: number;
}

type ActivePdfDescriptor =
  | { kind: 'builtin'; book: BuiltInPdfBook }
  | { kind: 'custom'; book: StoredPdfBook };

function resolveBuiltinPdfUrl(bookUrl: string): string {
  const baseOrigin = new URL(import.meta.env.BASE_URL, window.location.origin);
  return new URL(bookUrl.replace(/^\/+/, ''), baseOrigin).toString();
}

function readSavedPage(bookId: string): number {
  try {
    const raw = window.localStorage.getItem(`mihrab_pdf_page_${bookId}`);
    const parsed = raw ? Number.parseInt(raw, 10) : 1;
    return Number.isFinite(parsed) && parsed >= 1 ? parsed : 1;
  } catch {
    return 1;
  }
}

function saveBookPage(bookId: string, page: number) {
  try {
    window.localStorage.setItem(`mihrab_pdf_page_${bookId}`, String(page));
  } catch {
    // Ignore storage errors
  }
}

export function PdfBookReader({
  mode = 'library',
  embeddedBook = BUILTIN_PDF_BOOKS[0],
  initialPage,
}: PdfBookReaderProps) {
  const { lang, dict, dir } = useLanguage();
  const [customBooks, setCustomBooks] = useState<StoredPdfBook[]>([]);
  const [selectedBookId, setSelectedBookId] = useState<string>(
    embeddedBook.id
  );
  const [pdfDoc, setPdfDoc] = useState<PDFDocumentProxy | null>(null);
  const [numPages, setNumPages] = useState<number>(embeddedBook.pageCount);
  const [currentPage, setCurrentPage] = useState<number>(() =>
    readSavedPage(embeddedBook.id)
  );
  const [pageInput, setPageInput] = useState<string>(() =>
    String(readSavedPage(embeddedBook.id))
  );
  const [zoomScale, setZoomScale] = useState<number>(1);
  const [fitToWidth, setFitToWidth] = useState<boolean>(true);
  const [containerWidth, setContainerWidth] = useState<number>(680);

  const [isLoadingDoc, setIsLoadingDoc] = useState<boolean>(true);
  const [isRenderingPage, setIsRenderingPage] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [mobileTocOpen, setMobileTocOpen] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const viewportWrapRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const renderTaskRef = useRef<RenderTask | null>(null);

  // Load user-uploaded PDFs from IndexedDB when in library mode
  useEffect(() => {
    if (mode !== 'library') return;
    let active = true;
    listStoredPdfs().then((items) => {
      if (active) setCustomBooks(items);
    });
    return () => {
      active = false;
    };
  }, [mode]);

  const activeDescriptor: ActivePdfDescriptor = useMemo(() => {
    if (mode === 'embedded') {
      return { kind: 'builtin', book: embeddedBook };
    }
    const builtin = BUILTIN_PDF_BOOKS.find((b) => b.id === selectedBookId);
    if (builtin) return { kind: 'builtin', book: builtin };
    const custom = customBooks.find((b) => b.id === selectedBookId);
    if (custom) return { kind: 'custom', book: custom };
    return { kind: 'builtin', book: BUILTIN_PDF_BOOKS[0] };
  }, [mode, embeddedBook, selectedBookId, customBooks]);

  const activeId = activeDescriptor.book.id;
  const activeTitle = activeDescriptor.book.title;

  // Measure canvas wrapper width cleanly for crisp Fit-to-Width rendering
  useEffect(() => {
    const el = viewportWrapRef.current;
    if (!el) return;

    const updateWidth = () => {
      const next = Math.max(280, el.clientWidth - 16);
      setContainerWidth(next);
    };
    updateWidth();

    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Load the selected PDF document
  useEffect(() => {
    let cancelled = false;
    let loadedDoc: PDFDocumentProxy | null = null;
    let activeLoadingTask: ReturnType<typeof pdfjsLib.getDocument> | null = null;
    const abortController = new AbortController();

    setIsLoadingDoc(true);
    setLoadError(null);

    const openDocument = async () => {
      try {
        let pdfBytes: Uint8Array;
        if (activeDescriptor.kind === 'builtin') {
          const resolvedUrl = resolveBuiltinPdfUrl(activeDescriptor.book.url);
          const res = await fetch(resolvedUrl, { signal: abortController.signal });
          if (!res.ok) {
            throw new Error(`HTTP ${res.status}`);
          }
          const buf = await res.arrayBuffer();
          pdfBytes = new Uint8Array(buf);
        } else {
          pdfBytes = new Uint8Array(activeDescriptor.book.data.slice(0));
        }

        if (cancelled) return;

        const loadingTask = pdfjsLib.getDocument({ data: pdfBytes });
        activeLoadingTask = loadingTask;
        const doc = await loadingTask.promise;

        if (cancelled) {
          doc.cleanup().catch(() => undefined);
          return;
        }
        loadedDoc = doc;
        setPdfDoc(doc);
        setNumPages(doc.numPages);
        const target =
          initialPage && initialPage >= 1 ? initialPage : readSavedPage(activeId);
        const restored = Math.min(Math.max(1, target), doc.numPages);
        setCurrentPage(restored);
        setPageInput(String(restored));
        setIsLoadingDoc(false);
      } catch (err) {
        if (cancelled || (err instanceof Error && err.name === 'AbortError')) {
          return;
        }
        const detail = err instanceof Error && err.message ? ` (${err.message})` : '';
        setPdfDoc(null);
        setLoadError(`${dict.library.errorLoad}${detail}`);
        setIsLoadingDoc(false);
      }
    };

    openDocument();

    return () => {
      cancelled = true;
      abortController.abort();
      if (loadedDoc) {
        loadedDoc.cleanup().catch(() => undefined);
      }
      if (activeLoadingTask) {
        activeLoadingTask.destroy().catch(() => undefined);
      }
    };
  }, [activeDescriptor, activeId]);

  // Jump if caller supplies an updated initialPage while document is loaded
  useEffect(() => {
    if (!isLoadingDoc && numPages > 0 && initialPage && initialPage >= 1) {
      const bounded = Math.min(initialPage, numPages);
      setCurrentPage(bounded);
      setPageInput(String(bounded));
    }
  }, [initialPage, isLoadingDoc, numPages]);

  // Persist current page
  useEffect(() => {
    if (!isLoadingDoc && numPages > 0) {
      saveBookPage(activeId, currentPage);
      setPageInput(String(currentPage));
    }
  }, [activeId, currentPage, isLoadingDoc, numPages]);

  // Render the active page onto the HiDPI canvas
  useEffect(() => {
    if (!pdfDoc || !canvasRef.current) return;

    let cancelled = false;
    setIsRenderingPage(true);

    if (renderTaskRef.current) {
      try {
        renderTaskRef.current.cancel();
      } catch {
        // Ignore cancellation error
      }
      renderTaskRef.current = null;
    }

    pdfDoc
      .getPage(currentPage)
      .then((page) => {
        if (cancelled || !canvasRef.current) return;

        const baseViewport = page.getViewport({ scale: 1 });
        const computedScale = fitToWidth
          ? Math.min(2.4, Math.max(0.45, containerWidth / baseViewport.width))
          : zoomScale;

        const viewport = page.getViewport({ scale: computedScale });
        const canvas = canvasRef.current;
        const dpr = Math.min(window.devicePixelRatio || 1, 2.25);

        canvas.width = Math.floor(viewport.width * dpr);
        canvas.height = Math.floor(viewport.height * dpr);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;

        const transform = dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : undefined;

        const task = page.render({
          canvas,
          viewport,
          transform,
        });
        renderTaskRef.current = task;

        return task.promise;
      })
      .then(() => {
        if (!cancelled) {
          setIsRenderingPage(false);
        }
      })
      .catch((err: unknown) => {
        const isCancel =
          err instanceof Error && err.name === 'RenderingCancelledException';
        if (!cancelled && !isCancel) {
          setIsRenderingPage(false);
        }
      });

    return () => {
      cancelled = true;
      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch {
          // Ignore cancellation error
        }
      }
    };
  }, [pdfDoc, currentPage, zoomScale, fitToWidth, containerWidth]);

  const goToPage = (target: number) => {
    const clamped = Math.min(Math.max(1, Math.round(target)), numPages || 1);
    setCurrentPage(clamped);
    setMobileTocOpen(false);
  };

  const handlePageInputSubmit = (e: FormEvent) => {
    e.preventDefault();
    const num = Number.parseInt(pageInput.trim(), 10);
    if (Number.isFinite(num)) {
      goToPage(num);
    } else {
      setPageInput(String(currentPage));
    }
  };

  const handleUploadPdf = async (e: ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (
      file.type !== 'application/pdf' &&
      !file.name.toLowerCase().endsWith('.pdf')
    ) {
      setUploadError(`${dict.library.errorLoad} (.pdf)`);
      return;
    }

    try {
      const buffer = await file.arrayBuffer();
      const cleanTitle = file.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ');
      const newBook: StoredPdfBook = {
        id: `custom-pdf-${Date.now()}`,
        title: cleanTitle || file.name,
        fileName: file.name,
        sizeBytes: file.size,
        addedAt: Date.now(),
        data: buffer,
      };
      await saveStoredPdf(newBook);
      setCustomBooks((prev) => [newBook, ...prev]);
      setSelectedBookId(newBook.id);
    } catch {
      setUploadError(dict.library.errorLoad);
    }
  };

  const handleDeleteCustom = async (id: string) => {
    try {
      await deleteStoredPdf(id);
      setCustomBooks((prev) => prev.filter((item) => item.id !== id));
      if (selectedBookId === id) {
        setSelectedBookId(BUILTIN_PDF_BOOKS[0].id);
      }
    } catch {
      // Ignore delete errors
    }
  };

  const handleDownloadActive = async () => {
    try {
      if (activeDescriptor.kind === 'builtin') {
        const resolvedUrl = resolveBuiltinPdfUrl(activeDescriptor.book.url);
        const res = await fetch(resolvedUrl);
        if (!res.ok) throw new Error('PDF fetch failed');
        const blob = await res.blob();
        await saveBlobToDevice(blob, `${activeDescriptor.book.id}.pdf`, {
          openAfterSave: true,
        });
      } else {
        const blob = new Blob([activeDescriptor.book.data], {
          type: 'application/pdf',
        });
        await saveBlobToDevice(blob, activeDescriptor.book.fileName, {
          openAfterSave: true,
        });
      }
    } catch {
      if (activeDescriptor.kind === 'builtin') {
        const a = document.createElement('a');
        a.href = resolveBuiltinPdfUrl(activeDescriptor.book.url);
        a.download = `${activeDescriptor.book.id}.pdf`;
        a.click();
      }
    }
  };

  const chapters =
    activeDescriptor.kind === 'builtin' ? activeDescriptor.book.chapters : [];

  return (
    <section dir={dir} className="space-y-6">
      {/* Header Card in Library Mode */}
      {mode === 'library' && (
        <div className="theme-card rounded-2xl border border-border-subtle bg-surface p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="text-xs font-medium text-accent-text">
                {dict.library.pdfTitle}
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
                {dict.libraryTabs.pdf}
              </h1>
              <p className="text-sm text-ink-secondary">
                {dict.library.pdfSubtitle}
              </p>
              {lang !== 'tr' && (
                <p className="inline-block rounded-lg border border-border-subtle bg-surface-alt px-2.5 py-1 text-[11px] text-ink-muted">
                  {dict.libraryTabs.originalTurkishNote}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf,.pdf"
                onChange={handleUploadPdf}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-accent px-4 py-2 text-xs font-medium text-on-accent hover:bg-accent-hover transition-colors whitespace-nowrap"
              >
                <FolderPlus className="h-4 w-4" />
                <span>{dict.library.pdfAddBtn}</span>
              </button>
            </div>
          </div>

          {uploadError && (
            <p className="mt-3 text-xs font-medium text-rose-600 dark:text-rose-400">
              {uploadError}
            </p>
          )}
        </div>
      )}

      {/* Main Split Reader */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Sidebar: Book Picker & Chapters */}
        <aside className="lg:col-span-4 theme-card rounded-2xl border border-border-subtle bg-surface p-4 space-y-5">
          {mode === 'library' && (
            <div className="space-y-2">
              <h2 className="px-1 text-xs font-semibold text-ink-muted">
                {dict.library.pdfTitle} ({BUILTIN_PDF_BOOKS.length + customBooks.length})
              </h2>

              <div className="space-y-1.5">
                {BUILTIN_PDF_BOOKS.map((book) => {
                  const isActive = book.id === activeId;
                  return (
                    <button
                      key={book.id}
                      type="button"
                      onClick={() => setSelectedBookId(book.id)}
                      className={`flex w-full min-h-[52px] items-start gap-3 rounded-xl px-3 py-2.5 text-start transition-colors ${
                        isActive
                          ? 'bg-accent/10 text-accent-text'
                          : 'hover:bg-surface-alt'
                      }`}
                    >
                      <FileText className="mt-0.5 h-4 w-4 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-medium truncate">
                          {book.title}
                        </div>
                        <div className="mt-0.5 text-[11px] text-ink-muted">
                          {book.authorOrPublisher} ·{' '}
                          <span className="font-mono-tabular">
                            {book.pageCount}
                          </span>{' '}
                          · {book.sizeLabel}
                        </div>
                      </div>
                    </button>
                  );
                })}

                {customBooks.map((book) => {
                  const isActive = book.id === activeId;
                  return (
                    <div
                      key={book.id}
                      className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2 transition-colors ${
                        isActive
                          ? 'bg-accent/10 text-accent-text'
                          : 'hover:bg-surface-alt'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedBookId(book.id)}
                        className="flex min-w-0 flex-1 items-start gap-3 text-start"
                      >
                        <FileText className="mt-0.5 h-4 w-4 shrink-0" />
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-medium truncate">
                            {book.title}
                          </div>
                          <div className="mt-0.5 text-[11px] text-ink-muted">
                            PDF · {formatFileSize(book.sizeBytes)}
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteCustom(book.id)}
                        aria-label={`${book.title} ${dict.library.pdfDelete}`}
                        className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg text-ink-muted hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Direct Page Jump Input */}
          <form onSubmit={handlePageInputSubmit} className="space-y-2">
            <label
              htmlFor={`pdf-page-jump-${mode}`}
              className="block px-1 text-xs font-semibold text-ink-muted"
            >
              1 – {numPages}
            </label>
            <div className="flex items-center gap-2">
              <input
                id={`pdf-page-jump-${mode}`}
                type="number"
                min={1}
                max={numPages || 1}
                value={pageInput}
                onChange={(e) => setPageInput(e.target.value)}
                className="w-full min-h-[42px] rounded-xl border border-border-strong bg-surface-alt px-3 text-sm font-mono-tabular focus:border-accent-text focus:outline-none"
              />
              <button
                type="submit"
                className="min-h-[42px] rounded-xl border border-border-strong bg-surface-alt px-4 text-xs font-medium hover:border-accent-text hover:text-accent-text transition-colors whitespace-nowrap"
              >
                {dict.library.pdfOpenFile}
              </button>
            </div>
          </form>

          {/* Table of Contents / Chapters for Built-in Book */}
          {chapters.length > 0 && (
            <div className="space-y-2">
              <div className="lg:hidden">
                <button
                  type="button"
                  onClick={() => setMobileTocOpen((v) => !v)}
                  className="flex w-full min-h-[44px] items-center justify-between rounded-xl border border-border-strong bg-surface-alt px-3.5 py-2 text-xs font-medium"
                >
                  <span>{dict.library.tocTitle}</span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      mobileTocOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              </div>

              <div
                className={`${
                  mobileTocOpen ? 'block' : 'hidden'
                } lg:block space-y-1 max-h-[440px] overflow-y-auto pe-1`}
              >
                <h3 className="px-1 pb-1 text-xs font-semibold text-ink-muted">
                  {dict.library.tocTitle}
                </h3>
                {chapters.map((ch, idx) => {
                  const nextChPage = chapters[idx + 1]?.page ?? numPages + 1;
                  const isCurrentChapter =
                    currentPage >= ch.page && currentPage < nextChPage;
                  return (
                    <button
                      key={`${ch.page}-${ch.label}`}
                      type="button"
                      onClick={() => goToPage(ch.page)}
                      className={`flex w-full min-h-[40px] items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-start text-xs transition-colors ${
                        isCurrentChapter
                          ? 'bg-accent/10 font-medium text-accent-text'
                          : 'text-ink-secondary hover:bg-surface-alt'
                      }`}
                    >
                      <span className="truncate">{ch.label}</span>
                      <span className="font-mono-tabular text-[11px] text-ink-muted shrink-0">
                        {ch.page}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </aside>

        {/* Right Canvas Reading Surface */}
        <div className="lg:col-span-8 theme-card rounded-2xl border border-border-subtle bg-surface p-4 sm:p-6 space-y-4">
          {/* Reader Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-divider pb-4">
            <div className="min-w-0">
              <div className="text-sm font-semibold text-ink truncate">
                {activeTitle}
              </div>
              <div className="flex items-center gap-2 text-xs text-ink-muted">
                <span className="font-mono-tabular">
                  {currentPage} / {numPages}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <Bookmark className="h-3 w-3 text-gold" />
                  {dict.library.pdfReadingNow}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setFitToWidth(false);
                  setZoomScale((s) => Math.max(0.6, Number((s - 0.15).toFixed(2))));
                }}
                aria-label="-"
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-border-strong bg-surface-alt text-ink hover:border-accent-text"
              >
                <ZoomOut className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => setFitToWidth((v) => !v)}
                className={`min-h-[40px] rounded-lg border px-3 text-xs font-medium transition-colors whitespace-nowrap ${
                  fitToWidth
                    ? 'border-accent-text bg-accent/10 text-accent-text'
                    : 'border-border-strong bg-surface-alt text-ink'
                }`}
              >
                {fitToWidth ? 'Fit' : `${Math.round(zoomScale * 100)}%`}
              </button>

              <button
                type="button"
                onClick={() => {
                  setFitToWidth(false);
                  setZoomScale((s) => Math.min(2.4, Number((s + 0.15).toFixed(2))));
                }}
                aria-label="+"
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-border-strong bg-surface-alt text-ink hover:border-accent-text"
              >
                <ZoomIn className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={handleDownloadActive}
                aria-label={dict.library.pdfDownload}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-border-strong bg-surface-alt px-3 text-xs font-medium text-ink hover:border-accent-text hover:text-accent-text whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{dict.library.pdfDownload}</span>
              </button>
            </div>
          </div>

          {/* PDF Canvas Stage */}
          <div
            ref={viewportWrapRef}
            className="relative flex min-h-[460px] flex-col items-center justify-start overflow-x-auto rounded-xl border border-divider bg-surface-muted p-2 sm:p-4"
          >
            {isLoadingDoc && (
              <div className="flex flex-col items-center justify-center py-24 text-sm text-ink-secondary">
                <Loader2 className="h-6 w-6 animate-spin text-accent-text" />
                <span className="mt-3">{dict.library.loading}</span>
              </div>
            )}

            {loadError && (
              <div className="py-16 px-4 text-center text-sm text-rose-600 dark:text-rose-400">
                {loadError}
              </div>
            )}

            {!isLoadingDoc && !loadError && (
              <div className="relative flex justify-center">
                <canvas
                  ref={canvasRef}
                  className="rounded-lg bg-white shadow-sm"
                />
                {isRenderingPage && (
                  <div className="pointer-events-none absolute end-2 top-2 rounded-md bg-black/60 px-2 py-1 text-[11px] text-white">
                    {dict.library.loading}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Bottom Page Navigation Bar */}
          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              disabled={currentPage <= 1 || isLoadingDoc}
              onClick={() => goToPage(currentPage - 1)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-border-strong bg-surface-alt px-4 py-2 text-xs font-medium text-ink hover:border-accent-text disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
              <span>{dict.library.prevPage}</span>
            </button>

            <div className="text-xs font-mono-tabular text-ink-secondary">
              {currentPage} / {numPages}
            </div>

            <button
              type="button"
              disabled={currentPage >= numPages || isLoadingDoc}
              onClick={() => goToPage(currentPage + 1)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-medium text-on-accent hover:bg-accent-hover disabled:opacity-40"
            >
              <span>{dict.library.nextPage}</span>
              <ChevronRight className="h-4 w-4 rtl:rotate-180" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

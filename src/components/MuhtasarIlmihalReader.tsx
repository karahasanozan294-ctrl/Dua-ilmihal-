import { useMemo, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  Check,
  ChevronDown,
  Copy,
  Search,
} from 'lucide-react';
import { normalizeTurkish } from '../data/cities';
import {
  ILMIHAL_BOOK_META,
  ILMIHAL_CHAPTERS,
  IlmihalTopic,
} from '../data/muhtasarIlmihalData';
import { BUILTIN_PDF_BOOKS } from '../data/pdfBooksData';
import { useLanguage } from '../i18n/LanguageContext';
import { PdfBookReader } from './PdfBookReader';

export function MuhtasarIlmihalReader() {
  const { lang, dict, dir } = useLanguage();
  const [viewMode, setViewMode] = useState<'text' | 'pdf'>('text');
  const [selectedChapterId, setSelectedChapterId] = useState<string>(
    ILMIHAL_CHAPTERS[0].id
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileChaptersOpen, setMobileChaptersOpen] = useState(false);
  const [bookmarkedTopicId, setBookmarkedTopicId] = useState<string | null>(
    () => {
      try {
        return window.localStorage.getItem('mihrab_ilmihal_bookmark');
      } catch {
        return null;
      }
    }
  );
  const [copiedTopicId, setCopiedTopicId] = useState<string | null>(null);

  const activeChapter =
    ILMIHAL_CHAPTERS.find((c) => c.id === selectedChapterId) ??
    ILMIHAL_CHAPTERS[0];

  const normalizedQuery = useMemo(
    () => normalizeTurkish(searchQuery.trim()),
    [searchQuery]
  );

  const searchMatches = useMemo(() => {
    if (!normalizedQuery) return null;

    const results: { chapterTitle: string; chapterId: string; topic: IlmihalTopic }[] =
      [];
    for (const ch of ILMIHAL_CHAPTERS) {
      for (const topic of ch.topics) {
        const hay = normalizeTurkish(
          [
            ch.title,
            topic.title,
            topic.summary,
            ...topic.details,
            ...(topic.listItems ?? []),
            topic.transliteration ?? '',
            topic.meaning ?? '',
          ].join(' ')
        );
        if (hay.includes(normalizedQuery)) {
          results.push({
            chapterTitle: ch.title,
            chapterId: ch.id,
            topic,
          });
        }
      }
    }
    return results;
  }, [normalizedQuery]);

  const handleBookmark = (topicId: string) => {
    setBookmarkedTopicId(topicId);
    try {
      window.localStorage.setItem('mihrab_ilmihal_bookmark', topicId);
    } catch {
      // Ignore storage errors
    }
  };

  const handleJumpToBookmark = () => {
    if (!bookmarkedTopicId) return;
    const owner = ILMIHAL_CHAPTERS.find((ch) =>
      ch.topics.some((t) => t.id === bookmarkedTopicId)
    );
    if (owner) {
      setSearchQuery('');
      setSelectedChapterId(owner.id);
      setTimeout(() => {
        document
          .getElementById(`ilmihal-topic-${bookmarkedTopicId}`)
          ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 60);
    }
  };

  const handleCopyTopic = async (topic: IlmihalTopic) => {
    const lines = [
      `${topic.title} (${ILMIHAL_BOOK_META.publisher} · ${ILMIHAL_BOOK_META.title})`,
      '',
      topic.summary,
      ...topic.details,
      topic.arabicText ? `\n${topic.arabicText}` : '',
      topic.transliteration ? `${topic.transliteration}` : '',
      topic.meaning ? `${dict.library.meaning}: ${topic.meaning}` : '',
      topic.listItems?.length
        ? `\n${topic.listTitle ?? ''}:\n${topic.listItems.map((i) => `- ${i}`).join('\n')}`
        : '',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      await navigator.clipboard.writeText(lines);
      setCopiedTopicId(topic.id);
      setTimeout(() => setCopiedTopicId(null), 1800);
    } catch {
      // Ignore clipboard errors
    }
  };

  const totalTopicsCount = ILMIHAL_CHAPTERS.reduce(
    (sum, c) => sum + c.topics.length,
    0
  );

  const bookmarkedLabel = useMemo(() => {
    if (!bookmarkedTopicId) return null;
    for (const ch of ILMIHAL_CHAPTERS) {
      const found = ch.topics.find((t) => t.id === bookmarkedTopicId);
      if (found) return found.title;
    }
    return null;
  }, [bookmarkedTopicId]);

  return (
    <section dir={dir} className="space-y-6">
      {/* Book Metadata Header */}
      <div className="theme-card rounded-2xl border border-border-subtle bg-surface p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row items-start gap-6">
          <div className="flex h-32 w-24 shrink-0 flex-col items-center justify-center rounded-xl border border-border-subtle bg-surface-alt p-3 text-center">
            <BookOpen className="h-7 w-7 text-accent-text" />
            <span className="mt-2 font-display text-xs font-semibold leading-tight text-ink">
              {dict.libraryTabs.ilmihal}
            </span>
            <span className="mt-0.5 text-[10px] text-ink-muted">
              {ILMIHAL_BOOK_META.publisher}
            </span>
          </div>

          <div className="flex-1 space-y-2">
            <div className="text-xs font-medium text-accent-text">
              {ILMIHAL_BOOK_META.publisher} · {ILMIHAL_BOOK_META.madhab}
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
              {dict.library.ilmihalTitle}
            </h1>
            <p className="text-sm leading-relaxed text-ink-secondary">
              {dict.library.ilmihalSubtitle} ·{' '}
              <span className="font-mono-tabular">
                {ILMIHAL_CHAPTERS.length} / {totalTopicsCount}
              </span>
            </p>
            {lang !== 'tr' && (
              <p className="inline-block rounded-lg border border-border-subtle bg-surface-alt px-2.5 py-1 text-[11px] text-ink-muted">
                {dict.libraryTabs.originalTurkishNote}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-2">
              <div className="inline-flex rounded-lg bg-surface-muted p-1">
                <button
                  type="button"
                  onClick={() => setViewMode('text')}
                  className={`min-h-[38px] rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    viewMode === 'text'
                      ? 'bg-surface-elevated text-ink shadow-xs'
                      : 'text-ink-secondary hover:text-ink'
                  }`}
                >
                  {dict.library.tocTitle}
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('pdf')}
                  className={`min-h-[38px] rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    viewMode === 'pdf'
                      ? 'bg-surface-elevated text-ink shadow-xs'
                      : 'text-ink-secondary hover:text-ink'
                  }`}
                >
                  PDF (240)
                </button>
              </div>

              {bookmarkedLabel && viewMode === 'text' && (
                <button
                  type="button"
                  onClick={handleJumpToBookmark}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-accent-text/30 bg-accent/10 px-3 py-1.5 text-xs font-medium text-accent-text hover:bg-accent/15"
                >
                  <Bookmark className="h-3.5 w-3.5" />
                  <span>{bookmarkedLabel}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {viewMode === 'pdf' ? (
        <PdfBookReader
          mode="embedded"
          embeddedBook={
            BUILTIN_PDF_BOOKS.find(
              (b) => b.id === 'fazilet-muhtasar-ilmihal-pdf'
            ) ?? BUILTIN_PDF_BOOKS[0]
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Navigation */}
        <aside className="lg:col-span-4 theme-card rounded-2xl border border-border-subtle bg-surface p-4 space-y-4">
          <div className="relative">
            <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={dict.library.searchPlaceholder}
              className="w-full min-h-[42px] rounded-xl border border-border-strong bg-surface-alt ps-9 pe-3 text-xs focus:border-accent-text focus:outline-none"
            />
          </div>

          {/* Mobile Chapter Toggle */}
          <div className="lg:hidden">
            <button
              type="button"
              onClick={() => setMobileChaptersOpen((v) => !v)}
              className="flex w-full min-h-[44px] items-center justify-between rounded-xl border border-border-strong bg-surface-alt px-3.5 py-2 text-xs font-medium"
            >
              <span className="truncate">
                {activeChapter.chapterNo}. {activeChapter.title}
              </span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 transition-transform ${
                  mobileChaptersOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
          </div>

          <div
            className={`${
              mobileChaptersOpen ? 'block' : 'hidden'
            } lg:block space-y-1`}
          >
            <h2 className="px-2 pb-1 text-xs font-semibold text-ink-muted">
              {dict.library.tocTitle}
            </h2>
            {ILMIHAL_CHAPTERS.map((ch) => {
              const isActive = !searchMatches && ch.id === activeChapter.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedChapterId(ch.id);
                    setMobileChaptersOpen(false);
                  }}
                  className={`flex w-full min-h-[48px] items-center justify-between gap-2 rounded-xl px-3 py-2 text-start text-sm transition-colors ${
                    isActive
                      ? 'bg-accent/10 font-medium text-accent-text'
                      : 'hover:bg-surface-alt'
                  }`}
                >
                  <span className="truncate">
                    {ch.chapterNo}. {ch.title}
                  </span>
                  <span className="font-mono-tabular text-xs text-ink-muted shrink-0">
                    {ch.topics.length}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right Reading Canvas */}
        <div className="lg:col-span-8 theme-card rounded-2xl border border-border-subtle bg-surface p-6 sm:p-8 space-y-6">
          {searchMatches ? (
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-divider pb-4">
                <h2 className="font-display text-xl font-semibold text-ink">
                  {dict.library.allCategories} ({searchMatches.length})
                </h2>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-xs font-medium text-accent-text hover:underline"
                >
                  {dict.library.clearFilter}
                </button>
              </div>

              {searchMatches.length === 0 ? (
                <p className="py-10 text-center text-sm text-ink-muted">
                  {dict.library.noResults}
                </p>
              ) : (
                <div className="divide-y divide-divider">
                  {searchMatches.map(({ chapterTitle, topic }) => (
                    <TopicArticle
                      key={topic.id}
                      topic={topic}
                      chapterSubtitle={chapterTitle}
                      isBookmarked={bookmarkedTopicId === topic.id}
                      isCopied={copiedTopicId === topic.id}
                      onBookmark={() => handleBookmark(topic.id)}
                      onCopy={() => handleCopyTopic(topic)}
                      bookmarkAria={`${topic.title} ${dict.library.favorites}`}
                      copyAria={`${topic.title} ${dict.library.copy}`}
                      meaningLabel={dict.library.meaning}
                    />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              <div className="border-b border-divider pb-4">
                <div className="text-xs font-medium text-accent-text">
                  {activeChapter.chapterNo}. {activeChapter.subtitle}
                </div>
                <h2 className="mt-1 font-display text-2xl font-semibold text-ink">
                  {activeChapter.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                  {activeChapter.intro}
                </p>

                {activeChapter.topics.length > 1 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {activeChapter.topics.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          document
                            .getElementById(`ilmihal-topic-${t.id}`)
                            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }}
                        className="min-h-[36px] rounded-lg border border-border-subtle bg-surface-alt px-2.5 py-1.5 text-xs font-medium text-ink-secondary hover:border-accent-text hover:text-accent-text"
                      >
                        {t.title}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="divide-y divide-divider">
                {activeChapter.topics.map((topic) => (
                  <TopicArticle
                    key={topic.id}
                    topic={topic}
                    isBookmarked={bookmarkedTopicId === topic.id}
                    isCopied={copiedTopicId === topic.id}
                    onBookmark={() => handleBookmark(topic.id)}
                    onCopy={() => handleCopyTopic(topic)}
                    bookmarkAria={`${topic.title} ${dict.library.favorites}`}
                    copyAria={`${topic.title} ${dict.library.copy}`}
                    meaningLabel={dict.library.meaning}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      )}
    </section>
  );
}

interface TopicArticleProps {
  topic: IlmihalTopic;
  chapterSubtitle?: string;
  isBookmarked: boolean;
  isCopied: boolean;
  onBookmark: () => void;
  onCopy: () => void;
  bookmarkAria: string;
  copyAria: string;
  meaningLabel: string;
}

function TopicArticle({
  topic,
  chapterSubtitle,
  isBookmarked,
  isCopied,
  onBookmark,
  onCopy,
  bookmarkAria,
  copyAria,
  meaningLabel,
}: TopicArticleProps) {
  return (
    <article
      id={`ilmihal-topic-${topic.id}`}
      className="py-6 space-y-4 first:pt-2"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          {chapterSubtitle && (
            <div className="text-xs text-ink-muted mb-0.5">
              {chapterSubtitle}
            </div>
          )}
          <h3 className="font-display text-xl font-semibold text-ink">
            {topic.title}
          </h3>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onBookmark}
            aria-label={bookmarkAria}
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
            onClick={onCopy}
            aria-label={copyAria}
            className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg text-ink-secondary hover:bg-surface-muted"
          >
            {isCopied ? (
              <Check className="h-4 w-4 text-accent-text" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      <p className="text-sm sm:text-base font-medium leading-relaxed text-ink">
        {topic.summary}
      </p>

      {(topic.arabicText || topic.transliteration || topic.meaning) && (
        <div className="rounded-xl bg-surface-alt p-4 sm:p-5 space-y-2.5">
          {topic.arabicText && (
            <p
              dir="rtl"
              lang="ar"
              className="font-serif text-xl sm:text-2xl leading-[2.1] text-right text-ink"
            >
              {topic.arabicText}
            </p>
          )}
          {topic.transliteration && (
            <p className="text-xs sm:text-sm font-medium leading-relaxed text-accent-text">
              {topic.transliteration}
            </p>
          )}
          {topic.meaning && (
            <p className="text-xs sm:text-sm leading-relaxed text-ink-secondary">
              <strong>{meaningLabel}:</strong> {topic.meaning}
            </p>
          )}
        </div>
      )}

      {topic.details.length > 0 && (
        <div className="space-y-2 text-sm leading-relaxed text-ink-secondary">
          {topic.details.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>
      )}

      {topic.listItems && topic.listItems.length > 0 && (
        <div className="rounded-xl bg-surface-alt p-4 sm:p-5 space-y-2">
          {topic.listTitle && (
            <div className="text-xs font-semibold text-accent-text">
              {topic.listTitle}
            </div>
          )}
          <ul className="space-y-1.5 text-xs sm:text-sm leading-relaxed text-ink-secondary">
            {topic.listItems.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span
                  aria-hidden="true"
                  className="mt-2 h-1 w-1 rounded-full bg-accent shrink-0"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  );
}

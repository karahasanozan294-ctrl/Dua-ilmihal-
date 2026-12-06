import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, History } from 'lucide-react';
import {
  fetchWikiOnThisDay,
  getHijriHistoricalNote,
  getHistoryEventsForDate,
  HistoricalEventItem,
} from '../data/historyToday';
import {
  getHijriParts,
  getIslamicEventsForHijriYear,
} from '../data/islamicCalendar';
import { useLanguage } from '../i18n/LanguageContext';

interface HistoryTodayCardProps {
  now: Date;
}

export function HistoryTodayCard({ now }: HistoryTodayCardProps) {
  const { lang, bcp47, meta, dict, t } = useLanguage();
  const [dayOffset, setDayOffset] = useState(0);
  const [wikiEvents, setWikiEvents] = useState<HistoricalEventItem[] | null>(
    null
  );

  const baseDateKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;

  const {
    targetDate,
    gregorianLabel,
    hijriLabel,
    localEvents,
    hijriNote,
    mubarekToday,
  } = useMemo(() => {
    const ref = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + dayOffset,
      12,
      0,
      0
    );
    const hijri = getHijriParts(ref, lang);
    let greg = '';
    try {
      greg = new Intl.DateTimeFormat(bcp47, {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        weekday: 'long',
      }).format(ref);
    } catch {
      greg = ref.toDateString();
    }

    const dayEvents = getHistoryEventsForDate(ref);
    const hNote = getHijriHistoricalNote(hijri.month, hijri.day, lang);
    const mubarek = getIslamicEventsForHijriYear(hijri.year, ref, lang).filter(
      (ev) => ev.daysRemaining === 0
    );

    return {
      targetDate: ref,
      gregorianLabel: greg,
      hijriLabel: `${hijri.day} ${hijri.monthName} ${hijri.year}`,
      localEvents: dayEvents,
      hijriNote: hNote,
      mubarekToday: mubarek,
    };
  }, [baseDateKey, dayOffset, lang, bcp47]);

  useEffect(() => {
    if (lang === 'tr') {
      setWikiEvents(null);
      return;
    }
    const controller = new AbortController();
    setWikiEvents(null);
    fetchWikiOnThisDay(targetDate, meta.wikiLang, controller.signal)
      .then((res) => {
        if (!controller.signal.aborted && res.length > 0) {
          setWikiEvents(res);
        }
      })
      .catch(() => {
        // Silently retain local fallback if offline or blocked
      });
    return () => controller.abort();
  }, [lang, meta.wikiLang, targetDate]);

  const events = lang !== 'tr' && wikiEvents && wikiEvents.length > 0
    ? wikiEvents
    : localEvents;

  let monthDayLabel = '';
  try {
    monthDayLabel = new Intl.DateTimeFormat(bcp47, {
      day: 'numeric',
      month: 'long',
    }).format(targetDate);
  } catch {
    monthDayLabel = `${targetDate.getMonth() + 1}/${targetDate.getDate()}`;
  }

  return (
    <section
      aria-label={dict.history.title}
      className="theme-card rounded-2xl border border-border-subtle bg-surface p-6 "
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-divider pb-4 ">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <History
              className="h-4 w-4 shrink-0 text-accent-text"
              aria-hidden="true"
            />
            <h2 className="font-display text-lg sm:text-xl font-semibold text-ink">
              {dict.history.title} · {monthDayLabel}
            </h2>
          </div>
          <p className="text-xs text-ink-muted">
            {gregorianLabel} <span aria-hidden="true">·</span> {hijriLabel}
          </p>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setDayOffset((d) => d - 1)}
            aria-label={dict.history.prevDay}
            className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-border-subtle bg-surface-alt text-ink-secondary hover:text-ink "
          >
            <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
          </button>
          {dayOffset !== 0 && (
            <button
              type="button"
              onClick={() => setDayOffset(0)}
              className="min-h-[36px] rounded-lg border border-border-subtle bg-surface-alt px-3 py-1 text-xs font-medium text-accent-text hover:border-accent-text whitespace-nowrap"
            >
              {dict.history.backToToday}
            </button>
          )}
          <button
            type="button"
            onClick={() => setDayOffset((d) => d + 1)}
            aria-label={dict.history.nextDay}
            className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-border-subtle bg-surface-alt text-ink-secondary hover:text-ink "
          >
            <ChevronRight className="h-4 w-4 rtl:rotate-180" />
          </button>
        </div>
      </div>

      {/* Hicri takvimde bugün özel bir İslam tarihi olayı veya mübarek gün varsa göster */}
      {(mubarekToday.length > 0 || hijriNote) && (
        <div className="mt-4 rounded-xl border border-accent-text/25 bg-accent/8 p-4 ">
          {mubarekToday.length > 0 && (
            <div className="space-y-1">
              <div className="text-xs font-semibold text-accent-text">
                {dict.history.hijriCalendar} · {mubarekToday[0].categoryLabel}
              </div>
              <div className="text-sm font-semibold text-ink">
                {mubarekToday[0].title}
              </div>
              <p className="text-xs leading-relaxed text-ink-secondary">
                {mubarekToday[0].description}
              </p>
            </div>
          )}

          {hijriNote && (
            <div className={mubarekToday.length > 0 ? 'mt-3 border-t border-accent-text/20 pt-3 ' : ''}>
              <div className="text-xs font-semibold text-accent-text">
                {t('history.inIslamicHistory', { hijri: hijriLabel })}
              </div>
              <div className="mt-0.5 text-sm font-semibold text-ink">
                {hijriNote.title}
              </div>
              <p className="mt-0.5 text-xs leading-relaxed text-ink-secondary">
                {hijriNote.description}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Miladi Tarihte Bugün Olayları */}
      <div className="mt-2 divide-y divide-divider">
        {events.length > 0 ? (
          events.map((ev, index) => (
            <div
              key={`${ev.year}-${index}`}
              className="flex flex-col sm:flex-row sm:items-baseline gap-1.5 sm:gap-5 py-3.5"
            >
              <div dir="ltr" className="w-20 shrink-0 font-mono-tabular text-base font-semibold text-accent-text">
                {ev.year}
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <h3 className="text-sm font-semibold text-ink">
                    {ev.title}
                  </h3>
                  <span className="text-xs text-ink-muted">
                    · {dict.history.categories[ev.category]}
                  </span>
                </div>
                <p className="text-xs sm:text-sm leading-relaxed text-ink-secondary">
                  {ev.description}
                </p>
              </div>
            </div>
          ))
        ) : (
          <p className="py-4 text-xs text-ink-muted">{dict.history.empty}</p>
        )}
      </div>
    </section>
  );
}

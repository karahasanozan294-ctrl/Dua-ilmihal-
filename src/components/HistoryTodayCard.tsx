import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, History } from 'lucide-react';
import {
  getHijriHistoricalNote,
  getHistoryEventsForDate,
  HISTORY_CATEGORY_LABELS,
} from '../data/historyToday';
import {
  getHijriParts,
  getIslamicEventsForHijriYear,
} from '../data/islamicCalendar';

interface HistoryTodayCardProps {
  now: Date;
}

export function HistoryTodayCard({ now }: HistoryTodayCardProps) {
  const [dayOffset, setDayOffset] = useState(0);

  const baseDateKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;

  const {
    targetDate,
    gregorianLabel,
    hijriLabel,
    events,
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
    const hijri = getHijriParts(ref);
    const greg = new Intl.DateTimeFormat('tr-TR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      weekday: 'long',
    }).format(ref);

    const dayEvents = getHistoryEventsForDate(ref);
    const hNote = getHijriHistoricalNote(hijri.month, hijri.day);
    const mubarek = getIslamicEventsForHijriYear(hijri.year, ref).filter(
      (ev) => ev.daysRemaining === 0
    );

    return {
      targetDate: ref,
      gregorianLabel: greg,
      hijriLabel: `${hijri.day} ${hijri.monthNameTr} ${hijri.year}`,
      events: dayEvents,
      hijriNote: hNote,
      mubarekToday: mubarek,
    };
  }, [baseDateKey, dayOffset]);

  const monthDayLabel = new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
    month: 'long',
  }).format(targetDate);

  return (
    <section
      aria-label="Tarihte Bugün Neler Oldu"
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
              Tarihte Bugün · {monthDayLabel}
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
            aria-label="Önceki gün"
            className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-border-subtle bg-surface-alt text-ink-secondary hover:text-ink "
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          {dayOffset !== 0 && (
            <button
              type="button"
              onClick={() => setDayOffset(0)}
              className="min-h-[36px] rounded-lg border border-border-subtle bg-surface-alt px-3 py-1 text-xs font-medium text-accent-text hover:border-accent-text whitespace-nowrap"
            >
              Bugüne Dön
            </button>
          )}
          <button
            type="button"
            onClick={() => setDayOffset((d) => d + 1)}
            aria-label="Sonraki gün"
            className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-border-subtle bg-surface-alt text-ink-secondary hover:text-ink "
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Hicri takvimde bugün özel bir İslam tarihi olayı veya mübarek gün varsa göster */}
      {(mubarekToday.length > 0 || hijriNote) && (
        <div className="mt-4 rounded-xl border border-accent-text/25 bg-accent/8 p-4 ">
          {mubarekToday.length > 0 && (
            <div className="space-y-1">
              <div className="text-xs font-semibold text-accent-text">
                Hicri Takvim · {mubarekToday[0].categoryLabel}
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
                İslam Tarihinde {hijriLabel}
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
              <div className="w-20 shrink-0 font-mono-tabular text-base font-semibold text-accent-text">
                {ev.year}
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <h3 className="text-sm font-semibold text-ink">
                    {ev.title}
                  </h3>
                  <span className="text-xs text-ink-muted">
                    · {HISTORY_CATEGORY_LABELS[ev.category]}
                  </span>
                </div>
                <p className="text-xs sm:text-sm leading-relaxed text-ink-secondary">
                  {ev.description}
                </p>
              </div>
            </div>
          ))
        ) : (
          <p className="py-4 text-xs text-ink-muted">
            Bu tarih için kayıtlı olay bulunamadı.
          </p>
        )}
      </div>
    </section>
  );
}

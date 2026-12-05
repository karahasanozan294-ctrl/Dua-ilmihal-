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
      className="rounded-2xl border border-[#E5E0D5] bg-[#FFFFFF] p-6 dark:border-[#1E2936] dark:bg-[#121A24]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EEEAE0] pb-4 dark:border-[#1E2936]">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <History
              className="h-4 w-4 shrink-0 text-[#0F6E56] dark:text-[#34D399]"
              aria-hidden="true"
            />
            <h2 className="font-display text-lg sm:text-xl font-semibold text-[#171A19] dark:text-[#EDF2F0]">
              Tarihte Bugün · {monthDayLabel}
            </h2>
          </div>
          <p className="text-xs text-[#666C68] dark:text-[#8E9BA4]">
            {gregorianLabel} <span aria-hidden="true">·</span> {hijriLabel}
          </p>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setDayOffset((d) => d - 1)}
            aria-label="Önceki gün"
            className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-[#E5E0D5] bg-[#FAF9F6] text-[#575C59] hover:text-[#171A19] dark:border-[#243242] dark:bg-[#0D141C] dark:text-[#9CA7B0] dark:hover:text-[#EDF2F0]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          {dayOffset !== 0 && (
            <button
              type="button"
              onClick={() => setDayOffset(0)}
              className="min-h-[36px] rounded-lg border border-[#E5E0D5] bg-[#FAF9F6] px-3 py-1 text-xs font-medium text-[#0F6E56] hover:border-[#0F6E56] dark:border-[#243242] dark:bg-[#0D141C] dark:text-[#34D399] whitespace-nowrap"
            >
              Bugüne Dön
            </button>
          )}
          <button
            type="button"
            onClick={() => setDayOffset((d) => d + 1)}
            aria-label="Sonraki gün"
            className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-[#E5E0D5] bg-[#FAF9F6] text-[#575C59] hover:text-[#171A19] dark:border-[#243242] dark:bg-[#0D141C] dark:text-[#9CA7B0] dark:hover:text-[#EDF2F0]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Hicri takvimde bugün özel bir İslam tarihi olayı veya mübarek gün varsa göster */}
      {(mubarekToday.length > 0 || hijriNote) && (
        <div className="mt-4 rounded-xl border border-[#0F6E56]/25 bg-[#0F6E56]/5 p-4 dark:border-[#34D399]/25 dark:bg-[#10B981]/10">
          {mubarekToday.length > 0 && (
            <div className="space-y-1">
              <div className="text-xs font-semibold text-[#0F6E56] dark:text-[#34D399]">
                Hicri Takvim · {mubarekToday[0].categoryLabel}
              </div>
              <div className="text-sm font-semibold text-[#171A19] dark:text-[#EDF2F0]">
                {mubarekToday[0].title}
              </div>
              <p className="text-xs leading-relaxed text-[#363A38] dark:text-[#CBD5E1]">
                {mubarekToday[0].description}
              </p>
            </div>
          )}

          {hijriNote && (
            <div className={mubarekToday.length > 0 ? 'mt-3 border-t border-[#0F6E56]/15 pt-3 dark:border-[#34D399]/20' : ''}>
              <div className="text-xs font-semibold text-[#0F6E56] dark:text-[#34D399]">
                İslam Tarihinde {hijriLabel}
              </div>
              <div className="mt-0.5 text-sm font-semibold text-[#171A19] dark:text-[#EDF2F0]">
                {hijriNote.title}
              </div>
              <p className="mt-0.5 text-xs leading-relaxed text-[#363A38] dark:text-[#CBD5E1]">
                {hijriNote.description}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Miladi Tarihte Bugün Olayları */}
      <div className="mt-2 divide-y divide-[#EEEAE0] dark:divide-[#1E2936]">
        {events.length > 0 ? (
          events.map((ev, index) => (
            <div
              key={`${ev.year}-${index}`}
              className="flex flex-col sm:flex-row sm:items-baseline gap-1.5 sm:gap-5 py-3.5"
            >
              <div className="w-20 shrink-0 font-mono-tabular text-base font-semibold text-[#0F6E56] dark:text-[#34D399]">
                {ev.year}
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <h3 className="text-sm font-semibold text-[#171A19] dark:text-[#EDF2F0]">
                    {ev.title}
                  </h3>
                  <span className="text-xs text-[#666C68] dark:text-[#8E9BA4]">
                    · {HISTORY_CATEGORY_LABELS[ev.category]}
                  </span>
                </div>
                <p className="text-xs sm:text-sm leading-relaxed text-[#575C59] dark:text-[#9CA7B0]">
                  {ev.description}
                </p>
              </div>
            </div>
          ))
        ) : (
          <p className="py-4 text-xs text-[#666C68] dark:text-[#8E9BA4]">
            Bu tarih için kayıtlı olay bulunamadı.
          </p>
        )}
      </div>
    </section>
  );
}

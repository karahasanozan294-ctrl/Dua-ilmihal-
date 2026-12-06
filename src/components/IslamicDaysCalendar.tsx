import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Calendar,
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  FileText,
  Moon,
  Search,
  StickyNote,
  Trash2,
} from 'lucide-react';
import { normalizeTurkish, TURKEY_PROVINCES } from '../data/cities';
import {
  buildGregorianHijriMonthGrid,
  buildHijriMonthGrid,
  convertHijriToGregorian,
  formatGregorianShort,
  getHijriParts,
  getIslamicEventsForGregorianYear,
  getIslamicEventsForHijriYear,
  getLocalizedHijriMonthName,
  getSunnahDayInfo,
  getUpcomingAyyamAlBid,
  getUpcomingOrCurrentRamadanHijriYear,
  HIJRI_MONTH_DETAILS,
  IslamicEventCategory,
  MonthCalendarDay,
} from '../data/islamicCalendar';
import { useLanguage } from '../i18n/LanguageContext';
import {
  CalculationMethodId,
  LocationInfo,
  MadhabId,
  TemkinOffsets,
} from '../types/prayer';
import { downloadRamadanImsakiyePdf } from '../utils/imsakiyePdf';
import {
  calculateDailySchedule,
  getCalculationMethods,
  getZoneDateComponents,
} from '../utils/prayerCalculator';

type CalendarSectionTab = 'grid' | 'events' | 'converter' | 'months';
type GridMode = 'gregorian' | 'hijri';
type EventYearMode = 'gregorian' | 'hijri';

interface IslamicDaysCalendarProps {
  now?: Date;
  location?: LocationInfo;
  methodId?: CalculationMethodId;
  madhabId?: MadhabId;
  temkinOffsets?: Partial<TemkinOffsets>;
}

function toDateInputKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function fromDateInputKey(key: string): Date {
  const parts = key.split('-').map(Number);
  if (parts.length === 3 && parts.every((n) => Number.isFinite(n))) {
    return new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0);
  }
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0);
}

export function IslamicDaysCalendar({
  now,
  location = TURKEY_PROVINCES[0],
  methodId = 'Turkey',
  madhabId = 'Shafi',
  temkinOffsets,
}: IslamicDaysCalendarProps) {
  const { lang, bcp47, dict, t } = useLanguage();
  const refNow = now ?? new Date();
  const todayZone = getZoneDateComponents(refNow, location.timezone);
  const todayKey = `${todayZone.year}-${todayZone.month}-${todayZone.day}`;

  const today = useMemo(
    () =>
      new Date(todayZone.year, todayZone.month - 1, todayZone.day, 12, 0, 0),
    [todayKey]
  );
  const currentHijri = useMemo(() => getHijriParts(today, lang), [today, lang]);
  const todaySunnah = useMemo(
    () => getSunnahDayInfo(today, currentHijri, lang),
    [today, currentHijri, lang]
  );

  // Main section tab
  const [activeTab, setActiveTab] = useState<CalendarSectionTab>('grid');

  // Grid state
  const [gridMode, setGridMode] = useState<GridMode>('gregorian');
  const [calendarMonth, setCalendarMonth] = useState<{
    year: number;
    month: number;
  }>({
    year: today.getFullYear(),
    month: today.getMonth(),
  });
  const [hijriViewMonth, setHijriViewMonth] = useState<{
    year: number;
    month: number;
  }>({
    year: currentHijri.year,
    month: currentHijri.month,
  });

  // Selected day inspector
  const [selectedDateKey, setSelectedDateKey] = useState<string>(() =>
    toDateInputKey(today)
  );

  // Personal calendar notes keyed by YYYY-MM-DD
  const [calendarNotes, setCalendarNotes] = useState<Record<string, string>>(
    () => {
      try {
        const raw = window.localStorage.getItem('mihrab_calendar_notes');
        return raw ? (JSON.parse(raw) as Record<string, string>) : {};
      } catch {
        return {};
      }
    }
  );
  const [noteInput, setNoteInput] = useState<string>(() => {
    try {
      const raw = window.localStorage.getItem('mihrab_calendar_notes');
      const parsed = raw ? (JSON.parse(raw) as Record<string, string>) : {};
      return parsed[toDateInputKey(new Date())] ?? '';
    } catch {
      return '';
    }
  });

  // Events list state
  const [eventYearMode, setEventYearMode] =
    useState<EventYearMode>('gregorian');
  const [selectedGregorianYear, setSelectedGregorianYear] = useState<number>(
    today.getFullYear()
  );
  const [selectedHijriYear, setSelectedHijriYear] = useState<number>(
    currentHijri.year
  );
  const [categoryFilter, setCategoryFilter] = useState<
    'all' | IslamicEventCategory
  >('all');
  const [eventSearch, setEventSearch] = useState('');
  const [isExportingRamadanPdf, setIsExportingRamadanPdf] = useState(false);

  // Two-way Converter state
  const [convGregorianStr, setConvGregorianStr] = useState<string>(() =>
    toDateInputKey(today)
  );
  const [convHijriYear, setConvHijriYear] = useState<number>(currentHijri.year);
  const [convHijriMonth, setConvHijriMonth] = useState<number>(
    currentHijri.month
  );
  const [convHijriDay, setConvHijriDay] = useState<number>(currentHijri.day);

  const prevTodayRef = useRef({
    dateKey: toDateInputKey(today),
    year: today.getFullYear(),
    month: today.getMonth(),
    hijriYear: currentHijri.year,
    hijriMonth: currentHijri.month,
    hijriDay: currentHijri.day,
  });

  useEffect(() => {
    const prev = prevTodayRef.current;
    const nextDateKey = toDateInputKey(today);
    if (prev.dateKey === nextDateKey) return;

    setSelectedDateKey((cur) => (cur === prev.dateKey ? nextDateKey : cur));
    setCalendarMonth((cur) =>
      cur.year === prev.year && cur.month === prev.month
        ? { year: today.getFullYear(), month: today.getMonth() }
        : cur
    );
    setHijriViewMonth((cur) =>
      cur.year === prev.hijriYear && cur.month === prev.hijriMonth
        ? { year: currentHijri.year, month: currentHijri.month }
        : cur
    );
    setSelectedGregorianYear((cur) =>
      cur === prev.year ? today.getFullYear() : cur
    );
    setSelectedHijriYear((cur) =>
      cur === prev.hijriYear ? currentHijri.year : cur
    );
    setConvGregorianStr((cur) => (cur === prev.dateKey ? nextDateKey : cur));

    if (
      convHijriYear === prev.hijriYear &&
      convHijriMonth === prev.hijriMonth &&
      convHijriDay === prev.hijriDay
    ) {
      setConvHijriYear(currentHijri.year);
      setConvHijriMonth(currentHijri.month);
      setConvHijriDay(currentHijri.day);
    }

    prevTodayRef.current = {
      dateKey: nextDateKey,
      year: today.getFullYear(),
      month: today.getMonth(),
      hijriYear: currentHijri.year,
      hijriMonth: currentHijri.month,
      hijriDay: currentHijri.day,
    };
  }, [today, currentHijri, convHijriYear, convHijriMonth, convHijriDay]);

  const selectedDate = useMemo(
    () => fromDateInputKey(selectedDateKey),
    [selectedDateKey]
  );
  const selectedHijri = useMemo(
    () => getHijriParts(selectedDate, lang),
    [selectedDate, lang]
  );
  const selectedSunnah = useMemo(
    () => getSunnahDayInfo(selectedDate, selectedHijri, lang),
    [selectedDate, selectedHijri, lang]
  );

  // Prayer times for selected calendar day
  const selectedDaySchedule = useMemo(
    () =>
      calculateDailySchedule(
        location,
        selectedDate,
        methodId,
        madhabId,
        temkinOffsets,
        lang
      ),
    [location, selectedDate, methodId, madhabId, temkinOffsets, lang]
  );

  const selectedDayEvents = useMemo(() => {
    const pool = [
      ...getIslamicEventsForHijriYear(selectedHijri.year - 1, today, lang),
      ...getIslamicEventsForHijriYear(selectedHijri.year, today, lang),
      ...getIslamicEventsForHijriYear(selectedHijri.year + 1, today, lang),
    ];
    return pool.filter(
      (ev) => toDateInputKey(ev.gregorianDate) === selectedDateKey
    );
  }, [selectedHijri.year, selectedDateKey, today, lang]);

  const upcomingEvent = useMemo(() => {
    const pool = [
      ...getIslamicEventsForHijriYear(currentHijri.year, today, lang),
      ...getIslamicEventsForHijriYear(currentHijri.year + 1, today, lang),
    ];
    return pool.find((ev) => ev.daysRemaining >= 0) ?? pool[0];
  }, [currentHijri.year, today, lang]);

  const events = useMemo(
    () =>
      eventYearMode === 'gregorian'
        ? getIslamicEventsForGregorianYear(selectedGregorianYear, today, lang)
        : getIslamicEventsForHijriYear(selectedHijriYear, today, lang),
    [eventYearMode, selectedGregorianYear, selectedHijriYear, today, lang]
  );

  const filteredEvents = useMemo(() => {
    const q = normalizeTurkish(eventSearch);
    return events.filter((ev) => {
      if (categoryFilter !== 'all' && ev.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return normalizeTurkish(
        `${ev.title} ${ev.hijriDateText} ${ev.description}`
      ).includes(q);
    });
  }, [events, categoryFilter, eventSearch]);

  const gregorianGridCells = useMemo(
    () =>
      buildGregorianHijriMonthGrid(
        calendarMonth.year,
        calendarMonth.month,
        today,
        lang
      ),
    [calendarMonth, today, lang]
  );

  const hijriGridData = useMemo(
    () =>
      buildHijriMonthGrid(
        hijriViewMonth.year,
        hijriViewMonth.month,
        today,
        lang
      ),
    [hijriViewMonth, today, lang]
  );

  const activeGridCells: MonthCalendarDay[] =
    gridMode === 'gregorian' ? gregorianGridCells : hijriGridData.cells;

  const gregorianMonthTitle = useMemo(() => {
    const d = new Date(calendarMonth.year, calendarMonth.month, 15);
    return new Intl.DateTimeFormat(bcp47, {
      month: 'long',
      year: 'numeric',
    }).format(d);
  }, [calendarMonth, bcp47]);

  const gregorianHijriSpan = useMemo(() => {
    if (gregorianGridCells.length === 0) return '';
    const firstInMonth =
      gregorianGridCells.find((c) => c.isCurrentMonth) ??
      gregorianGridCells[0];
    const lastInMonth =
      [...gregorianGridCells].reverse().find((c) => c.isCurrentMonth) ??
      gregorianGridCells[gregorianGridCells.length - 1];
    if (firstInMonth.hijri.monthName === lastInMonth.hijri.monthName) {
      return `${firstInMonth.hijri.monthName} ${firstInMonth.hijri.year}`;
    }
    return `${firstInMonth.hijri.monthName} – ${lastInMonth.hijri.monthName} ${lastInMonth.hijri.year}`;
  }, [gregorianGridCells]);

  const upcomingAyyamAlBid = useMemo(
    () => getUpcomingAyyamAlBid(today, 3, lang),
    [today, lang]
  );

  // Converter outputs
  const convGregorianDate = useMemo(
    () => fromDateInputKey(convGregorianStr),
    [convGregorianStr]
  );
  const convGregorianToHijri = useMemo(
    () => getHijriParts(convGregorianDate, lang),
    [convGregorianDate, lang]
  );
  const convGregorianSunnah = useMemo(
    () => getSunnahDayInfo(convGregorianDate, convGregorianToHijri, lang),
    [convGregorianDate, convGregorianToHijri, lang]
  );

  const convHijriToGregorian = useMemo(
    () => convertHijriToGregorian(convHijriYear, convHijriMonth, convHijriDay),
    [convHijriYear, convHijriMonth, convHijriDay]
  );
  const convHijriSunnah = useMemo(() => {
    if (!convHijriToGregorian) return null;
    return getSunnahDayInfo(
      convHijriToGregorian,
      getHijriParts(convHijriToGregorian, lang),
      lang
    );
  }, [convHijriToGregorian, lang]);

  const selectDateAndOpenGrid = (target: Date, preferredMode?: GridMode) => {
    const key = toDateInputKey(target);
    const h = getHijriParts(target, lang);
    setSelectedDateKey(key);
    setNoteInput(calendarNotes[key] ?? '');
    setCalendarMonth({ year: target.getFullYear(), month: target.getMonth() });
    setHijriViewMonth({ year: h.year, month: h.month });
    if (preferredMode) setGridMode(preferredMode);
    setActiveTab('grid');
  };

  const handleSelectCell = (cell: MonthCalendarDay) => {
    const key = toDateInputKey(cell.date);
    setSelectedDateKey(key);
    setNoteInput(calendarNotes[key] ?? '');
  };

  const handleSaveCalendarNote = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = noteInput.trim();
    setCalendarNotes((prev) => {
      const next = { ...prev };
      if (trimmed) {
        next[selectedDateKey] = trimmed;
      } else {
        delete next[selectedDateKey];
      }
      try {
        window.localStorage.setItem(
          'mihrab_calendar_notes',
          JSON.stringify(next)
        );
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const handleDeleteCalendarNote = (key: string) => {
    setCalendarNotes((prev) => {
      const next = { ...prev };
      delete next[key];
      try {
        window.localStorage.setItem(
          'mihrab_calendar_notes',
          JSON.stringify(next)
        );
      } catch {
        // Ignore storage errors
      }
      return next;
    });
    if (key === selectedDateKey) setNoteInput('');
  };

  const shiftActiveMonth = (delta: number) => {
    if (gridMode === 'gregorian') {
      setCalendarMonth((prev) => {
        const next = new Date(prev.year, prev.month + delta, 15);
        return { year: next.getFullYear(), month: next.getMonth() };
      });
    } else {
      setHijriViewMonth((prev) => {
        let m = prev.month + delta;
        let y = prev.year;
        while (m > 12) {
          m -= 12;
          y += 1;
        }
        while (m < 1) {
          m += 12;
          y -= 1;
        }
        return { year: y, month: m };
      });
    }
  };

  const activeEventsYearLabel =
    eventYearMode === 'gregorian'
      ? `${selectedGregorianYear}`
      : `${selectedHijriYear}`;

  const upcomingRamadanYear = useMemo(
    () => getUpcomingOrCurrentRamadanHijriYear(today),
    [today]
  );

  const selectedRamadanHijriYear = useMemo(() => {
    if (eventYearMode === 'hijri') return selectedHijriYear;
    const ramazanStart = events.find((e) =>
      e.id.startsWith('ramazan-baslangic-')
    );
    if (ramazanStart) {
      const parsed = Number(ramazanStart.id.replace('ramazan-baslangic-', ''));
      if (Number.isFinite(parsed) && parsed > 0) return parsed;
    }
    return upcomingRamadanYear;
  }, [eventYearMode, selectedHijriYear, events, upcomingRamadanYear]);

  const handleExportIcs = () => {
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//NamazVakitleriKuran//Hicri Dini Gunler Takvimi//TR',
      'CALSCALE:GREGORIAN',
      `X-WR-CALNAME:${dict.app.name} (${activeEventsYearLabel})`,
    ];

    for (const ev of events) {
      const y = ev.gregorianDate.getFullYear();
      const m = String(ev.gregorianDate.getMonth() + 1).padStart(2, '0');
      const d = String(ev.gregorianDate.getDate()).padStart(2, '0');
      const nextDay = new Date(
        y,
        ev.gregorianDate.getMonth(),
        ev.gregorianDate.getDate() + 1
      );
      const ny = nextDay.getFullYear();
      const nm = String(nextDay.getMonth() + 1).padStart(2, '0');
      const nd = String(nextDay.getDate()).padStart(2, '0');

      lines.push(
        'BEGIN:VEVENT',
        `UID:${ev.id}@mihrab.app`,
        `DTSTART;VALUE=DATE:${y}${m}${d}`,
        `DTEND;VALUE=DATE:${ny}${nm}${nd}`,
        `SUMMARY:${ev.title} (${ev.hijriDateText})`,
        `DESCRIPTION:${ev.description.replace(/\n/g, ' ')}`,
        'END:VEVENT'
      );
    }

    lines.push('END:VCALENDAR');
    const blob = new Blob([lines.join('\r\n')], {
      type: 'text/calendar;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const fileSlug =
      eventYearMode === 'gregorian'
        ? `${selectedGregorianYear}`
        : `hicri-${selectedHijriYear}`;
    link.download = `mihrab-dini-gunler-${fileSlug}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadRamadanPdf = async (targetYear: number) => {
    if (isExportingRamadanPdf) return;
    setIsExportingRamadanPdf(true);
    try {
      await downloadRamadanImsakiyePdf({
        hijriYear: targetYear,
        location,
        methodId,
        madhabId,
        temkinOffsets,
      });
    } finally {
      setIsExportingRamadanPdf(false);
    }
  };

  const currentHijriMonthMeta =
    HIJRI_MONTH_DETAILS.find((m) => m.month === currentHijri.month) ??
    HIJRI_MONTH_DETAILS[0];

  const activeMethodLabel =
    getCalculationMethods(lang).find((m) => m.id === methodId)?.label ??
    methodId;

  const localizedHijriMonths = useMemo(
    () =>
      Array.from({ length: 12 }, (_, idx) =>
        getLocalizedHijriMonthName(idx + 1, lang)
      ),
    [lang]
  );

  const notesCount = Object.keys(calendarNotes).length;

  return (
    <section className="space-y-6 pb-16">
      {/* Top Overview Hero: Today's Hijri Date, Lunar Phase & Next Kandil/Bayram */}
      <div className="theme-card rounded-2xl border border-border-subtle bg-surface p-6 sm:p-8 ">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-2.5">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-accent-text">
              <span>{dict.calendar.title}</span>
              <span aria-hidden="true">·</span>
              <span>
                {todaySunnah.lunarPhaseLabel} (
                <span dir="ltr">%{todaySunnah.lunarIlluminationPercent}</span>)
              </span>
            </div>

            <div className="flex flex-wrap items-baseline gap-3">
              <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink">
                {currentHijri.day} {currentHijri.monthName} {currentHijri.year}
              </h1>
              <span
                dir="rtl"
                lang="ar"
                className="font-arabic text-2xl text-accent-text"
              >
                {currentHijriMonthMeta.nameAr}
              </span>
            </div>

            <p className="text-sm text-ink-secondary">
              {dict.calendar.todayBtn}: {formatGregorianShort(today, lang)}
              {todaySunnah.highlights.length > 0 && (
                <>
                  <span aria-hidden="true"> · </span>
                  <span className="font-medium text-ink">
                    {todaySunnah.highlights[0]}
                  </span>
                </>
              )}
            </p>
            <p className="text-[11px] text-ink-muted">
              {dict.calendar.allYearsAuto}
            </p>
          </div>

          {upcomingEvent && (
            <div className="lg:col-span-5 rounded-xl border border-border-subtle bg-surface-alt p-4 sm:p-5 ">
              <div className="flex items-center justify-between text-xs text-ink-muted">
                <span>{dict.calendar.tabEvents}</span>
                <span>{upcomingEvent.categoryLabel}</span>
              </div>
              <div className="mt-1.5 font-display text-xl font-semibold text-ink">
                {upcomingEvent.title}
              </div>
              <div className="mt-1 text-xs text-ink-secondary">
                {upcomingEvent.gregorianFormatted} ·{' '}
                {upcomingEvent.hijriDateText}
              </div>
              <div className="mt-3 flex items-center justify-between gap-3">
                <span className="font-mono-tabular text-sm font-semibold text-accent-text">
                  {upcomingEvent.daysRemaining === 0
                    ? dict.calendar.todayEvent
                    : t('calendar.daysRemaining', {
                        days: upcomingEvent.daysRemaining,
                      })}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    selectDateAndOpenGrid(upcomingEvent.gregorianDate)
                  }
                  className="text-xs font-medium text-accent-text hover:underline "
                >
                  {dict.calendar.tabGrid}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Calendar Workspace Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label={dict.calendar.title}
          className="inline-flex flex-wrap rounded-lg bg-surface-muted p-1 "
        >
          {(
            [
              { id: 'grid', label: dict.calendar.tabGrid },
              { id: 'events', label: dict.calendar.tabEvents },
              { id: 'converter', label: dict.calendar.tabConverter },
              { id: 'months', label: dict.calendar.tabMonths },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[40px] rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                activeTab === tab.id
                  ? 'bg-surface-elevated text-ink shadow-xs '
                  : 'text-ink-secondary hover:text-ink '
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs text-ink-muted">
            {location.name}
            {notesCount > 0 ? ` · ${notesCount}` : ''}
          </span>
          <button
            type="button"
            onClick={() => handleDownloadRamadanPdf(upcomingRamadanYear)}
            disabled={isExportingRamadanPdf}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-xs font-medium text-on-accent hover:bg-accent-hover disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {isExportingRamadanPdf
                ? dict.imsakiye.exportingPdf
                : `${upcomingRamadanYear} ${dict.imsakiye.modeRamazan} (PDF)`}
            </span>
          </button>
        </div>
      </div>

      {/* TAB 1: Interactive Dual Calendar Grid + Selected Day Prayer/Sunnah/Note Inspector */}
      {activeTab === 'grid' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Calendar Grid Card */}
          <div className="lg:col-span-7 theme-card rounded-2xl border border-border-subtle bg-surface p-5 sm:p-6 ">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-divider pb-4 ">
              <div>
                <h2 className="font-display text-xl font-semibold text-ink">
                  {gridMode === 'gregorian'
                    ? gregorianMonthTitle
                    : `${getLocalizedHijriMonthName(
                        hijriViewMonth.month,
                        lang
                      )} ${hijriViewMonth.year}`}
                </h2>
                <p className="mt-0.5 text-xs text-ink-muted">
                  {gridMode === 'gregorian'
                    ? gregorianHijriSpan
                    : hijriGridData.gregorianSpan}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-lg bg-surface-muted p-1 ">
                  <button
                    type="button"
                    onClick={() => setGridMode('gregorian')}
                    className={`min-h-[34px] rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      gridMode === 'gregorian'
                        ? 'bg-surface-elevated text-ink shadow-xs '
                        : 'text-ink-secondary'
                    }`}
                  >
                    {dict.calendar.modeGregorian}
                  </button>
                  <button
                    type="button"
                    onClick={() => setGridMode('hijri')}
                    className={`min-h-[34px] rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      gridMode === 'hijri'
                        ? 'bg-surface-elevated text-ink shadow-xs '
                        : 'text-ink-secondary'
                    }`}
                  >
                    {dict.calendar.modeHijri}
                  </button>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => shiftActiveMonth(-1)}
                    aria-label="<"
                    className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border border-border-strong bg-surface-alt hover:border-accent-text "
                  >
                    <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
                  </button>
                  <button
                    type="button"
                    onClick={() => selectDateAndOpenGrid(today)}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-border-strong bg-surface-alt px-2.5 text-xs font-medium hover:border-accent-text whitespace-nowrap"
                  >
                    <Calendar className="h-3.5 w-3.5" />
                    <span>{dict.calendar.todayBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => shiftActiveMonth(1)}
                    aria-label=">"
                    className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border border-border-strong bg-surface-alt hover:border-accent-text "
                  >
                    <ChevronRight className="h-4 w-4 rtl:rotate-180" />
                  </button>
                </div>
              </div>
            </div>

            {gridMode === 'hijri' && (
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                <select
                  aria-label={dict.calendar.modeHijri}
                  value={hijriViewMonth.month}
                  onChange={(e) =>
                    setHijriViewMonth((prev) => ({
                      ...prev,
                      month: Number(e.target.value),
                    }))
                  }
                  className="min-h-[36px] rounded-lg border border-border-strong bg-surface-alt px-2.5 text-xs font-medium "
                >
                  {localizedHijriMonths.map((name, idx) => (
                    <option key={idx + 1} value={idx + 1}>
                      {idx + 1}. {name}
                    </option>
                  ))}
                </select>
                <select
                  aria-label={dict.imsakiye.hijriYearLabel}
                  value={hijriViewMonth.year}
                  onChange={(e) =>
                    setHijriViewMonth((prev) => ({
                      ...prev,
                      year: Number(e.target.value),
                    }))
                  }
                  className="min-h-[36px] rounded-lg border border-border-strong bg-surface-alt px-2.5 font-mono-tabular text-xs font-medium "
                >
                  {[
                    currentHijri.year - 1,
                    currentHijri.year,
                    currentHijri.year + 1,
                    currentHijri.year + 2,
                  ].map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="mt-4 grid grid-cols-7 gap-1.5 text-center text-xs font-medium text-ink-muted">
              {dict.calendar.weekdays.map((wd) => (
                <div key={wd} className="py-1.5">
                  {wd}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {activeGridCells.map((cell) => {
                const cellKey = toDateInputKey(cell.date);
                const isSelected = cellKey === selectedDateKey;
                const hasEvent = Boolean(cell.event);
                const hasNote = Boolean(calendarNotes[cellKey]);
                const primaryNumber =
                  gridMode === 'gregorian' ? cell.gregorianDay : cell.hijri.day;
                const secondaryNumber =
                  gridMode === 'gregorian' ? cell.hijri.day : cell.gregorianDay;

                return (
                  <button
                    key={cellKey}
                    type="button"
                    onClick={() => handleSelectCell(cell)}
                    className={`min-h-[68px] sm:min-h-[78px] rounded-xl border p-1.5 sm:p-2 flex flex-col justify-between text-start transition-colors ${
                      isSelected
                        ? 'border-accent-text ring-1 ring-accent-text bg-accent/12 '
                        : cell.isToday
                          ? 'border-accent-text/55 bg-accent/10 '
                          : hasEvent
                            ? 'border-gold/45 bg-gold-soft '
                            : 'border-divider bg-surface-alt hover:border-border-strong '
                    } ${!cell.isCurrentMonth ? 'opacity-40' : ''}`}
                  >
                    <div className="flex w-full items-start justify-between gap-1">
                      <span className="font-mono-tabular text-xs sm:text-sm font-semibold text-ink">
                        {primaryNumber}
                      </span>
                      <span className="font-mono-tabular text-[10px] sm:text-[11px] text-ink-muted">
                        {secondaryNumber}
                      </span>
                    </div>

                    <div className="mt-1 w-full">
                      {cell.event ? (
                        <div
                          title={cell.event.title}
                          className="text-[10px] font-medium leading-tight text-accent-text line-clamp-2"
                        >
                          {cell.event.title}
                        </div>
                      ) : cell.sunnah.isAyyamAlBid ? (
                        <div className="text-[9px] font-medium text-ink-muted truncate">
                          13–15
                        </div>
                      ) : hasNote ? (
                        <div className="text-[9px] font-medium text-accent-text truncate">
                          •
                        </div>
                      ) : (
                        <div className="text-[9px] text-ink-muted truncate">
                          {gridMode === 'gregorian' && cell.hijri.day === 1
                            ? cell.hijri.monthName
                            : gridMode === 'hijri' && cell.gregorianDay === 1
                              ? new Intl.DateTimeFormat(bcp47, {
                                  month: 'short',
                                }).format(cell.date)
                              : ''}
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Day Detail Inspector */}
          <div className="lg:col-span-5 theme-card rounded-2xl border border-border-subtle bg-surface p-5 sm:p-6 space-y-5">
            <div className="border-b border-divider pb-4 ">
              <div className="flex items-center justify-between gap-2 text-xs text-accent-text">
                <span>{dict.calendar.selectedDayInspector}</span>
                <span className="inline-flex items-center gap-1">
                  <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {selectedSunnah.lunarPhaseLabel} (
                    <span dir="ltr">
                      %{selectedSunnah.lunarIlluminationPercent}
                    </span>
                    )
                  </span>
                </span>
              </div>
              <h3 className="mt-1 font-display text-2xl font-semibold text-ink">
                {selectedHijri.day} {selectedHijri.monthName}{' '}
                {selectedHijri.year}
              </h3>
              <p className="mt-0.5 text-xs text-ink-secondary">
                {formatGregorianShort(selectedDate, lang)}
              </p>
            </div>

            {/* Special Events on Selected Day */}
            {selectedDayEvents.length > 0 && (
              <div className="space-y-2 border-b border-divider pb-4 ">
                {selectedDayEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="rounded-xl border border-gold/35 bg-gold-soft p-3.5 "
                  >
                    <div className="text-[11px] font-semibold text-gold-text ">
                      {ev.categoryLabel}
                    </div>
                    <div className="mt-0.5 text-sm font-semibold text-ink">
                      {ev.title}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                      {ev.description}
                    </p>
                    {ev.worshipGuide && (
                      <p className="mt-1.5 text-[11px] leading-relaxed text-ink-secondary">
                        <strong>{dict.calendar.worshipGuideLabel}:</strong>{' '}
                        {ev.worshipGuide}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Sunnah / Worship Highlights */}
            {selectedSunnah.highlights.length > 0 && (
              <div className="space-y-1.5 border-b border-divider pb-4 ">
                <ul className="space-y-1 text-xs text-ink-secondary ">
                  {selectedSunnah.highlights.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Selected Day Prayer Times */}
            <div className="space-y-2.5 border-b border-divider pb-4 ">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                  <Clock
                    className="h-3.5 w-3.5 text-accent-text"
                    aria-hidden="true"
                  />
                  <span>
                    {location.name} · {dict.calendar.prayerTimesForDay}
                  </span>
                </span>
                <span className="text-ink-muted truncate max-w-[140px]">
                  {activeMethodLabel}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {selectedDaySchedule.prayers.map((p) => (
                  <div
                    key={p.key}
                    className="rounded-lg border border-divider bg-surface-alt px-2.5 py-2 "
                  >
                    <div className="text-[11px] text-ink-muted truncate">
                      {p.label}
                    </div>
                    <div
                      dir="ltr"
                      className="mt-0.5 font-mono-tabular text-sm font-semibold text-ink"
                    >
                      {p.formattedTime}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-muted">
                <span>
                  {dict.prayer.sabah}:{' '}
                  <span dir="ltr">{selectedDaySchedule.extended.sabah}</span>
                </span>
                <span>
                  {dict.prayer.israk}:{' '}
                  <span dir="ltr">{selectedDaySchedule.extended.israk}</span>
                </span>
                <span>
                  {dict.prayer.tahajjud}:{' '}
                  <span dir="ltr">
                    {selectedDaySchedule.sunnah.lastThirdOfTheNight}
                  </span>
                </span>
              </div>

              <div className="rounded-lg border border-divider bg-surface-alt p-2.5 ">
                <div className="text-[11px] font-semibold text-gold-text">
                  {dict.prayer.kerahatCardTitle}
                </div>
                <div className="mt-1.5 grid grid-cols-3 gap-2 text-[11px]">
                  {selectedDaySchedule.kerahatWindows.map((w) => (
                    <div key={w.id}>
                      <div className="text-ink-muted truncate">
                        {w.id === 'israk'
                          ? dict.prayer.israkLabel
                          : w.id === 'istiva'
                            ? dict.prayer.istivaLabel
                            : dict.prayer.isfirarLabel}
                      </div>
                      <div
                        dir="ltr"
                        className="font-mono-tabular font-medium text-ink"
                      >
                        {w.startFormatted}–{w.endFormatted}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Personal Calendar Day Note */}
            <form onSubmit={handleSaveCalendarNote} className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="calendar-day-note"
                  className="inline-flex items-center gap-1.5 font-semibold text-ink"
                >
                  <StickyNote
                    className="h-3.5 w-3.5 text-accent-text"
                    aria-hidden="true"
                  />
                  <span>{dict.calendar.personalNote}</span>
                </label>
                {calendarNotes[selectedDateKey] && (
                  <button
                    type="button"
                    onClick={() => handleDeleteCalendarNote(selectedDateKey)}
                    className="inline-flex items-center gap-1 text-[11px] text-danger hover:underline "
                  >
                    <Trash2 className="h-3 w-3" />
                    <span>{dict.calendar.deleteNote}</span>
                  </button>
                )}
              </div>
              <div className="flex gap-2">
                <input
                  id="calendar-day-note"
                  type="text"
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder={dict.calendar.notePlaceholder}
                  className="flex-1 min-h-[40px] rounded-xl border border-border-strong bg-surface-alt px-3 text-xs text-ink placeholder:text-ink-muted focus:border-accent-text focus:outline-none "
                />
                <button
                  type="submit"
                  className="min-h-[40px] rounded-xl bg-accent px-3.5 text-xs font-medium text-on-accent hover:bg-accent-hover whitespace-nowrap"
                >
                  {dict.calendar.saveNote}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TAB 2: Full Special Islamic Days Directory + .ICS Export */}
      {activeTab === 'events' && (
        <div className="theme-card rounded-2xl border border-border-subtle bg-surface p-6 sm:p-8 ">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-divider pb-5 ">
            <div className="flex flex-wrap items-center gap-1 rounded-lg bg-surface-muted p-1 ">
              {(
                [
                  { id: 'all', label: dict.designModal.filterAll },
                  { id: 'kandil', label: dict.calendar.categories.kandil },
                  { id: 'bayram', label: dict.calendar.categories.bayram },
                  { id: 'hicri', label: dict.calendar.categories.hicri },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategoryFilter(tab.id)}
                  className={`min-h-[36px] rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    categoryFilter === tab.id
                      ? 'bg-surface-elevated text-ink shadow-xs '
                      : 'text-ink-secondary hover:text-ink '
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={eventSearch}
                  onChange={(e) => setEventSearch(e.target.value)}
                  placeholder="..."
                  className="w-44 min-h-[36px] rounded-lg border border-border-strong bg-surface-alt ps-8 pe-3 text-xs focus:border-accent-text focus:outline-none "
                />
              </div>

              <div className="inline-flex rounded-lg bg-surface-muted p-1">
                <button
                  type="button"
                  onClick={() => setEventYearMode('gregorian')}
                  className={`min-h-[34px] rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    eventYearMode === 'gregorian'
                      ? 'bg-surface-elevated text-ink shadow-xs '
                      : 'text-ink-secondary hover:text-ink '
                  }`}
                >
                  {dict.calendar.modeGregorian}
                </button>
                <button
                  type="button"
                  onClick={() => setEventYearMode('hijri')}
                  className={`min-h-[34px] rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    eventYearMode === 'hijri'
                      ? 'bg-surface-elevated text-ink shadow-xs '
                      : 'text-ink-secondary hover:text-ink '
                  }`}
                >
                  {dict.calendar.modeHijri}
                </button>
              </div>

              <div className="inline-flex rounded-lg bg-surface-muted p-1 ">
                {(eventYearMode === 'gregorian'
                  ? [
                      today.getFullYear() - 1,
                      today.getFullYear(),
                      today.getFullYear() + 1,
                      today.getFullYear() + 2,
                    ]
                  : [
                      currentHijri.year - 1,
                      currentHijri.year,
                      currentHijri.year + 1,
                      currentHijri.year + 2,
                    ]
                ).map((yr) => {
                  const isActive =
                    eventYearMode === 'gregorian'
                      ? selectedGregorianYear === yr
                      : selectedHijriYear === yr;
                  return (
                    <button
                      key={yr}
                      type="button"
                      onClick={() =>
                        eventYearMode === 'gregorian'
                          ? setSelectedGregorianYear(yr)
                          : setSelectedHijriYear(yr)
                      }
                      className={`min-h-[34px] rounded-md px-2.5 py-1 font-mono-tabular text-xs font-medium transition-colors ${
                        isActive
                          ? 'bg-surface-elevated text-ink shadow-xs '
                          : 'text-ink-secondary hover:text-ink '
                      }`}
                    >
                      {yr}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => handleDownloadRamadanPdf(selectedRamadanHijriYear)}
                disabled={isExportingRamadanPdf}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-accent px-3 text-xs font-medium text-on-accent hover:bg-accent-hover disabled:opacity-60 whitespace-nowrap"
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {isExportingRamadanPdf
                    ? dict.imsakiye.exportingPdf
                    : `${selectedRamadanHijriYear} ${dict.imsakiye.modeRamazan} (PDF)`}
                </span>
              </button>

              <button
                type="button"
                onClick={handleExportIcs}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-border-strong bg-surface-alt px-3 text-xs font-medium text-ink hover:border-accent-text whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5 text-accent-text" />
                <span>.ICS</span>
              </button>
            </div>
          </div>

          <div className="mt-4 divide-y divide-divider">
            {filteredEvents.map((ev) => {
              const isToday = ev.daysRemaining === 0;
              const isPast = ev.daysRemaining < 0;

              return (
                <div
                  key={ev.id}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-4 ${
                    isPast ? 'opacity-65' : ''
                  }`}
                >
                  <div className="space-y-1 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                      <span
                        className={
                          ev.category === 'kandil'
                            ? 'font-semibold text-gold'
                            : ev.category === 'bayram'
                              ? 'font-semibold text-accent-text'
                              : 'font-medium text-ink-secondary'
                        }
                      >
                        {ev.categoryLabel}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{ev.hijriDateText}</span>
                    </div>
                    <h3 className="text-base font-semibold text-ink">
                      {ev.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-ink-secondary">
                      {ev.description}
                    </p>
                    {ev.worshipGuide && (
                      <p className="text-[11px] leading-relaxed text-ink-secondary">
                        <span className="font-semibold text-accent-text">
                          {dict.calendar.worshipGuideLabel}:
                        </span>{' '}
                        {ev.worshipGuide}
                      </p>
                    )}
                  </div>

                  <div className="sm:text-end shrink-0 space-y-1.5">
                    <div className="text-sm font-medium text-ink">
                      {ev.gregorianFormatted}
                    </div>
                    <div
                      className={`font-mono-tabular text-xs font-semibold ${
                        isPast
                          ? 'text-ink-muted'
                          : 'text-accent-text'
                      }`}
                    >
                      {isToday
                        ? dict.calendar.todayEvent
                        : isPast
                          ? t('calendar.passedEvent', {
                              days: Math.abs(ev.daysRemaining),
                            })
                          : t('calendar.daysRemaining', {
                              days: ev.daysRemaining,
                            })}
                    </div>
                    <button
                      type="button"
                      onClick={() => selectDateAndOpenGrid(ev.gregorianDate)}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-accent-text hover:underline "
                    >
                      <CalendarPlus className="h-3 w-3" />
                      <span>{dict.calendar.tabGrid}</span>
                    </button>
                  </div>
                </div>
              );
            })}

            {filteredEvents.length === 0 && (
              <div className="py-10 text-center text-xs text-ink-muted">
                {dict.history.empty}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: Two-Way Gregorian <-> Hijri Date Converter */}
      {activeTab === 'converter' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Gregorian -> Hijri */}
          <div className="theme-card rounded-2xl border border-border-subtle bg-surface p-6 sm:p-7 space-y-5">
            <div className="flex items-center justify-between border-b border-divider pb-4 ">
              <div>
                <h2 className="font-display text-xl font-semibold text-ink">
                  {dict.calendar.gregToHijri}
                </h2>
                <p className="mt-0.5 text-xs text-ink-muted">
                  {dict.calendar.converterTitle}
                </p>
              </div>
              <ArrowLeftRight
                className="h-4 w-4 text-accent-text"
                aria-hidden="true"
              />
            </div>

            <div>
              <label
                htmlFor="conv-greg-input"
                className="block text-xs font-medium text-ink-secondary mb-1.5"
              >
                {dict.imsakiye.colDate}
              </label>
              <input
                id="conv-greg-input"
                type="date"
                dir="ltr"
                value={convGregorianStr}
                onChange={(e) => setConvGregorianStr(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-border-strong bg-surface-alt px-3.5 text-sm font-medium text-ink focus:border-accent-text focus:outline-none "
              />
            </div>

            <div className="rounded-xl border border-border-subtle bg-surface-alt p-5 space-y-2">
              <div className="text-xs text-ink-muted">
                {dict.imsakiye.colHijri}
              </div>
              <div className="font-display text-2xl font-semibold text-accent-text">
                {convGregorianToHijri.day} {convGregorianToHijri.monthName}{' '}
                {convGregorianToHijri.year}
              </div>
              <div className="text-xs text-ink-secondary">
                {formatGregorianShort(convGregorianDate, lang)} ·{' '}
                {convGregorianSunnah.lunarPhaseLabel}
              </div>
              {convGregorianSunnah.highlights.length > 0 && (
                <div className="pt-1 text-xs font-medium text-ink">
                  {convGregorianSunnah.highlights.join(' · ')}
                </div>
              )}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => selectDateAndOpenGrid(convGregorianDate)}
                  className="min-h-[38px] rounded-lg bg-accent px-4 text-xs font-medium text-on-accent hover:bg-accent-hover "
                >
                  {dict.calendar.tabGrid}
                </button>
              </div>
            </div>
          </div>

          {/* Hijri -> Gregorian */}
          <div className="theme-card rounded-2xl border border-border-subtle bg-surface p-6 sm:p-7 space-y-5">
            <div className="flex items-center justify-between border-b border-divider pb-4 ">
              <div>
                <h2 className="font-display text-xl font-semibold text-ink">
                  {dict.calendar.hijriToGreg}
                </h2>
                <p className="mt-0.5 text-xs text-ink-muted">
                  {dict.calendar.converterTitle}
                </p>
              </div>
              <ArrowLeftRight
                className="h-4 w-4 text-accent-text"
                aria-hidden="true"
              />
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label
                  htmlFor="conv-h-day"
                  className="block text-xs font-medium text-ink-secondary mb-1.5"
                >
                  #
                </label>
                <select
                  id="conv-h-day"
                  value={convHijriDay}
                  onChange={(e) => setConvHijriDay(Number(e.target.value))}
                  className="w-full min-h-[44px] rounded-xl border border-border-strong bg-surface-alt px-3 font-mono-tabular text-sm "
                >
                  {Array.from({ length: 30 }, (_, idx) => idx + 1).map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="conv-h-month"
                  className="block text-xs font-medium text-ink-secondary mb-1.5"
                >
                  {dict.calendar.modeHijri}
                </label>
                <select
                  id="conv-h-month"
                  value={convHijriMonth}
                  onChange={(e) => setConvHijriMonth(Number(e.target.value))}
                  className="w-full min-h-[44px] rounded-xl border border-border-strong bg-surface-alt px-3 text-sm "
                >
                  {localizedHijriMonths.map((mName, idx) => (
                    <option key={idx + 1} value={idx + 1}>
                      {idx + 1}. {mName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="conv-h-year"
                  className="block text-xs font-medium text-ink-secondary mb-1.5"
                >
                  {dict.imsakiye.hijriYearLabel}
                </label>
                <input
                  id="conv-h-year"
                  type="number"
                  dir="ltr"
                  min={1350}
                  max={1500}
                  value={convHijriYear}
                  onChange={(e) =>
                    setConvHijriYear(
                      Math.max(
                        1350,
                        Math.min(1500, Number(e.target.value) || 1448)
                      )
                    )
                  }
                  className="w-full min-h-[44px] rounded-xl border border-border-strong bg-surface-alt px-3 font-mono-tabular text-sm "
                />
              </div>
            </div>

            <div className="rounded-xl border border-border-subtle bg-surface-alt p-5 space-y-2">
              <div className="text-xs text-ink-muted">
                {dict.imsakiye.colDate}
              </div>
              {convHijriToGregorian ? (
                <>
                  <div className="font-display text-2xl font-semibold text-accent-text">
                    {formatGregorianShort(convHijriToGregorian, lang)}
                  </div>
                  {convHijriSunnah && (
                    <div className="text-xs text-ink-secondary">
                      {convHijriSunnah.lunarPhaseLabel}
                      {convHijriSunnah.highlights.length > 0
                        ? ` · ${convHijriSunnah.highlights.join(' · ')}`
                        : ''}
                    </div>
                  )}
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() =>
                        selectDateAndOpenGrid(convHijriToGregorian, 'hijri')
                      }
                      className="min-h-[38px] rounded-lg bg-accent px-4 text-xs font-medium text-on-accent hover:bg-accent-hover "
                    >
                      {dict.calendar.tabGrid}
                    </button>
                  </div>
                </>
              ) : (
                <p className="text-xs text-ink-muted">1350–1500</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: 12 Hijri Months Encyclopedia + Sunnah Fasting Guide */}
      {activeTab === 'months' && (
        <div className="space-y-6">
          {/* Upcoming Eyyam-ı Biyz & Fasting Calendar Card */}
          <div className="theme-card rounded-2xl border border-border-subtle bg-surface p-6 sm:p-8 space-y-5">
            <div className="border-b border-divider pb-4 ">
              <h2 className="font-display text-xl font-semibold text-ink">
                {dict.calendar.upcomingAyyam}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {upcomingAyyamAlBid.map((grp) => (
                <div
                  key={`${grp.hijriYear}-${grp.hijriMonthNameTr}`}
                  className="rounded-xl border border-divider bg-surface-alt p-4 space-y-2.5"
                >
                  <div className="text-sm font-semibold text-ink">
                    {grp.hijriMonthNameTr} {grp.hijriYear}
                  </div>
                  <div className="divide-y divide-divider">
                    {grp.days.map((d) => (
                      <button
                        key={d.hijriDay}
                        type="button"
                        onClick={() => selectDateAndOpenGrid(d.date)}
                        className="flex w-full items-center justify-between py-2 text-start text-xs hover:text-accent-text"
                      >
                        <span className="font-mono-tabular font-semibold">
                          {d.hijriDay} {grp.hijriMonthNameTr}
                        </span>
                        <span className="text-ink-secondary">
                          {d.formatted}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 12 Hijri Months Guide */}
          <div className="theme-card rounded-2xl border border-border-subtle bg-surface p-6 sm:p-8 ">
            <div className="border-b border-divider pb-4 ">
              <h2 className="font-display text-xl font-semibold text-ink">
                {dict.calendar.tabMonths}
              </h2>
              <p className="mt-1 text-xs text-ink-secondary">
                {dict.calendar.subtitle}
              </p>
            </div>

            <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
              {HIJRI_MONTH_DETAILS.map((m) => {
                const isCurrentMonth = m.month === currentHijri.month;
                const localizedMonth = getLocalizedHijriMonthName(
                  m.month,
                  lang
                );
                return (
                  <div
                    key={m.month}
                    className={`rounded-xl border p-5 flex flex-col justify-between gap-3 ${
                      isCurrentMonth
                        ? 'border-accent-text/50 bg-accent/8 '
                        : 'border-divider bg-surface-alt '
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-[11px] font-medium text-accent-text">
                            #{m.month}
                            {m.badge && lang === 'tr' ? ` · ${m.badge}` : ''}
                            {isCurrentMonth ? ` · ${dict.calendar.todayBtn}` : ''}
                          </div>
                          <h3 className="mt-0.5 font-display text-lg font-semibold text-ink">
                            {localizedMonth}
                          </h3>
                        </div>
                        <span
                          dir="rtl"
                          lang="ar"
                          className="font-arabic text-2xl text-accent-text"
                        >
                          {m.nameAr}
                        </span>
                      </div>

                      {lang === 'tr' && (
                        <>
                          <p className="text-xs leading-relaxed text-ink-secondary">
                            {m.summary}
                          </p>
                          <p className="text-[11px] leading-relaxed text-ink-secondary">
                            <strong>{dict.calendar.worshipGuideLabel}:</strong>{' '}
                            {m.sunnahNotes}
                          </p>
                        </>
                      )}
                    </div>

                    <div>
                      <button
                        type="button"
                        onClick={() => {
                          const targetYear =
                            m.month < currentHijri.month
                              ? currentHijri.year + 1
                              : currentHijri.year;
                          setHijriViewMonth({
                            year: targetYear,
                            month: m.month,
                          });
                          setGridMode('hijri');
                          const firstDay = convertHijriToGregorian(
                            targetYear,
                            m.month,
                            1
                          );
                          if (firstDay) {
                            const key = toDateInputKey(firstDay);
                            setSelectedDateKey(key);
                            setNoteInput(calendarNotes[key] ?? '');
                          }
                          setActiveTab('grid');
                        }}
                        className="text-xs font-medium text-accent-text hover:underline "
                      >
                        {localizedMonth} · {dict.calendar.tabGrid}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

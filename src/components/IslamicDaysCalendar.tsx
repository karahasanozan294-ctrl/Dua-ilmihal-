import { FormEvent, useMemo, useState } from 'react';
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
import { TURKEY_PROVINCES } from '../data/cities';
import {
  buildGregorianHijriMonthGrid,
  buildHijriMonthGrid,
  convertHijriToGregorian,
  formatGregorianShort,
  getHijriParts,
  getIslamicEventsForHijriYear,
  getSunnahDayInfo,
  getUpcomingAyyamAlBid,
  getUpcomingOrCurrentRamadanHijriYear,
  HIJRI_MONTH_DETAILS,
  HIJRI_MONTH_NAMES_TR,
  IslamicEventCategory,
  MonthCalendarDay,
} from '../data/islamicCalendar';
import { normalizeTurkish } from '../data/cities';
import {
  CalculationMethodId,
  LocationInfo,
  MadhabId,
  TemkinOffsets,
} from '../types/prayer';
import { downloadRamadanImsakiyePdf } from '../utils/imsakiyePdf';
import { calculateDailySchedule } from '../utils/prayerCalculator';

const WEEKDAYS_TR = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

type CalendarSectionTab = 'grid' | 'events' | 'converter' | 'months';
type GridMode = 'gregorian' | 'hijri';

interface IslamicDaysCalendarProps {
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
  location = TURKEY_PROVINCES[0],
  methodId = 'Turkey',
  madhabId = 'Shafi',
  temkinOffsets,
}: IslamicDaysCalendarProps) {
  const today = useMemo(() => {
    const n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), n.getDate(), 12, 0, 0);
  }, []);
  const currentHijri = useMemo(() => getHijriParts(today), [today]);
  const todaySunnah = useMemo(
    () => getSunnahDayInfo(today, currentHijri),
    [today, currentHijri]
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

  const selectedDate = useMemo(
    () => fromDateInputKey(selectedDateKey),
    [selectedDateKey]
  );
  const selectedHijri = useMemo(
    () => getHijriParts(selectedDate),
    [selectedDate]
  );
  const selectedSunnah = useMemo(
    () => getSunnahDayInfo(selectedDate, selectedHijri),
    [selectedDate, selectedHijri]
  );

  // Prayer times for selected calendar day
  const selectedDaySchedule = useMemo(
    () =>
      calculateDailySchedule(
        location,
        selectedDate,
        methodId,
        madhabId,
        temkinOffsets
      ),
    [location, selectedDate, methodId, madhabId, temkinOffsets]
  );

  const selectedDayEvents = useMemo(() => {
    const pool = [
      ...getIslamicEventsForHijriYear(selectedHijri.year - 1, today),
      ...getIslamicEventsForHijriYear(selectedHijri.year, today),
      ...getIslamicEventsForHijriYear(selectedHijri.year + 1, today),
    ];
    return pool.filter(
      (ev) => toDateInputKey(ev.gregorianDate) === selectedDateKey
    );
  }, [selectedHijri.year, selectedDateKey, today]);

  const upcomingEvent = useMemo(() => {
    const pool = [
      ...getIslamicEventsForHijriYear(currentHijri.year, today),
      ...getIslamicEventsForHijriYear(currentHijri.year + 1, today),
    ];
    return pool.find((ev) => ev.daysRemaining >= 0) ?? pool[0];
  }, [currentHijri.year, today]);

  const events = useMemo(
    () => getIslamicEventsForHijriYear(selectedHijriYear, today),
    [selectedHijriYear, today]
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
        today
      ),
    [calendarMonth, today]
  );

  const hijriGridData = useMemo(
    () =>
      buildHijriMonthGrid(hijriViewMonth.year, hijriViewMonth.month, today),
    [hijriViewMonth, today]
  );

  const activeGridCells: MonthCalendarDay[] =
    gridMode === 'gregorian' ? gregorianGridCells : hijriGridData.cells;

  const gregorianMonthTitle = useMemo(() => {
    const d = new Date(calendarMonth.year, calendarMonth.month, 15);
    return new Intl.DateTimeFormat('tr-TR', {
      month: 'long',
      year: 'numeric',
    }).format(d);
  }, [calendarMonth]);

  const gregorianHijriSpan = useMemo(() => {
    if (gregorianGridCells.length === 0) return '';
    const firstInMonth =
      gregorianGridCells.find((c) => c.isCurrentMonth) ??
      gregorianGridCells[0];
    const lastInMonth =
      [...gregorianGridCells].reverse().find((c) => c.isCurrentMonth) ??
      gregorianGridCells[gregorianGridCells.length - 1];
    if (firstInMonth.hijri.monthNameTr === lastInMonth.hijri.monthNameTr) {
      return `${firstInMonth.hijri.monthNameTr} ${firstInMonth.hijri.year}`;
    }
    return `${firstInMonth.hijri.monthNameTr} – ${lastInMonth.hijri.monthNameTr} ${lastInMonth.hijri.year}`;
  }, [gregorianGridCells]);

  const upcomingAyyamAlBid = useMemo(
    () => getUpcomingAyyamAlBid(today, 3),
    [today]
  );

  // Converter outputs
  const convGregorianDate = useMemo(
    () => fromDateInputKey(convGregorianStr),
    [convGregorianStr]
  );
  const convGregorianToHijri = useMemo(
    () => getHijriParts(convGregorianDate),
    [convGregorianDate]
  );
  const convGregorianSunnah = useMemo(
    () => getSunnahDayInfo(convGregorianDate, convGregorianToHijri),
    [convGregorianDate, convGregorianToHijri]
  );

  const convHijriToGregorian = useMemo(
    () => convertHijriToGregorian(convHijriYear, convHijriMonth, convHijriDay),
    [convHijriYear, convHijriMonth, convHijriDay]
  );
  const convHijriSunnah = useMemo(() => {
    if (!convHijriToGregorian) return null;
    return getSunnahDayInfo(convHijriToGregorian);
  }, [convHijriToGregorian]);

  const selectDateAndOpenGrid = (target: Date, preferredMode?: GridMode) => {
    const key = toDateInputKey(target);
    const h = getHijriParts(target);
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

  const handleExportIcs = () => {
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//NamazVakitleriKuran//Hicri Dini Gunler Takvimi//TR',
      'CALSCALE:GREGORIAN',
      `X-WR-CALNAME:Namaz Vakitleri Ve Kuran'ı Kerim · Dini Günler (${selectedHijriYear})`,
    ];

    for (const ev of events) {
      const y = ev.gregorianDate.getFullYear();
      const m = String(ev.gregorianDate.getMonth() + 1).padStart(2, '0');
      const d = String(ev.gregorianDate.getDate()).padStart(2, '0');
      const nextDay = new Date(y, ev.gregorianDate.getMonth(), ev.gregorianDate.getDate() + 1);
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
    link.download = `mihrab-dini-gunler-${selectedHijriYear}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const upcomingRamadanYear = useMemo(
    () => getUpcomingOrCurrentRamadanHijriYear(today),
    [today]
  );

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

  const notesCount = Object.keys(calendarNotes).length;

  return (
    <section className="space-y-6 pb-16">
      {/* Top Overview Hero: Today's Hijri Date, Lunar Phase & Next Kandil/Bayram */}
      <div className="rounded-2xl border border-[#E5E0D5] bg-[#FFFFFF] p-6 sm:p-8 dark:border-[#1E2936] dark:bg-[#121A24]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-2.5">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#0F6E56] dark:text-[#34D399]">
              <span>Hicri & Miladi Takvim</span>
              {currentHijriMonthMeta.badge && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{currentHijriMonthMeta.badge}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>
                {todaySunnah.lunarPhaseLabel} (%
                {todaySunnah.lunarIlluminationPercent})
              </span>
            </div>

            <div className="flex flex-wrap items-baseline gap-3">
              <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#171A19] dark:text-[#EDF2F0]">
                {currentHijri.day} {currentHijri.monthNameTr}{' '}
                {currentHijri.year}
              </h1>
              <span
                dir="rtl"
                lang="ar"
                className="font-arabic text-2xl text-[#0F6E56] dark:text-[#34D399]"
              >
                {currentHijriMonthMeta.nameAr}
              </span>
            </div>

            <p className="text-sm text-[#575C59] dark:text-[#9CA7B0]">
              Bugün: {formatGregorianShort(today)}
              {todaySunnah.highlights.length > 0 && (
                <>
                  <span aria-hidden="true"> · </span>
                  <span className="font-medium text-[#171A19] dark:text-[#EDF2F0]">
                    {todaySunnah.highlights[0]}
                  </span>
                </>
              )}
            </p>
          </div>

          {upcomingEvent && (
            <div className="lg:col-span-5 rounded-xl border border-[#E5E0D5] bg-[#FAF9F6] p-4 sm:p-5 dark:border-[#1E2936] dark:bg-[#0D141C]">
              <div className="flex items-center justify-between text-xs text-[#666C68] dark:text-[#8E9BA4]">
                <span>Yaklaşan Mübarek Gün</span>
                <span>{upcomingEvent.categoryLabel}</span>
              </div>
              <div className="mt-1.5 font-display text-xl font-semibold text-[#171A19] dark:text-[#EDF2F0]">
                {upcomingEvent.title}
              </div>
              <div className="mt-1 text-xs text-[#575C59] dark:text-[#9CA7B0]">
                {upcomingEvent.gregorianFormatted} ·{' '}
                {upcomingEvent.hijriDateText}
              </div>
              <div className="mt-3 flex items-center justify-between gap-3">
                <span className="font-mono-tabular text-sm font-semibold text-[#0F6E56] dark:text-[#34D399]">
                  {upcomingEvent.daysRemaining === 0
                    ? 'Bugün'
                    : `${upcomingEvent.daysRemaining} gün kaldı`}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    selectDateAndOpenGrid(upcomingEvent.gregorianDate)
                  }
                  className="text-xs font-medium text-[#0F6E56] hover:underline dark:text-[#34D399]"
                >
                  Takvimde Göster →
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
          aria-label="Takvim bölümleri"
          className="inline-flex flex-wrap rounded-lg bg-[#EAE5DA] p-1 dark:bg-[#16202C]"
        >
          {(
            [
              { id: 'grid', label: 'Aylık Takvim' },
              { id: 'events', label: 'Kandiller & Bayramlar' },
              { id: 'converter', label: 'Tarih Çevirici' },
              { id: 'months', label: '12 Hicri Ay & Oruç' },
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
                  ? 'bg-white text-[#171A19] shadow-xs dark:bg-[#233142] dark:text-[#EDF2F0]'
                  : 'text-[#575C59] hover:text-[#171A19] dark:text-[#9CA7B0]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs text-[#666C68] dark:text-[#8E9BA4]">
            Vakitler: {location.name}
            {notesCount > 0 ? ` · ${notesCount} not` : ''}
          </span>
          <button
            type="button"
            onClick={() => handleDownloadRamadanPdf(upcomingRamadanYear)}
            disabled={isExportingRamadanPdf}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#0F6E56] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#0B5744] disabled:opacity-60 dark:bg-[#10B981] dark:text-[#07130E] dark:hover:bg-[#34D399] whitespace-nowrap shrink-0"
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {isExportingRamadanPdf
                ? 'PDF Hazırlanıyor...'
                : `${upcomingRamadanYear} Ramazan İmsakiyesi (PDF)`}
            </span>
          </button>
        </div>
      </div>

      {/* TAB 1: Interactive Dual Calendar Grid + Selected Day Prayer/Sunnah/Note Inspector */}
      {activeTab === 'grid' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Calendar Grid Card */}
          <div className="lg:col-span-7 rounded-2xl border border-[#E5E0D5] bg-[#FFFFFF] p-5 sm:p-6 dark:border-[#1E2936] dark:bg-[#121A24]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EEEAE0] pb-4 dark:border-[#1E2936]">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#171A19] dark:text-[#EDF2F0]">
                  {gridMode === 'gregorian'
                    ? gregorianMonthTitle
                    : `${
                        HIJRI_MONTH_NAMES_TR[hijriViewMonth.month - 1]
                      } ${hijriViewMonth.year}`}
                </h2>
                <p className="mt-0.5 text-xs text-[#666C68] dark:text-[#8E9BA4]">
                  {gridMode === 'gregorian'
                    ? gregorianHijriSpan
                    : hijriGridData.gregorianSpan}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-lg bg-[#F1EEE7] p-1 dark:bg-[#18222E]">
                  <button
                    type="button"
                    onClick={() => setGridMode('gregorian')}
                    className={`min-h-[34px] rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      gridMode === 'gregorian'
                        ? 'bg-white text-[#171A19] shadow-xs dark:bg-[#233142] dark:text-[#EDF2F0]'
                        : 'text-[#575C59] dark:text-[#9CA7B0]'
                    }`}
                  >
                    Miladi Ay
                  </button>
                  <button
                    type="button"
                    onClick={() => setGridMode('hijri')}
                    className={`min-h-[34px] rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      gridMode === 'hijri'
                        ? 'bg-white text-[#171A19] shadow-xs dark:bg-[#233142] dark:text-[#EDF2F0]'
                        : 'text-[#575C59] dark:text-[#9CA7B0]'
                    }`}
                  >
                    Hicri Ay
                  </button>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => shiftActiveMonth(-1)}
                    aria-label="Önceki ay"
                    className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border border-[#DDD7C9] bg-[#FAF9F6] hover:border-[#0F6E56] dark:border-[#243242] dark:bg-[#0D141C]"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => selectDateAndOpenGrid(today)}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[#DDD7C9] bg-[#FAF9F6] px-2.5 text-xs font-medium hover:border-[#0F6E56] dark:border-[#243242] dark:bg-[#0D141C] whitespace-nowrap"
                  >
                    <Calendar className="h-3.5 w-3.5" />
                    <span>Bugün</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => shiftActiveMonth(1)}
                    aria-label="Sonraki ay"
                    className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border border-[#DDD7C9] bg-[#FAF9F6] hover:border-[#0F6E56] dark:border-[#243242] dark:bg-[#0D141C]"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {gridMode === 'hijri' && (
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                <span className="text-[#666C68] dark:text-[#8E9BA4]">
                  Hızlı Ay Seç:
                </span>
                <select
                  aria-label="Hicri ay seçin"
                  value={hijriViewMonth.month}
                  onChange={(e) =>
                    setHijriViewMonth((prev) => ({
                      ...prev,
                      month: Number(e.target.value),
                    }))
                  }
                  className="min-h-[36px] rounded-lg border border-[#DDD7C9] bg-[#FAF9F6] px-2.5 text-xs font-medium dark:border-[#243242] dark:bg-[#0D141C]"
                >
                  {HIJRI_MONTH_NAMES_TR.map((name, idx) => (
                    <option key={name} value={idx + 1}>
                      {idx + 1}. {name}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Hicri yıl seçin"
                  value={hijriViewMonth.year}
                  onChange={(e) =>
                    setHijriViewMonth((prev) => ({
                      ...prev,
                      year: Number(e.target.value),
                    }))
                  }
                  className="min-h-[36px] rounded-lg border border-[#DDD7C9] bg-[#FAF9F6] px-2.5 font-mono-tabular text-xs font-medium dark:border-[#243242] dark:bg-[#0D141C]"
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

            <div className="mt-4 grid grid-cols-7 gap-1.5 text-center text-xs font-medium text-[#666C68] dark:text-[#8E9BA4]">
              {WEEKDAYS_TR.map((wd) => (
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
                    className={`min-h-[68px] sm:min-h-[78px] rounded-xl border p-1.5 sm:p-2 flex flex-col justify-between text-left transition-colors ${
                      isSelected
                        ? 'border-[#0F6E56] ring-1 ring-[#0F6E56] bg-[#0F6E56]/10 dark:border-[#34D399] dark:ring-[#34D399] dark:bg-[#10B981]/14'
                        : cell.isToday
                          ? 'border-[#0F6E56]/60 bg-[#0F6E56]/6 dark:border-[#34D399]/50 dark:bg-[#10B981]/8'
                          : hasEvent
                            ? 'border-[#B4832C]/45 bg-[#B4832C]/6 dark:border-[#D4A853]/40 dark:bg-[#D4A853]/8'
                            : 'border-[#EEEAE0] bg-[#FAF9F6] hover:border-[#C5BEB0] dark:border-[#1A2532] dark:bg-[#0D141C] dark:hover:border-[#2B3B4E]'
                    } ${!cell.isCurrentMonth ? 'opacity-40' : ''}`}
                  >
                    <div className="flex w-full items-start justify-between gap-1">
                      <span className="font-mono-tabular text-xs sm:text-sm font-semibold text-[#171A19] dark:text-[#EDF2F0]">
                        {primaryNumber}
                      </span>
                      <span className="font-mono-tabular text-[10px] sm:text-[11px] text-[#666C68] dark:text-[#8E9BA4]">
                        {secondaryNumber}
                      </span>
                    </div>

                    <div className="mt-1 w-full">
                      {cell.event ? (
                        <div
                          title={cell.event.title}
                          className="text-[10px] font-medium leading-tight text-[#0F6E56] dark:text-[#34D399] line-clamp-2"
                        >
                          {cell.event.title}
                        </div>
                      ) : cell.sunnah.isAyyamAlBid ? (
                        <div className="text-[9px] font-medium text-[#7C6D4F] dark:text-[#C4B084] truncate">
                          E. Bîyz
                        </div>
                      ) : hasNote ? (
                        <div className="text-[9px] font-medium text-[#0F6E56] dark:text-[#34D399] truncate">
                          Not
                        </div>
                      ) : (
                        <div className="text-[9px] text-[#7D827E] dark:text-[#6E7B85] truncate">
                          {gridMode === 'gregorian' && cell.hijri.day === 1
                            ? cell.hijri.monthNameTr
                            : gridMode === 'hijri' && cell.gregorianDay === 1
                              ? new Intl.DateTimeFormat('tr-TR', {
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

            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[#666C68] dark:text-[#8E9BA4]">
              <span>Büyük rakam: {gridMode === 'gregorian' ? 'Miladi' : 'Hicri'}</span>
              <span aria-hidden="true">·</span>
              <span>Köşe rakam: {gridMode === 'gregorian' ? 'Hicri' : 'Miladi'}</span>
              <span aria-hidden="true">·</span>
              <span>E. Bîyz: 13–15 Hicri Dolunay Sünnet Orucu</span>
            </div>
          </div>

          {/* Selected Day Detail Inspector */}
          <div className="lg:col-span-5 rounded-2xl border border-[#E5E0D5] bg-[#FFFFFF] p-5 sm:p-6 dark:border-[#1E2936] dark:bg-[#121A24] space-y-5">
            <div className="border-b border-[#EEEAE0] pb-4 dark:border-[#1E2936]">
              <div className="flex items-center justify-between gap-2 text-xs text-[#0F6E56] dark:text-[#34D399]">
                <span>Seçili Gün Özeti</span>
                <span className="inline-flex items-center gap-1">
                  <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {selectedSunnah.lunarPhaseLabel} (%
                    {selectedSunnah.lunarIlluminationPercent})
                  </span>
                </span>
              </div>
              <h3 className="mt-1 font-display text-2xl font-semibold text-[#171A19] dark:text-[#EDF2F0]">
                {selectedHijri.day} {selectedHijri.monthNameTr}{' '}
                {selectedHijri.year}
              </h3>
              <p className="mt-0.5 text-xs text-[#575C59] dark:text-[#9CA7B0]">
                {formatGregorianShort(selectedDate)}
              </p>
            </div>

            {/* Special Events on Selected Day */}
            {selectedDayEvents.length > 0 && (
              <div className="space-y-2 border-b border-[#EEEAE0] pb-4 dark:border-[#1E2936]">
                {selectedDayEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="rounded-xl border border-[#B4832C]/35 bg-[#B4832C]/8 p-3.5 dark:border-[#FBBF24]/30 dark:bg-[#FBBF24]/10"
                  >
                    <div className="text-[11px] font-semibold text-[#9A6B19] dark:text-[#FBBF24]">
                      {ev.categoryLabel}
                    </div>
                    <div className="mt-0.5 text-sm font-semibold text-[#171A19] dark:text-[#EDF2F0]">
                      {ev.title}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#363A38] dark:text-[#CBD5E1]">
                      {ev.description}
                    </p>
                    {ev.worshipGuide && (
                      <p className="mt-1.5 text-[11px] leading-relaxed text-[#575C59] dark:text-[#9CA7B0]">
                        <strong>Tavsiye:</strong> {ev.worshipGuide}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Sunnah / Worship Highlights */}
            <div className="space-y-1.5 border-b border-[#EEEAE0] pb-4 dark:border-[#1E2936]">
              <div className="text-xs font-semibold text-[#171A19] dark:text-[#EDF2F0]">
                Günün İbadet ve Sünnet Bilgisi
              </div>
              {selectedSunnah.highlights.length > 0 ? (
                <ul className="space-y-1 text-xs text-[#4D524F] dark:text-[#CBD5E1]">
                  {selectedSunnah.highlights.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-[#666C68] dark:text-[#8E9BA4]">
                  {HIJRI_MONTH_DETAILS[selectedHijri.month - 1]?.sunnahNotes}
                </p>
              )}
            </div>

            {/* Selected Day Prayer Times */}
            <div className="space-y-2.5 border-b border-[#EEEAE0] pb-4 dark:border-[#1E2936]">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#171A19] dark:text-[#EDF2F0]">
                  <Clock
                    className="h-3.5 w-3.5 text-[#0F6E56] dark:text-[#34D399]"
                    aria-hidden="true"
                  />
                  <span>{location.name} Namaz Vakitleri</span>
                </span>
                <span className="text-[#666C68] dark:text-[#8E9BA4]">
                  {methodId === 'Fazilet' ? 'Fazilet' : 'Diyanet'}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {selectedDaySchedule.prayers.map((p) => (
                  <div
                    key={p.key}
                    className="rounded-lg border border-[#EEEAE0] bg-[#FAF9F6] px-2.5 py-2 dark:border-[#1E2936] dark:bg-[#0D141C]"
                  >
                    <div className="text-[11px] text-[#666C68] dark:text-[#8E9BA4]">
                      {p.key === 'ikindi' ? 'İkindi' : p.label}
                    </div>
                    <div className="mt-0.5 font-mono-tabular text-sm font-semibold text-[#171A19] dark:text-[#EDF2F0]">
                      {p.formattedTime}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#666C68] dark:text-[#8E9BA4]">
                <span>Sabah: {selectedDaySchedule.extended.sabah}</span>
                <span>İşrak: {selectedDaySchedule.extended.israk}</span>
                <span>
                  Teheccüd: {selectedDaySchedule.sunnah.lastThirdOfTheNight}
                </span>
              </div>

              <div className="rounded-lg border border-[#EEEAE0] bg-[#FAF9F6] p-2.5 dark:border-[#1E2936] dark:bg-[#0D141C]">
                <div className="text-[11px] font-semibold text-[#9A5A0A] dark:text-[#FBBF24]">
                  Kerâhat Vakitleri
                </div>
                <div className="mt-1.5 grid grid-cols-3 gap-2 text-[11px]">
                  {selectedDaySchedule.kerahatWindows.map((w) => (
                    <div key={w.id}>
                      <div className="text-[#666C68] dark:text-[#8E9BA4] truncate">
                        {w.id === 'israk'
                          ? 'İşrak'
                          : w.id === 'istiva'
                            ? 'İstivâ'
                            : 'İsfirâr'}
                      </div>
                      <div className="font-mono-tabular font-medium text-[#171A19] dark:text-[#EDF2F0]">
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
                  className="inline-flex items-center gap-1.5 font-semibold text-[#171A19] dark:text-[#EDF2F0]"
                >
                  <StickyNote
                    className="h-3.5 w-3.5 text-[#0F6E56] dark:text-[#34D399]"
                    aria-hidden="true"
                  />
                  <span>Bu Güne Özel Not / Hatırlatma</span>
                </label>
                {calendarNotes[selectedDateKey] && (
                  <button
                    type="button"
                    onClick={() => handleDeleteCalendarNote(selectedDateKey)}
                    className="inline-flex items-center gap-1 text-[11px] text-[#B91C1C] hover:underline dark:text-[#F87171]"
                  >
                    <Trash2 className="h-3 w-3" />
                    <span>Sil</span>
                  </button>
                )}
              </div>
              <div className="flex gap-2">
                <input
                  id="calendar-day-note"
                  type="text"
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Örn: Pazartesi orucu, hatim duası..."
                  className="flex-1 min-h-[40px] rounded-xl border border-[#DDD7C9] bg-[#FAF9F6] px-3 text-xs text-[#171A19] placeholder:text-[#7D827E] focus:border-[#0F6E56] focus:outline-none dark:border-[#243242] dark:bg-[#0D141C] dark:text-[#EDF2F0]"
                />
                <button
                  type="submit"
                  className="min-h-[40px] rounded-xl bg-[#0F6E56] px-3.5 text-xs font-medium text-white hover:bg-[#0B5744] dark:bg-[#10B981] dark:text-[#07130E] whitespace-nowrap"
                >
                  Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TAB 2: Full Special Islamic Days Directory + .ICS Export */}
      {activeTab === 'events' && (
        <div className="rounded-2xl border border-[#E5E0D5] bg-[#FFFFFF] p-6 sm:p-8 dark:border-[#1E2936] dark:bg-[#121A24]">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EEEAE0] pb-5 dark:border-[#1E2936]">
            <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#F1EEE7] p-1 dark:bg-[#18222E]">
              {(
                [
                  { id: 'all', label: 'Tümü' },
                  { id: 'kandil', label: 'Kandiller' },
                  { id: 'bayram', label: 'Bayramlar' },
                  { id: 'hicri', label: 'Hicri Günler' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategoryFilter(tab.id)}
                  className={`min-h-[36px] rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    categoryFilter === tab.id
                      ? 'bg-white text-[#171A19] shadow-xs dark:bg-[#233142] dark:text-[#EDF2F0]'
                      : 'text-[#575C59] hover:text-[#171A19] dark:text-[#9CA7B0]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#666C68]"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={eventSearch}
                  onChange={(e) => setEventSearch(e.target.value)}
                  placeholder="Kandil veya gün ara..."
                  className="w-44 min-h-[36px] rounded-lg border border-[#DDD7C9] bg-[#FAF9F6] pl-8 pr-3 text-xs focus:border-[#0F6E56] focus:outline-none dark:border-[#243242] dark:bg-[#0D141C]"
                />
              </div>

              <div className="inline-flex rounded-lg bg-[#F1EEE7] p-1 dark:bg-[#18222E]">
                {[
                  currentHijri.year - 1,
                  currentHijri.year,
                  currentHijri.year + 1,
                  currentHijri.year + 2,
                ].map((yr) => (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => setSelectedHijriYear(yr)}
                    className={`min-h-[34px] rounded-md px-2.5 py-1 font-mono-tabular text-xs font-medium transition-colors ${
                      selectedHijriYear === yr
                        ? 'bg-white text-[#171A19] shadow-xs dark:bg-[#233142] dark:text-[#EDF2F0]'
                        : 'text-[#575C59] hover:text-[#171A19] dark:text-[#9CA7B0]'
                    }`}
                  >
                    {yr}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => handleDownloadRamadanPdf(selectedHijriYear)}
                disabled={isExportingRamadanPdf}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#0F6E56] px-3 text-xs font-medium text-white hover:bg-[#0B5744] disabled:opacity-60 dark:bg-[#10B981] dark:text-[#07130E] dark:hover:bg-[#34D399] whitespace-nowrap"
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {isExportingRamadanPdf
                    ? 'Hazırlanıyor...'
                    : `${selectedHijriYear} Ramazan İmsakiyesi (PDF)`}
                </span>
              </button>

              <button
                type="button"
                onClick={handleExportIcs}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#DDD7C9] bg-[#FAF9F6] px-3 text-xs font-medium text-[#171A19] hover:border-[#0F6E56] dark:border-[#243242] dark:bg-[#0D141C] dark:text-[#EDF2F0] whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5 text-[#0F6E56] dark:text-[#34D399]" />
                <span>Takvime Aktar (.ics)</span>
              </button>
            </div>
          </div>

          <div className="mt-4 divide-y divide-[#EEEAE0] dark:divide-[#1E2936]">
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
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#666C68] dark:text-[#8E9BA4]">
                      <span
                        className={
                          ev.category === 'kandil'
                            ? 'font-semibold text-[#B4832C] dark:text-[#FBBF24]'
                            : ev.category === 'bayram'
                              ? 'font-semibold text-[#0F6E56] dark:text-[#34D399]'
                              : 'font-medium text-[#575C59] dark:text-[#9CA7B0]'
                        }
                      >
                        {ev.categoryLabel}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{ev.hijriDateText}</span>
                    </div>
                    <h3 className="text-base font-semibold text-[#171A19] dark:text-[#EDF2F0]">
                      {ev.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-[#575C59] dark:text-[#9CA7B0]">
                      {ev.description}
                    </p>
                    {ev.worshipGuide && (
                      <p className="text-[11px] leading-relaxed text-[#4D524F] dark:text-[#A3B0B9]">
                        <span className="font-semibold text-[#0F6E56] dark:text-[#34D399]">
                          İbadet Rehberi:
                        </span>{' '}
                        {ev.worshipGuide}
                      </p>
                    )}
                  </div>

                  <div className="sm:text-right shrink-0 space-y-1.5">
                    <div className="text-sm font-medium text-[#171A19] dark:text-[#EDF2F0]">
                      {ev.gregorianFormatted}
                    </div>
                    <div
                      className={`font-mono-tabular text-xs font-semibold ${
                        isPast
                          ? 'text-[#7D827E] dark:text-[#6E7B85]'
                          : 'text-[#0F6E56] dark:text-[#34D399]'
                      }`}
                    >
                      {isToday
                        ? 'Bugün'
                        : isPast
                          ? `${Math.abs(ev.daysRemaining)} gün önce`
                          : `${ev.daysRemaining} gün kaldı`}
                    </div>
                    <button
                      type="button"
                      onClick={() => selectDateAndOpenGrid(ev.gregorianDate)}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0F6E56] hover:underline dark:text-[#34D399]"
                    >
                      <CalendarPlus className="h-3 w-3" />
                      <span>Vakitleri ve Günü Aç</span>
                    </button>
                  </div>
                </div>
              );
            })}

            {filteredEvents.length === 0 && (
              <div className="py-10 text-center text-xs text-[#666C68] dark:text-[#8E9BA4]">
                Seçilen filtreye uygun dini gün bulunamadı.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: Two-Way Gregorian <-> Hijri Date Converter */}
      {activeTab === 'converter' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Gregorian -> Hijri */}
          <div className="rounded-2xl border border-[#E5E0D5] bg-[#FFFFFF] p-6 sm:p-7 dark:border-[#1E2936] dark:bg-[#121A24] space-y-5">
            <div className="flex items-center justify-between border-b border-[#EEEAE0] pb-4 dark:border-[#1E2936]">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#171A19] dark:text-[#EDF2F0]">
                  Miladi → Hicri Çevirici
                </h2>
                <p className="mt-0.5 text-xs text-[#666C68] dark:text-[#8E9BA4]">
                  Doğum günü veya istediğiniz bir Miladi tarihin Hicri karşılığını bulun
                </p>
              </div>
              <ArrowLeftRight
                className="h-4 w-4 text-[#0F6E56] dark:text-[#34D399]"
                aria-hidden="true"
              />
            </div>

            <div>
              <label
                htmlFor="conv-greg-input"
                className="block text-xs font-medium text-[#575C59] dark:text-[#9CA7B0] mb-1.5"
              >
                Miladi Tarih Seçin
              </label>
              <input
                id="conv-greg-input"
                type="date"
                value={convGregorianStr}
                onChange={(e) => setConvGregorianStr(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#DDD7C9] bg-[#FAF9F6] px-3.5 text-sm font-medium text-[#171A19] focus:border-[#0F6E56] focus:outline-none dark:border-[#243242] dark:bg-[#0D141C] dark:text-[#EDF2F0]"
              />
            </div>

            <div className="rounded-xl border border-[#E5E0D5] bg-[#FAF9F6] p-5 dark:border-[#1E2936] dark:bg-[#0D141C] space-y-2">
              <div className="text-xs text-[#666C68] dark:text-[#8E9BA4]">
                Hicri Karşılığı
              </div>
              <div className="font-display text-2xl font-semibold text-[#0F6E56] dark:text-[#34D399]">
                {convGregorianToHijri.day} {convGregorianToHijri.monthNameTr}{' '}
                {convGregorianToHijri.year}
              </div>
              <div className="text-xs text-[#575C59] dark:text-[#9CA7B0]">
                {formatGregorianShort(convGregorianDate)} ·{' '}
                {convGregorianSunnah.lunarPhaseLabel}
              </div>
              {convGregorianSunnah.highlights.length > 0 && (
                <div className="pt-1 text-xs font-medium text-[#171A19] dark:text-[#EDF2F0]">
                  {convGregorianSunnah.highlights.join(' · ')}
                </div>
              )}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => selectDateAndOpenGrid(convGregorianDate)}
                  className="min-h-[38px] rounded-lg bg-[#0F6E56] px-4 text-xs font-medium text-white hover:bg-[#0B5744] dark:bg-[#10B981] dark:text-[#07130E]"
                >
                  Bu Günü Takvimde ve Vakitlerde Aç
                </button>
              </div>
            </div>
          </div>

          {/* Hijri -> Gregorian */}
          <div className="rounded-2xl border border-[#E5E0D5] bg-[#FFFFFF] p-6 sm:p-7 dark:border-[#1E2936] dark:bg-[#121A24] space-y-5">
            <div className="flex items-center justify-between border-b border-[#EEEAE0] pb-4 dark:border-[#1E2936]">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#171A19] dark:text-[#EDF2F0]">
                  Hicri → Miladi Çevirici
                </h2>
                <p className="mt-0.5 text-xs text-[#666C68] dark:text-[#8E9BA4]">
                  Hicri bir gün, ay ve yıl seçerek tam Miladi tarihini hesaplayın
                </p>
              </div>
              <ArrowLeftRight
                className="h-4 w-4 text-[#0F6E56] dark:text-[#34D399]"
                aria-hidden="true"
              />
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label
                  htmlFor="conv-h-day"
                  className="block text-xs font-medium text-[#575C59] dark:text-[#9CA7B0] mb-1.5"
                >
                  Gün
                </label>
                <select
                  id="conv-h-day"
                  value={convHijriDay}
                  onChange={(e) => setConvHijriDay(Number(e.target.value))}
                  className="w-full min-h-[44px] rounded-xl border border-[#DDD7C9] bg-[#FAF9F6] px-3 font-mono-tabular text-sm dark:border-[#243242] dark:bg-[#0D141C]"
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
                  className="block text-xs font-medium text-[#575C59] dark:text-[#9CA7B0] mb-1.5"
                >
                  Hicri Ay
                </label>
                <select
                  id="conv-h-month"
                  value={convHijriMonth}
                  onChange={(e) => setConvHijriMonth(Number(e.target.value))}
                  className="w-full min-h-[44px] rounded-xl border border-[#DDD7C9] bg-[#FAF9F6] px-3 text-sm dark:border-[#243242] dark:bg-[#0D141C]"
                >
                  {HIJRI_MONTH_NAMES_TR.map((mName, idx) => (
                    <option key={mName} value={idx + 1}>
                      {idx + 1}. {mName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="conv-h-year"
                  className="block text-xs font-medium text-[#575C59] dark:text-[#9CA7B0] mb-1.5"
                >
                  Hicri Yıl
                </label>
                <input
                  id="conv-h-year"
                  type="number"
                  min={1350}
                  max={1500}
                  value={convHijriYear}
                  onChange={(e) =>
                    setConvHijriYear(
                      Math.max(1350, Math.min(1500, Number(e.target.value) || 1448))
                    )
                  }
                  className="w-full min-h-[44px] rounded-xl border border-[#DDD7C9] bg-[#FAF9F6] px-3 font-mono-tabular text-sm dark:border-[#243242] dark:bg-[#0D141C]"
                />
              </div>
            </div>

            <div className="rounded-xl border border-[#E5E0D5] bg-[#FAF9F6] p-5 dark:border-[#1E2936] dark:bg-[#0D141C] space-y-2">
              <div className="text-xs text-[#666C68] dark:text-[#8E9BA4]">
                Miladi Karşılığı
              </div>
              {convHijriToGregorian ? (
                <>
                  <div className="font-display text-2xl font-semibold text-[#0F6E56] dark:text-[#34D399]">
                    {formatGregorianShort(convHijriToGregorian)}
                  </div>
                  {convHijriSunnah && (
                    <div className="text-xs text-[#575C59] dark:text-[#9CA7B0]">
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
                      className="min-h-[38px] rounded-lg bg-[#0F6E56] px-4 text-xs font-medium text-white hover:bg-[#0B5744] dark:bg-[#10B981] dark:text-[#07130E]"
                    >
                      Hicri Takvimde Aç
                    </button>
                  </div>
                </>
              ) : (
                <p className="text-xs text-[#666C68] dark:text-[#8E9BA4]">
                  Geçerli aralık (1350–1500 Hicri) içinde bir tarih seçin.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: 12 Hijri Months Encyclopedia + Sunnah Fasting Guide */}
      {activeTab === 'months' && (
        <div className="space-y-6">
          {/* Upcoming Eyyam-ı Biyz & Fasting Calendar Card */}
          <div className="rounded-2xl border border-[#E5E0D5] bg-[#FFFFFF] p-6 sm:p-8 dark:border-[#1E2936] dark:bg-[#121A24] space-y-5">
            <div className="border-b border-[#EEEAE0] pb-4 dark:border-[#1E2936]">
              <h2 className="font-display text-xl font-semibold text-[#171A19] dark:text-[#EDF2F0]">
                Yaklaşan Sünnet Orucu Günleri (Eyyâm-ı Bîyz)
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#575C59] dark:text-[#9CA7B0]">
                Her Hicri kameri ayın 13, 14 ve 15. günleri dolunay aydınlığı sebebiyle “Eyyâm-ı Bîyz” (Aydınlık Günler) olarak adlandırılır; bu günlerde ve Pazartesi-Perşembe günleri oruç tutmak sünnettir. Bayramların 1. günü ile Kurban Bayramı’nın 4 günü (1 Şevval, 10–13 Zilhicce) ise oruç tutulması yasak günlerdir.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {upcomingAyyamAlBid.map((grp) => (
                <div
                  key={`${grp.hijriYear}-${grp.hijriMonthNameTr}`}
                  className="rounded-xl border border-[#EEEAE0] bg-[#FAF9F6] p-4 dark:border-[#1E2936] dark:bg-[#0D141C] space-y-2.5"
                >
                  <div className="text-sm font-semibold text-[#171A19] dark:text-[#EDF2F0]">
                    {grp.hijriMonthNameTr} {grp.hijriYear}
                  </div>
                  <div className="divide-y divide-[#EEEAE0] dark:divide-[#1E2936]">
                    {grp.days.map((d) => (
                      <button
                        key={d.hijriDay}
                        type="button"
                        onClick={() => selectDateAndOpenGrid(d.date)}
                        className="flex w-full items-center justify-between py-2 text-left text-xs hover:text-[#0F6E56] dark:hover:text-[#34D399]"
                      >
                        <span className="font-mono-tabular font-semibold">
                          {d.hijriDay} {grp.hijriMonthNameTr}
                        </span>
                        <span className="text-[#575C59] dark:text-[#9CA7B0]">
                          {d.isProhibited
                            ? 'Bayram (Oruç tutulmaz)'
                            : d.formatted}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 12 Hijri Months Guide */}
          <div className="rounded-2xl border border-[#E5E0D5] bg-[#FFFFFF] p-6 sm:p-8 dark:border-[#1E2936] dark:bg-[#121A24]">
            <div className="border-b border-[#EEEAE0] pb-4 dark:border-[#1E2936]">
              <h2 className="font-display text-xl font-semibold text-[#171A19] dark:text-[#EDF2F0]">
                12 Hicri Kameri Ay Rehberi
              </h2>
              <p className="mt-1 text-xs text-[#575C59] dark:text-[#9CA7B0]">
                İslam takviminin 12 ayı, Haram Aylar, Üç Aylar ve her ayın öne çıkan faziletleri
              </p>
            </div>

            <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
              {HIJRI_MONTH_DETAILS.map((m) => {
                const isCurrentMonth = m.month === currentHijri.month;
                return (
                  <div
                    key={m.month}
                    className={`rounded-xl border p-5 flex flex-col justify-between gap-3 ${
                      isCurrentMonth
                        ? 'border-[#0F6E56]/50 bg-[#0F6E56]/5 dark:border-[#34D399]/40 dark:bg-[#10B981]/8'
                        : 'border-[#EEEAE0] bg-[#FAF9F6] dark:border-[#1E2936] dark:bg-[#0D141C]'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-[11px] font-medium text-[#0F6E56] dark:text-[#34D399]">
                            {m.month}. Ay
                            {m.badge ? ` · ${m.badge}` : ''}
                            {isCurrentMonth ? ' · İçinde Bulunduğumuz Ay' : ''}
                          </div>
                          <h3 className="mt-0.5 font-display text-lg font-semibold text-[#171A19] dark:text-[#EDF2F0]">
                            {m.nameTr}
                          </h3>
                        </div>
                        <span
                          dir="rtl"
                          lang="ar"
                          className="font-arabic text-2xl text-[#0F6E56] dark:text-[#34D399]"
                        >
                          {m.nameAr}
                        </span>
                      </div>

                      <p className="text-xs leading-relaxed text-[#363A38] dark:text-[#CBD5E1]">
                        {m.summary}
                      </p>
                      <p className="text-[11px] leading-relaxed text-[#575C59] dark:text-[#9CA7B0]">
                        <strong>Tavsiye Edilen İbadetler:</strong> {m.sunnahNotes}
                      </p>
                    </div>

                    <div>
                      <button
                        type="button"
                        onClick={() => {
                          const targetYear =
                            m.month < currentHijri.month
                              ? currentHijri.year + 1
                              : currentHijri.year;
                          setHijriViewMonth({ year: targetYear, month: m.month });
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
                        className="text-xs font-medium text-[#0F6E56] hover:underline dark:text-[#34D399]"
                      >
                        {m.nameTr} Ayını Takvimde Gör →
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

import { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, Download, FileText, Printer, Sparkles } from 'lucide-react';
import {
  getHijriParts,
  getLocalizedHijriMonthName,
  getRamadanInfoForHijriYear,
  getUpcomingOrCurrentRamadanHijriYear,
} from '../data/islamicCalendar';
import { useLanguage } from '../i18n/LanguageContext';
import {
  CalculationMethodId,
  LocationInfo,
  MadhabId,
  TemkinOffsets,
} from '../types/prayer';
import { saveBlobToDevice } from '../utils/fileDownload';
import { generateImsakiyePdf } from '../utils/imsakiyePdf';
import {
  calculateDailySchedule,
  generateMonthlySchedule,
  getCalculationMethods,
  getZoneDateComponents,
} from '../utils/prayerCalculator';

interface MonthlyScheduleProps {
  now?: Date;
  location: LocationInfo;
  methodId: CalculationMethodId;
  madhabId: MadhabId;
  temkinOffsets?: Partial<TemkinOffsets>;
}

type ScheduleMode = 'ramazan' | 'custom';

export function MonthlySchedule({
  now,
  location,
  methodId,
  madhabId,
  temkinOffsets,
}: MonthlyScheduleProps) {
  const { lang, bcp47, dict, t } = useLanguage();
  const refNow = now ?? new Date();
  const todayZone = getZoneDateComponents(refNow, location.timezone);
  const todayKey = `${todayZone.year}-${todayZone.month}-${todayZone.day}`;
  const todayLocalStr = `${todayZone.year}-${String(todayZone.month).padStart(
    2,
    '0'
  )}-${String(todayZone.day).padStart(2, '0')}`;

  const defaultRamadanYear = useMemo(
    () =>
      getUpcomingOrCurrentRamadanHijriYear(
        new Date(todayZone.year, todayZone.month - 1, todayZone.day, 12, 0, 0)
      ),
    [todayKey]
  );

  const [scheduleMode, setScheduleMode] = useState<ScheduleMode>('ramazan');
  const [ramadanHijriYear, setRamadanHijriYear] =
    useState<number>(defaultRamadanYear);
  const [startDateStr, setStartDateStr] = useState<string>(todayLocalStr);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const prevDefaultsRef = useRef({
    todayLocalStr,
    defaultRamadanYear,
  });

  useEffect(() => {
    const prev = prevDefaultsRef.current;
    if (prev.todayLocalStr !== todayLocalStr) {
      setStartDateStr((cur) =>
        cur === prev.todayLocalStr ? todayLocalStr : cur
      );
    }
    if (prev.defaultRamadanYear !== defaultRamadanYear) {
      setRamadanHijriYear((cur) =>
        cur === prev.defaultRamadanYear ? defaultRamadanYear : cur
      );
    }
    prevDefaultsRef.current = { todayLocalStr, defaultRamadanYear };
  }, [todayLocalStr, defaultRamadanYear]);

  const startDate = useMemo(() => {
    const parsed = new Date(`${startDateStr}T12:00:00`);
    return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  }, [startDateStr]);

  const ramadanInfo = useMemo(
    () => getRamadanInfoForHijriYear(ramadanHijriYear, lang),
    [ramadanHijriYear, lang]
  );

  const rows = useMemo(() => {
    if (scheduleMode === 'ramazan' && ramadanInfo) {
      return ramadanInfo.days.map((d) =>
        calculateDailySchedule(
          location,
          d.date,
          methodId,
          madhabId,
          temkinOffsets,
          lang
        )
      );
    }
    return generateMonthlySchedule(
      location,
      startDate,
      30,
      methodId,
      madhabId,
      temkinOffsets,
      lang
    );
  }, [
    scheduleMode,
    ramadanInfo,
    location,
    startDate,
    methodId,
    madhabId,
    temkinOffsets,
    lang,
  ]);

  const bayramSchedule = useMemo(() => {
    if (scheduleMode !== 'ramazan' || !ramadanInfo?.bayramFirstDay) return null;
    return calculateDailySchedule(
      location,
      ramadanInfo.bayramFirstDay,
      methodId,
      madhabId,
      temkinOffsets,
      lang
    );
  }, [scheduleMode, ramadanInfo, location, methodId, madhabId, temkinOffsets, lang]);

  const methods = useMemo(() => getCalculationMethods(lang), [lang]);
  const activeMethodLabel =
    methods.find((m) => m.id === methodId)?.label ?? methods[0]?.label ?? 'Diyanet';

  const ramadanYearChoices = useMemo(
    () => [
      defaultRamadanYear - 1,
      defaultRamadanYear,
      defaultRamadanYear + 1,
      defaultRamadanYear + 2,
    ],
    [defaultRamadanYear]
  );

  const handleDownloadPdf = async () => {
    if (rows.length === 0 || isExportingPdf) return;
    setIsExportingPdf(true);
    setExportNotice(null);
    try {
      const isRamadan = scheduleMode === 'ramazan' && Boolean(ramadanInfo);
      const title = isRamadan
        ? `${ramadanHijriYear} · ${dict.imsakiye.modeRamazan}`
        : dict.imsakiye.title;
      const subtitle =
        isRamadan && ramadanInfo
          ? ramadanInfo.gregorianSpanLabel
          : `${rows[0]?.gregorianDate ?? ''} – ${
              rows[rows.length - 1]?.gregorianDate ?? ''
            }`;

      const savedFileName = await generateImsakiyePdf({
        mode: isRamadan ? 'ramazan' : 'custom',
        title,
        subtitle,
        location,
        methodId,
        madhabId,
        temkinOffsets,
        rows,
        ramadanHijriYear: isRamadan ? ramadanHijriYear : undefined,
        bayramDate: isRamadan ? ramadanInfo?.bayramFirstDay ?? null : null,
      });
      setExportNotice(`${dict.imsakiye.pdfSuccess}: ${savedFileName}`);
    } catch {
      setExportNotice(dict.imsakiye.pdfError);
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleDownloadCsv = async () => {
    setExportNotice(null);
    const headers = [
      dict.imsakiye.colDate,
      dict.imsakiye.colHijri,
      dict.imsakiye.colImsak,
      dict.imsakiye.colGunes,
      dict.imsakiye.colOgle,
      dict.imsakiye.colIkindi,
      dict.imsakiye.colAksam,
      dict.imsakiye.colYatsi,
    ];
    const lines = [
      headers.join(','),
      ...rows.map((r) =>
        [
          `"${r.gregorianDate}"`,
          `"${r.hijriDate}"`,
          ...r.prayers.map((p) => p.formattedTime),
        ].join(',')
      ),
    ];
    const blob = new Blob(['\uFEFF' + lines.join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const citySlug = location.name.toLowerCase().replace(/\s+/g, '-');
    const fileName =
      scheduleMode === 'ramazan'
        ? `ramazan-imsakiyesi-${citySlug}-${ramadanHijriYear}.csv`
        : `imsakiye-${citySlug}-${startDateStr}.csv`;
    try {
      const saved = await saveBlobToDevice(blob, fileName, {
        openAfterSave: false,
      });
      setExportNotice(`CSV: ${saved.displayName}`);
    } catch {
      setExportNotice(dict.imsakiye.pdfError);
    }
  };

  const shawwalName = getLocalizedHijriMonthName(10, lang);

  return (
    <section className="space-y-4">
      <div className="theme-card rounded-2xl border border-border-subtle bg-surface p-6 sm:p-8 ">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-divider pb-5 ">
          <div className="space-y-1">
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
              {scheduleMode === 'ramazan'
                ? `${ramadanHijriYear} · ${dict.imsakiye.modeRamazan}`
                : dict.imsakiye.title}
            </h1>
            <p className="text-xs sm:text-sm text-ink-secondary">
              {location.name} ({location.country}) · {activeMethodLabel}
              {scheduleMode === 'ramazan' && ramadanInfo
                ? ` · ${ramadanInfo.gregorianSpanLabel}`
                : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Mode Switch */}
            <div
              role="tablist"
              aria-label={dict.imsakiye.title}
              className="flex flex-wrap sm:inline-flex max-w-full rounded-lg bg-surface-muted p-1 gap-1 sm:gap-0"
            >
              <button
                type="button"
                role="tab"
                aria-selected={scheduleMode === 'ramazan'}
                onClick={() => setScheduleMode('ramazan')}
                className={`min-h-[34px] flex-1 sm:flex-none rounded-md px-3 text-xs font-medium transition-colors whitespace-nowrap ${
                  scheduleMode === 'ramazan'
                    ? 'bg-surface-elevated text-ink shadow-xs '
                    : 'text-ink-secondary hover:text-ink '
                }`}
              >
                {dict.imsakiye.modeRamazan}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={scheduleMode === 'custom'}
                onClick={() => setScheduleMode('custom')}
                className={`min-h-[34px] flex-1 sm:flex-none rounded-md px-3 text-xs font-medium transition-colors whitespace-nowrap ${
                  scheduleMode === 'custom'
                    ? 'bg-surface-elevated text-ink shadow-xs '
                    : 'text-ink-secondary hover:text-ink '
                }`}
              >
                {dict.imsakiye.modeCustom}
              </button>
            </div>

            {scheduleMode === 'ramazan' ? (
              <select
                aria-label={dict.imsakiye.hijriYearLabel}
                value={ramadanHijriYear}
                onChange={(e) => setRamadanHijriYear(Number(e.target.value))}
                className="min-h-[40px] rounded-lg border border-border-strong bg-surface-alt px-3 font-mono-tabular text-xs font-medium text-ink focus:border-accent-text focus:outline-none "
              >
                {ramadanYearChoices.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr} ({dict.imsakiye.hijriYearLabel})
                  </option>
                ))}
              </select>
            ) : (
              <div className="relative flex items-center">
                <Calendar
                  className="pointer-events-none absolute start-3 h-4 w-4 text-ink-muted"
                  aria-hidden="true"
                />
                <input
                  type="date"
                  dir="ltr"
                  aria-label={dict.imsakiye.startDateLabel}
                  value={startDateStr}
                  onChange={(e) => setStartDateStr(e.target.value)}
                  className="min-h-[40px] rounded-lg border border-border-strong bg-surface-alt ps-9 pe-3 text-xs font-medium text-ink focus:border-accent-text focus:outline-none "
                />
              </div>
            )}

            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={isExportingPdf}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-accent px-3.5 py-2 text-xs font-medium text-on-accent hover:bg-accent-hover disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {isExportingPdf
                  ? dict.imsakiye.exportingPdf
                  : dict.imsakiye.downloadPdf}
              </span>
            </button>

            <button
              type="button"
              onClick={handleDownloadCsv}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-border-strong bg-surface-alt px-3 py-2 text-xs font-medium text-ink hover:border-accent-text whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>CSV</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="hidden sm:inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-border-strong bg-surface-alt px-3 py-2 text-xs font-medium text-ink hover:border-accent-text whitespace-nowrap shrink-0"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{dict.imsakiye.printBtn}</span>
            </button>
          </div>
        </div>

        {exportNotice && (
          <div className="mt-3 rounded-lg border border-accent-text/25 bg-accent/10 px-3.5 py-2 text-xs text-accent-text ">
            {exportNotice}
          </div>
        )}

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse text-start text-sm">
            <thead>
              <tr className="border-b border-border-subtle text-xs font-medium text-ink-muted ">
                {scheduleMode === 'ramazan' && (
                  <th className="py-3 pe-3 font-mono-tabular">#</th>
                )}
                <th className="py-3 pe-4">{dict.imsakiye.colDate}</th>
                <th className="py-3 pe-4">{dict.imsakiye.colHijri}</th>
                <th className="py-3 px-3 text-end text-accent-text">
                  {dict.imsakiye.colImsak}
                </th>
                <th className="py-3 px-3 text-end">{dict.imsakiye.colGunes}</th>
                <th className="py-3 px-3 text-end">{dict.imsakiye.colOgle}</th>
                <th className="py-3 px-3 text-end">{dict.imsakiye.colIkindi}</th>
                <th className="py-3 px-3 text-end text-gold-text">
                  {dict.imsakiye.colAksam}
                </th>
                <th className="py-3 ps-3 text-end">{dict.imsakiye.colYatsi}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-divider">
              {rows.map((row) => {
                const rowKey = `${row.date.getFullYear()}-${
                  row.date.getMonth() + 1
                }-${row.date.getDate()}`;
                const isToday = rowKey === todayKey;
                const hijri = getHijriParts(row.date, lang);
                const isKadirGecesi =
                  scheduleMode === 'ramazan' && hijri.day === 26;

                return (
                  <tr
                    key={rowKey}
                    className={
                      isKadirGecesi
                        ? 'bg-gold-soft font-medium text-gold-text '
                        : isToday
                          ? 'bg-accent/10 font-medium text-accent-text '
                          : 'hover:bg-surface-alt '
                    }
                  >
                    {scheduleMode === 'ramazan' && (
                      <td className="py-3 pe-3 font-mono-tabular text-xs whitespace-nowrap">
                        {hijri.day}
                      </td>
                    )}
                    <td className="py-3 pe-4 whitespace-nowrap">
                      <span>{row.gregorianDate}</span>
                      {isToday ? ` (${dict.imsakiye.todayBadge})` : ''}
                      {isKadirGecesi && (
                        <span className="ms-2 inline-flex items-center gap-1 text-xs font-semibold text-gold-text">
                          <Sparkles className="h-3 w-3" aria-hidden="true" />
                          {dict.imsakiye.laylatAlQadr}
                        </span>
                      )}
                    </td>
                    <td className="py-3 pe-4 text-xs text-ink-muted whitespace-nowrap">
                      {row.hijriDate}
                    </td>
                    {row.prayers.map((p) => (
                      <td
                        key={p.key}
                        dir="ltr"
                        className={`py-3 px-3 text-end font-mono-tabular whitespace-nowrap ${
                          p.key === 'imsak'
                            ? 'font-semibold text-accent-text'
                            : p.key === 'aksam'
                              ? 'font-semibold text-gold-text'
                              : ''
                        }`}
                      >
                        {p.formattedTime}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {scheduleMode === 'ramazan' &&
          ramadanInfo?.bayramFirstDay &&
          bayramSchedule && (
            <div className="mt-5 rounded-xl border border-border-strong bg-surface-alt p-4 ">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                <div className="font-medium text-ink">
                  {dict.imsakiye.bayramInfo} (1 {shawwalName} {ramadanHijriYear}):{' '}
                  <span className="text-accent-text">
                    {new Intl.DateTimeFormat(bcp47, {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                      weekday: 'long',
                    }).format(ramadanInfo.bayramFirstDay)}
                  </span>
                </div>
                <div className="font-mono-tabular text-xs font-semibold text-ink">
                  {dict.prayer.israk}:{' '}
                  <span dir="ltr">{bayramSchedule.extended.israk}</span>
                </div>
              </div>
              <p className="mt-1 text-[11px] text-ink-muted">
                {t('imsakiye.subtitle')}
              </p>
            </div>
          )}
      </div>
    </section>
  );
}

import { useMemo, useState } from 'react';
import { Calendar, Download, FileText, Printer, Sparkles } from 'lucide-react';
import {
  getHijriParts,
  getRamadanInfoForHijriYear,
  getUpcomingOrCurrentRamadanHijriYear,
} from '../data/islamicCalendar';
import {
  CalculationMethodId,
  LocationInfo,
  MadhabId,
  TemkinOffsets,
} from '../types/prayer';
import { generateImsakiyePdf } from '../utils/imsakiyePdf';
import {
  CALCULATION_METHODS,
  calculateDailySchedule,
  generateMonthlySchedule,
  getZoneDateComponents,
} from '../utils/prayerCalculator';

interface MonthlyScheduleProps {
  location: LocationInfo;
  methodId: CalculationMethodId;
  madhabId: MadhabId;
  temkinOffsets?: Partial<TemkinOffsets>;
}

type ScheduleMode = 'ramazan' | 'custom';

export function MonthlySchedule({
  location,
  methodId,
  madhabId,
  temkinOffsets,
}: MonthlyScheduleProps) {
  const defaultRamadanYear = useMemo(
    () => getUpcomingOrCurrentRamadanHijriYear(new Date()),
    []
  );

  const [scheduleMode, setScheduleMode] = useState<ScheduleMode>('ramazan');
  const [ramadanHijriYear, setRamadanHijriYear] =
    useState<number>(defaultRamadanYear);
  const [startDateStr, setStartDateStr] = useState<string>(() => {
    const now = new Date();
    return now.toISOString().slice(0, 10);
  });
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const startDate = useMemo(() => {
    const parsed = new Date(`${startDateStr}T12:00:00`);
    return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  }, [startDateStr]);

  const ramadanInfo = useMemo(
    () => getRamadanInfoForHijriYear(ramadanHijriYear),
    [ramadanHijriYear]
  );

  const rows = useMemo(() => {
    if (scheduleMode === 'ramazan' && ramadanInfo) {
      return ramadanInfo.days.map((d) =>
        calculateDailySchedule(
          location,
          d.date,
          methodId,
          madhabId,
          temkinOffsets
        )
      );
    }
    return generateMonthlySchedule(
      location,
      startDate,
      30,
      methodId,
      madhabId,
      temkinOffsets
    );
  }, [
    scheduleMode,
    ramadanInfo,
    location,
    startDate,
    methodId,
    madhabId,
    temkinOffsets,
  ]);

  const bayramSchedule = useMemo(() => {
    if (scheduleMode !== 'ramazan' || !ramadanInfo?.bayramFirstDay) return null;
    return calculateDailySchedule(
      location,
      ramadanInfo.bayramFirstDay,
      methodId,
      madhabId,
      temkinOffsets
    );
  }, [scheduleMode, ramadanInfo, location, methodId, madhabId, temkinOffsets]);

  const todayKey = useMemo(() => {
    const t = getZoneDateComponents(new Date(), location.timezone);
    return `${t.year}-${t.month}-${t.day}`;
  }, [location.timezone]);

  const activeMethodLabel =
    CALCULATION_METHODS.find((m) => m.id === methodId)?.label ?? 'Diyanet';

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
        ? `${ramadanHijriYear} Hicri · Ramazan İmsakiyesi`
        : '30 Günlük Namaz Vakitleri İmsakiyesi';
      const subtitle =
        isRamadan && ramadanInfo
          ? `${ramadanInfo.gregorianSpanLabel} · ${ramadanInfo.days.length} Gün`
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
      setExportNotice(`PDF indirildi: ${savedFileName}`);
    } catch {
      setExportNotice('PDF oluşturulurken beklenmeyen bir sorun oluştu.');
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleDownloadCsv = () => {
    const headers = [
      'Miladi Tarih',
      'Hicri Tarih',
      'İmsak',
      'Güneş',
      'Öğle',
      'İkindi',
      'Akşam',
      'Yatsı',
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
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const citySlug = location.name.toLowerCase().replace(/\s+/g, '-');
    link.download =
      scheduleMode === 'ramazan'
        ? `ramazan-imsakiyesi-${citySlug}-${ramadanHijriYear}.csv`
        : `imsakiye-${citySlug}-${startDateStr}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <section className="space-y-4">
      <div className="rounded-2xl border border-[#E5E0D5] bg-[#FFFFFF] p-6 sm:p-8 dark:border-[#1E2936] dark:bg-[#121A24]">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EEEAE0] pb-5 dark:border-[#1E2936]">
          <div className="space-y-1">
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#171A19] dark:text-[#EDF2F0]">
              {scheduleMode === 'ramazan'
                ? `${ramadanHijriYear} Ramazan İmsakiyesi`
                : '30 Günlük İmsakiye'}
            </h1>
            <p className="text-xs sm:text-sm text-[#575C59] dark:text-[#9CA7B0]">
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
              aria-label="İmsakiye Türü"
              className="inline-flex rounded-lg bg-[#F1EEE7] p-1 dark:bg-[#18222E]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={scheduleMode === 'ramazan'}
                onClick={() => setScheduleMode('ramazan')}
                className={`min-h-[34px] rounded-md px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  scheduleMode === 'ramazan'
                    ? 'bg-white text-[#171A19] shadow-xs dark:bg-[#233142] dark:text-[#EDF2F0]'
                    : 'text-[#575C59] hover:text-[#171A19] dark:text-[#9CA7B0]'
                }`}
              >
                Ramazan İmsakiyesi
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={scheduleMode === 'custom'}
                onClick={() => setScheduleMode('custom')}
                className={`min-h-[34px] rounded-md px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  scheduleMode === 'custom'
                    ? 'bg-white text-[#171A19] shadow-xs dark:bg-[#233142] dark:text-[#EDF2F0]'
                    : 'text-[#575C59] hover:text-[#171A19] dark:text-[#9CA7B0]'
                }`}
              >
                30 Günlük Özel
              </button>
            </div>

            {scheduleMode === 'ramazan' ? (
              <select
                aria-label="Ramazan Hicri Yılı"
                value={ramadanHijriYear}
                onChange={(e) => setRamadanHijriYear(Number(e.target.value))}
                className="min-h-[40px] rounded-lg border border-[#DDD7C9] bg-[#FAF9F6] px-3 font-mono-tabular text-xs font-medium text-[#171A19] focus:border-[#0F6E56] focus:outline-none dark:border-[#243242] dark:bg-[#0D141C] dark:text-[#EDF2F0]"
              >
                {ramadanYearChoices.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr} Hicri
                  </option>
                ))}
              </select>
            ) : (
              <div className="relative flex items-center">
                <Calendar
                  className="pointer-events-none absolute left-3 h-4 w-4 text-[#666C68] dark:text-[#8E9BA4]"
                  aria-hidden="true"
                />
                <input
                  type="date"
                  aria-label="Başlangıç tarihi"
                  value={startDateStr}
                  onChange={(e) => setStartDateStr(e.target.value)}
                  className="min-h-[40px] rounded-lg border border-[#DDD7C9] bg-[#FAF9F6] pl-9 pr-3 text-xs font-medium text-[#171A19] focus:border-[#0F6E56] focus:outline-none dark:border-[#243242] dark:bg-[#0D141C] dark:text-[#EDF2F0]"
                />
              </div>
            )}

            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={isExportingPdf}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#0F6E56] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#0B5744] disabled:opacity-60 dark:bg-[#10B981] dark:text-[#07130E] dark:hover:bg-[#34D399] whitespace-nowrap shrink-0"
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isExportingPdf ? 'Hazırlanıyor...' : 'PDF İndir'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadCsv}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#DDD7C9] bg-[#FAF9F6] px-3 py-2 text-xs font-medium text-[#171A19] hover:border-[#0F6E56] dark:border-[#243242] dark:bg-[#0D141C] dark:text-[#EDF2F0] whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>CSV</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="hidden sm:inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#DDD7C9] bg-[#FAF9F6] px-3 py-2 text-xs font-medium text-[#171A19] hover:border-[#0F6E56] dark:border-[#243242] dark:bg-[#0D141C] dark:text-[#EDF2F0] whitespace-nowrap shrink-0"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Yazdır</span>
            </button>
          </div>
        </div>

        {exportNotice && (
          <div className="mt-3 rounded-lg border border-[#0F6E56]/25 bg-[#0F6E56]/8 px-3.5 py-2 text-xs text-[#0F6E56] dark:border-[#34D399]/30 dark:bg-[#10B981]/10 dark:text-[#34D399]">
            {exportNotice}
          </div>
        )}

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E5E0D5] text-xs font-medium text-[#666C68] dark:border-[#1E2936] dark:text-[#8E9BA4]">
                {scheduleMode === 'ramazan' && (
                  <th className="py-3 pr-3">Gün</th>
                )}
                <th className="py-3 pr-4">Miladi Tarih</th>
                <th className="py-3 pr-4">Hicri Tarih</th>
                <th className="py-3 px-3 text-right text-[#0F6E56] dark:text-[#34D399]">
                  İmsak (Sahur)
                </th>
                <th className="py-3 px-3 text-right">Güneş</th>
                <th className="py-3 px-3 text-right">Öğle</th>
                <th className="py-3 px-3 text-right">İkindi</th>
                <th className="py-3 px-3 text-right text-[#9A5A0A] dark:text-[#FBBF24]">
                  Akşam (İftar)
                </th>
                <th className="py-3 pl-3 text-right">Yatsı</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEEAE0] dark:divide-[#1A2532]">
              {rows.map((row) => {
                const rowKey = `${row.date.getFullYear()}-${
                  row.date.getMonth() + 1
                }-${row.date.getDate()}`;
                const isToday = rowKey === todayKey;
                const hijri = getHijriParts(row.date);
                const isKadirGecesi =
                  scheduleMode === 'ramazan' && hijri.day === 27;

                return (
                  <tr
                    key={rowKey}
                    className={
                      isKadirGecesi
                        ? 'bg-[#B4832C]/10 font-medium text-[#854D0E] dark:bg-[#FBBF24]/12 dark:text-[#FDE68A]'
                        : isToday
                          ? 'bg-[#0F6E56]/8 font-medium text-[#0F6E56] dark:bg-[#10B981]/12 dark:text-[#34D399]'
                          : 'hover:bg-[#FAF9F6] dark:hover:bg-[#16202C]'
                    }
                  >
                    {scheduleMode === 'ramazan' && (
                      <td className="py-3 pr-3 font-mono-tabular text-xs whitespace-nowrap">
                        {hijri.day}. Gün
                      </td>
                    )}
                    <td className="py-3 pr-4 whitespace-nowrap">
                      <span>{row.gregorianDate}</span>
                      {isToday ? ' (Bugün)' : ''}
                      {isKadirGecesi && (
                        <span className="ml-2 inline-flex items-center gap-1 text-xs font-semibold text-[#9A5A0A] dark:text-[#FBBF24]">
                          <Sparkles className="h-3 w-3" aria-hidden="true" />
                          Kadir Gecesi
                        </span>
                      )}
                    </td>
                    <td className="py-3 pr-4 text-xs text-[#666C68] dark:text-[#8E9BA4] whitespace-nowrap">
                      {row.hijriDate.replace(' (Hicri)', '')}
                    </td>
                    {row.prayers.map((p) => (
                      <td
                        key={p.key}
                        className={`py-3 px-3 text-right font-mono-tabular whitespace-nowrap ${
                          p.key === 'imsak'
                            ? 'font-semibold text-[#0F6E56] dark:text-[#34D399]'
                            : p.key === 'aksam'
                              ? 'font-semibold text-[#9A5A0A] dark:text-[#FBBF24]'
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
            <div className="mt-5 rounded-xl border border-[#DDD7C9] bg-[#FAF9F6] p-4 dark:border-[#1E2936] dark:bg-[#0D141C]">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                <div className="font-medium text-[#171A19] dark:text-[#EDF2F0]">
                  Ramazan Bayramı 1. Günü (1 Şevval {ramadanHijriYear}):{' '}
                  <span className="text-[#0F6E56] dark:text-[#34D399]">
                    {new Intl.DateTimeFormat('tr-TR', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                      weekday: 'long',
                    }).format(ramadanInfo.bayramFirstDay)}
                  </span>
                </div>
                <div className="font-mono-tabular text-xs font-semibold text-[#171A19] dark:text-[#EDF2F0]">
                  Takribi Bayram Namazı (İşrak): {bayramSchedule.extended.israk}
                </div>
              </div>
              <p className="mt-1 text-[11px] text-[#666C68] dark:text-[#8E9BA4]">
                Bayram namazı işrak vaktine göre gösterilmiştir; kesin cami
                saatini müftülükten teyit edebilirsiniz.
              </p>
            </div>
          )}
      </div>
    </section>
  );
}

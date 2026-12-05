import { AlertTriangle } from 'lucide-react';
import { DailyPrayerSchedule } from '../types/prayer';
import { getActiveKerahatStatus } from '../utils/prayerCalculator';

interface KerahatTimesCardProps {
  schedule: DailyPrayerSchedule;
  now: Date;
}

export function KerahatTimesCard({ schedule, now }: KerahatTimesCardProps) {
  const kerahatStatus = getActiveKerahatStatus(schedule, now);
  const nowMs = now.getTime();

  return (
    <article
      aria-label="Günlük Kerâhat Vakitleri"
      className="flex h-full flex-col justify-between rounded-2xl border border-[#E5E0D5] bg-[#FFFFFF] p-6 dark:border-[#1E2936] dark:bg-[#121A24]"
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EEEAE0] pb-3.5 dark:border-[#1E2936]">
          <div className="flex items-center gap-2">
            <AlertTriangle
              className="h-4 w-4 shrink-0 text-[#9A5A0A] dark:text-[#FBBF24]"
              aria-hidden="true"
            />
            <h2 className="font-display text-lg font-semibold text-[#171A19] dark:text-[#EDF2F0]">
              Kerâhat Vakitleri
            </h2>
          </div>
          <span className="text-xs text-[#666C68] dark:text-[#8E9BA4]">
            {kerahatStatus.activeWindow
              ? `Şu an içinde (${kerahatStatus.remainingMinutes} dk kaldı)`
              : kerahatStatus.nextWindow
                ? `Sıradaki: ${kerahatStatus.nextWindow.label} (${kerahatStatus.nextWindow.startFormatted})`
                : 'Bugünkü kerâhat vakitleri tamamlandı'}
          </span>
        </div>

        <div className="space-y-2.5">
          {schedule.kerahatWindows.map((w) => {
            const isActive =
              nowMs >= w.startDate.getTime() && nowMs < w.endDate.getTime();
            const isPassed = nowMs >= w.endDate.getTime();

            return (
              <div
                key={w.id}
                className={`rounded-xl border px-4 py-3 transition-colors ${
                  isActive
                    ? 'border-[#B4832C]/60 bg-[#FEF7E6] dark:border-[#FBBF24]/45 dark:bg-[#FBBF24]/12'
                    : isPassed
                      ? 'border-[#EEEAE0] bg-[#FAF9F6] opacity-75 dark:border-[#1A2532] dark:bg-[#0D141C]'
                      : 'border-[#E5E0D5] bg-[#FAF9F6] dark:border-[#1E2936] dark:bg-[#0D141C]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="text-sm font-semibold text-[#171A19] dark:text-[#EDF2F0]">
                        {w.label}
                      </span>
                      <span className="text-[11px] text-[#666C68] dark:text-[#8E9BA4]">
                        · {w.subtitle}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-[#575C59] dark:text-[#9CA7B0]">
                      {w.note}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-col items-end text-right">
                    <span className="font-mono-tabular text-base font-semibold text-[#9A5A0A] dark:text-[#FBBF24]">
                      {w.startFormatted} – {w.endFormatted}
                    </span>
                    <span
                      className={`text-[11px] font-semibold ${
                        isActive
                          ? 'text-[#9A5A0A] dark:text-[#FBBF24]'
                          : isPassed
                            ? 'text-[#7D827E] dark:text-[#6E7B85]'
                            : 'text-[#0F6E56] dark:text-[#34D399]'
                      }`}
                    >
                      {isActive
                        ? 'Şu an Kerâhat'
                        : isPassed
                          ? 'Geçti'
                          : 'Yaklaşıyor'}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <p className="mt-4 border-t border-[#EEEAE0] pt-3 text-[11px] leading-relaxed text-[#666C68] dark:border-[#1E2936] dark:text-[#8E9BA4]">
        Bilgi: İmsak vaktinden güneş doğana kadar (sabah namazı hariç) ve ikindi
        farzından akşam kerâhatine kadar yalnızca nafile namaz kılmak
        mekruhtur; kaza namazı kılınabilir.
      </p>
    </article>
  );
}

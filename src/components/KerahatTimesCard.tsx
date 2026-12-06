import { AlertTriangle } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { DailyPrayerSchedule } from '../types/prayer';
import { getActiveKerahatStatus } from '../utils/prayerCalculator';

interface KerahatTimesCardProps {
  schedule: DailyPrayerSchedule;
  now: Date;
}

export function KerahatTimesCard({ schedule, now }: KerahatTimesCardProps) {
  const { dict, t } = useLanguage();
  const kerahatStatus = getActiveKerahatStatus(schedule, now);
  const nowMs = now.getTime();

  return (
    <article
      aria-label={dict.prayer.kerahatCardTitle}
      className="flex h-full flex-col justify-between theme-card rounded-2xl border border-border-subtle bg-surface p-6 "
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-divider pb-3.5 ">
          <div className="flex items-center gap-2">
            <AlertTriangle
              className="h-4 w-4 shrink-0 text-gold-text"
              aria-hidden="true"
            />
            <h2 className="font-display text-lg font-semibold text-ink">
              {dict.prayer.kerahatCardTitle}
            </h2>
          </div>
          <span className="text-xs text-ink-muted">
            {kerahatStatus.activeWindow
              ? t('prayer.kerahatInside', {
                  min: kerahatStatus.remainingMinutes,
                })
              : kerahatStatus.nextWindow
                ? t('prayer.kerahatNext', {
                    label: kerahatStatus.nextWindow.label,
                    time: kerahatStatus.nextWindow.startFormatted,
                  })
                : dict.prayer.kerahatDone}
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
                    ? 'border-gold/55 bg-gold-soft '
                    : isPassed
                      ? 'border-divider bg-surface-alt opacity-75 '
                      : 'border-border-subtle bg-surface-alt '
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="text-sm font-semibold text-ink">
                        {w.label}
                      </span>
                      <span className="text-[11px] text-ink-muted">
                        · {w.subtitle}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-ink-secondary">
                      {w.note}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-col items-end text-end">
                    <span
                      dir="ltr"
                      className="font-mono-tabular text-base font-semibold text-gold-text inline-block"
                    >
                      {w.startFormatted} – {w.endFormatted}
                    </span>
                    <span
                      className={`text-[11px] font-semibold ${
                        isActive
                          ? 'text-gold-text'
                          : isPassed
                            ? 'text-ink-muted'
                            : 'text-accent-text'
                      }`}
                    >
                      {isActive
                        ? dict.prayer.kerahatNowBadge
                        : isPassed
                          ? dict.prayer.kerahatPassedBadge
                          : dict.prayer.kerahatUpcomingBadge}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <p className="mt-4 border-t border-divider pt-3 text-[11px] leading-relaxed text-ink-muted ">
        {dict.prayer.kerahatFootnote}
      </p>
    </article>
  );
}

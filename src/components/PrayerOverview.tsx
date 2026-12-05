import {
  AlertTriangle,
  Compass,
  MapPin,
  Moon,
  Palette,
  Sun,
} from 'lucide-react';
import {
  CalculationMethodId,
  DailyPrayerSchedule,
  LocationInfo,
  MadhabId,
} from '../types/prayer';
import {
  CALCULATION_METHODS,
  formatFullClockInZone,
  getActiveKerahatStatus,
  NextPrayerStatus,
} from '../utils/prayerCalculator';

interface PrayerOverviewProps {
  location: LocationInfo;
  now: Date;
  schedule: DailyPrayerSchedule;
  nextStatus: NextPrayerStatus;
  methodId: CalculationMethodId;
  onChangeMethod: (method: CalculationMethodId) => void;
  madhabId: MadhabId;
  onChangeMadhab: (madhab: MadhabId) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  designThemeName: string;
  designSwatches: { canvas: string; accent: string; gold: string };
  onOpenDesignStudio: () => void;
  onOpenQibla: () => void;
  onOpenLocationModal: () => void;
}

export function PrayerOverview({
  location,
  now,
  schedule,
  nextStatus,
  methodId,
  onChangeMethod,
  madhabId,
  onChangeMadhab,
  isDark,
  onToggleTheme,
  designThemeName,
  designSwatches,
  onOpenDesignStudio,
  onOpenQibla,
  onOpenLocationModal,
}: PrayerOverviewProps) {
  const localClock = formatFullClockInZone(now, location.timezone);
  const kerahatStatus = getActiveKerahatStatus(schedule, now);

  // Compute solar arc coordinates for the astronomical horizon indicator
  const arcRadius = 92;
  const centerX = 120;
  const centerY = 108;
  // Angle goes from PI (left, İmsak) to 0 (right, Yatsı) along upper semicircle
  const progressFraction = Math.min(1, Math.max(0, nextStatus.progressPercent / 100));
  const currentIdx = schedule.prayers.findIndex(
    (p) => p.key === nextStatus.currentPrayer?.key
  );
  const overallDayRatio =
    currentIdx >= 0
      ? (currentIdx + progressFraction) / schedule.prayers.length
      : progressFraction;
  const theta = Math.PI * (1 - overallDayRatio);
  const markerX = centerX + arcRadius * Math.cos(theta);
  const markerY = centerY - arcRadius * Math.sin(theta);

  return (
    <section className="space-y-6">
      {/* Primary Hero Card (Single Focal Anchor) */}
      <div className="theme-card rounded-2xl border border-border-subtle bg-surface p-6 sm:p-8 ">
        {/* Unboxed Metadata Strip with typographic separators */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-ink-secondary">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenLocationModal}
              className="inline-flex items-center gap-1.5 font-medium text-ink hover:text-accent-text transition-colors"
            >
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {location.name}
                {location.region ? `, ${location.region}` : ''} ({location.country})
              </span>
            </button>
            <span aria-hidden="true">·</span>
            <span>{schedule.gregorianDate}</span>
            <span aria-hidden="true">·</span>
            <span>{schedule.hijriDate}</span>
          </div>

          <div className="font-mono-tabular text-xs text-ink-muted">
            Yerel Saat {localClock}
          </div>
        </div>

        {/* Hero Split: Countdown & Horizon Arc */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="space-y-1">
              <p className="text-sm font-medium text-accent-text">
                {nextStatus.currentPrayer
                  ? `Şu an ${nextStatus.currentPrayer.label} vakti`
                  : 'Vakit takibi'}
                {' · '}Sıradaki ezan: {nextStatus.nextPrayer.label} ({nextStatus.nextPrayer.formattedTime})
              </p>
              <h1
                className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-ink"
                style={{ textWrap: 'balance' }}
              >
                {nextStatus.nextPrayer.label} vaktine{' '}
                <span className="font-mono-tabular text-accent-text">
                  {nextStatus.countdownFormatted}
                </span>
              </h1>
            </div>

            {kerahatStatus.activeWindow && (
              <div className="max-w-xl rounded-xl border border-gold/45 bg-gold-soft px-4 py-3 text-xs ">
                <div className="flex flex-wrap items-center justify-between gap-2 font-semibold text-gold-text">
                  <span className="inline-flex items-center gap-1.5">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      Şu an Kerâhat Vakti: {kerahatStatus.activeWindow.label}
                    </span>
                  </span>
                  <span className="font-mono-tabular">
                    {kerahatStatus.activeWindow.startFormatted}–
                    {kerahatStatus.activeWindow.endFormatted} ·{' '}
                    {kerahatStatus.remainingMinutes} dk kaldı
                  </span>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-gold-text">
                  {kerahatStatus.activeWindow.note}
                </p>
              </div>
            )}

            {/* Clean Progress Bar */}
            <div className="space-y-2 pt-1 max-w-xl">
              <div className="h-2 w-full overflow-hidden rounded-full bg-surface-muted">
                <div
                  className="h-full rounded-full bg-accent transition-transform duration-300 "
                  style={{ width: `${nextStatus.progressPercent.toFixed(1)}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-xs text-ink-muted">
                <span>
                  {nextStatus.currentPrayer?.label ?? 'Önceki vakit'}{' '}
                  <span className="font-mono-tabular">
                    {nextStatus.currentPrayer?.formattedTime ?? ''}
                  </span>
                </span>
                <span className="font-mono-tabular">
                  %{Math.round(nextStatus.progressPercent)} tamamlandı
                </span>
                <span>
                  {nextStatus.nextPrayer.label}{' '}
                  <span className="font-mono-tabular">
                    {nextStatus.nextPrayer.formattedTime}
                  </span>
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-[11px] text-gold-text">
                <span className="font-semibold">Kerâhat Vakitleri:</span>
                {schedule.kerahatWindows.map((w) => (
                  <span key={w.id} className="font-mono-tabular">
                    <span className="font-sans text-ink-muted ">
                      {w.id === 'israk'
                        ? 'İşrak'
                        : w.id === 'istiva'
                          ? 'İstivâ'
                          : 'İsfirâr'}{' '}
                    </span>
                    {w.startFormatted}–{w.endFormatted}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Astronomical Solar Horizon Arc */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center rounded-xl bg-canvas px-5 py-4 ">
            <svg
              viewBox="0 0 240 132"
              className="w-full max-w-[260px]"
              role="img"
              aria-label="Günlük namaz vakitleri gökyüzü yayı"
            >
              {/* Horizon line */}
              <line
                x1="16"
                y1={centerY}
                x2="224"
                y2={centerY}
                stroke="currentColor"
                className="text-border-strong "
                strokeWidth="1"
              />
              {/* Background semi-circle arc */}
              <path
                d={`M ${centerX - arcRadius} ${centerY} A ${arcRadius} ${arcRadius} 0 0 1 ${
                  centerX + arcRadius
                } ${centerY}`}
                fill="none"
                stroke="currentColor"
                className="text-border-strong "
                strokeWidth="2"
                strokeDasharray="3 4"
              />
              {/* Active traversed arc */}
              <path
                d={`M ${centerX - arcRadius} ${centerY} A ${arcRadius} ${arcRadius} 0 0 1 ${markerX.toFixed(
                  2
                )} ${markerY.toFixed(2)}`}
                fill="none"
                stroke="currentColor"
                className="text-accent-text"
                strokeWidth="2.5"
              />
              {/* Prayer station ticks */}
              {schedule.prayers.map((p, idx) => {
                const ratio = idx / (schedule.prayers.length - 1);
                const t = Math.PI * (1 - ratio);
                const px = centerX + arcRadius * Math.cos(t);
                const py = centerY - arcRadius * Math.sin(t);
                const isNext = p.key === nextStatus.nextPrayer.key;
                return (
                  <circle
                    key={p.key}
                    cx={px}
                    cy={py}
                    r={isNext ? 4 : 2.5}
                    className={
                      isNext
                        ? 'fill-gold'
                        : 'fill-ink-muted'
                    }
                  />
                );
              })}
              {/* Current sun/moon marker */}
              <circle
                cx={markerX}
                cy={markerY}
                r="7"
                className="fill-accent-text/25"
              />
              <circle
                cx={markerX}
                cy={markerY}
                r="4"
                className="fill-accent-text"
              />
              <text
                x="28"
                y="124"
                textAnchor="middle"
                className="fill-ink-muted text-[9px] font-medium"
              >
                İmsak
              </text>
              <text
                x="120"
                y="124"
                textAnchor="middle"
                className="fill-ink-muted text-[9px] font-medium"
              >
                Öğle
              </text>
              <text
                x="212"
                y="124"
                textAnchor="middle"
                className="fill-ink-muted text-[9px] font-medium"
              >
                Yatsı
              </text>
            </svg>
            <div className="mt-1 flex items-center gap-3 text-xs text-ink-secondary">
              <span>
                Kıble:{' '}
                <strong className="font-mono-tabular font-semibold text-ink">
                  {schedule.qiblaAngle.toFixed(1)}°
                </strong>{' '}
                {schedule.qiblaDirectionLabel}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">
                {schedule.distanceToMeccaKm.toLocaleString('tr-TR')} km
              </span>
            </div>
          </div>
        </div>

        {/* Workspace Toolbar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-divider pt-5 ">
          <div className="flex flex-wrap items-center gap-3">
            <label className="sr-only" htmlFor="method-select">
              Hesaplama Yöntemi
            </label>
            <select
              id="method-select"
              value={methodId}
              onChange={(e) =>
                onChangeMethod(e.target.value as CalculationMethodId)
              }
              className="min-h-[40px] rounded-lg border border-border-strong bg-surface-alt px-3 py-1.5 text-xs font-medium text-ink focus:border-accent-text focus:outline-none "
            >
              {CALCULATION_METHODS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>

            <div
              role="group"
              aria-label="İkindi mezhep seçimi"
              className="inline-flex items-center rounded-lg bg-surface-muted p-1 "
            >
              <button
                type="button"
                onClick={() => onChangeMadhab('Shafi')}
                className={`min-h-[32px] rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  madhabId === 'Shafi'
                    ? 'bg-surface-elevated text-ink shadow-xs '
                    : 'text-ink-secondary hover:text-ink '
                }`}
              >
                Standart İkindi
              </button>
              <button
                type="button"
                onClick={() => onChangeMadhab('Hanafi')}
                className={`min-h-[32px] rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  madhabId === 'Hanafi'
                    ? 'bg-surface-elevated text-ink shadow-xs '
                    : 'text-ink-secondary hover:text-ink '
                }`}
              >
                Hanefi İkindi
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenDesignStudio}
              className="theme-btn inline-flex min-h-[40px] items-center gap-2 border border-border-strong bg-surface-alt px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-accent-text hover:text-accent-text"
            >
              <Palette className="h-4 w-4 text-accent-text" aria-hidden="true" />
              <span>Tasarım: {designThemeName}</span>
              <span className="inline-flex items-center gap-1" aria-hidden="true">
                <span
                  className="h-2.5 w-2.5 rounded-full border border-border-strong"
                  style={{ backgroundColor: designSwatches.canvas }}
                />
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: designSwatches.accent }}
                />
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: designSwatches.gold }}
                />
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Açık tasarıma geç' : 'Koyu tasarıma geç'}
              title={isDark ? 'Açık tasarıma geç' : 'Koyu tasarıma geç'}
              className="theme-btn inline-flex min-h-[40px] min-w-[40px] items-center justify-center border border-border-strong bg-surface-alt px-2.5 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:text-ink"
            >
              {isDark ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <p className="mt-3 text-xs text-ink-muted">
          Aktif hesaplama:{' '}
          <span className="font-medium text-ink">
            {CALCULATION_METHODS.find((m) => m.id === methodId)?.label}
          </span>
          {' · '}
          {CALCULATION_METHODS.find((m) => m.id === methodId)?.description}
        </p>
      </div>

      {/* 6 Daily Prayer Times Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        {schedule.prayers.map((prayer) => {
          const isNext = prayer.key === nextStatus.nextPrayer.key;
          const isCurrent = prayer.key === nextStatus.currentPrayer?.key;

          return (
            <div
              key={prayer.key}
              className={`flex sm:flex-col items-center sm:items-start justify-between rounded-xl border p-4 sm:p-5 transition-colors ${
                isNext
                  ? 'border-accent-text bg-accent/10 '
                  : isCurrent
                  ? 'border-gold/45 bg-surface '
                  : 'border-border-subtle bg-surface '
              }`}
            >
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="text-base font-semibold text-ink">
                    {prayer.label}
                  </span>
                </div>
                <p className="text-xs text-ink-muted">
                  {isNext
                    ? 'Sıradaki vakit'
                    : isCurrent
                    ? 'İçinde olunan vakit'
                    : prayer.arabicHint}
                </p>
              </div>

              <div
                className={`font-mono-tabular text-2xl sm:text-3xl font-semibold sm:mt-4 ${
                  isNext
                    ? 'text-accent-text'
                    : 'text-ink'
                }`}
              >
                {prayer.formattedTime}
              </div>
            </div>
          );
        })}
      </div>

      {/* Extended, Sunnah & Qibla Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="rounded-xl border border-border-subtle bg-surface px-4 py-3.5 ">
          <div className="text-xs text-ink-muted">
            Sabah
          </div>
          <div className="mt-1 font-mono-tabular text-lg font-semibold">
            {schedule.extended.sabah}
          </div>
        </div>

        <div className="rounded-xl border border-border-subtle bg-surface px-4 py-3.5 ">
          <div className="text-xs text-ink-muted">
            İşrak
          </div>
          <div className="mt-1 font-mono-tabular text-lg font-semibold">
            {schedule.extended.israk}
          </div>
        </div>

        <div className="rounded-xl border border-border-subtle bg-surface px-4 py-3.5 ">
          <div className="text-xs text-ink-muted">
            Asr-ı Sânî
          </div>
          <div className="mt-1 font-mono-tabular text-lg font-semibold">
            {schedule.extended.asrSani}
          </div>
        </div>

        <div className="rounded-xl border border-border-subtle bg-surface px-4 py-3.5 ">
          <div className="text-xs text-ink-muted">
            Gece Yarısı
          </div>
          <div className="mt-1 font-mono-tabular text-lg font-semibold">
            {schedule.sunnah.middleOfTheNight}
          </div>
        </div>

        <div className="rounded-xl border border-border-subtle bg-surface px-4 py-3.5 ">
          <div className="text-xs text-ink-muted">
            Teheccüd
          </div>
          <div className="mt-1 font-mono-tabular text-lg font-semibold">
            {schedule.sunnah.lastThirdOfTheNight}
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenQibla}
          className="flex items-center justify-between rounded-xl border border-border-subtle bg-surface px-4 py-3.5 text-left transition-colors hover:border-accent-text "
        >
          <div className="min-w-0">
            <div className="text-xs text-ink-muted truncate">
              Kıble Açısı
            </div>
            <div className="mt-1 font-mono-tabular text-lg font-semibold text-accent-text truncate">
              {schedule.qiblaAngle.toFixed(1)}°
            </div>
          </div>
          <Compass className="h-5 w-5 shrink-0 text-accent-text" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}

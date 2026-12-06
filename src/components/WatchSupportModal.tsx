import { useEffect, useState } from 'react';
import {
  BellRing,
  Check,
  Maximize2,
  Send,
  Smartphone,
  Watch,
  X,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import {
  CalculationMethodId,
  DailyPrayerSchedule,
  LocationInfo,
  MadhabId,
  NotificationSettings,
  TemkinOffsets,
} from '../types/prayer';
import { ZikirState } from '../types/zikir';
import { dispatchWatchSummaryNotification } from '../utils/notifications';
import { NextPrayerStatus } from '../utils/prayerCalculator';
import { WatchModeView, WatchShape } from './WatchModeView';

interface WatchSupportModalProps {
  isOpen: boolean;
  onClose: () => void;
  location: LocationInfo;
  now: Date;
  schedule: DailyPrayerSchedule;
  nextStatus: NextPrayerStatus;
  zikirState: ZikirState;
  onZikirIncrement: () => void;
  onZikirDecrement: () => void;
  onZikirResetCurrent: () => void;
  onZikirSelect: (id: string) => void;
  methodId: CalculationMethodId;
  onChangeMethod: (method: CalculationMethodId) => void;
  madhabId: MadhabId;
  onChangeMadhab: (madhab: MadhabId) => void;
  temkinOffsets: TemkinOffsets;
  onChangeTemkinOffsets: (next: TemkinOffsets) => void;
  notificationSettings: NotificationSettings;
  onUpdateNotifications: (next: NotificationSettings) => void;
  onOpenWatchFullscreen: () => void;
}

export function WatchSupportModal({
  isOpen,
  onClose,
  location,
  now,
  schedule,
  nextStatus,
  zikirState,
  onZikirIncrement,
  onZikirDecrement,
  onZikirResetCurrent,
  onZikirSelect,
  methodId,
  onChangeMethod,
  madhabId,
  onChangeMadhab,
  temkinOffsets,
  onChangeTemkinOffsets,
  notificationSettings,
  onUpdateNotifications,
  onOpenWatchFullscreen,
}: WatchSupportModalProps) {
  const { dict, dir } = useLanguage();
  const [watchShape, setWatchShape] = useState<WatchShape>('round');
  const [guideTab, setGuideTab] = useState<'wearos' | 'all'>('wearos');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const watchMirrorEnabled = notificationSettings.watchAlertsEnabled ?? true;

  useEffect(() => {
    if (!isOpen) return;
    setStatusMessage(null);
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSendWatchTest = async () => {
    const title = `${nextStatus.nextPrayer.label} ${nextStatus.nextPrayer.formattedTime} · ${location.name}`;
    const body = `${dict.prayer.remainingShort}: ${nextStatus.countdownFormatted} · ${schedule.prayers
      .slice(0, 6)
      .map((p) => `${p.label} ${p.formattedTime}`)
      .join(' · ')}`;
    await dispatchWatchSummaryNotification(title, body);
    setStatusMessage(dict.watch.testSentStatus);
  };

  return (
    <div
      dir={dir}
      role="dialog"
      aria-modal="true"
      aria-labelledby="watch-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto theme-card rounded-2xl border border-border-subtle bg-surface p-6 shadow-xl space-y-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-divider pb-4">
          <div>
            <div className="text-xs font-medium text-accent-text">
              {dict.watch.modalTitle}
            </div>
            <h2
              id="watch-modal-title"
              className="mt-1 font-display text-xl sm:text-2xl font-semibold text-ink"
            >
              {dict.modals.watchTitle}
            </h2>
            <p className="mt-1 text-xs text-ink-muted">{dict.watch.modalSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={dict.app.close}
            className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg text-ink-muted hover:bg-surface-muted"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Interactive Watch Preview + Controls */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center rounded-xl border border-border-subtle bg-canvas p-4">
          <div className="md:col-span-6 flex flex-col items-center justify-center">
            <div className="h-3.5 w-20 rounded-t-lg bg-[#24312C]" />
            <WatchModeView
              location={location}
              now={now}
              schedule={schedule}
              nextStatus={nextStatus}
              zikirState={zikirState}
              onZikirIncrement={onZikirIncrement}
              onZikirDecrement={onZikirDecrement}
              onZikirResetCurrent={onZikirResetCurrent}
              onZikirSelect={onZikirSelect}
              methodId={methodId}
              onChangeMethod={onChangeMethod}
              madhabId={madhabId}
              onChangeMadhab={onChangeMadhab}
              temkinOffsets={temkinOffsets}
              onChangeTemkinOffsets={onChangeTemkinOffsets}
              embedded
              shape={watchShape}
            />
            <div className="h-3.5 w-20 rounded-b-lg bg-[#24312C]" />
            <p className="mt-2 text-center text-[11px] text-ink-muted">
              {dict.watch.previewControlsHint}
            </p>
          </div>

          <div className="md:col-span-6 space-y-3">
            <div className="space-y-1.5">
              <div className="text-xs font-medium text-ink-secondary">
                {dict.watch.dialShapeLabel}
              </div>
              <div className="grid grid-cols-2 gap-1 rounded-lg bg-surface-muted p-1">
                <button
                  type="button"
                  onClick={() => setWatchShape('round')}
                  className={`min-h-[36px] rounded-md px-2.5 text-xs font-medium transition-colors ${
                    watchShape === 'round'
                      ? 'bg-surface-elevated text-ink shadow-xs'
                      : 'text-ink-secondary'
                  }`}
                >
                  {dict.watch.dialRound}
                </button>
                <button
                  type="button"
                  onClick={() => setWatchShape('square')}
                  className={`min-h-[36px] rounded-md px-2.5 text-xs font-medium transition-colors ${
                    watchShape === 'square'
                      ? 'bg-surface-elevated text-ink shadow-xs'
                      : 'text-ink-secondary'
                  }`}
                >
                  {dict.watch.dialSquare}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-xl border border-border-subtle bg-surface px-3.5 py-3">
              <div>
                <div className="text-xs font-semibold text-ink">
                  {dict.watch.mirrorTitle}
                </div>
                <div className="mt-0.5 text-[11px] text-ink-muted">
                  {dict.watch.mirrorSubtitle}
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={watchMirrorEnabled}
                onClick={() =>
                  onUpdateNotifications({
                    ...notificationSettings,
                    watchAlertsEnabled: !watchMirrorEnabled,
                  })
                }
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
                  watchMirrorEnabled
                    ? 'bg-accent'
                    : 'bg-border-strong'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                    watchMirrorEnabled ? 'translate-x-6 rtl:-translate-x-6' : 'translate-x-1 rtl:-translate-x-1'
                  }`}
                />
              </button>
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={onOpenWatchFullscreen}
                className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2 text-xs font-medium text-on-accent hover:bg-accent-hover"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                <span>{dict.watch.openFullscreenBtn}</span>
              </button>

              <button
                type="button"
                onClick={handleSendWatchTest}
                className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl border border-border-strong bg-surface px-4 py-2 text-xs font-medium text-ink hover:border-accent-text"
              >
                <Send className="h-3.5 w-3.5 text-accent-text" />
                <span>{dict.watch.sendTestWatch}</span>
              </button>
            </div>
          </div>
        </div>

        {statusMessage && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-xl border border-accent-text/30 bg-accent/10 px-3.5 py-2.5 text-xs text-accent-text"
          >
            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}

        {/* Setup Guide Tabs for ALL Android Watch Ecosystems */}
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-1 rounded-lg bg-surface-muted p-1">
            <button
              type="button"
              onClick={() => setGuideTab('wearos')}
              className={`min-h-[38px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors flex items-center justify-center gap-1.5 ${
                guideTab === 'wearos'
                  ? 'bg-surface-elevated text-ink shadow-xs'
                  : 'text-ink-secondary'
              }`}
            >
              <Watch className="h-3.5 w-3.5" />
              <span>{dict.watch.tabWearOs}</span>
            </button>
            <button
              type="button"
              onClick={() => setGuideTab('all')}
              className={`min-h-[38px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors flex items-center justify-center gap-1.5 ${
                guideTab === 'all'
                  ? 'bg-surface-elevated text-ink shadow-xs'
                  : 'text-ink-secondary'
              }`}
            >
              <BellRing className="h-3.5 w-3.5" />
              <span>{dict.watch.tabOtherBrands}</span>
            </button>
          </div>

          {guideTab === 'wearos' ? (
            <div className="rounded-xl border border-divider bg-surface-alt p-4 text-xs text-ink-secondary space-y-2.5">
              <div className="font-semibold text-ink">
                {dict.watch.wearGuideTitle} · {dict.watch.wearBrandsList}
              </div>
              <ol className="list-decimal ps-4 space-y-1.5 leading-relaxed">
                <li>{dict.watch.wearStep1}</li>
                <li>{dict.watch.wearStep2}</li>
                <li>{dict.watch.wearStep3}</li>
              </ol>
            </div>
          ) : (
            <div className="rounded-xl border border-divider bg-surface-alt p-4 text-xs text-ink-secondary space-y-2.5">
              <div className="flex items-center gap-2 font-semibold text-ink">
                <Smartphone className="h-3.5 w-3.5 text-accent-text" />
                <span>{dict.watch.brandsGuideTitle} · {dict.watch.otherBrandsList}</span>
              </div>
              <ol className="list-decimal ps-4 space-y-1.5 leading-relaxed">
                <li>{dict.watch.brandsStep1}</li>
                <li>{dict.watch.brandsStep2}</li>
                <li>{dict.watch.brandsStep3}</li>
              </ol>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

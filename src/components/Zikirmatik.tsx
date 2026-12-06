import { useState } from 'react';
import {
  ArrowRight,
  Check,
  Minus,
  Plus,
  RotateCcw,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { ZikirItem, ZikirState } from '../types/zikir';

interface ZikirmatikProps {
  state: ZikirState;
  onIncrement: () => void;
  onDecrement: () => void;
  onResetCurrent: () => void;
  onSelectZikir: (id: string) => void;
  onAddCustomZikir: (title: string, target: number) => void;
  onDeleteCustomZikir: (id: string) => void;
  onToggleSetting: (
    key: 'soundEnabled' | 'vibrationEnabled' | 'tesbihatChainEnabled'
  ) => void;
}

export function Zikirmatik({
  state,
  onIncrement,
  onDecrement,
  onResetCurrent,
  onSelectZikir,
  onAddCustomZikir,
  onDeleteCustomZikir,
  onToggleSetting,
}: ZikirmatikProps) {
  const { bcp47, dict } = useLanguage();
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newTarget, setNewTarget] = useState('33');
  const [formError, setFormError] = useState<string | null>(null);

  const activeItem: ZikirItem =
    state.items.find((i) => i.id === state.activeId) ?? state.items[0];

  const target = Math.max(1, activeItem.target);
  const progressRatio = Math.min(1, activeItem.count / target);
  const radius = 104;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progressRatio);
  const isTargetReached = activeItem.count >= target;

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTitle.trim();
    const parsedTarget = Number(newTarget);
    if (!trimmed) {
      setFormError(dict.zikir.emptyTitleErr);
      return;
    }
    if (!Number.isFinite(parsedTarget) || parsedTarget < 1 || parsedTarget > 100000) {
      setFormError(dict.zikir.invalidTargetErr);
      return;
    }
    setFormError(null);
    onAddCustomZikir(trimmed, Math.round(parsedTarget));
    setNewTitle('');
    setNewTarget('33');
    setShowAddForm(false);
  };

  return (
    <section className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left/Main Digital Counter Instrument */}
        <div className="lg:col-span-7 theme-card rounded-2xl border border-border-subtle bg-surface p-6 sm:p-8 ">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-divider pb-5 ">
            <div>
              <p className="text-xs font-medium text-accent-text">
                {dict.zikir.instrumentTag}
              </p>
              <h1 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-ink">
                {activeItem.title}
              </h1>
              {activeItem.meaning && (
                <p className="mt-1 text-xs text-ink-muted">
                  {activeItem.meaning}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleSetting('soundEnabled')}
                aria-label={dict.zikir.instrumentTag}
                className={`inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border px-2.5 text-xs font-medium transition-colors ${
                  state.soundEnabled
                    ? 'border-accent-text/30 bg-accent/10 text-accent-text '
                    : 'border-border-strong bg-surface-alt text-ink-secondary '
                }`}
              >
                {state.soundEnabled ? (
                  <Volume2 className="h-4 w-4" />
                ) : (
                  <VolumeX className="h-4 w-4" />
                )}
              </button>

              <button
                type="button"
                onClick={onResetCurrent}
                aria-label={dict.app.reset}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-border-strong bg-surface-alt px-3 py-1.5 text-xs font-medium text-ink-secondary hover:text-ink "
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{dict.app.reset}</span>
              </button>
            </div>
          </div>

          {/* Arabic Calligraphic Display if available */}
          {activeItem.arabic && (
            <div className="mt-5 text-center">
              <p
                dir="rtl"
                lang="ar"
                className="font-serif text-2xl sm:text-3xl text-ink"
              >
                {activeItem.arabic}
              </p>
            </div>
          )}

          {/* Interactive Circular Counter Ring */}
          <div className="mt-6 flex flex-col items-center">
            <button
              type="button"
              onClick={onIncrement}
              aria-label={`${activeItem.title}: ${activeItem.count}`}
              className="group relative flex h-64 w-64 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent active:scale-[0.985] transition-transform duration-100 select-none"
            >
              <svg
                viewBox="0 0 240 240"
                className="absolute inset-0 h-full w-full -rotate-90"
                aria-hidden="true"
              >
                <circle
                  cx="120"
                  cy="120"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  className="text-divider "
                />
                <circle
                  cx="120"
                  cy="120"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className={`transition-[stroke-dashoffset] duration-150 ${
                    isTargetReached
                      ? 'text-gold'
                      : 'text-accent-text '
                  }`}
                />
              </svg>

              <div className="relative flex h-48 w-48 flex-col items-center justify-center rounded-full border border-border-subtle bg-surface-alt transition-colors group-hover:bg-surface-muted ">
                <span className="text-xs font-medium text-ink-muted">
                  {isTargetReached
                    ? dict.zikir.targetReached
                    : dict.zikir.tapToCount}
                </span>
                <span
                  dir="ltr"
                  className="mt-1 font-mono-tabular text-5xl sm:text-6xl font-semibold tracking-tight text-ink"
                >
                  {activeItem.count}
                </span>
                <span className="mt-1.5 font-mono-tabular text-xs text-ink-secondary">
                  {dict.zikir.target} {activeItem.target} · {dict.zikir.round}{' '}
                  {activeItem.rounds}
                </span>
              </div>
            </button>

            {/* Tactile Action Row */}
            <div className="mt-6 flex w-full max-w-sm items-center gap-3">
              <button
                type="button"
                onClick={onDecrement}
                disabled={activeItem.count <= 0}
                aria-label="-1"
                className="inline-flex min-h-[48px] min-w-[56px] items-center justify-center rounded-xl border border-border-strong bg-surface-alt text-ink-secondary hover:text-ink disabled:opacity-40 "
              >
                <Minus className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onIncrement}
                className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-medium text-on-accent transition-colors hover:bg-accent-hover active:scale-[0.99] "
              >
                <Plus className="h-4 w-4" />
                <span>{dict.zikir.incrementButton}</span>
              </button>
            </div>
          </div>

          {/* Daily Summary & Chain Mode Toggle */}
          <div className="mt-7 grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-divider pt-5 ">
            <div className="rounded-xl bg-surface-alt px-4 py-3 ">
              <div className="text-xs text-ink-muted">
                {dict.zikir.todayTotal}
              </div>
              <div
                dir="ltr"
                className="mt-0.5 font-mono-tabular text-xl font-semibold text-accent-text"
              >
                {state.dailyTotal.toLocaleString(bcp47)}
              </div>
            </div>

            <div className="rounded-xl bg-surface-alt px-4 py-3 ">
              <div className="text-xs text-ink-muted">
                {dict.zikir.allTimeTotal}
              </div>
              <div
                dir="ltr"
                className="mt-0.5 font-mono-tabular text-xl font-semibold"
              >
                {state.allTimeTotal.toLocaleString(bcp47)}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onToggleSetting('tesbihatChainEnabled')}
              className={`flex flex-col justify-center rounded-xl border px-4 py-3 text-start transition-colors ${
                state.tesbihatChainEnabled
                  ? 'border-accent-text/40 bg-accent/10 '
                  : 'border-border-subtle bg-surface-alt '
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs font-medium">
                <span>{dict.zikir.chainTitle}</span>
                {state.tesbihatChainEnabled && (
                  <Check className="h-3.5 w-3.5 text-accent-text" />
                )}
              </div>
              <div className="mt-0.5 text-[11px] text-ink-muted">
                {state.tesbihatChainEnabled
                  ? dict.zikir.chainOn
                  : dict.zikir.chainOff}
              </div>
            </button>
          </div>
        </div>

        {/* Right Panel: Presets & Custom Zikir List */}
        <div className="lg:col-span-5 theme-card rounded-2xl border border-border-subtle bg-surface p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-divider pb-4 ">
            <div>
              <h2 className="font-display text-lg font-semibold text-ink">
                {dict.zikir.listTitle}
              </h2>
              <p className="text-xs text-ink-muted">
                {dict.zikir.listSubtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-border-strong bg-surface-alt px-3 py-1.5 text-xs font-medium text-ink hover:border-accent-text whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{dict.zikir.addCustom}</span>
            </button>
          </div>

          {showAddForm && (
            <form
              onSubmit={handleAddSubmit}
              className="rounded-xl border border-border-subtle bg-surface-alt p-4 space-y-3 "
            >
              <div>
                <label
                  htmlFor="zikir-title-input"
                  className="block text-xs font-medium text-ink-secondary mb-1"
                >
                  {dict.zikir.titleInputLabel}
                </label>
                <input
                  id="zikir-title-input"
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder={dict.zikir.titleInputPlaceholder}
                  className="w-full min-h-[42px] rounded-lg border border-border-strong bg-surface px-3 text-sm focus:border-accent-text focus:outline-none "
                />
              </div>

              <div className="grid grid-cols-2 gap-3 items-end">
                <div>
                  <label
                    htmlFor="zikir-target-input"
                    className="block text-xs font-medium text-ink-secondary mb-1"
                  >
                    {dict.zikir.targetInputLabel}
                  </label>
                  <input
                    id="zikir-target-input"
                    type="number"
                    min={1}
                    max={100000}
                    dir="ltr"
                    value={newTarget}
                    onChange={(e) => setNewTarget(e.target.value)}
                    className="w-full min-h-[42px] rounded-lg border border-border-strong bg-surface px-3 font-mono-tabular text-sm focus:border-accent-text focus:outline-none "
                  />
                </div>

                <button
                  type="submit"
                  className="min-h-[42px] rounded-lg bg-accent px-4 text-xs font-medium text-on-accent hover:bg-accent-hover "
                >
                  {dict.zikir.addSubmit}
                </button>
              </div>

              {formError && (
                <p className="text-xs text-danger">
                  {formError}
                </p>
              )}
            </form>
          )}

          <div className="divide-y divide-divider">
            {state.items.map((item) => {
              const isSelected = item.id === activeItem.id;
              return (
                <div
                  key={item.id}
                  className={`flex items-center justify-between gap-2 py-2.5 px-2 rounded-lg transition-colors ${
                    isSelected
                      ? 'bg-accent/10 '
                      : 'hover:bg-surface-alt'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectZikir(item.id)}
                    className="flex min-h-[44px] flex-1 items-center justify-between gap-3 text-start min-w-0"
                  >
                    <div className="min-w-0">
                      <div
                        className={`text-sm font-medium truncate ${
                          isSelected
                            ? 'text-accent-text'
                            : 'text-ink'
                        }`}
                      >
                        {item.title}
                      </div>
                      <div className="text-xs text-ink-muted">
                        {dict.zikir.round} {item.rounds} · {dict.zikir.target}{' '}
                        {item.target}
                      </div>
                    </div>

                    <div
                      dir="ltr"
                      className="font-mono-tabular text-sm font-semibold text-ink shrink-0"
                    >
                      {item.count}/{item.target}
                    </div>
                  </button>

                  {item.isCustom && (
                    <button
                      type="button"
                      onClick={() => onDeleteCustomZikir(item.id)}
                      aria-label={`${item.title}`}
                      className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg text-ink-muted hover:bg-danger-soft hover:text-danger "
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

interface ZikirmatikQuickCardProps {
  state: ZikirState;
  onIncrement: () => void;
  onResetCurrent: () => void;
  onSelectZikir: (id: string) => void;
  onOpenFullZikirmatik: () => void;
}

export function ZikirmatikQuickCard({
  state,
  onIncrement,
  onResetCurrent,
  onSelectZikir,
  onOpenFullZikirmatik,
}: ZikirmatikQuickCardProps) {
  const { bcp47, dict } = useLanguage();
  const activeItem =
    state.items.find((i) => i.id === state.activeId) ?? state.items[0];
  const progressPct = Math.min(
    100,
    Math.round((activeItem.count / Math.max(1, activeItem.target)) * 100)
  );
  const quickPresets = state.items.slice(0, 3);

  return (
    <section
      aria-label={dict.sections.zikirmatik}
      className="theme-card rounded-2xl border border-border-subtle bg-surface p-5 sm:p-6 "
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-ink-muted">
            <span>{dict.zikir.instrumentTag}</span>
            <span aria-hidden="true">·</span>
            <span>
              {dict.zikir.todayTotal}: {state.dailyTotal.toLocaleString(bcp47)}
            </span>
          </div>
          <div className="flex flex-wrap items-baseline gap-3">
            <h2 className="font-display text-xl font-semibold text-ink">
              {activeItem.title}
            </h2>
            {activeItem.arabic && (
              <span
                dir="rtl"
                lang="ar"
                className="font-serif text-lg text-accent-text"
              >
                {activeItem.arabic}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1 rounded-lg bg-surface-muted p-1 ">
            {quickPresets.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectZikir(preset.id)}
                className={`min-h-[34px] rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  preset.id === activeItem.id
                    ? 'bg-surface-elevated text-ink shadow-xs '
                    : 'text-ink-secondary hover:text-ink '
                }`}
              >
                {preset.title}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onResetCurrent}
            aria-label={dict.app.reset}
            className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl border border-border-strong bg-surface-alt text-ink-secondary hover:text-ink "
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onIncrement}
            className="inline-flex min-h-[44px] items-center gap-2.5 rounded-xl bg-accent px-4 py-2.5 text-sm font-medium text-on-accent transition-colors hover:bg-accent-hover active:scale-[0.98] whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span dir="ltr" className="font-mono-tabular font-semibold">
              {activeItem.count} / {activeItem.target}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenFullZikirmatik}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-border-strong bg-surface-alt px-3.5 py-2 text-xs font-medium text-ink hover:border-accent-text whitespace-nowrap"
          >
            <span>{dict.sections.zikirmatik}</span>
            <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
          </button>
        </div>
      </div>

      {/* Subtle progress bar */}
      <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
        <div
          className="h-full rounded-full bg-accent transition-[width] duration-150 "
          style={{ width: `${progressPct}%` }}
        />
      </div>
    </section>
  );
}

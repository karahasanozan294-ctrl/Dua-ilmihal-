import { useEffect, useState } from 'react';
import {
  Check,
  Palette,
  RotateCcw,
  Shapes,
  Sparkles,
  Type,
  X,
} from 'lucide-react';
import {
  DEFAULT_DESIGN_PREFS,
  DESIGN_THEMES,
  DesignPreferences,
  DesignThemeId,
  FONT_PRESETS,
  FontPresetId,
  PATTERN_PRESETS,
  PatternPresetId,
  RADIUS_PRESETS,
  RadiusPresetId,
} from '../data/themes';
import { useLanguage } from '../i18n/LanguageContext';

interface DesignStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  preferences: DesignPreferences;
  onChangePreferences: (next: DesignPreferences) => void;
}

type ModeFilter = 'all' | 'light' | 'dark';

export function DesignStudioModal({
  isOpen,
  onClose,
  preferences,
  onChangePreferences,
}: DesignStudioModalProps) {
  const { dict } = useLanguage();
  const [modeFilter, setModeFilter] = useState<ModeFilter>('all');

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filteredThemes = DESIGN_THEMES.filter((t) =>
    modeFilter === 'all' ? true : t.mode === modeFilter
  );
  const lightCount = DESIGN_THEMES.filter((t) => t.mode === 'light').length;
  const darkCount = DESIGN_THEMES.filter((t) => t.mode === 'dark').length;

  const activeTheme =
    DESIGN_THEMES.find((t) => t.id === preferences.themeId) ?? DESIGN_THEMES[0];

  const handleSelectTheme = (themeId: DesignThemeId) => {
    onChangePreferences({
      ...preferences,
      themeId,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="design-studio-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/55 backdrop-blur-xs transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Container */}
      <div className="theme-card relative z-10 flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-t-3xl sm:rounded-2xl border border-border-subtle bg-surface text-ink shadow-2xl">
        {/* Sticky Header */}
        <div className="flex items-start justify-between gap-4 border-b border-divider bg-surface-alt px-5 py-4 sm:px-6 sm:py-5">
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2">
              <Palette
                className="h-5 w-5 shrink-0 text-accent-text"
                aria-hidden="true"
              />
              <h2
                id="design-studio-title"
                className="font-display text-lg sm:text-xl font-semibold text-ink"
              >
                {dict.designModal.title}
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-ink-muted">
              {dict.designModal.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={dict.app.close}
            className="theme-btn inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center border border-border-strong bg-surface text-ink-secondary hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Studio Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6 space-y-7">
          {/* Section 1: Theme Gallery */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-ink">
                  {dict.designModal.galleryTitle}
                </h3>
                <p className="text-xs text-ink-muted">
                  {dict.designModal.activeDesign}:{' '}
                  <span className="font-semibold text-accent-text">
                    {activeTheme.name}
                  </span>{' '}
                  · {activeTheme.subtitle}
                </p>
              </div>

              <div
                role="tablist"
                aria-label={dict.designModal.galleryTitle}
                className="inline-flex rounded-lg bg-surface-muted p-1"
              >
                {(
                  [
                    {
                      id: 'all',
                      label: `${dict.designModal.filterAll} (${DESIGN_THEMES.length})`,
                    },
                    { id: 'light', label: `${dict.designModal.filterLight} (${lightCount})` },
                    { id: 'dark', label: `${dict.designModal.filterDark} (${darkCount})` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={modeFilter === tab.id}
                    onClick={() => setModeFilter(tab.id)}
                    className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      modeFilter === tab.id
                        ? 'bg-surface-elevated text-ink shadow-xs'
                        : 'text-ink-secondary hover:text-ink'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {filteredThemes.map((t) => {
                const isSelected = preferences.themeId === t.id;
                const p = t.palette;
                const previewFont = FONT_PRESETS[t.defaultFont].display;
                const previewRadius = RADIUS_PRESETS[t.defaultRadius].inner;

                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleSelectTheme(t.id)}
                    aria-pressed={isSelected}
                    className={`theme-card-inner group flex flex-col overflow-hidden border text-start transition-all ${
                      isSelected
                        ? 'border-accent ring-2 ring-accent/25 bg-surface-alt'
                        : 'border-border-subtle bg-surface-alt hover:border-border-strong'
                    }`}
                  >
                    {/* Live Miniature Architectural Preview */}
                    <div
                      className="relative w-full p-3 border-b"
                      style={{
                        backgroundColor: p.canvas,
                        borderColor: p.border,
                        backgroundImage:
                          t.defaultPattern === 'ottoman'
                            ? `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='36' height='36' viewBox='0 0 80 80'%3E%3Cg fill='none' stroke='%23B07C1B' stroke-opacity='0.18' stroke-width='1.5'%3E%3Cpath d='M40 12c6 9 11 17 11 25 0 7-5 12-11 12s-11-5-11-12c0-8 5-16 11-25z'/%3E%3Cpath d='M29 36c-6-5-10-12-8-19 5 4 9 10 11 16'/%3E%3Cpath d='M51 36c6-5 10-12 8-19-5 4-9 10-11 16'/%3E%3C/g%3E%3C/svg%3E")`
                            : t.defaultPattern === 'geometric'
                            ? `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='28' height='28' viewBox='0 0 64 64'%3E%3Cg fill='none' stroke='%23888888' stroke-opacity='0.14' stroke-width='1.2'%3E%3Crect x='14' y='14' width='36' height='36'/%3E%3Crect x='14' y='14' width='36' height='36' transform='rotate(45 32 32)'/%3E%3C/g%3E%3C/svg%3E")`
                            : undefined,
                      }}
                    >
                      {/* Mini App Card inside Preview */}
                      <div
                        className="p-2.5 border"
                        style={{
                          backgroundColor: p.surface,
                          borderColor:
                            t.defaultPattern === 'ottoman' ? p.gold : p.border,
                          borderRadius: previewRadius,
                          boxShadow:
                            t.defaultPattern === 'ottoman'
                              ? `inset 0 2px 0 0 ${p.gold}`
                              : t.defaultPattern === 'frame'
                              ? `inset 0 2px 0 0 ${p.accent}`
                              : undefined,
                        }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="text-[10px] font-semibold truncate"
                            style={{ color: p.accentText }}
                          >
                            {dict.header.design}
                          </span>
                          <span
                            className="font-arabic text-xs leading-none"
                            style={{ color: p.text }}
                            dir="rtl"
                          >
                            بِسْمِ اللّٰهِ
                          </span>
                        </div>

                        <div
                          dir="ltr"
                          className="mt-1.5 text-sm font-semibold leading-tight"
                          style={{
                            color: p.text,
                            fontFamily: previewFont,
                          }}
                        >
                          02:14:08
                        </div>

                        <div className="mt-2 flex items-center gap-1.5">
                          <div
                            className="h-1.5 flex-1 rounded-full overflow-hidden"
                            style={{ backgroundColor: p.surfaceMuted }}
                          >
                            <div
                              className="h-full w-2/3 rounded-full"
                              style={{ backgroundColor: p.accent }}
                            />
                          </div>
                          <span
                            className="h-2.5 w-2.5 rounded-full shrink-0 border"
                            style={{
                              backgroundColor: p.gold,
                              borderColor: p.border,
                            }}
                          />
                        </div>
                      </div>

                      {isSelected && (
                        <span
                          className="absolute top-2 end-2 inline-flex h-5 w-5 items-center justify-center rounded-full shadow-xs"
                          style={{
                            backgroundColor: p.accent,
                            color: p.onAccent,
                          }}
                        >
                          <Check className="h-3 w-3" strokeWidth={3} />
                        </span>
                      )}
                    </div>

                    {/* Theme Name & Info */}
                    <div className="flex flex-1 flex-col justify-between p-3 space-y-1.5">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-ink truncate">
                            {t.name}
                          </span>
                          <span className="text-[10px] text-ink-muted shrink-0">
                            {t.mode === 'dark'
                              ? dict.designModal.darkLabel
                              : dict.designModal.lightLabel}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] leading-snug text-ink-muted line-clamp-2">
                          {t.description}
                        </p>
                      </div>

                      {/* Mini Color Swatch Strip */}
                      <div className="flex items-center gap-1.5 pt-1">
                        <span
                          className="h-3 w-3 rounded-full border border-border-strong"
                          style={{ backgroundColor: p.canvas }}
                          title="Zemin"
                        />
                        <span
                          className="h-3 w-3 rounded-full border border-border-strong"
                          style={{ backgroundColor: p.surface }}
                          title="Kart"
                        />
                        <span
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: p.accent }}
                          title="Ana Vurgu"
                        />
                        <span
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: p.gold }}
                          title="Altın Vurgu"
                        />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Section 2: Typography */}
          <section className="space-y-3 border-t border-divider pt-5">
            <div className="flex items-center gap-2">
              <Type className="h-4 w-4 text-accent-text" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-ink">
                {dict.designModal.typographyTitle}
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
              <button
                type="button"
                onClick={() =>
                  onChangePreferences({ ...preferences, fontPreset: 'auto' })
                }
                className={`theme-btn flex flex-col justify-between border p-3 text-start transition-colors ${
                  preferences.fontPreset === 'auto'
                    ? 'border-accent bg-accent/10 text-ink'
                    : 'border-border-subtle bg-surface-alt text-ink-secondary hover:border-border-strong'
                }`}
              >
                <div className="text-xs font-semibold">
                  {dict.designModal.themeCustom}
                </div>
                <div className="mt-1 text-[11px] text-ink-muted">
                  {FONT_PRESETS[activeTheme.defaultFont].label}
                </div>
              </button>

              {(
                Object.values(FONT_PRESETS) as Array<
                  (typeof FONT_PRESETS)[keyof typeof FONT_PRESETS]
                >
              ).map((fp) => {
                const isSelected = preferences.fontPreset === fp.id;
                return (
                  <button
                    key={fp.id}
                    type="button"
                    onClick={() =>
                      onChangePreferences({ ...preferences, fontPreset: fp.id })
                    }
                    className={`theme-btn flex flex-col justify-between border p-3 text-start transition-colors ${
                      isSelected
                        ? 'border-accent bg-accent/10 text-ink'
                        : 'border-border-subtle bg-surface-alt text-ink-secondary hover:border-border-strong'
                    }`}
                  >
                    <div
                      className="text-sm font-semibold text-ink"
                      style={{ fontFamily: fp.display }}
                    >
                      {fp.label}
                    </div>
                    <div className="mt-1 text-[11px] text-ink-muted truncate">
                      {fp.detail}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Section 3: Corner Geometry & Surface Pattern */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 border-t border-divider pt-5">
            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <Shapes
                  className="h-4 w-4 text-accent-text"
                  aria-hidden="true"
                />
                <h3 className="text-sm font-semibold text-ink">
                  {dict.designModal.radiusTitle}
                </h3>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {(
                  [
                    {
                      id: 'auto' as RadiusPresetId,
                      label: dict.designModal.themeCustom,
                      detail: RADIUS_PRESETS[activeTheme.defaultRadius].label,
                    },
                    ...Object.values(RADIUS_PRESETS).map((r) => ({
                      id: r.id as RadiusPresetId,
                      label: r.label,
                      detail: r.detail,
                    })),
                  ]
                ).map((item) => {
                  const isSelected = preferences.radiusPreset === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() =>
                        onChangePreferences({
                          ...preferences,
                          radiusPreset: item.id,
                        })
                      }
                      className={`theme-btn flex flex-col justify-between border p-3 text-start transition-colors ${
                        isSelected
                          ? 'border-accent bg-accent/10 text-ink'
                          : 'border-border-subtle bg-surface-alt text-ink-secondary hover:border-border-strong'
                      }`}
                    >
                      <div className="text-xs font-semibold text-ink">
                        {item.label}
                      </div>
                      <div className="mt-0.5 text-[11px] text-ink-muted">
                        {item.detail}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <Sparkles
                  className="h-4 w-4 text-accent-text"
                  aria-hidden="true"
                />
                <h3 className="text-sm font-semibold text-ink">
                  {dict.designModal.patternTitle}
                </h3>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {(
                  [
                    {
                      id: 'auto' as PatternPresetId,
                      label: dict.designModal.themeCustom,
                      detail: PATTERN_PRESETS[activeTheme.defaultPattern].label,
                    },
                    ...Object.values(PATTERN_PRESETS).map((p) => ({
                      id: p.id as PatternPresetId,
                      label: p.label,
                      detail: p.detail,
                    })),
                  ]
                ).map((item) => {
                  const isSelected = preferences.patternPreset === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() =>
                        onChangePreferences({
                          ...preferences,
                          patternPreset: item.id,
                        })
                      }
                      className={`theme-btn flex flex-col justify-between border p-3 text-start transition-colors ${
                        item.id === 'auto' ? 'col-span-2' : ''
                      } ${
                        isSelected
                          ? 'border-accent bg-accent/10 text-ink'
                          : 'border-border-subtle bg-surface-alt text-ink-secondary hover:border-border-strong'
                      }`}
                    >
                      <div className="text-xs font-semibold text-ink">
                        {item.label}
                      </div>
                      <div className="mt-0.5 text-[11px] text-ink-muted">
                        {item.detail}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-divider bg-surface-alt px-5 py-3.5 sm:px-6 pb-[max(0.875rem,env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={() => onChangePreferences(DEFAULT_DESIGN_PREFS)}
            className="theme-btn inline-flex min-h-[40px] items-center gap-2 border border-border-strong bg-surface px-3.5 py-2 text-xs font-medium text-ink-secondary hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{dict.designModal.resetDefault}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="theme-btn inline-flex min-h-[40px] items-center gap-2 bg-accent px-5 py-2 text-xs sm:text-sm font-semibold text-on-accent hover:bg-accent-hover"
          >
            <Check className="h-4 w-4" aria-hidden="true" />
            <span>{dict.designModal.applyDesign}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

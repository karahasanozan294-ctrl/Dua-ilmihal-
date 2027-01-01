import {
  ArrowRight,
  Bell,
  BookMarked,
  BookOpen,
  CalendarDays,
  Clock,
  Compass,
  EyeOff,
  Globe,
  GraduationCap,
  HandHeart,
  HardDrive,
  Mail,
  MapPin,
  Palette,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { AppSection, LibrarySubView } from './Header';

interface AboutSectionProps {
  version?: string;
  onNavigateSection: (section: AppSection, libraryView?: LibrarySubView) => void;
  onOpenDesignStudio: () => void;
  onOpenLocationModal: () => void;
}

export function AboutSection({
  version = '1.0.0',
  onNavigateSection,
  onOpenDesignStudio,
  onOpenLocationModal,
}: AboutSectionProps) {
  const { dict, meta } = useLanguage();
  const a = dict.about;

  const featureItems: {
    key: keyof typeof a.features;
    icon: typeof Clock;
    section: AppSection;
    libraryView?: LibrarySubView;
  }[] = [
    { key: 'prayers', icon: Clock, section: 'vakitler' },
    { key: 'qiblaImsakiye', icon: Compass, section: 'kible' },
    {
      key: 'quranLibrary',
      icon: BookOpen,
      section: 'kuran',
      libraryView: 'mushaf',
    },
    { key: 'learning', icon: Sparkles, section: 'kuranogren' },
    { key: 'prayerGuide', icon: GraduationCap, section: 'namazogretici' },
    { key: 'worshipTools', icon: HandHeart, section: 'zikirmatik' },
  ];

  const methodologyKeys: (keyof typeof a.methodologyItems)[] = [
    'prayerCalc',
    'qiblaHijri',
    'quranAudio',
    'classicalWorks',
  ];

  const privacyItems: {
    key: keyof typeof a.privacyItems;
    icon: typeof MapPin;
  }[] = [
    { key: 'noTracking', icon: EyeOff },
    { key: 'location', icon: MapPin },
    { key: 'localData', icon: HardDrive },
    { key: 'permissions', icon: ShieldCheck },
    { key: 'externalSources', icon: Globe },
    { key: 'contact', icon: Mail },
  ];

  return (
    <div dir={meta.dir} className="space-y-6">
      {/* Editorial Overview Header */}
      <section className="theme-card rounded-2xl border border-border-subtle bg-surface p-6 sm:p-8">
        <div className="max-w-3xl space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wider text-accent-text">
            {a.eyebrow}
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-ink [text-wrap:balance]">
            {a.title}
          </h2>
          <p className="text-sm sm:text-base leading-relaxed text-ink-secondary">
            {a.lead}
          </p>
          <p className="pt-1 font-mono-tabular text-xs font-medium text-ink-muted">
            {a.metaLine.replace('{version}', version)} · {a.developerNameLabel}: {a.developerName}
          </p>
        </div>

        {/* Quick Settings Actions */}
        <div className="mt-6 border-t border-divider pt-5">
          <div className="mb-3 text-xs font-semibold text-ink-muted">
            {a.quickActionsHeading}
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenLocationModal}
              className="theme-btn inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-border-strong bg-surface-alt px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:border-accent-text hover:text-accent-text whitespace-nowrap shrink-0"
            >
              <MapPin className="h-4 w-4 shrink-0 text-accent-text" aria-hidden="true" />
              <span>{a.openLocationModal}</span>
            </button>

            <button
              type="button"
              onClick={onOpenDesignStudio}
              className="theme-btn inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-border-strong bg-surface-alt px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:border-accent-text hover:text-accent-text whitespace-nowrap shrink-0"
            >
              <Palette className="h-4 w-4 shrink-0 text-accent-text" aria-hidden="true" />
              <span>{a.openDesignStudio}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigateSection('bildirimler')}
              className="theme-btn inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-border-strong bg-surface-alt px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:border-accent-text hover:text-accent-text whitespace-nowrap shrink-0"
            >
              <Bell className="h-4 w-4 shrink-0 text-accent-text" aria-hidden="true" />
              <span>{a.openNotifications}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigateSection('takvim')}
              className="theme-btn inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-border-strong bg-surface-alt px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:border-accent-text hover:text-accent-text whitespace-nowrap shrink-0"
            >
              <CalendarDays className="h-4 w-4 shrink-0 text-accent-text" aria-hidden="true" />
              <span>{a.openCalendar}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Core Modules & Direct Navigation */}
      <section className="theme-card rounded-2xl border border-border-subtle bg-surface p-6 sm:p-8">
        <div className="mb-6 space-y-1">
          <h3 className="font-display text-lg sm:text-xl font-semibold text-ink">
            {a.featuresHeading}
          </h3>
          <p className="text-xs sm:text-sm text-ink-secondary">
            {a.featuresSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
          {featureItems.map(({ key, icon: Icon, section, libraryView }) => {
            const item = a.features[key];
            return (
              <div
                key={key}
                className="flex flex-col justify-between border-t border-divider pt-4"
              >
                <div className="flex items-start gap-3.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-muted text-accent-text">
                    <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <h4 className="text-sm font-semibold text-ink">
                      {item.title}
                    </h4>
                    <p className="text-xs leading-relaxed text-ink-secondary">
                      {item.desc}
                    </p>
                  </div>
                </div>

                <div className="mt-3 ps-12">
                  <button
                    type="button"
                    onClick={() => onNavigateSection(section, libraryView)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-semibold text-accent-text hover:underline"
                  >
                    <span>{item.action}</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 rtl:rotate-180"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Methodology & Developer Two-Column Editorial Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <section className="lg:col-span-7 theme-card rounded-2xl border border-border-subtle bg-surface p-6 sm:p-8">
          <div className="mb-5 flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-muted text-accent-text">
              <BookMarked className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
            <div className="space-y-0.5">
              <h3 className="font-display text-lg font-semibold text-ink">
                {a.methodologyHeading}
              </h3>
              <p className="text-xs text-ink-secondary">
                {a.methodologySubtitle}
              </p>
            </div>
          </div>

          <div className="divide-y divide-divider">
            {methodologyKeys.map((key) => {
              const item = a.methodologyItems[key];
              return (
                <div key={key} className="py-4 first:pt-0 last:pb-0 space-y-1">
                  <h4 className="text-sm font-semibold text-ink">
                    {item.title}
                  </h4>
                  <p className="text-xs sm:text-[13px] leading-relaxed text-ink-secondary">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-5 theme-card flex flex-col justify-between rounded-2xl border border-border-subtle bg-surface p-6 sm:p-8">
          <div>
            <div className="mb-5 flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-muted text-accent-text">
                <UserCheck className="h-4.5 w-4.5" aria-hidden="true" />
              </div>
              <div className="space-y-0.5">
                <h3 className="font-display text-lg font-semibold text-ink">
                  {a.developerHeading}
                </h3>
                <p className="text-xs text-ink-secondary">
                  {a.developerSubtitle}
                </p>
              </div>
            </div>

            <p className="mb-5 text-xs sm:text-[13px] leading-relaxed text-ink-secondary">
              {a.developerBio}
            </p>

            <dl className="divide-y divide-divider text-xs sm:text-[13px]">
              <div className="flex items-center justify-between gap-4 py-3 first:pt-0">
                <dt className="text-ink-muted">{a.developerNameLabel}</dt>
                <dd className="font-semibold text-ink text-end">{a.developerName}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="text-ink-muted">{a.developerRoleLabel}</dt>
                <dd className="font-medium text-ink-secondary text-end">{a.developerRole}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="text-ink-muted">{a.developerPlatformsLabel}</dt>
                <dd className="font-medium text-ink-secondary text-end">{a.developerPlatforms}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-3 last:pb-0">
                <dt className="text-ink-muted">{a.developerEmailLabel}</dt>
                <dd className="text-end">
                  <a
                    href={`mailto:${a.developerEmail}`}
                    className="inline-flex min-h-[36px] items-center gap-1.5 font-medium text-accent-text hover:underline"
                  >
                    <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{a.developerEmail}</span>
                  </a>
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-5 border-t border-divider pt-4 text-[11px] leading-relaxed text-ink-muted">
            {a.footerNote}
          </div>
        </section>
      </div>

      {/* Full Privacy Policy Section */}
      <section
        id="privacy-policy"
        className="theme-card rounded-2xl border border-border-subtle bg-surface p-6 sm:p-8"
      >
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-muted text-accent-text">
              <ShieldCheck className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
            <div className="space-y-0.5">
              <h3 className="font-display text-lg sm:text-xl font-semibold text-ink">
                {a.privacyHeading}
              </h3>
              <p className="text-xs sm:text-sm text-ink-secondary">
                {a.privacySubtitle}
              </p>
            </div>
          </div>

          <div className="ps-12 sm:ps-0 font-mono-tabular text-xs font-medium text-ink-muted sm:text-end">
            {a.privacyUpdated}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
          {privacyItems.map(({ key, icon: Icon }) => {
            const item = a.privacyItems[key];
            return (
              <article
                key={key}
                className="border-t border-divider pt-4 space-y-1.5"
              >
                <div className="flex items-start gap-3">
                  <Icon
                    className="mt-0.5 h-4 w-4 shrink-0 text-accent-text"
                    aria-hidden="true"
                  />
                  <div className="space-y-1">
                    <h4 className="text-sm font-semibold text-ink">
                      {item.title}
                    </h4>
                    <p className="text-xs sm:text-[13px] leading-relaxed text-ink-secondary">
                      {item.desc}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}

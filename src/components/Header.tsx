import { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  BookMarked,
  BookOpen,
  CalendarDays,
  CalendarRange,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Compass,
  FileText,
  Globe,
  GraduationCap,
  HandHeart,
  Info,
  LayoutGrid,
  MapPin,
  Menu,
  Moon,
  Palette,
  ScrollText,
  Search,
  Sparkles,
  Sun,
  Watch,
  X,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { AppLanguage, LANGUAGE_OPTIONS } from '../i18n/languages';
import { LocationInfo } from '../types/prayer';
import { PWAInstallButton } from './PWAInstallButton';

export type AppSection =
  | 'vakitler'
  | 'kible'
  | 'kuran'
  | 'takvim'
  | 'bildirimler'
  | 'zikirmatik'
  | 'imsakiye'
  | 'namazogretici'
  | 'kuranogren'
  | 'hakkinda';

export type LibrarySubView =
  | 'mushaf'
  | 'elifba'
  | 'tefsir'
  | 'riyaz'
  | 'ramuz'
  | 'sahihayn'
  | 'ilmihal'
  | 'esma'
  | 'pdf';

interface HeaderProps {
  activeSection: AppSection;
  activeLibrarySubView: LibrarySubView;
  onSelectSection: (section: AppSection) => void;
  onSelectLibraryView: (subView: LibrarySubView) => void;
  location: LocationInfo;
  nextPrayerSummary?: string;
  dailyZikirTotal?: number;
  isDark: boolean;
  onToggleTheme: () => void;
  designThemeName: string;
  onOpenDesignStudio: () => void;
  onOpenLocationModal: () => void;
  onOpenWidgetModal: () => void;
  onOpenWatchModal: () => void;
  menuOpenTrigger?: number;
}

export const SECTION_TITLES: Record<AppSection, string> = {
  vakitler: 'Namaz Vakitleri',
  kible: 'Kıble Pusulası',
  kuran: 'Kur’an-ı Kerim & İslami Kitaplık',
  takvim: 'Takvim & Dini Günler',
  bildirimler: 'Bildirimler & Ezan Uyarıları',
  zikirmatik: 'Zikirmatik',
  imsakiye: '30 Günlük İmsakiye',
  namazogretici: 'Tam Kapsamlı Namaz Öğretici',
  kuranogren: 'Kur’an Öğrenme & Elif-Bâ Cüzü',
  hakkinda: 'Uygulama Hakkında',
};

const QUICK_LANG_CODES: AppLanguage[] = ['tr', 'en', 'ar', 'ru'];

export function Header({
  activeSection,
  activeLibrarySubView,
  onSelectSection,
  onSelectLibraryView,
  location,
  nextPrayerSummary,
  dailyZikirTotal = 0,
  isDark,
  onToggleTheme,
  designThemeName,
  onOpenDesignStudio,
  onOpenLocationModal,
  onOpenWidgetModal,
  onOpenWatchModal,
  menuOpenTrigger = 0,
}: HeaderProps) {
  const { lang, setLang, meta: activeLangMeta, dict } = useLanguage();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showAllLanguages, setShowAllLanguages] = useState(false);
  const [langQuery, setLangQuery] = useState('');

  useEffect(() => {
    if (menuOpenTrigger > 0) {
      setIsMenuOpen(true);
    }
  }, [menuOpenTrigger]);

  useEffect(() => {
    if (!isMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMenuOpen]);

  const filteredLanguages = useMemo(() => {
    const q = langQuery.trim().toLowerCase();
    if (!q) return LANGUAGE_OPTIONS;
    return LANGUAGE_OPTIONS.filter(
      (opt) =>
        opt.nativeName.toLowerCase().includes(q) ||
        opt.englishName.toLowerCase().includes(q) ||
        opt.code.toLowerCase().includes(q)
    );
  }, [langQuery]);

  const quickLanguages = useMemo(
    () => LANGUAGE_OPTIONS.filter((opt) => QUICK_LANG_CODES.includes(opt.code)),
    []
  );

  const navigateToSection = (section: AppSection) => {
    onSelectSection(section);
    setIsMenuOpen(false);
  };

  const navigateToLibrary = (subView: LibrarySubView) => {
    onSelectLibraryView(subView);
    onSelectSection('kuran');
    setIsMenuOpen(false);
  };

  const nav = dict.menu.nav;

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-border-subtle bg-header-glass pt-[env(safe-area-inset-top)] backdrop-blur-md ">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigateToSection('vakitler')}
            title={dict.app.name}
            className="font-display text-sm sm:text-base lg:text-lg font-semibold leading-tight tracking-tight text-ink min-w-0 max-w-[175px] sm:max-w-[300px] md:max-w-none truncate text-start focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            {dict.app.name}
          </button>

          {/* Right Actions: Install + Design + Location + Unified Menu Trigger */}
          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton />

            <button
              type="button"
              onClick={onOpenDesignStudio}
              aria-label={`${dict.header.changeDesignAria} (${designThemeName})`}
              title={`${nav.design.title} · ${designThemeName}`}
              className="theme-btn inline-flex min-h-[40px] items-center gap-1.5 border border-border-strong bg-surface px-2.5 sm:px-3 py-2 text-xs sm:text-sm font-medium text-ink transition-colors duration-150 hover:border-accent-text hover:text-accent-text whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <Palette
                className="h-4 w-4 shrink-0 text-accent-text"
                aria-hidden="true"
              />
              <span className="hidden sm:inline">{dict.header.design}</span>
            </button>

            <button
              type="button"
              onClick={onOpenLocationModal}
              aria-label={`${dict.header.changeLocationAria}: ${location.name}`}
              className="theme-btn inline-flex min-h-[40px] items-center gap-1.5 border border-border-strong bg-surface px-2.5 sm:px-3 py-2 text-xs sm:text-sm font-medium text-ink transition-colors duration-150 hover:border-accent-text hover:text-accent-text whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <MapPin
                className="h-4 w-4 shrink-0 text-accent-text"
                aria-hidden="true"
              />
              <span className="max-w-[84px] sm:max-w-[140px] truncate">
                {location.name}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsMenuOpen(true)}
              aria-expanded={isMenuOpen}
              aria-controls="unified-navigation-menu"
              aria-label={dict.header.openMenuAria}
              className="theme-btn inline-flex min-h-[40px] items-center gap-2 bg-accent px-3 sm:px-3.5 py-2 text-xs sm:text-sm font-semibold text-on-accent transition-colors duration-150 hover:bg-accent-hover whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <Menu className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{dict.header.menu}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Unified Slide-Over Navigation Menu Drawer */}
      {isMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="unified-menu-heading"
          id="unified-navigation-menu"
        >
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMenuOpen(false)}
            aria-hidden="true"
          />

          {/* Drawer Panel */}
          <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-s border-border-subtle bg-surface-alt text-ink shadow-2xl ">
            {/* Drawer Header */}
            <div className="flex items-start justify-between gap-4 border-b border-border-subtle bg-surface px-5 pb-4 pt-[max(1rem,env(safe-area-inset-top))] ">
              <div className="min-w-0 space-y-1">
                <h2
                  id="unified-menu-heading"
                  className="font-display text-lg font-semibold text-ink"
                >
                  {dict.menu.title}
                </h2>
                <p className="text-xs text-ink-secondary truncate">
                  {location.name}
                  {nextPrayerSummary ? ` · ${nextPrayerSummary}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsMenuOpen(false)}
                aria-label={dict.header.closeMenuAria}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-border-subtle bg-surface-alt text-ink-secondary transition-colors hover:text-ink "
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable Navigation Groups */}
            <div className="flex-1 overflow-y-auto px-4 py-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] space-y-6">
              {/* Dil Seçimi / Language Switcher right inside Menu */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between px-2">
                  <span className="text-xs font-semibold text-ink-muted">
                    {dict.menu.languageGroup}
                  </span>
                  <span className="font-mono-tabular text-[11px] font-medium text-accent-text">
                    {activeLangMeta.nativeName} ({activeLangMeta.shortCode})
                  </span>
                </div>

                <div className="theme-card rounded-2xl border border-border-subtle bg-surface p-3.5 space-y-3">
                  <div className="flex items-start gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent/12 text-accent-text">
                      <Globe className="h-4.5 w-4.5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-ink">
                        {dict.menu.languageLabel}
                      </div>
                      <p className="text-[11px] leading-snug text-ink-muted">
                        {dict.menu.languageSubtitle}
                      </p>
                    </div>
                  </div>

                  {/* Quick primary 4 languages (TR / EN / AR / RU) */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {quickLanguages.map((opt) => {
                      const selected = opt.code === lang;
                      return (
                        <button
                          key={opt.code}
                          type="button"
                          onClick={() => setLang(opt.code)}
                          className={`flex min-h-[38px] items-center justify-center gap-1 rounded-xl border px-2 py-1.5 text-xs font-medium transition-colors ${
                            selected
                              ? 'border-accent bg-accent text-on-accent'
                              : 'border-border-subtle bg-surface-alt text-ink hover:border-accent-text'
                          }`}
                        >
                          <span className="truncate">{opt.nativeName}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Toggle for all 12 global languages */}
                  <button
                    type="button"
                    onClick={() => setShowAllLanguages((prev) => !prev)}
                    aria-expanded={showAllLanguages}
                    className="flex w-full min-h-[36px] items-center justify-between rounded-xl border border-border-subtle bg-surface-alt px-3 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:border-accent-text hover:text-ink"
                  >
                    <span>
                      {showAllLanguages
                        ? dict.menu.hideAllLanguages
                        : `${dict.menu.showAllLanguages} (${LANGUAGE_OPTIONS.length})`}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${
                        showAllLanguages ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {showAllLanguages && (
                    <div className="space-y-2.5 pt-1">
                      <div className="relative">
                        <Search
                          className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted"
                          aria-hidden="true"
                        />
                        <input
                          type="text"
                          value={langQuery}
                          onChange={(e) => setLangQuery(e.target.value)}
                          placeholder={dict.menu.searchLanguagePlaceholder}
                          className="w-full min-h-[36px] rounded-xl border border-border-subtle bg-surface-alt ps-8 pe-3 py-1.5 text-xs text-ink placeholder:text-ink-muted focus:border-accent-text focus:outline-none"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-1.5 max-h-56 overflow-y-auto pe-0.5">
                        {filteredLanguages.map((opt) => {
                          const selected = opt.code === lang;
                          return (
                            <button
                              key={opt.code}
                              type="button"
                              onClick={() => setLang(opt.code)}
                              className={`flex min-h-[42px] items-center justify-between gap-2 rounded-xl border px-2.5 py-1.5 text-start transition-colors ${
                                selected
                                  ? 'border-accent bg-accent/12 text-accent-text'
                                  : 'border-border-subtle bg-surface-alt text-ink hover:border-accent-text'
                              }`}
                            >
                              <div className="min-w-0">
                                <div className="text-xs font-semibold truncate">
                                  {opt.nativeName}
                                </div>
                                <div className="text-[10px] text-ink-muted truncate">
                                  {opt.englishName}
                                </div>
                              </div>
                              {selected && (
                                <Check
                                  className="h-3.5 w-3.5 shrink-0 text-accent-text"
                                  aria-hidden="true"
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Grup 1: Ana Ekran & Vakit Araçları */}
              <div className="space-y-1.5">
                <div className="px-2 text-xs font-semibold text-ink-muted">
                  {dict.menu.groupTools}
                </div>
                <div className="overflow-hidden theme-card rounded-2xl border border-border-subtle bg-surface divide-y divide-divider ">
                  <MenuRowButton
                    icon={Clock}
                    title={nav.vakitler.title}
                    subtitle={nav.vakitler.subtitle}
                    isActive={activeSection === 'vakitler'}
                    onClick={() => navigateToSection('vakitler')}
                  />
                  <MenuRowButton
                    icon={Compass}
                    title={nav.kible.title}
                    subtitle={nav.kible.subtitle}
                    isActive={activeSection === 'kible'}
                    onClick={() => navigateToSection('kible')}
                  />
                  <MenuRowButton
                    icon={CalendarRange}
                    title={nav.imsakiye.title}
                    subtitle={nav.imsakiye.subtitle}
                    isActive={activeSection === 'imsakiye'}
                    onClick={() => navigateToSection('imsakiye')}
                  />
                  <MenuRowButton
                    icon={HandHeart}
                    title={nav.zikirmatik.title}
                    subtitle={nav.zikirmatik.subtitle}
                    metaText={
                      dailyZikirTotal > 0
                        ? `${nav.zikirmatik.todayPrefix} ${dailyZikirTotal}`
                        : undefined
                    }
                    isActive={activeSection === 'zikirmatik'}
                    onClick={() => navigateToSection('zikirmatik')}
                  />
                  <MenuRowButton
                    icon={CalendarDays}
                    title={nav.takvim.title}
                    subtitle={nav.takvim.subtitle}
                    isActive={activeSection === 'takvim'}
                    onClick={() => navigateToSection('takvim')}
                  />
                  <MenuRowButton
                    icon={GraduationCap}
                    title={nav.namazogretici.title}
                    subtitle={nav.namazogretici.subtitle}
                    isActive={activeSection === 'namazogretici'}
                    onClick={() => navigateToSection('namazogretici')}
                  />
                </div>
              </div>

              {/* Grup 2: Kur’an & İslami Kitaplık */}
              <div className="space-y-1.5">
                <div className="px-2 text-xs font-semibold text-ink-muted">
                  {dict.menu.groupLibrary}
                </div>
                <div className="overflow-hidden theme-card rounded-2xl border border-border-subtle bg-surface divide-y divide-divider ">
                  <MenuRowButton
                    icon={Sparkles}
                    title={nav.kuranogren.title}
                    subtitle={nav.kuranogren.subtitle}
                    isActive={activeSection === 'kuranogren'}
                    onClick={() => navigateToSection('kuranogren')}
                  />
                  <MenuRowButton
                    icon={BookOpen}
                    title={nav.kuran.title}
                    subtitle={nav.kuran.subtitle}
                    isActive={
                      activeSection === 'kuran' &&
                      activeLibrarySubView === 'mushaf'
                    }
                    onClick={() => navigateToLibrary('mushaf')}
                  />
                  <MenuRowButton
                    icon={BookOpen}
                    title={nav.elifba.title}
                    subtitle={nav.elifba.subtitle}
                    isActive={
                      activeSection === 'kuran' &&
                      activeLibrarySubView === 'elifba'
                    }
                    onClick={() => navigateToLibrary('elifba')}
                  />
                  <MenuRowButton
                    icon={BookMarked}
                    title={nav.tefsir.title}
                    subtitle={nav.tefsir.subtitle}
                    isActive={
                      activeSection === 'kuran' &&
                      activeLibrarySubView === 'tefsir'
                    }
                    onClick={() => navigateToLibrary('tefsir')}
                  />
                  <MenuRowButton
                    icon={ScrollText}
                    title={nav.hadis.title}
                    subtitle={nav.hadis.subtitle}
                    isActive={
                      activeSection === 'kuran' &&
                      (activeLibrarySubView === 'riyaz' ||
                        activeLibrarySubView === 'ramuz' ||
                        activeLibrarySubView === 'sahihayn')
                    }
                    onClick={() => navigateToLibrary('riyaz')}
                  />
                  <MenuRowButton
                    icon={FileText}
                    title={nav.ilmihal.title}
                    subtitle={nav.ilmihal.subtitle}
                    isActive={
                      activeSection === 'kuran' &&
                      (activeLibrarySubView === 'ilmihal' ||
                        activeLibrarySubView === 'esma' ||
                        activeLibrarySubView === 'pdf')
                    }
                    onClick={() => navigateToLibrary('ilmihal')}
                  />
                </div>
              </div>

              {/* Grup 3: Bildirimler & Cihaz Ayarları */}
              <div className="space-y-1.5">
                <div className="px-2 text-xs font-semibold text-ink-muted">
                  {dict.menu.groupSettings}
                </div>
                <div className="overflow-hidden theme-card rounded-2xl border border-border-subtle bg-surface divide-y divide-divider ">
                  <MenuRowButton
                    icon={Bell}
                    title={nav.bildirimler.title}
                    subtitle={nav.bildirimler.subtitle}
                    isActive={activeSection === 'bildirimler'}
                    onClick={() => navigateToSection('bildirimler')}
                  />
                  <MenuRowButton
                    icon={MapPin}
                    title={nav.konum.title}
                    subtitle={`${location.name}${location.region ? `, ${location.region}` : ''}`}
                    isActive={false}
                    onClick={() => {
                      setIsMenuOpen(false);
                      onOpenLocationModal();
                    }}
                  />
                  <MenuRowButton
                    icon={LayoutGrid}
                    title={nav.widget.title}
                    subtitle={nav.widget.subtitle}
                    isActive={false}
                    onClick={() => {
                      setIsMenuOpen(false);
                      onOpenWidgetModal();
                    }}
                  />
                  <MenuRowButton
                    icon={Watch}
                    title={nav.watch.title}
                    subtitle={nav.watch.subtitle}
                    isActive={false}
                    onClick={() => {
                      setIsMenuOpen(false);
                      onOpenWatchModal();
                    }}
                  />
                  <MenuRowButton
                    icon={Palette}
                    title={nav.design.title}
                    subtitle={`${nav.design.subtitlePrefix}: ${designThemeName} · ${nav.design.subtitleSuffix}`}
                    isActive={false}
                    onClick={() => {
                      setIsMenuOpen(false);
                      onOpenDesignStudio();
                    }}
                  />
                  <MenuRowButton
                    icon={isDark ? Sun : Moon}
                    title={
                      isDark ? nav.darkSwitchToLight : nav.darkSwitchToDark
                    }
                    subtitle={
                      isDark ? nav.darkSubtitleDark : nav.darkSubtitleLight
                    }
                    isActive={false}
                    onClick={onToggleTheme}
                  />
                  <MenuRowButton
                    icon={Info}
                    title={nav.hakkinda.title}
                    subtitle={nav.hakkinda.subtitle}
                    isActive={activeSection === 'hakkinda'}
                    onClick={() => navigateToSection('hakkinda')}
                  />
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}

interface MenuRowButtonProps {
  icon: typeof Clock;
  title: string;
  subtitle: string;
  metaText?: string;
  isActive: boolean;
  onClick: () => void;
}

function MenuRowButton({
  icon: Icon,
  title,
  subtitle,
  metaText,
  isActive,
  onClick,
}: MenuRowButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full min-h-[58px] items-center justify-between gap-3 px-4 py-3 text-start transition-colors ${
        isActive ? 'bg-accent/12' : 'hover:bg-surface-alt'
      }`}
    >
      <div className="flex min-w-0 items-center gap-3.5">
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
            isActive
              ? 'bg-accent text-on-accent '
              : 'bg-surface-muted text-accent-text '
          }`}
        >
          <Icon className="h-4.5 w-4.5" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <div
            className={`text-sm font-semibold truncate ${
              isActive ? 'text-accent-text' : 'text-ink'
            }`}
          >
            {title}
          </div>
          <div className="text-xs text-ink-muted truncate">{subtitle}</div>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {metaText && (
          <span className="font-mono-tabular text-xs font-medium text-accent-text">
            {metaText}
          </span>
        )}
        <ChevronRight
          className={`h-4 w-4 rtl:rotate-180 ${
            isActive ? 'text-accent-text' : 'text-ink-muted'
          }`}
          aria-hidden="true"
        />
      </div>
    </button>
  );
}

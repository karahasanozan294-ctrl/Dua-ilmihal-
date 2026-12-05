import { useEffect, useState } from 'react';
import {
  Bell,
  BookMarked,
  BookOpen,
  CalendarDays,
  CalendarRange,
  ChevronRight,
  Clock,
  Compass,
  FileText,
  HandHeart,
  LayoutGrid,
  MapPin,
  Menu,
  Moon,
  Palette,
  ScrollText,
  Sun,
  Watch,
  X,
} from 'lucide-react';
import { LocationInfo } from '../types/prayer';
import { PWAInstallButton } from './PWAInstallButton';

export type AppSection =
  | 'vakitler'
  | 'kible'
  | 'kuran'
  | 'takvim'
  | 'bildirimler'
  | 'zikirmatik'
  | 'imsakiye';

export type LibrarySubView =
  | 'mushaf'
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
};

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
  const [isMenuOpen, setIsMenuOpen] = useState(false);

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

  const navigateToSection = (section: AppSection) => {
    onSelectSection(section);
    setIsMenuOpen(false);
  };

  const navigateToLibrary = (subView: LibrarySubView) => {
    onSelectLibraryView(subView);
    onSelectSection('kuran');
    setIsMenuOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-border-subtle bg-header-glass pt-[env(safe-area-inset-top)] backdrop-blur-md ">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigateToSection('vakitler')}
            title="Namaz Vakitleri Ve Kuran'ı Kerim Uygulaması"
            className="font-display text-sm sm:text-base lg:text-lg font-semibold leading-tight tracking-tight text-ink min-w-0 max-w-[175px] sm:max-w-[300px] md:max-w-none truncate text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            Namaz Vakitleri Ve Kuran'ı Kerim Uygulaması
          </button>

          {/* Right Actions: Install + Location + Unified Menu Trigger */}
          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton />

            <button
              type="button"
              onClick={onOpenDesignStudio}
              aria-label={`Tasarımı değiştir (${designThemeName})`}
              title={`Tasarım Stüdyosu · ${designThemeName}`}
              className="theme-btn inline-flex min-h-[40px] items-center gap-1.5 border border-border-strong bg-surface px-2.5 sm:px-3 py-2 text-xs sm:text-sm font-medium text-ink transition-colors duration-150 hover:border-accent-text hover:text-accent-text whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <Palette
                className="h-4 w-4 shrink-0 text-accent-text"
                aria-hidden="true"
              />
              <span className="hidden sm:inline">Tasarım</span>
            </button>

            <button
              type="button"
              onClick={onOpenLocationModal}
              aria-label={`Konum değiştir: ${location.name}`}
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
              aria-label="Uygulama menüsünü aç"
              className="theme-btn inline-flex min-h-[40px] items-center gap-2 bg-accent px-3 sm:px-3.5 py-2 text-xs sm:text-sm font-semibold text-on-accent transition-colors duration-150 hover:bg-accent-hover whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <Menu className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Menü</span>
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
          <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-border-subtle bg-surface-alt text-ink shadow-2xl ">
            {/* Drawer Header */}
            <div className="flex items-start justify-between gap-4 border-b border-border-subtle bg-surface px-5 pb-4 pt-[max(1rem,env(safe-area-inset-top))] ">
              <div className="min-w-0 space-y-1">
                <h2
                  id="unified-menu-heading"
                  className="font-display text-lg font-semibold text-ink"
                >
                  Menü
                </h2>
                <p className="text-xs text-ink-secondary truncate">
                  {location.name}
                  {nextPrayerSummary ? ` · ${nextPrayerSummary}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsMenuOpen(false)}
                aria-label="Menüyü kapat"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-border-subtle bg-surface-alt text-ink-secondary transition-colors hover:text-ink "
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable Navigation Groups */}
            <div className="flex-1 overflow-y-auto px-4 py-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] space-y-6">
              {/* Grup 1: Ana Ekran & Vakit Araçları */}
              <div className="space-y-1.5">
                <div className="px-2 text-xs font-semibold text-ink-muted">
                  Namaz Vakitleri & Araçlar
                </div>
                <div className="overflow-hidden theme-card rounded-2xl border border-border-subtle bg-surface divide-y divide-divider ">
                  <MenuRowButton
                    icon={Clock}
                    title="Vakitler (Ana Ekran)"
                    subtitle="Namaz vakitleri, kerâhat, hadis ve tarihte bugün"
                    isActive={activeSection === 'vakitler'}
                    onClick={() => navigateToSection('vakitler')}
                  />
                  <MenuRowButton
                    icon={Compass}
                    title="Kıble Pusulası"
                    subtitle="Canlı Kâbe yönü, açı ve mesafe ölçümü"
                    isActive={activeSection === 'kible'}
                    onClick={() => navigateToSection('kible')}
                  />
                  <MenuRowButton
                    icon={CalendarRange}
                    title="30 Günlük İmsakiye"
                    subtitle="Aylık vakit çizelgesi ve Ramazan imsakiyesi PDF"
                    isActive={activeSection === 'imsakiye'}
                    onClick={() => navigateToSection('imsakiye')}
                  />
                  <MenuRowButton
                    icon={HandHeart}
                    title="Zikirmatik"
                    subtitle="Tesbihat zinciri, özel zikirler ve günlük sayaç"
                    metaText={
                      dailyZikirTotal > 0
                        ? `Bugün ${dailyZikirTotal}`
                        : undefined
                    }
                    isActive={activeSection === 'zikirmatik'}
                    onClick={() => navigateToSection('zikirmatik')}
                  />
                  <MenuRowButton
                    icon={CalendarDays}
                    title="Takvim & Dini Günler"
                    subtitle="Hicri takvim, kandiller ve mübarek geceler"
                    isActive={activeSection === 'takvim'}
                    onClick={() => navigateToSection('takvim')}
                  />
                </div>
              </div>

              {/* Grup 2: Kur’an & İslami Kitaplık */}
              <div className="space-y-1.5">
                <div className="px-2 text-xs font-semibold text-ink-muted">
                  Kur’an-ı Kerim & Kitaplık
                </div>
                <div className="overflow-hidden theme-card rounded-2xl border border-border-subtle bg-surface divide-y divide-divider ">
                  <MenuRowButton
                    icon={BookOpen}
                    title="Kur’an-ı Kerim"
                    subtitle="Mushaf sayfası, meal, sesli dinleme ve ok takibi"
                    isActive={
                      activeSection === 'kuran' &&
                      activeLibrarySubView === 'mushaf'
                    }
                    onClick={() => navigateToLibrary('mushaf')}
                  />
                  <MenuRowButton
                    icon={BookMarked}
                    title="Hak Dini Kur’an Dili (Tefsir)"
                    subtitle="Elmalılı Muhammed Hamdi Yazır tefsiri"
                    isActive={
                      activeSection === 'kuran' &&
                      activeLibrarySubView === 'tefsir'
                    }
                    onClick={() => navigateToLibrary('tefsir')}
                  />
                  <MenuRowButton
                    icon={ScrollText}
                    title="Hadis Külliyatı"
                    subtitle="Riyâzu’s-Sâlihîn, Râmûzü’l-Ehâdîs, Buhârî & Müslim"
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
                    title="İlmihal, Esmâü’l-Hüsnâ & PDF"
                    subtitle="Muhtasar İlmihal, 99 İsim ve PDF kitap okuma"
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
                  Bildirimler & Uygulama Ayarları
                </div>
                <div className="overflow-hidden theme-card rounded-2xl border border-border-subtle bg-surface divide-y divide-divider ">
                  <MenuRowButton
                    icon={Bell}
                    title="Bildirimler"
                    subtitle="Vakit uyarıları, sesli ezan ve bildirim çubuğu"
                    isActive={activeSection === 'bildirimler'}
                    onClick={() => navigateToSection('bildirimler')}
                  />
                  <MenuRowButton
                    icon={MapPin}
                    title="Konum Seç"
                    subtitle={`${location.name}${location.region ? `, ${location.region}` : ''}`}
                    isActive={false}
                    onClick={() => {
                      setIsMenuOpen(false);
                      onOpenLocationModal();
                    }}
                  />
                  <MenuRowButton
                    icon={LayoutGrid}
                    title="Ekran Widget’ı Ekle"
                    subtitle="Telefon ana ekranı ve masaüstü mini pencere"
                    isActive={false}
                    onClick={() => {
                      setIsMenuOpen(false);
                      onOpenWidgetModal();
                    }}
                  />
                  <MenuRowButton
                    icon={Watch}
                    title="Akıllı Saat Modu"
                    subtitle="Wear OS ve saat görünümü desteği"
                    isActive={false}
                    onClick={() => {
                      setIsMenuOpen(false);
                      onOpenWatchModal();
                    }}
                  />
                  <MenuRowButton
                    icon={Palette}
                    title="Tasarım & Tema Stüdyosu"
                    subtitle={`Etkin: ${designThemeName} · Renk, yazı tipi ve doku`}
                    isActive={false}
                    onClick={() => {
                      setIsMenuOpen(false);
                      onOpenDesignStudio();
                    }}
                  />
                  <MenuRowButton
                    icon={isDark ? Sun : Moon}
                    title={isDark ? 'Açık Tasarıma Geç' : 'Koyu Tasarıma Geç'}
                    subtitle={
                      isDark
                        ? 'Şu an koyu görünüm etkin'
                        : 'Şu an açık görünüm etkin'
                    }
                    isActive={false}
                    onClick={onToggleTheme}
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
      className={`flex w-full min-h-[58px] items-center justify-between gap-3 px-4 py-3 text-left transition-colors ${
        isActive
          ? 'bg-accent/12'
          : 'hover:bg-surface-alt'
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
              isActive
                ? 'text-accent-text'
                : 'text-ink'
            }`}
          >
            {title}
          </div>
          <div className="text-xs text-ink-muted truncate">
            {subtitle}
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {metaText && (
          <span className="font-mono-tabular text-xs font-medium text-accent-text">
            {metaText}
          </span>
        )}
        <ChevronRight
          className={`h-4 w-4 ${
            isActive
              ? 'text-accent-text'
              : 'text-ink-muted'
          }`}
          aria-hidden="true"
        />
      </div>
    </button>
  );
}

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
      <header className="sticky top-0 z-30 border-b border-[#E5E0D5] bg-[#F7F5F0]/92 pt-[env(safe-area-inset-top)] backdrop-blur-md dark:border-[#1E2936] dark:bg-[#0B1117]/92">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigateToSection('vakitler')}
            title="Namaz Vakitleri Ve Kuran'ı Kerim Uygulaması"
            className="font-display text-sm sm:text-base lg:text-lg font-semibold leading-tight tracking-tight text-[#171A19] dark:text-[#EDF2F0] min-w-0 max-w-[175px] sm:max-w-[300px] md:max-w-none truncate text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F6E56]"
          >
            Namaz Vakitleri Ve Kuran'ı Kerim Uygulaması
          </button>

          {/* Right Actions: Install + Location + Unified Menu Trigger */}
          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton />

            <button
              type="button"
              onClick={onOpenLocationModal}
              aria-label={`Konum değiştir: ${location.name}`}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#DDD7C9] bg-[#FFFFFF] px-3 py-2 text-xs sm:text-sm font-medium text-[#171A19] transition-colors duration-150 hover:border-[#0F6E56] hover:text-[#0F6E56] dark:border-[#243242] dark:bg-[#121A24] dark:text-[#EDF2F0] dark:hover:border-[#34D399] dark:hover:text-[#34D399] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F6E56]"
            >
              <MapPin
                className="h-4 w-4 shrink-0 text-[#0F6E56] dark:text-[#34D399]"
                aria-hidden="true"
              />
              <span className="max-w-[96px] sm:max-w-[150px] truncate">
                {location.name}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsMenuOpen(true)}
              aria-expanded={isMenuOpen}
              aria-controls="unified-navigation-menu"
              aria-label="Uygulama menüsünü aç"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0F6E56] px-3.5 py-2 text-xs sm:text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#0B5744] dark:bg-[#10B981] dark:text-[#07130E] dark:hover:bg-[#34D399] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F6E56]"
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
          <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#E5E0D5] bg-[#FAF9F6] text-[#171A19] shadow-2xl dark:border-[#1E2936] dark:bg-[#0D141C] dark:text-[#EDF2F0]">
            {/* Drawer Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[#E5E0D5] bg-[#FFFFFF] px-5 pb-4 pt-[max(1rem,env(safe-area-inset-top))] dark:border-[#1E2936] dark:bg-[#101820]">
              <div className="min-w-0 space-y-1">
                <h2
                  id="unified-menu-heading"
                  className="font-display text-lg font-semibold text-[#171A19] dark:text-[#EDF2F0]"
                >
                  Menü
                </h2>
                <p className="text-xs text-[#575C59] dark:text-[#9CA7B0] truncate">
                  {location.name}
                  {nextPrayerSummary ? ` · ${nextPrayerSummary}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsMenuOpen(false)}
                aria-label="Menüyü kapat"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#E5E0D5] bg-[#FAF9F6] text-[#575C59] transition-colors hover:text-[#171A19] dark:border-[#243242] dark:bg-[#121A24] dark:text-[#9CA7B0] dark:hover:text-[#EDF2F0]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable Navigation Groups */}
            <div className="flex-1 overflow-y-auto px-4 py-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] space-y-6">
              {/* Grup 1: Ana Ekran & Vakit Araçları */}
              <div className="space-y-1.5">
                <div className="px-2 text-xs font-semibold text-[#666C68] dark:text-[#8E9BA4]">
                  Namaz Vakitleri & Araçlar
                </div>
                <div className="overflow-hidden rounded-2xl border border-[#E5E0D5] bg-[#FFFFFF] divide-y divide-[#EEEAE0] dark:border-[#1E2936] dark:bg-[#121A24] dark:divide-[#1E2936]">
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
                <div className="px-2 text-xs font-semibold text-[#666C68] dark:text-[#8E9BA4]">
                  Kur’an-ı Kerim & Kitaplık
                </div>
                <div className="overflow-hidden rounded-2xl border border-[#E5E0D5] bg-[#FFFFFF] divide-y divide-[#EEEAE0] dark:border-[#1E2936] dark:bg-[#121A24] dark:divide-[#1E2936]">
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
                <div className="px-2 text-xs font-semibold text-[#666C68] dark:text-[#8E9BA4]">
                  Bildirimler & Uygulama Ayarları
                </div>
                <div className="overflow-hidden rounded-2xl border border-[#E5E0D5] bg-[#FFFFFF] divide-y divide-[#EEEAE0] dark:border-[#1E2936] dark:bg-[#121A24] dark:divide-[#1E2936]">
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
                    icon={isDark ? Sun : Moon}
                    title={isDark ? 'Açık Temaya Geç' : 'Koyu Temaya Geç'}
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
          ? 'bg-[#0F6E56]/8 dark:bg-[#10B981]/14'
          : 'hover:bg-[#FAF9F6] dark:hover:bg-[#17222E]'
      }`}
    >
      <div className="flex min-w-0 items-center gap-3.5">
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
            isActive
              ? 'bg-[#0F6E56] text-white dark:bg-[#10B981] dark:text-[#07130E]'
              : 'bg-[#F1EEE7] text-[#0F6E56] dark:bg-[#18222E] dark:text-[#34D399]'
          }`}
        >
          <Icon className="h-4.5 w-4.5" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <div
            className={`text-sm font-semibold truncate ${
              isActive
                ? 'text-[#0F6E56] dark:text-[#34D399]'
                : 'text-[#171A19] dark:text-[#EDF2F0]'
            }`}
          >
            {title}
          </div>
          <div className="text-xs text-[#666C68] dark:text-[#8E9BA4] truncate">
            {subtitle}
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {metaText && (
          <span className="font-mono-tabular text-xs font-medium text-[#0F6E56] dark:text-[#34D399]">
            {metaText}
          </span>
        )}
        <ChevronRight
          className={`h-4 w-4 ${
            isActive
              ? 'text-[#0F6E56] dark:text-[#34D399]'
              : 'text-[#9CA39F] dark:text-[#64748B]'
          }`}
          aria-hidden="true"
        />
      </div>
    </button>
  );
}

import { useEffect, useState } from 'react';
import { Download, PlusSquare, Share, Smartphone, WifiOff, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const {
    isInstallable,
    isInstalled,
    isIOS,
    isIOSSafari,
    isNativeApp,
    install,
  } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled || isNativeApp) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-accent-text/35 bg-accent/10 px-3 py-1.5 text-xs font-medium text-accent-text transition-colors hover:bg-accent/14 whitespace-nowrap shrink-0"
      >
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Uygulamayı Kur</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-2.5 py-1.5 text-xs font-medium text-ink transition-colors hover:border-accent-text whitespace-nowrap shrink-0"
        >
          <Smartphone
            className="h-3.5 w-3.5 text-accent-text"
            aria-hidden="true"
          />
          <span>Ana Ekrana Ekle</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-guide-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowIOSGuide(false);
            }}
          >
            <div className="w-full max-w-md theme-card rounded-2xl border border-border-subtle bg-surface p-6 shadow-xl space-y-4">
              <div className="flex items-start justify-between gap-3 border-b border-divider pb-3 ">
                <div>
                  <div className="text-xs font-medium text-accent-text">
                    iPhone & iPad · Safari Kurulumu
                  </div>
                  <h2
                    id="ios-install-guide-title"
                    className="mt-0.5 font-display text-lg font-semibold text-ink"
                  >
                    Namaz Vakitleri Ve Kuran'ı Kerim Uygulaması’nı Ekle
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Kapat"
                  className="rounded-lg p-1.5 text-ink-muted hover:bg-surface-muted "
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {!isIOSSafari && (
                <div className="rounded-xl border border-gold/35 bg-gold-soft px-3.5 py-2.5 text-xs text-gold-text ">
                  Şu an Safari dışında bir tarayıcıdasınız. iPhone’da ana ekrana kurmak için sayfa adresini <strong>Safari</strong> ile açın.
                </div>
              )}

              <ol className="space-y-3 text-sm text-ink-secondary">
                <li className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-on-accent ">
                    1
                  </span>
                  <span>
                    Safari araç çubuğundaki{' '}
                    <strong className="inline-flex items-center gap-1 text-ink">
                      Paylaş <Share className="h-3.5 w-3.5" />
                    </strong>{' '}
                    simgesine dokunun.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-on-accent ">
                    2
                  </span>
                  <span>
                    Açılan menüyü yukarı kaydırıp{' '}
                    <strong className="inline-flex items-center gap-1 text-ink">
                      Ana Ekrana Ekle <PlusSquare className="h-3.5 w-3.5" />
                    </strong>{' '}
                    seçeneğine basın.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-on-accent ">
                    3
                  </span>
                  <span>
                    Sağ üst köşedeki <strong>Ekle</strong> butonuna dokunun; uygulama simgesi ana ekranınıza tam ekran uygulama olarak yerleşir.
                  </span>
                </li>
              </ol>

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full min-h-[42px] rounded-xl bg-accent py-2 text-xs font-medium text-on-accent hover:bg-accent-hover "
              >
                Anladım
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}

export function OfflineIndicator() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 left-3 md:bottom-5 md:left-5 z-40 flex items-center gap-2 rounded-xl border border-gold/40 bg-surface px-3 py-2 text-xs font-medium text-gold-text shadow-md "
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>Çevrimdışı Mod — Kayıtlı veriler kullanılıyor</span>
    </div>
  );
}

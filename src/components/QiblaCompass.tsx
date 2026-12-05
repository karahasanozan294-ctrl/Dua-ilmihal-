import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Compass,
  MapPin,
  RotateCcw,
  Smartphone,
} from 'lucide-react';
import { DailyPrayerSchedule, LocationInfo } from '../types/prayer';

interface QiblaCompassProps {
  location: LocationInfo;
  schedule: DailyPrayerSchedule;
  onOpenLocationModal: () => void;
}

type SensorMode = 'manual' | 'live' | 'denied' | 'unsupported';

interface DeviceOrientationWithWebkit extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
}

function normalizeAngle(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

function shortestAngleDiff(from: number, to: number): number {
  return ((to - from + 540) % 360) - 180;
}

export function QiblaCompass({
  location,
  schedule,
  onOpenLocationModal,
}: QiblaCompassProps) {
  const [sensorMode, setSensorMode] = useState<SensorMode>('manual');
  const [deviceHeading, setDeviceHeading] = useState<number>(0);
  const [sensorStatusText, setSensorStatusText] = useState<string>(
    'Masaüstünde manuel kadranı çevirebilir veya mobilde canlı pusula sensörünü başlatabilirsiniz.'
  );

  const wasAlignedRef = useRef(false);
  const qiblaAngle = schedule.qiblaAngle;

  // Relative angle from device top edge to Qibla
  const relativeQibla = normalizeAngle(qiblaAngle - deviceHeading);
  const signedDelta = shortestAngleDiff(deviceHeading, qiblaAngle);
  const isAligned = Math.abs(signedDelta) <= 3;

  useEffect(() => {
    if (sensorMode === 'live' && isAligned && !wasAlignedRef.current) {
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        try {
          navigator.vibrate(25);
        } catch {
          // Ignore vibration restrictions
        }
      }
    }
    wasAlignedRef.current = isAligned;
  }, [isAligned, sensorMode]);

  useEffect(() => {
    if (sensorMode !== 'live') return;

    const handleOrientation = (event: Event) => {
      const e = event as DeviceOrientationWithWebkit;
      let heading: number | null = null;

      if (typeof e.webkitCompassHeading === 'number') {
        heading = e.webkitCompassHeading;
      } else if (typeof e.alpha === 'number') {
        // Convert alpha counter-clockwise to clockwise compass heading
        heading = 360 - e.alpha;
      }

      if (heading !== null && Number.isFinite(heading)) {
        setDeviceHeading(normalizeAngle(heading));
      }
    };

    const win = window as unknown as {
      ondeviceorientationabsolute?: unknown;
    };
    const eventName =
      'ondeviceorientationabsolute' in win
        ? 'deviceorientationabsolute'
        : 'deviceorientation';

    window.addEventListener(eventName, handleOrientation, true);
    return () => {
      window.removeEventListener(eventName, handleOrientation, true);
    };
  }, [sensorMode]);

  const handleEnableSensor = async () => {
    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
      setSensorMode('unsupported');
      setSensorStatusText(
        'Bu cihazda pusula sensörü bulunamadı. Aşağıdaki manuel kalibrasyon kadranını kullanabilirsiniz.'
      );
      return;
    }

    const OrientationEvent = window.DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };

    if (typeof OrientationEvent.requestPermission === 'function') {
      try {
        const res = await OrientationEvent.requestPermission();
        if (res === 'granted') {
          setSensorMode('live');
          setSensorStatusText(
            'Canlı pusula sensörü aktif. Cihazınızı yere paralel tutarak Kâbe simgesini üst oka hizalayın.'
          );
        } else {
          setSensorMode('denied');
          setSensorStatusText(
            'Hareket ve yön sensörü izni verilmedi. Manuel kalibrasyon ile devam edebilirsiniz.'
          );
        }
      } catch {
        setSensorMode('denied');
        setSensorStatusText(
          'Sensör izni alınamadı. Tarayıcı veya cihaz ayarlarını kontrol edin.'
        );
      }
    } else {
      setSensorMode('live');
      setSensorStatusText(
        'Canlı sensör dinleniyor. Masaüstü cihazlarda sensör verisi gelmezse manuel kadranı kullanabilirsiniz.'
      );
    }
  };

  const handleResetManual = () => {
    setSensorMode('manual');
    setDeviceHeading(0);
    setSensorStatusText(
      'Kuzey (0°) üst kenara hizalandı. Kıble ibresi gerçek coğrafi açıyı göstermektedir.'
    );
  };

  // Degree tick marks every 5 degrees
  const ticks = Array.from({ length: 72 }, (_, i) => i * 5);

  return (
    <section className="space-y-6">
      <div className="theme-card rounded-2xl border border-border-subtle bg-surface p-6 sm:p-8 ">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-divider pb-5 ">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
              Kıble Yön Pusulası
            </h1>
            <p className="mt-1 text-sm text-ink-secondary">
              {location.name} ({location.country}) için küresel trigonometri ile hesaplanan hassas Kâbe yönü
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenLocationModal}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-border-strong bg-surface-alt px-3.5 py-2 text-xs font-medium text-ink hover:border-accent-text "
          >
            <MapPin className="h-3.5 w-3.5 text-accent-text" />
            <span>Konumu Değiştir</span>
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Precision SVG Compass Instrument */}
          <div className="lg:col-span-7 flex flex-col items-center">
            {/* Fixed top reference pointer */}
            <div className="mb-2 flex flex-col items-center">
              <span
                className={`text-xs font-medium mb-1 transition-colors ${
                  isAligned
                    ? 'text-accent-text'
                    : 'text-ink-muted'
                }`}
              >
                {isAligned ? 'Kıble Hizası Doğrulandı' : 'Cihaz Ön Yönü'}
              </span>
              <div
                className={`h-3 w-0.5 transition-colors ${
                  isAligned
                    ? 'bg-accent '
                    : 'bg-ink'
                }`}
              />
            </div>

            <div className="relative w-full max-w-[340px] aspect-square">
              <svg
                viewBox="0 0 320 320"
                className="h-full w-full select-none"
                role="img"
                aria-label={`Kıble pusulası. Kıble açısı ${qiblaAngle.toFixed(1)} derece`}
              >
                {/* Outer Architectural Ring */}
                <circle
                  cx="160"
                  cy="160"
                  r="148"
                  fill="none"
                  stroke="currentColor"
                  className={
                    isAligned
                      ? 'text-accent-text'
                      : 'text-border-strong '
                  }
                  strokeWidth={isAligned ? '2.5' : '1.5'}
                />
                <circle
                  cx="160"
                  cy="160"
                  r="138"
                  fill="none"
                  stroke="currentColor"
                  className="text-divider "
                  strokeWidth="1"
                />

                {/* Rotating Compass Dial (rotates opposite to device heading) */}
                <g
                  style={{
                    transform: `rotate(${-deviceHeading}deg)`,
                    transformOrigin: '160px 160px',
                    transition:
                      sensorMode === 'live'
                        ? 'transform 120ms linear'
                        : 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                >
                  {/* Degree Ticks */}
                  {ticks.map((deg) => {
                    const isMajor = deg % 30 === 0;
                    const isCardinal = deg % 90 === 0;
                    const rOuter = 136;
                    const rInner = isCardinal ? 120 : isMajor ? 125 : 130;
                    const rad = ((deg - 90) * Math.PI) / 180;
                    const x1 = 160 + rInner * Math.cos(rad);
                    const y1 = 160 + rInner * Math.sin(rad);
                    const x2 = 160 + rOuter * Math.cos(rad);
                    const y2 = 160 + rOuter * Math.sin(rad);

                    return (
                      <line
                        key={deg}
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke="currentColor"
                        className={
                          deg === 0
                            ? 'text-danger'
                            : isMajor
                            ? 'text-ink-secondary '
                            : 'text-border-strong '
                        }
                        strokeWidth={isCardinal ? '2' : isMajor ? '1.5' : '1'}
                      />
                    );
                  })}

                  {/* Cardinal Labels */}
                  <text
                    x="160"
                    y="108"
                    textAnchor="middle"
                    className="fill-danger text-[13px] font-bold"
                  >
                    K
                  </text>
                  <text
                    x="212"
                    y="164"
                    textAnchor="middle"
                    className="fill-ink-secondary text-[12px] font-semibold"
                  >
                    D
                  </text>
                  <text
                    x="160"
                    y="219"
                    textAnchor="middle"
                    className="fill-ink-secondary text-[12px] font-semibold"
                  >
                    G
                  </text>
                  <text
                    x="108"
                    y="164"
                    textAnchor="middle"
                    className="fill-ink-secondary text-[12px] font-semibold"
                  >
                    B
                  </text>

                  {/* Qibla Bearing Vector & Kaaba Marker on the Rotating Dial */}
                  <g
                    style={{
                      transform: `rotate(${qiblaAngle}deg)`,
                      transformOrigin: '160px 160px',
                    }}
                  >
                    {/* Line from center to Kaaba */}
                    <line
                      x1="160"
                      y1="160"
                      x2="160"
                      y2="44"
                      stroke="currentColor"
                      className="text-accent-text"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                    {/* Opposite tail */}
                    <line
                      x1="160"
                      y1="160"
                      x2="160"
                      y2="205"
                      stroke="currentColor"
                      className="text-gold/50 "
                      strokeWidth="1.5"
                      strokeDasharray="3 3"
                    />
                    {/* Arrowhead */}
                    <polygon
                      points="160,30 152,48 168,48"
                      className="fill-accent-text"
                    />
                    {/* Stylized Kaaba Icon */}
                    <rect
                      x="149"
                      y="54"
                      width="22"
                      height="22"
                      rx="3"
                      className="fill-ink stroke-gold "
                      strokeWidth="2"
                    />
                    <line
                      x1="149"
                      y1="61"
                      x2="171"
                      y2="61"
                      stroke="var(--app-gold)"
                      strokeWidth="2"
                    />
                  </g>
                </g>

                {/* Center Pivot */}
                <circle
                  cx="160"
                  cy="160"
                  r="24"
                  className="fill-surface-alt stroke-border-subtle "
                  strokeWidth="1.5"
                />
                <text
                  x="160"
                  y="164"
                  textAnchor="middle"
                  className="fill-ink font-mono text-[11px] font-semibold"
                >
                  {Math.round(qiblaAngle)}°
                </text>
              </svg>
            </div>

            {/* Alignment Banner */}
            <div
              className={`mt-4 inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors ${
                isAligned
                  ? 'border-accent-text/40 bg-accent/12 text-accent-text '
                  : 'border-border-subtle bg-surface-alt text-ink-secondary '
              }`}
            >
              {isAligned ? (
                <>
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>Kıble yönündesiniz ({qiblaAngle.toFixed(1)}°)</span>
                </>
              ) : (
                <>
                  <Compass className="h-4 w-4 shrink-0" />
                  <span>
                    Kıble için{' '}
                    <strong className="font-mono-tabular text-ink">
                      {Math.abs(Math.round(signedDelta))}°{' '}
                      {signedDelta > 0 ? 'sağa' : 'sola'}
                    </strong>{' '}
                    yönelin
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Controls & Telemetry Details */}
          <div className="lg:col-span-5 space-y-5">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-border-subtle bg-surface-alt p-4 ">
                <div className="text-xs text-ink-muted">
                  Kıble Açısı (Kuzeyden)
                </div>
                <div className="mt-1 font-mono-tabular text-2xl font-semibold text-accent-text">
                  {qiblaAngle.toFixed(1)}°
                </div>
                <div className="mt-0.5 text-xs text-ink-secondary">
                  {schedule.qiblaDirectionLabel}
                </div>
              </div>

              <div className="rounded-xl border border-border-subtle bg-surface-alt p-4 ">
                <div className="text-xs text-ink-muted">
                  Kâbe’ye Mesafe
                </div>
                <div className="mt-1 font-mono-tabular text-2xl font-semibold text-ink">
                  {schedule.distanceToMeccaKm.toLocaleString('tr-TR')} km
                </div>
                <div className="mt-0.5 text-xs text-ink-secondary">
                  Mekke-i Mükerreme
                </div>
              </div>
            </div>

            {/* Live Sensor Trigger + Manual Calibration */}
            <div className="rounded-xl border border-border-subtle bg-surface-alt p-4 space-y-4 ">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleEnableSensor}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2 text-xs font-medium text-on-accent transition-colors hover:bg-accent-hover whitespace-nowrap"
                >
                  <Smartphone className="h-4 w-4" />
                  <span>
                    {sensorMode === 'live'
                      ? 'Canlı Sensör Aktif'
                      : 'Canlı Pusula Sensörünü Aç'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleResetManual}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-border-strong bg-surface px-3 py-2 text-xs font-medium text-ink-secondary hover:text-ink "
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Kuzeye Sıfırla</span>
                </button>
              </div>

              <p className="text-xs leading-relaxed text-ink-secondary">
                {sensorStatusText}
              </p>

              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between text-xs">
                  <label
                    htmlFor="manual-heading-range"
                    className="font-medium text-ink"
                  >
                    Cihaz / Kuzey Yönü Kalibrasyonu
                  </label>
                  <span className="font-mono-tabular text-ink-muted">
                    {Math.round(deviceHeading)}° (Kâbe göreli {Math.round(relativeQibla)}°)
                  </span>
                </div>
                <input
                  id="manual-heading-range"
                  type="range"
                  min={0}
                  max={359}
                  value={Math.round(deviceHeading)}
                  onChange={(e) => {
                    setSensorMode('manual');
                    setDeviceHeading(Number(e.target.value));
                  }}
                  className="w-full accent-accent"
                />
              </div>
            </div>

            <div className="text-xs leading-relaxed text-ink-muted space-y-1">
              <p>
                • En doğru sonuç için cihazınızı metal eşyalardan uzaklaştırıp yere paralel tutun.
              </p>
              <p>
                • Bilgisayarda gerçek Kuzey yönünü biliyorsanız üst kaydırıcıyı kendi baktığınız yöne getirerek Kâbe açısını görebilirsiniz.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

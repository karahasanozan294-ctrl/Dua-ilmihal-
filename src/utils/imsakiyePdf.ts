import { jsPDF } from 'jspdf';
import {
  getHijriParts,
  getRamadanInfoForHijriYear,
} from '../data/islamicCalendar';
import {
  CalculationMethodId,
  DailyPrayerSchedule,
  LocationInfo,
  MadhabId,
  PrayerKey,
  TemkinOffsets,
} from '../types/prayer';
import { saveBlobToDevice } from './fileDownload';
import {
  CALCULATION_METHODS,
  calculateDailySchedule,
} from './prayerCalculator';

export interface ImsakiyePdfOptions {
  mode: 'ramazan' | 'custom';
  title: string;
  subtitle: string;
  location: LocationInfo;
  methodId: CalculationMethodId;
  madhabId: MadhabId;
  temkinOffsets?: Partial<TemkinOffsets>;
  rows: DailyPrayerSchedule[];
  ramadanHijriYear?: number;
  bayramDate?: Date | null;
}

const PRAYER_SHORT_LABELS: Record<PrayerKey, string> = {
  imsak: 'İmsak',
  gunes: 'Güneş',
  ogle: 'Öğle',
  ikindi: 'İkindi',
  aksam: 'Akşam',
  yatsi: 'Yatsı',
};

const PALETTE = {
  parchment: '#F8F4EA',
  sheet: '#FFFDF9',
  emeraldDeep: '#06382B',
  emeraldMid: '#0D5E49',
  emeraldDark: '#084333',
  emeraldInk: '#0A4F3D',
  emeraldSoft: '#EBF4F0',
  fridayBg: '#E6F2EC',
  gold: '#C59632',
  goldDark: '#8E6210',
  goldLight: '#E8CC84',
  goldPale: '#F5E4B2',
  goldColumnImsak: '#FDF7E6',
  goldColumnImsakAlt: '#F8EED3',
  goldColumnIftar: '#FCF1D6',
  goldColumnIftarAlt: '#F6E5BE',
  kadirStart: '#FDF0C8',
  kadirMid: '#F9E3A1',
  kadirBorder: '#C79227',
  kadirText: '#6F3F06',
  amberInk: '#854B07',
  ink: '#1A2420',
  inkMuted: '#4C5A54',
  zebra: '#F5F8F6',
  borderSubtle: '#E1DDD1',
};

function formatTemkinBadge(temkinOffsets?: Partial<TemkinOffsets>): string {
  if (!temkinOffsets) return '';
  const parts: string[] = [];
  (Object.keys(PRAYER_SHORT_LABELS) as PrayerKey[]).forEach((key) => {
    const val = temkinOffsets[key];
    if (val && val !== 0) {
      parts.push(`${PRAYER_SHORT_LABELS[key]} ${val > 0 ? `+${val}` : val} dk`);
    }
  });
  return parts.length > 0 ? `Özel Temkin: ${parts.join(', ')}` : '';
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawIslamicStar8(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  rotationRad = 0
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotationRad);
  // Two overlapping squares forming a classic Rub el Hizb (8-point star)
  const s = r * 1.414;
  ctx.beginPath();
  ctx.rect(-s / 2, -s / 2, s, s);
  ctx.stroke();
  ctx.rotate(Math.PI / 4);
  ctx.beginPath();
  ctx.rect(-s / 2, -s / 2, s, s);
  ctx.stroke();
  ctx.restore();
}

function drawGeometricHeaderLattice(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  const step = 128;
  ctx.strokeStyle = 'rgba(232, 204, 132, 0.085)';
  ctx.lineWidth = 2;

  for (let row = -1; row <= Math.ceil(h / step) + 1; row++) {
    for (let col = -1; col <= Math.ceil(w / step) + 1; col++) {
      const cx = x + col * step + (row % 2 === 0 ? 0 : step / 2);
      const cy = y + row * step;
      drawIslamicStar8(ctx, cx, cy, 42);

      // Delicate inner center diamond dot
      ctx.fillStyle = 'rgba(232, 204, 132, 0.08)';
      ctx.beginPath();
      ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Subtle connecting lattice lines
  ctx.strokeStyle = 'rgba(232, 204, 132, 0.045)';
  ctx.lineWidth = 1.2;
  for (let col = -2; col <= Math.ceil((w + h) / step) + 2; col++) {
    ctx.beginPath();
    ctx.moveTo(x + col * step, y);
    ctx.lineTo(x + col * step - h, y + h);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x + col * step, y);
    ctx.lineTo(x + col * step + h, y + h);
    ctx.stroke();
  }

  ctx.restore();
}

function drawCornerOrnament(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  flipX: number,
  flipY: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flipX, flipY);

  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, size);
  ctx.lineTo(0, 0);
  ctx.lineTo(size, 0);
  ctx.stroke();

  ctx.strokeStyle = PALETTE.goldLight;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(10, size * 0.72);
  ctx.lineTo(10, 10);
  ctx.lineTo(size * 0.72, 10);
  ctx.stroke();

  // Small diamond rosette in corner
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.moveTo(22, 10);
  ctx.lineTo(30, 18);
  ctx.lineTo(22, 26);
  ctx.lineTo(14, 18);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = PALETTE.goldLight;
  ctx.beginPath();
  ctx.arc(22, 18, 2.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawFivePointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  rotationRad = -Math.PI / 2
) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = rotationRad + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? outerR : innerR;
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawSparkleStar4(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  fill: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = fill;
  ctx.beginPath();
  const innerR = outerR * 0.28;
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    const r = i % 2 === 0 ? outerR : innerR;
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawHilalMedallion(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  mirror = false
) {
  ctx.save();
  ctx.translate(cx, cy);
  if (mirror) ctx.scale(-1, 1);

  // Soft golden aura
  const glow = ctx.createRadialGradient(0, 0, radius * 0.2, 0, 0, radius * 1.45);
  glow.addColorStop(0, 'rgba(245, 224, 162, 0.22)');
  glow.addColorStop(1, 'rgba(245, 224, 162, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 1.45, 0, Math.PI * 2);
  ctx.fill();

  // Outer ornamental rings
  ctx.strokeStyle = 'rgba(232, 204, 132, 0.65)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(232, 204, 132, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.87, 0, Math.PI * 2);
  ctx.stroke();

  // Crisp crescent moon using offscreen mask so background shows cleanly
  const size = Math.ceil(radius * 2);
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const octx = off.getContext('2d');
  if (octx) {
    const ocx = size / 2;
    const ocy = size / 2;
    const moonR = radius * 0.56;
    const moonGrad = octx.createLinearGradient(
      ocx - moonR,
      ocy - moonR,
      ocx + moonR,
      ocy + moonR
    );
    moonGrad.addColorStop(0, '#FCEAB8');
    moonGrad.addColorStop(0.55, '#E2B652');
    moonGrad.addColorStop(1, '#B88424');

    octx.fillStyle = moonGrad;
    octx.beginPath();
    octx.arc(ocx - radius * 0.08, ocy, moonR, 0, Math.PI * 2);
    octx.fill();

    octx.globalCompositeOperation = 'destination-out';
    octx.beginPath();
    octx.arc(ocx + radius * 0.14, ocy - radius * 0.03, moonR * 0.8, 0, Math.PI * 2);
    octx.fill();

    ctx.drawImage(off, -size / 2, -size / 2);
  }

  // Star nestled beside crescent opening
  ctx.fillStyle = '#FBE8B0';
  drawFivePointStar(ctx, radius * 0.25, -radius * 0.04, radius * 0.2, radius * 0.085, -Math.PI / 2 - 0.18);
  ctx.fill();

  ctx.restore();
}

function drawGoldDiamond(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  color = PALETTE.gold
) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx + r, cy);
  ctx.lineTo(cx, cy + r);
  ctx.lineTo(cx - r, cy);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 4
): number {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }

  lines.forEach((line, i) => {
    ctx.fillText(line, x, y + i * lineHeight);
  });

  return lines.length;
}

function formatCompactGregorianDate(date: Date): string {
  const day = String(date.getDate()).padStart(2, '0');
  const month = new Intl.DateTimeFormat('tr-TR', { month: 'long' }).format(date);
  const year = date.getFullYear();
  const weekday = new Intl.DateTimeFormat('tr-TR', { weekday: 'short' }).format(date);
  return `${day} ${month} ${year} ${weekday}`;
}

function getGregorianYearLabel(rows: DailyPrayerSchedule[]): string {
  if (rows.length === 0) return String(new Date().getFullYear());
  const firstYear = rows[0].date.getFullYear();
  const lastYear = rows[rows.length - 1].date.getFullYear();
  return firstYear === lastYear ? `${firstYear}` : `${firstYear}–${lastYear}`;
}

function slugifyFilePart(text: string): string {
  return text
    .toLowerCase()
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

async function ensureCanvasFontsLoaded() {
  if (typeof document === 'undefined' || !document.fonts) return;
  try {
    await Promise.allSettled([
      document.fonts.load('500 28px "Plus Jakarta Sans"'),
      document.fonts.load('600 28px "Plus Jakarta Sans"'),
      document.fonts.load('700 28px "Plus Jakarta Sans"'),
      document.fonts.load('600 64px "Cormorant Garamond"'),
      document.fonts.load('700 84px "Cormorant Garamond"'),
      document.fonts.load('600 64px "Fraunces"'),
      document.fonts.load('500 30px "JetBrains Mono"'),
      document.fonts.load('700 34px "JetBrains Mono"'),
      document.fonts.load('700 48px "Amiri"'),
    ]);
    await document.fonts.ready;
  } catch {
    // Offline fallback fonts remain usable
  }
}

export async function generateImsakiyePdf(
  options: ImsakiyePdfOptions
): Promise<string> {
  await ensureCanvasFontsLoaded();

  const {
    mode,
    title,
    subtitle,
    location,
    methodId,
    madhabId,
    temkinOffsets,
    rows,
    ramadanHijriYear,
    bayramDate,
  } = options;

  // Print-ready 300 DPI A4 Portrait (210mm x 297mm)
  const W = 2480;
  const H = 3508;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('PDF oluşturmak için çizim bağlamı başlatılamadı.');
  }

  const sansFont =
    '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif';
  const displayFont =
    '"Cormorant Garamond", "Fraunces", Georgia, "Times New Roman", serif';
  const monoFont =
    '"JetBrains Mono", "SFMono-Regular", Consolas, "Courier New", monospace';
  const arabicFont =
    '"Amiri", "Noto Naskh Arabic", "Traditional Arabic", serif';

  // 1) Warm Ivory Paper Background
  ctx.fillStyle = PALETTE.parchment;
  ctx.fillRect(0, 0, W, H);

  // Subtle decorative sheet
  const outerMargin = 62;
  const sheetX = outerMargin;
  const sheetY = outerMargin;
  const sheetW = W - outerMargin * 2;
  const sheetH = H - outerMargin * 2;

  // Soft shadow behind inner poster sheet
  ctx.save();
  ctx.shadowColor = 'rgba(10, 46, 36, 0.08)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = PALETTE.sheet;
  drawRoundedRect(ctx, sheetX, sheetY, sheetW, sheetH, 18);
  ctx.fill();
  ctx.restore();

  // Double Antique Gold Border Frame
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 5;
  drawRoundedRect(ctx, sheetX, sheetY, sheetW, sheetH, 18);
  ctx.stroke();

  ctx.strokeStyle = PALETTE.goldLight;
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, sheetX + 16, sheetY + 16, sheetW - 32, sheetH - 32, 12);
  ctx.stroke();

  // Corner Arabesque Rosettes
  const cornerInset = 24;
  drawCornerOrnament(ctx, sheetX + cornerInset, sheetY + cornerInset, 64, 1, 1);
  drawCornerOrnament(ctx, sheetX + sheetW - cornerInset, sheetY + cornerInset, 64, -1, 1);
  drawCornerOrnament(ctx, sheetX + cornerInset, sheetY + sheetH - cornerInset, 64, 1, -1);
  drawCornerOrnament(ctx, sheetX + sheetW - cornerInset, sheetY + sheetH - cornerInset, 64, -1, -1);

  // Inner content area geometry
  const contentX = sheetX + 74;
  const contentW = sheetW - 148; // 2208px exact!

  // 2) Emerald & Gold Geometric Header
  const headerX = sheetX + 28;
  const headerY = sheetY + 28;
  const headerW = sheetW - 56;
  const headerH = 426;

  ctx.save();
  drawRoundedRect(ctx, headerX, headerY, headerW, headerH, 14);
  ctx.clip();

  const hdrGrad = ctx.createLinearGradient(headerX, headerY, headerX + headerW, headerY + headerH);
  hdrGrad.addColorStop(0, PALETTE.emeraldDeep);
  hdrGrad.addColorStop(0.5, PALETTE.emeraldMid);
  hdrGrad.addColorStop(1, PALETTE.emeraldDark);
  ctx.fillStyle = hdrGrad;
  ctx.fillRect(headerX, headerY, headerW, headerH);

  // Soft warm gold spotlight centered behind title
  const centerGlow = ctx.createRadialGradient(
    headerX + headerW / 2,
    headerY + headerH * 0.48,
    40,
    headerX + headerW / 2,
    headerY + headerH * 0.48,
    headerW * 0.44
  );
  centerGlow.addColorStop(0, 'rgba(232, 204, 132, 0.16)');
  centerGlow.addColorStop(1, 'rgba(232, 204, 132, 0)');
  ctx.fillStyle = centerGlow;
  ctx.fillRect(headerX, headerY, headerW, headerH);

  // Tiled 8-point Islamic Geometric Pattern
  drawGeometricHeaderLattice(ctx, headerX, headerY, headerW, headerH);

  // Inner thin gold border inside header
  ctx.strokeStyle = 'rgba(232, 204, 132, 0.45)';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, headerX + 18, headerY + 18, headerW - 36, headerH - 36, 10);
  ctx.stroke();

  // Bottom antique gold ornamental band
  const bandGrad = ctx.createLinearGradient(headerX, 0, headerX + headerW, 0);
  bandGrad.addColorStop(0, '#9E711C');
  bandGrad.addColorStop(0.25, '#E9CE88');
  bandGrad.addColorStop(0.5, '#C59632');
  bandGrad.addColorStop(0.75, '#E9CE88');
  bandGrad.addColorStop(1, '#9E711C');
  ctx.fillStyle = bandGrad;
  ctx.fillRect(headerX, headerY + headerH - 12, headerW, 12);

  // Subtle top gold accent
  ctx.fillStyle = bandGrad;
  ctx.fillRect(headerX, headerY, headerW, 6);

  // Flanking Crescent & Star Medallions
  const medallionR = 92;
  const medallionY = headerY + headerH * 0.5;
  drawHilalMedallion(ctx, headerX + 196, medallionY, medallionR, false);
  drawHilalMedallion(ctx, headerX + headerW - 196, medallionY, medallionR, true);

  // Centered Header Typography
  const centerX = headerX + headerW / 2;
  const methodObj = CALCULATION_METHODS.find((m) => m.id === methodId);
  const methodLabel = methodObj?.label ?? 'Diyanet İşleri Başkanlığı';
  const madhabLabel = madhabId === 'Hanafi' ? 'Hanefi İkindi' : 'Standart İkindi';
  const temkinBadge = formatTemkinBadge(temkinOffsets);
  const gregYearLabel = getGregorianYearLabel(rows);

  const hijriYearResolved =
    ramadanHijriYear ?? (rows.length > 0 ? getHijriParts(rows[0].date).year : undefined);

  // Arabic calligraphy line
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.goldPale;
  ctx.font = `700 52px ${arabicFont}`;
  const arabicText =
    mode === 'ramazan'
      ? 'رَمَضَانُ الْمُبَارَكُ'
      : 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيمِ';
  ctx.fillText(arabicText, centerX, headerY + 72);

  // Decorative hairline flanking Arabic text
  const arabHalfW = Math.min(340, ctx.measureText(arabicText).width / 2 + 34);
  ctx.strokeStyle = 'rgba(232, 204, 132, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(centerX - arabHalfW - 110, headerY + 72);
  ctx.lineTo(centerX - arabHalfW, headerY + 72);
  ctx.moveTo(centerX + arabHalfW, headerY + 72);
  ctx.lineTo(centerX + arabHalfW + 110, headerY + 72);
  ctx.stroke();
  drawGoldDiamond(ctx, centerX - arabHalfW, headerY + 72, 6, PALETTE.goldLight);
  drawGoldDiamond(ctx, centerX + arabHalfW, headerY + 72, 6, PALETTE.goldLight);

  // Eyebrow title
  ctx.fillStyle = '#BFE4D7';
  ctx.font = `700 26px ${sansFont}`;
  const eyebrow =
    mode === 'ramazan'
      ? 'RAMAZAN İMSAKİYESİ'
      : title.toUpperCase();
  ctx.fillText(eyebrow, centerX, headerY + 132);

  // Main Prominent City Name
  ctx.fillStyle = '#FFFFFF';
  const cityFontSize = location.name.length > 16 ? 88 : 108;
  ctx.font = `700 ${cityFontSize}px ${displayFont}`;
  ctx.fillText(location.name.toLocaleUpperCase('tr-TR'), centerX, headerY + 216);

  // Country & Hijri / Gregorian Year Badge Line
  const yearLine =
    mode === 'ramazan' && hijriYearResolved
      ? `${location.country}  •  Hicri ${hijriYearResolved} / Miladi ${gregYearLabel}`
      : `${location.country}  •  ${subtitle || `${gregYearLabel} · ${rows.length} Günlük Çizelge`}`;

  ctx.fillStyle = PALETTE.goldPale;
  ctx.font = `700 32px ${sansFont}`;
  ctx.fillText(yearLine, centerX, headerY + 302);

  // Method / Madhab ornamental pill
  const methodFullText = `${methodLabel}  ·  ${madhabLabel}`;
  ctx.font = `600 24px ${sansFont}`;
  const pillW = Math.min(headerW - 560, ctx.measureText(methodFullText).width + 64);
  const pillH = 44;
  const pillX = centerX - pillW / 2;
  const pillY = headerY + 340;

  ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
  drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 22);
  ctx.fill();
  ctx.strokeStyle = 'rgba(232, 204, 132, 0.45)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = '#E8F5F0';
  ctx.fillText(methodFullText, centerX, pillY + pillH / 2 + 1);

  if (temkinBadge) {
    ctx.fillStyle = '#FDE68A';
    ctx.font = `500 18px ${sansFont}`;
    ctx.fillText(temkinBadge, centerX, headerY + 402);
  }

  ctx.restore();

  // 3) Sub-Header Guidance Strip
  const infoBarY = headerY + headerH + 28;
  const infoBarH = 74;

  ctx.fillStyle = '#FAF5E7';
  drawRoundedRect(ctx, contentX, infoBarY, contentW, infoBarH, 10);
  ctx.fill();
  ctx.strokeStyle = '#DFC78B';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Decorative accent bars on left & right of info strip
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(contentX + 18, infoBarY + 20, 6, infoBarH - 40);

  let kadirNightEveStr = '';
  if (mode === 'ramazan') {
    const eveRow = rows.find((r) => getHijriParts(r.date).day === 26);
    if (eveRow) {
      kadirNightEveStr = new Intl.DateTimeFormat('tr-TR', {
        day: 'numeric',
        month: 'long',
        weekday: 'long',
      }).format(eveRow.date);
    }
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.emeraldInk;
  ctx.font = `600 24px ${sansFont}`;

  const infoText =
    mode === 'ramazan'
      ? `Sahur bitişi: İmsak  ·  İftar vakti: Akşam${
          kadirNightEveStr
            ? `  ·  Kadir Gecesi (27. gece): ${kadirNightEveStr} akşamı güneş battıktan sonra başlar`
            : ''
        }`
      : `${location.name} (${location.latitude.toFixed(2)}° K, ${location.longitude.toFixed(2)}° D)  ·  ${subtitle}  ·  Tüm saatler yerel saat dilimine göredir`;

  const maxInfoTextW = contentW - 72;
  let infoFontSize = 24;
  while (infoFontSize > 18 && ctx.measureText(infoText).width > maxInfoTextW) {
    infoFontSize -= 1;
    ctx.font = `600 ${infoFontSize}px ${sansFont}`;
  }
  ctx.fillText(infoText, contentX + contentW / 2, infoBarY + infoBarH / 2 + 1);

  // 4) 30-Day High-Contrast Table
  const tableX = contentX;
  const tableW = contentW; // 2208px
  const tableTopY = infoBarY + infoBarH + 26;
  const tableHeaderH = 88;

  // Column widths sum strictly to 2208
  const colWidths = [148, 530, 320, 220, 188, 188, 188, 238, 188];
  const colStarts: number[] = [];
  let cursorX = tableX;
  for (const cw of colWidths) {
    colStarts.push(cursorX);
    cursorX += cw;
  }

  // Reserve bottom space for Footer Box + attribution line + frame padding
  const attributionH = 54;
  const footerBoxH = 316;
  const footerBoxY = sheetY + sheetH - 40 - attributionH - footerBoxH;
  const maxRowsSpace = footerBoxY - 26 - (tableTopY + tableHeaderH);
  const rowCount = Math.max(1, rows.length);
  const rowH = Math.min(78, Math.floor(maxRowsSpace / rowCount));
  const totalTableH = tableHeaderH + rowH * rowCount;

  // Crisp table outer clip & border
  ctx.save();
  drawRoundedRect(ctx, tableX, tableTopY, tableW, totalTableH, 12);
  ctx.clip();

  // Table header background
  const thGrad = ctx.createLinearGradient(tableX, tableTopY, tableX, tableTopY + tableHeaderH);
  thGrad.addColorStop(0, '#0C604B');
  thGrad.addColorStop(1, '#084233');
  ctx.fillStyle = thGrad;
  ctx.fillRect(tableX, tableTopY, tableW, tableHeaderH);

  // Subtle gold highlight tint in İmsak & Akşam header cells
  ctx.fillStyle = 'rgba(229, 194, 108, 0.16)';
  ctx.fillRect(colStarts[3], tableTopY, colWidths[3], tableHeaderH);
  ctx.fillStyle = 'rgba(229, 194, 108, 0.22)';
  ctx.fillRect(colStarts[7], tableTopY, colWidths[7], tableHeaderH);

  // Header bottom antique gold bar
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(tableX, tableTopY + tableHeaderH - 4, tableW, 4);

  // Header Labels
  ctx.textBaseline = 'middle';
  const headerDefs: Array<{ main: string; sub?: string; align: 'left' | 'center'; gold?: boolean }> = [
    { main: mode === 'ramazan' ? 'RAMAZAN' : 'GÜN', align: 'center' },
    { main: 'MİLADİ TARİH', align: 'left' },
    { main: 'HİCRİ TARİH', align: 'left' },
    { main: 'İMSAK', sub: '(SAHUR)', align: 'center', gold: true },
    { main: 'GÜNEŞ', align: 'center' },
    { main: 'ÖĞLE', align: 'center' },
    { main: 'İKİNDİ', align: 'center' },
    { main: 'AKŞAM', sub: '(İFTAR)', align: 'center', gold: true },
    { main: 'YATSI', align: 'center' },
  ];

  headerDefs.forEach((hDef, idx) => {
    const cx = colStarts[idx] + colWidths[idx] / 2;
    const cy = tableTopY + tableHeaderH / 2 - 2;
    ctx.fillStyle = hDef.gold ? PALETTE.goldPale : '#FFFFFF';
    ctx.textAlign = hDef.align;

    if (hDef.sub) {
      ctx.font = `700 24px ${sansFont}`;
      ctx.fillText(hDef.main, cx, cy - 13);
      ctx.fillStyle = '#F3DA94';
      ctx.font = `600 18px ${sansFont}`;
      ctx.fillText(hDef.sub, cx, cy + 16);
    } else {
      ctx.font = `700 22px ${sansFont}`;
      const drawX = hDef.align === 'left' ? colStarts[idx] + 22 : cx;
      ctx.fillText(hDef.main, drawX, cy + 1);
    }
  });

  // Table Rows
  rows.forEach((row, index) => {
    const rowY = tableTopY + tableHeaderH + index * rowH;
    const hijri = getHijriParts(row.date);
    const isFriday = row.date.getDay() === 5;
    const isKadir27 = mode === 'ramazan' && hijri.day === 27;
    const isOdd = index % 2 === 1;

    // 1. Base zebra / Friday / Kadir row fill
    if (isKadir27) {
      const kGrad = ctx.createLinearGradient(tableX, rowY, tableX + tableW, rowY);
      kGrad.addColorStop(0, PALETTE.kadirStart);
      kGrad.addColorStop(0.5, PALETTE.kadirMid);
      kGrad.addColorStop(1, PALETTE.kadirStart);
      ctx.fillStyle = kGrad;
      ctx.fillRect(tableX, rowY, tableW, rowH);
    } else if (isFriday) {
      ctx.fillStyle = PALETTE.fridayBg;
      ctx.fillRect(tableX, rowY, tableW, rowH);
    } else {
      ctx.fillStyle = isOdd ? PALETTE.zebra : '#FFFFFF';
      ctx.fillRect(tableX, rowY, tableW, rowH);
    }

    // 2. Highlighted İmsak (Sahur) & Akşam (İftar) columns
    if (!isKadir27) {
      ctx.fillStyle = isOdd ? PALETTE.goldColumnImsakAlt : PALETTE.goldColumnImsak;
      ctx.fillRect(colStarts[3], rowY, colWidths[3], rowH);

      ctx.fillStyle = isOdd ? PALETTE.goldColumnIftarAlt : PALETTE.goldColumnIftar;
      ctx.fillRect(colStarts[7], rowY, colWidths[7], rowH);
    } else {
      ctx.fillStyle = 'rgba(201, 147, 38, 0.14)';
      ctx.fillRect(colStarts[3], rowY, colWidths[3], rowH);
      ctx.fillStyle = 'rgba(201, 147, 38, 0.22)';
      ctx.fillRect(colStarts[7], rowY, colWidths[7], rowH);
    }

    // 3. Row dividers
    if (isKadir27) {
      ctx.strokeStyle = PALETTE.kadirBorder;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(tableX, rowY + 1.5);
      ctx.lineTo(tableX + tableW, rowY + 1.5);
      ctx.moveTo(tableX, rowY + rowH - 1.5);
      ctx.lineTo(tableX + tableW, rowY + rowH - 1.5);
      ctx.stroke();
    } else {
      ctx.strokeStyle = PALETTE.borderSubtle;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(tableX, rowY + rowH);
      ctx.lineTo(tableX + tableW, rowY + rowH);
      ctx.stroke();
    }

    const midY = rowY + rowH / 2 + 1;

    // Col 0: Day number
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const dayNumText = mode === 'ramazan' ? `${hijri.day}` : `${index + 1}`;
    if (isKadir27) {
      // Decorative gold circle badge around "27"
      ctx.fillStyle = '#B87A14';
      ctx.beginPath();
      ctx.arc(colStarts[0] + colWidths[0] / 2, midY - 1, Math.min(26, rowH * 0.34), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `700 28px ${monoFont}`;
      ctx.fillText(dayNumText, colStarts[0] + colWidths[0] / 2, midY);
    } else {
      ctx.fillStyle = isFriday ? PALETTE.emeraldInk : PALETTE.inkMuted;
      ctx.font = `700 27px ${monoFont}`;
      ctx.fillText(dayNumText, colStarts[0] + colWidths[0] / 2, midY);
    }

    // Col 1: Gregorian date + optional Kadir Gecesi pill
    const gregText = formatCompactGregorianDate(row.date);
    ctx.textAlign = 'left';
    ctx.font = isKadir27 || isFriday
      ? `700 26px ${sansFont}`
      : `600 25px ${sansFont}`;
    ctx.fillStyle = isKadir27
      ? PALETTE.kadirText
      : isFriday
      ? PALETTE.emeraldInk
      : PALETTE.ink;

    if (isKadir27) {
      const badgeLabel = 'Kadir Gecesi';
      ctx.font = `700 20px ${sansFont}`;
      const labelW = ctx.measureText(badgeLabel).width;
      const badgeW = labelW + 56;
      const badgeH = Math.min(40, rowH - 18);
      const badgeX = colStarts[1] + colWidths[1] - badgeW - 14;
      const badgeY = midY - badgeH / 2;

      // Guarantee crisp gap between date text and Kadir Gecesi pill
      const maxDateW = badgeX - (colStarts[1] + 22) - 14;
      ctx.font = `700 26px ${sansFont}`;
      ctx.fillText(gregText, colStarts[1] + 22, midY, maxDateW);

      ctx.fillStyle = '#9D620A';
      drawRoundedRect(ctx, badgeX, badgeY, badgeW, badgeH, badgeH / 2);
      ctx.fill();

      drawSparkleStar4(ctx, badgeX + 20, midY - 1, 9.5, '#FDE8A2');
      drawSparkleStar4(ctx, badgeX + 30, midY - 8, 4.5, '#FFFFFF');

      ctx.fillStyle = '#FFFDF5';
      ctx.textAlign = 'left';
      ctx.font = `700 20px ${sansFont}`;
      ctx.fillText(badgeLabel, badgeX + 38, midY + 1);
    } else if (isFriday) {
      const cumLabel = 'Cuma';
      ctx.font = `700 18px ${sansFont}`;
      const cumW = ctx.measureText(cumLabel).width + 22;
      const cumH = 30;
      const cumX = colStarts[1] + colWidths[1] - cumW - 16;
      const cumY = midY - cumH / 2;

      const maxDateW = cumX - (colStarts[1] + 22) - 12;
      ctx.font = `700 26px ${sansFont}`;
      ctx.fillText(gregText, colStarts[1] + 22, midY, maxDateW);

      ctx.fillStyle = 'rgba(13, 94, 73, 0.12)';
      drawRoundedRect(ctx, cumX, cumY, cumW, cumH, 15);
      ctx.fill();
      ctx.fillStyle = PALETTE.emeraldInk;
      ctx.textAlign = 'center';
      ctx.font = `700 18px ${sansFont}`;
      ctx.fillText(cumLabel, cumX + cumW / 2, midY + 1);
    } else {
      ctx.fillText(gregText, colStarts[1] + 22, midY, colWidths[1] - 36);
    }

    // Col 2: Hijri date
    ctx.textAlign = 'left';
    ctx.font = isKadir27 ? `700 25px ${sansFont}` : `500 24px ${sansFont}`;
    ctx.fillStyle = isKadir27 ? PALETTE.kadirText : PALETTE.inkMuted;
    ctx.fillText(
      `${hijri.day} ${hijri.monthNameTr} ${hijri.year}`,
      colStarts[2] + 22,
      midY
    );

    // Cols 3..8: Prayer times (tabular monospace centered)
    row.prayers.forEach((p, pIdx) => {
      const colIdx = 3 + pIdx;
      const cellCenter = colStarts[colIdx] + colWidths[colIdx] / 2;
      ctx.textAlign = 'center';

      if (p.key === 'imsak') {
        ctx.font = `700 32px ${monoFont}`;
        ctx.fillStyle = isKadir27 ? '#5F3404' : PALETTE.emeraldInk;
      } else if (p.key === 'aksam') {
        ctx.font = `700 32px ${monoFont}`;
        ctx.fillStyle = isKadir27 ? '#5F3404' : PALETTE.amberInk;
      } else {
        ctx.font = isKadir27 ? `700 28px ${monoFont}` : `500 28px ${monoFont}`;
        ctx.fillStyle = isKadir27 ? PALETTE.kadirText : '#25312D';
      }
      ctx.fillText(p.formattedTime, cellCenter, midY);
    });
  });

  // Subtle vertical antique-gold lines framing İmsak & Akşam columns
  const vGoldLines = [colStarts[3], colStarts[4], colStarts[7], colStarts[8]];
  ctx.strokeStyle = 'rgba(197, 150, 50, 0.42)';
  ctx.lineWidth = 2;
  vGoldLines.forEach((vx) => {
    ctx.beginPath();
    ctx.moveTo(vx, tableTopY + tableHeaderH);
    ctx.lineTo(vx, tableTopY + totalTableH);
    ctx.stroke();
  });

  // Soft neutral divider after day & dates
  ctx.strokeStyle = 'rgba(26, 36, 32, 0.08)';
  ctx.lineWidth = 1.4;
  [colStarts[1], colStarts[2]].forEach((vx) => {
    ctx.beginPath();
    ctx.moveTo(vx, tableTopY + tableHeaderH);
    ctx.lineTo(vx, tableTopY + totalTableH);
    ctx.stroke();
  });

  ctx.restore();

  // Outer gold frame around the entire table
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, tableX, tableTopY, tableW, totalTableH, 12);
  ctx.stroke();

  // 5) Elegant Footer Box: Bayram Namazı + Kısa İftar Duası
  ctx.fillStyle = '#F7F3E7';
  drawRoundedRect(ctx, tableX, footerBoxY, tableW, footerBoxH, 14);
  ctx.fill();

  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(13, 94, 73, 0.2)';
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, tableX + 10, footerBoxY + 10, tableW - 20, footerBoxH - 20, 9);
  ctx.stroke();

  const splitX = tableX + Math.round(tableW * 0.44);

  // Ornamental vertical divider inside footer box
  ctx.strokeStyle = 'rgba(197, 150, 50, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(splitX, footerBoxY + 34);
  ctx.lineTo(splitX, footerBoxY + footerBoxH - 34);
  ctx.stroke();
  drawGoldDiamond(ctx, splitX, footerBoxY + footerBoxH / 2, 7, PALETTE.gold);

  // Left Panel: Bayram Namazı Vakti (or location summary in custom mode)
  const leftPadX = tableX + 38;
  const leftW = splitX - tableX - 72;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';

  if (mode === 'ramazan') {
    const resolvedBayramDate =
      bayramDate ??
      (hijriYearResolved
        ? getRamadanInfoForHijriYear(hijriYearResolved)?.bayramFirstDay ?? null
        : null);

    let bayramDateStr = '1 Şevval';
    let bayramTime = '—';

    if (resolvedBayramDate) {
      bayramDateStr = new Intl.DateTimeFormat('tr-TR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        weekday: 'long',
      }).format(resolvedBayramDate);

      const bayramSchedule = calculateDailySchedule(
        location,
        resolvedBayramDate,
        methodId,
        madhabId,
        temkinOffsets
      );
      bayramTime = bayramSchedule.extended.israk;
    }

    ctx.fillStyle = PALETTE.goldDark;
    ctx.font = `700 20px ${sansFont}`;
    ctx.fillText('RAMAZAN BAYRAMI 1. GÜNÜ (1 ŞEVVAL)', leftPadX, footerBoxY + 34);

    ctx.fillStyle = PALETTE.emeraldInk;
    ctx.font = `700 38px ${displayFont}`;
    ctx.fillText(bayramDateStr, leftPadX, footerBoxY + 66);

    // Bayram Namazı pill
    const bPillY = footerBoxY + 124;
    const bPillH = 66;
    const bGrad = ctx.createLinearGradient(leftPadX, bPillY, leftPadX + leftW, bPillY);
    bGrad.addColorStop(0, PALETTE.emeraldDeep);
    bGrad.addColorStop(1, PALETTE.emeraldMid);
    ctx.fillStyle = bGrad;
    drawRoundedRect(ctx, leftPadX, bPillY, Math.min(leftW, 660), bPillH, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.goldLight;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#D7EFE6';
    ctx.font = `600 23px ${sansFont}`;
    ctx.fillText('Bayram Namazı Vakti (İşrak)', leftPadX + 24, bPillY + bPillH / 2 + 1);

    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.goldPale;
    ctx.font = `700 34px ${monoFont}`;
    ctx.fillText(
      bayramTime,
      leftPadX + Math.min(leftW, 660) - 24,
      bPillY + bPillH / 2 + 1
    );

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = PALETTE.inkMuted;
    ctx.font = `500 19px ${sansFont}`;
    drawWrappedText(
      ctx,
      'Bayram namazı güneş doğuşundan yaklaşık 45 dk sonrası (işrak) esas alınarak gösterilmiştir. Cami / müftülük saatini teyit ediniz. Fitre bayram namazından önce ulaştırılmalıdır.',
      leftPadX,
      footerBoxY + 206,
      leftW,
      27,
      3
    );
  } else {
    ctx.fillStyle = PALETTE.goldDark;
    ctx.font = `700 20px ${sansFont}`;
    ctx.fillText('KONUM VE HESAPLAMA ÖZETİ', leftPadX, footerBoxY + 34);

    ctx.fillStyle = PALETTE.emeraldInk;
    ctx.font = `700 42px ${displayFont}`;
    ctx.fillText(`${location.name}, ${location.country}`, leftPadX, footerBoxY + 68);

    ctx.fillStyle = PALETTE.ink;
    ctx.font = `600 23px ${sansFont}`;
    ctx.fillText(`${methodLabel} · ${madhabLabel}`, leftPadX, footerBoxY + 132);

    ctx.fillStyle = PALETTE.inkMuted;
    ctx.font = `500 20px ${sansFont}`;
    drawWrappedText(
      ctx,
      `Koordinatlar: ${location.latitude.toFixed(3)}° K, ${location.longitude.toFixed(3)}° D. İmsak vaktinden güneş doğana kadar sabah namazı kılınır; akşam vakti güneşin batışı ve iftar vaktidir.`,
      leftPadX,
      footerBoxY + 184,
      leftW,
      30,
      3
    );
  }

  // Right Panel: Kısa İftar Duası
  const rightCenterX = splitX + (tableX + tableW - splitX) / 2;
  const rightMaxW = tableX + tableW - splitX - 76;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = PALETTE.goldDark;
  ctx.font = `700 20px ${sansFont}`;
  ctx.fillText('İFTAR DUASI', rightCenterX, footerBoxY + 34);

  // Thin ornamental divider beneath title
  ctx.strokeStyle = 'rgba(197, 150, 50, 0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(rightCenterX - 110, footerBoxY + 64);
  ctx.lineTo(rightCenterX + 110, footerBoxY + 64);
  ctx.stroke();

  // Arabic dua
  ctx.fillStyle = PALETTE.emeraldDeep;
  ctx.font = `700 42px ${arabicFont}`;
  const arabicDua = 'اللّٰهُمَّ لَكَ صُمْتُ وَبِكَ آمَنْتُ وَعَلَيْكَ تَوَكَّلْتُ وَعَلَى رِزْقِكَ أَفْطَرْتُ';
  ctx.fillText(arabicDua, rightCenterX, footerBoxY + 80, rightMaxW);

  // Turkish transliteration
  ctx.fillStyle = PALETTE.goldDark;
  ctx.font = `italic 600 23px ${displayFont}`;
  ctx.fillText(
    '“Allahümme leke sumtü ve bike âmentü ve aleyke tevekkeltü ve alâ rızkıke eftartü.”',
    rightCenterX,
    footerBoxY + 150,
    rightMaxW
  );

  // Turkish meaning wrapped cleanly
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `500 22px ${sansFont}`;
  drawWrappedText(
    ctx,
    'Anlamı: “Allah’ım! Senin rızan için oruç tuttum, sana inandım, sana güvendim ve senin verdiğin rızıkla orucumu açtım.”',
    rightCenterX,
    footerBoxY + 198,
    rightMaxW,
    31,
    3
  );

  // 6) Bottom Attribution Line
  const generatedStr = new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  const attrY = sheetY + sheetH - 44;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.inkMuted;
  ctx.font = `500 20px ${sansFont}`;
  ctx.textAlign = 'left';
  ctx.fillText(
    "Namaz Vakitleri Ve Kuran’ı Kerim Uygulaması · Yazdırmaya Hazır A4 İmsakiye",
    tableX,
    attrY
  );
  ctx.textAlign = 'right';
  ctx.fillText(`Oluşturulma: ${generatedStr}`, tableX + tableW, attrY);

  // Build genuine A4 PDF via jsPDF
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const dataUrl = canvas.toDataURL('image/png');
  pdf.addImage(dataUrl, 'PNG', 0, 0, 210, 297, undefined, 'FAST');

  const citySlug = slugifyFilePart(location.name) || 'sehir';
  const fileName =
    mode === 'ramazan' && hijriYearResolved
      ? `ramazan-imsakiyesi-${citySlug}-${hijriYearResolved}.pdf`
      : `imsakiye-${citySlug}-${rows[0]?.date.toISOString().slice(0, 10) ?? 'takvim'}.pdf`;

  const pdfBlob = pdf.output('blob');
  const saved = await saveBlobToDevice(pdfBlob, fileName, {
    openAfterSave: true,
  });

  return saved.displayName;
}

export async function downloadRamadanImsakiyePdf(params: {
  hijriYear: number;
  location: LocationInfo;
  methodId: CalculationMethodId;
  madhabId: MadhabId;
  temkinOffsets?: Partial<TemkinOffsets>;
}): Promise<string | null> {
  const { hijriYear, location, methodId, madhabId, temkinOffsets } = params;
  const info = getRamadanInfoForHijriYear(hijriYear);
  if (!info || info.days.length === 0) return null;

  const rows = info.days.map((d) =>
    calculateDailySchedule(
      location,
      d.date,
      methodId,
      madhabId,
      temkinOffsets
    )
  );

  return generateImsakiyePdf({
    mode: 'ramazan',
    title: `${hijriYear} Hicri · Ramazan İmsakiyesi`,
    subtitle: `${info.gregorianSpanLabel} · ${info.days.length} Gün`,
    location,
    methodId,
    madhabId,
    temkinOffsets,
    rows,
    ramadanHijriYear: hijriYear,
    bayramDate: info.bayramFirstDay,
  });
}

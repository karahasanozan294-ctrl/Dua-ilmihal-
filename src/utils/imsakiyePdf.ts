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

function formatTemkinBadge(temkinOffsets?: Partial<TemkinOffsets>): string {
  if (!temkinOffsets) return '';
  const parts: string[] = [];
  (Object.keys(PRAYER_SHORT_LABELS) as PrayerKey[]).forEach((key) => {
    const val = temkinOffsets[key];
    if (val && val !== 0) {
      parts.push(`${PRAYER_SHORT_LABELS[key]} ${val > 0 ? `+${val}` : val}dk`);
    }
  });
  return parts.length > 0 ? `Temkin: ${parts.join(', ')}` : '';
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function formatCompactGregorianDate(date: Date): string {
  return new Intl.DateTimeFormat('tr-TR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    weekday: 'short',
  }).format(date);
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

export async function generateImsakiyePdf(
  options: ImsakiyePdfOptions
): Promise<string> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed with fallback system fonts if font readiness fails offline
    }
  }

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

  // High-resolution A4 Portrait canvas (~200 DPI)
  const W = 1654;
  const H = 2339;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('PDF oluşturmak için çizim bağlamı başlatılamadı.');
  }

  const sansFont =
    '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const displayFont =
    '"Fraunces", "Plus Jakarta Sans", Georgia, serif';
  const monoFont =
    '"JetBrains Mono", "SFMono-Regular", Consolas, monospace';
  const arabicFont = '"Amiri", "Traditional Arabic", serif';

  // Outer warm museum background
  ctx.fillStyle = '#F7F5F0';
  ctx.fillRect(0, 0, W, H);

  // Inner white sheet
  const margin = 52;
  const sheetX = margin;
  const sheetY = margin;
  const sheetW = W - margin * 2;
  const sheetH = H - margin * 2;

  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, sheetX, sheetY, sheetW, sheetH, 16);
  ctx.fill();
  ctx.strokeStyle = '#DDD7C9';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Header Banner
  const headerH = 212;
  ctx.save();
  drawRoundedRect(ctx, sheetX, sheetY, sheetW, headerH, 16);
  ctx.clip();
  ctx.fillStyle = '#0F6E56';
  ctx.fillRect(sheetX, sheetY, sheetW, headerH);
  // Decorative bottom gold hairline inside header
  ctx.fillStyle = '#C99B3B';
  ctx.fillRect(sheetX, sheetY + headerH - 6, sheetW, 6);
  ctx.restore();

  const methodLabel =
    CALCULATION_METHODS.find((m) => m.id === methodId)?.label ?? 'Diyanet';
  const madhabLabel = madhabId === 'Hanafi' ? 'Hanefi İkindi' : 'Standart İkindi';
  const temkinBadge = formatTemkinBadge(temkinOffsets);

  // Header Left Text
  const padX = sheetX + 44;
  ctx.fillStyle = '#BFE5D8';
  ctx.font = `600 20px ${sansFont}`;
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';
  ctx.fillText('MİHRAB · NAMAZ VAKİTLERİ İMSAKİYESİ', padX, sheetY + 34);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `600 44px ${displayFont}`;
  ctx.fillText(title, padX, sheetY + 72);

  ctx.fillStyle = '#E6F4EF';
  ctx.font = `500 23px ${sansFont}`;
  ctx.fillText(subtitle, padX, sheetY + 138);

  // Header Right Text
  const rightX = sheetX + sheetW - 44;
  ctx.textAlign = 'right';
  if (mode === 'ramazan') {
    ctx.fillStyle = '#F7DF9C';
    ctx.font = `700 34px ${arabicFont}`;
    ctx.fillText('رمضان المبارك', rightX, sheetY + 30);
  } else {
    ctx.fillStyle = '#BFE5D8';
    ctx.font = `600 22px ${sansFont}`;
    ctx.fillText(`${rows.length} Günlük Çizelge`, rightX, sheetY + 36);
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 28px ${sansFont}`;
  ctx.fillText(`${location.name}, ${location.country}`, rightX, sheetY + 88);

  ctx.fillStyle = '#D5EDE4';
  ctx.font = `500 20px ${sansFont}`;
  ctx.fillText(`${methodLabel} · ${madhabLabel}`, rightX, sheetY + 130);

  if (temkinBadge) {
    ctx.fillStyle = '#FDE68A';
    ctx.font = `500 18px ${sansFont}`;
    ctx.fillText(temkinBadge, rightX, sheetY + 162);
  }

  // Sub-header guidance bar
  const infoBarY = sheetY + headerH + 18;
  const infoBarH = 54;
  ctx.fillStyle = '#FAF8F3';
  drawRoundedRect(ctx, padX, infoBarY, sheetW - 88, infoBarH, 10);
  ctx.fill();
  ctx.strokeStyle = '#E8E2D4';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#4B524E';
  ctx.font = `500 20px ${sansFont}`;

  let kadirFormatted = '';
  if (mode === 'ramazan') {
    const kadirRow =
      rows.find((r) => getHijriParts(r.date).day === 26) ??
      rows.find((r) => getHijriParts(r.date).day === 27);
    if (kadirRow) {
      kadirFormatted = new Intl.DateTimeFormat('tr-TR', {
        day: 'numeric',
        month: 'long',
        weekday: 'long',
      }).format(kadirRow.date);
    }
  }

  const infoText =
    mode === 'ramazan'
      ? `Sahur/İmsak bitişi: İmsak · İftar vakti: Akşam${
          kadirFormatted ? ` · Kadir Gecesi (27 Ramazan Gecesi): ${kadirFormatted}` : ''
        }`
      : `Konum: ${location.name} (${location.latitude.toFixed(2)}°, ${location.longitude.toFixed(2)}°) · Teravih namazı yatsı vaktinden sonra eda edilir.`;
  ctx.fillText(infoText, padX + 20, infoBarY + infoBarH / 2);

  // Table Geometry
  const tableX = padX;
  const tableW = sheetW - 88; // 1462
  const tableTopY = infoBarY + infoBarH + 20;
  const tableHeaderH = 52;

  const colWidths = [84, 336, 232, 136, 130, 130, 130, 152, 132];
  // Check sum: 84+336+232+136+130+130+130+152+132 = 1462 exact!
  const colStarts: number[] = [];
  let cursorX = tableX;
  for (const w of colWidths) {
    colStarts.push(cursorX);
    cursorX += w;
  }

  // Table Header Background
  ctx.fillStyle = '#EFECE4';
  drawRoundedRect(ctx, tableX, tableTopY, tableW, tableHeaderH, 8);
  ctx.fill();

  const headers = [
    mode === 'ramazan' ? 'RAMAZAN' : 'GÜN',
    'MİLADİ TARİH',
    'HİCRİ TARİH',
    'İMSAK',
    'GÜNEŞ',
    'ÖĞLE',
    'İKİNDİ',
    'AKŞAM (İFTAR)',
    'YATSI',
  ];

  ctx.textBaseline = 'middle';
  headers.forEach((label, idx) => {
    const centerY = tableTopY + tableHeaderH / 2;
    if (idx === 3) {
      ctx.fillStyle = '#0F6E56';
      ctx.font = `700 18px ${sansFont}`;
    } else if (idx === 7) {
      ctx.fillStyle = '#9A5A0A';
      ctx.font = `700 18px ${sansFont}`;
    } else {
      ctx.fillStyle = '#4B524E';
      ctx.font = `700 17px ${sansFont}`;
    }

    if (idx < 3) {
      ctx.textAlign = 'left';
      ctx.fillText(label, colStarts[idx] + 12, centerY);
    } else {
      ctx.textAlign = 'right';
      ctx.fillText(label, colStarts[idx] + colWidths[idx] - 12, centerY);
    }
  });

  // Table Rows
  const maxRowsSpace = sheetY + sheetH - 220 - (tableTopY + tableHeaderH);
  const rowCount = Math.max(1, rows.length);
  const rowH = Math.min(54, Math.floor(maxRowsSpace / rowCount));

  rows.forEach((row, index) => {
    const rowY = tableTopY + tableHeaderH + index * rowH;
    const hijri = getHijriParts(row.date);
    const isFriday = row.date.getDay() === 5;
    const isKadir = mode === 'ramazan' && hijri.day === 26;

    // Row background
    if (isKadir) {
      ctx.fillStyle = '#FEF5DF';
      ctx.fillRect(tableX, rowY, tableW, rowH);
    } else if (isFriday) {
      ctx.fillStyle = '#F0F7F4';
      ctx.fillRect(tableX, rowY, tableW, rowH);
    } else if (index % 2 === 1) {
      ctx.fillStyle = '#FAF9F6';
      ctx.fillRect(tableX, rowY, tableW, rowH);
    }

    // Highlight İmsak and Akşam columns gently
    if (!isKadir) {
      ctx.fillStyle = 'rgba(15, 110, 86, 0.045)';
      ctx.fillRect(colStarts[3], rowY, colWidths[3], rowH);
      ctx.fillStyle = 'rgba(180, 115, 22, 0.05)';
      ctx.fillRect(colStarts[7], rowY, colWidths[7], rowH);
    }

    // Bottom divider
    ctx.strokeStyle = isKadir ? '#E5C67A' : '#ECE8DD';
    ctx.lineWidth = isKadir ? 1.5 : 1;
    ctx.beginPath();
    ctx.moveTo(tableX, rowY + rowH);
    ctx.lineTo(tableX + tableW, rowY + rowH);
    ctx.stroke();

    const midY = rowY + rowH / 2 + 1;

    // Col 0: Day number
    ctx.textAlign = 'left';
    ctx.font = isKadir
      ? `700 20px ${sansFont}`
      : `600 19px ${sansFont}`;
    ctx.fillStyle = isKadir ? '#9A5A0A' : '#575C59';
    const dayBadge =
      mode === 'ramazan'
        ? `${hijri.day}. Gün`
        : `${index + 1}. Gün`;
    ctx.fillText(dayBadge, colStarts[0] + 12, midY);

    // Col 1: Gregorian date + Kadir/Cuma label
    const gregText = formatCompactGregorianDate(row.date);
    ctx.font = isKadir || isFriday
      ? `700 20px ${sansFont}`
      : `500 20px ${sansFont}`;
    ctx.fillStyle = isKadir
      ? '#854D0E'
      : isFriday
      ? '#0F6E56'
      : '#171A19';
    const suffix = isKadir ? ' ★ Kadir Gecesi' : '';
    ctx.fillText(`${gregText}${suffix}`, colStarts[1] + 12, midY);

    // Col 2: Hijri date
    ctx.font = `500 19px ${sansFont}`;
    ctx.fillStyle = isKadir ? '#854D0E' : '#575C59';
    ctx.fillText(
      `${hijri.day} ${hijri.monthNameTr} ${hijri.year}`,
      colStarts[2] + 12,
      midY
    );

    // Cols 3..8: Prayer Times
    row.prayers.forEach((p, pIdx) => {
      const colIdx = 3 + pIdx;
      const cellRight = colStarts[colIdx] + colWidths[colIdx] - 12;
      ctx.textAlign = 'right';
      if (p.key === 'imsak') {
        ctx.font = `700 21px ${monoFont}`;
        ctx.fillStyle = '#0F6E56';
      } else if (p.key === 'aksam') {
        ctx.font = `700 21px ${monoFont}`;
        ctx.fillStyle = '#9A5A0A';
      } else {
        ctx.font = `500 20px ${monoFont}`;
        ctx.fillStyle = '#1F2421';
      }
      ctx.fillText(p.formattedTime, cellRight, midY);
    });
  });

  // Footer Summary Card (Bayram & Notes)
  const footerCardY = sheetY + sheetH - 188;
  const footerCardH = 114;

  ctx.fillStyle = '#F2F7F5';
  drawRoundedRect(ctx, tableX, footerCardY, tableW, footerCardH, 12);
  ctx.fill();
  ctx.strokeStyle = '#C8DFD7';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';

  if (mode === 'ramazan') {
    const resolvedBayramDate =
      bayramDate ??
      (ramadanHijriYear
        ? getRamadanInfoForHijriYear(ramadanHijriYear)?.bayramFirstDay ?? null
        : null);

    let bayramLine = 'Ramazan Bayramı 1. Günü (1 Şevval)';
    let bayramPrayerText = '';

    if (resolvedBayramDate) {
      const bayramFmt = new Intl.DateTimeFormat('tr-TR', {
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
      const bayramTime = bayramSchedule.extended.israk;
      bayramLine = `Ramazan Bayramı 1. Günü (1 Şevval): ${bayramFmt}`;
      bayramPrayerText = ` · Takribi Bayram Namazı (İşrak): ${bayramTime}`;
    }

    ctx.fillStyle = '#0F6E56';
    ctx.font = `700 22px ${sansFont}`;
    ctx.fillText(`${bayramLine}${bayramPrayerText}`, tableX + 24, footerCardY + 22);

    ctx.fillStyle = '#4B524E';
    ctx.font = `400 18px ${sansFont}`;
    ctx.fillText(
      'Not: Bayram namazı saati güneşin doğuşundan ~45 dk sonrası (işrak vakti) esas alınarak gösterilmiştir; cami/müftülük saatini teyit ediniz. Fitre bayram namazından önce ulaştırılmalıdır.',
      tableX + 24,
      footerCardY + 62
    );
  } else {
    ctx.fillStyle = '#0F6E56';
    ctx.font = `700 21px ${sansFont}`;
    ctx.fillText(
      `${location.name} için ${rows.length} Günlük Namaz Vakitleri Çizelgesi`,
      tableX + 24,
      footerCardY + 22
    );

    ctx.fillStyle = '#4B524E';
    ctx.font = `400 18px ${sansFont}`;
    ctx.fillText(
      'İmsak vaktinden güneş doğana kadar sabah namazı kılınır; akşam vakti güneşin batışı ve iftar saatidir.',
      tableX + 24,
      footerCardY + 62
    );
  }

  // Bottom attribution line
  const generatedStr = new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#666C68';
  ctx.font = `500 17px ${sansFont}`;
  ctx.textAlign = 'left';
  ctx.fillText(
    "Namaz Vakitleri Ve Kuran'ı Kerim Uygulaması · Çevrimdışı İmsakiye & Takvim",
    tableX,
    sheetY + sheetH - 42
  );
  ctx.textAlign = 'right';
  ctx.fillText(`Oluşturulma: ${generatedStr}`, tableX + tableW, sheetY + sheetH - 42);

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
    mode === 'ramazan' && ramadanHijriYear
      ? `ramazan-imsakiyesi-${citySlug}-${ramadanHijriYear}.pdf`
      : `imsakiye-${citySlug}-${rows[0]?.date.toISOString().slice(0, 10) ?? 'takvim'}.pdf`;

  const pdfBlob = pdf.output('blob');
  const url = URL.createObjectURL(pdfBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);

  return fileName;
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

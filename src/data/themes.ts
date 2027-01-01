export type DesignThemeId =
  | 'mihrab-fildisi'
  | 'osmanli-saray'
  | 'mescid-gece'
  | 'kabe-kisve'
  | 'iznik-cini'
  | 'endulus-saray'
  | 'osmanli-tezhip'
  | 'kubbe-hadra'
  | 'safir-yalin';

export type FontPresetId =
  | 'auto'
  | 'classic'
  | 'calligraphy'
  | 'modern'
  | 'editorial';

export type RadiusPresetId = 'auto' | 'soft' | 'architectural' | 'organic';

export type PatternPresetId = 'auto' | 'none' | 'geometric' | 'frame' | 'ottoman';

export interface DesignPreferences {
  themeId: DesignThemeId;
  fontPreset: FontPresetId;
  radiusPreset: RadiusPresetId;
  patternPreset: PatternPresetId;
}

export interface ThemePalette {
  canvas: string;
  canvasTint: string;
  surface: string;
  surfaceAlt: string;
  surfaceMuted: string;
  surfaceHover: string;
  surfaceElevated: string;
  border: string;
  borderStrong: string;
  divider: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentHover: string;
  accentText: string;
  onAccent: string;
  gold: string;
  goldSoft: string;
  goldText: string;
  danger: string;
  dangerSoft: string;
  headerBg: string;
  shadowCard: string;
}

export interface DesignThemeDefinition {
  id: DesignThemeId;
  name: string;
  subtitle: string;
  description: string;
  mode: 'light' | 'dark';
  defaultFont: Exclude<FontPresetId, 'auto'>;
  defaultRadius: Exclude<RadiusPresetId, 'auto'>;
  defaultPattern: Exclude<PatternPresetId, 'auto'>;
  palette: ThemePalette;
}

export const DEFAULT_DESIGN_PREFS: DesignPreferences = {
  themeId: 'mihrab-fildisi',
  fontPreset: 'auto',
  radiusPreset: 'auto',
  patternPreset: 'auto',
};

export const FONT_PRESETS: Record<
  Exclude<FontPresetId, 'auto'>,
  {
    id: Exclude<FontPresetId, 'auto'>;
    label: string;
    detail: string;
    display: string;
    sans: string;
    arabic: string;
  }
> = {
  classic: {
    id: 'classic',
    label: 'Klasik Kitap',
    detail: 'Fraunces & Plus Jakarta Sans',
    display: "'Fraunces', Georgia, serif",
    sans: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
    arabic: "'Amiri', 'Scheherazade New', Georgia, serif",
  },
  calligraphy: {
    id: 'calligraphy',
    label: 'Zarif Hat & Tezhip',
    detail: 'Cormorant Garamond & Manrope',
    display: "'Cormorant Garamond', Georgia, serif",
    sans: "'Manrope', -apple-system, BlinkMacSystemFont, sans-serif",
    arabic: "'Scheherazade New', 'Amiri', Georgia, serif",
  },
  modern: {
    id: 'modern',
    label: 'Modern Geometrik',
    detail: 'Outfit & Plus Jakarta Sans',
    display: "'Outfit', -apple-system, BlinkMacSystemFont, sans-serif",
    sans: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
    arabic: "'Amiri', 'Scheherazade New', Georgia, serif",
  },
  editorial: {
    id: 'editorial',
    label: 'Okuma Odaklı Serif',
    detail: 'Lora & DM Sans',
    display: "'Lora', Georgia, serif",
    sans: "'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif",
    arabic: "'Scheherazade New', 'Amiri', Georgia, serif",
  },
};

export const RADIUS_PRESETS: Record<
  Exclude<RadiusPresetId, 'auto'>,
  {
    id: Exclude<RadiusPresetId, 'auto'>;
    label: string;
    detail: string;
    card: string;
    inner: string;
    btn: string;
  }
> = {
  soft: {
    id: 'soft',
    label: 'Yumuşak (Klasik)',
    detail: 'Dengeli 16px kart köşeleri',
    card: '16px',
    inner: '12px',
    btn: '10px',
  },
  architectural: {
    id: 'architectural',
    label: 'Mimari Keskin',
    detail: 'Keskin 6px editöryel hatlar',
    card: '6px',
    inner: '5px',
    btn: '4px',
  },
  organic: {
    id: 'organic',
    label: 'Akıcı Yuvarlak',
    detail: 'Geniş 24px kubbe kavisleri',
    card: '24px',
    inner: '16px',
    btn: '14px',
  },
};

export const PATTERN_PRESETS: Record<
  Exclude<PatternPresetId, 'auto'>,
  {
    id: Exclude<PatternPresetId, 'auto'>;
    label: string;
    detail: string;
  }
> = {
  none: {
    id: 'none',
    label: 'Yalın Düz',
    detail: 'Sade, dikkat dağıtmayan zemin',
  },
  geometric: {
    id: 'geometric',
    label: 'İslami Geometrik Doku',
    detail: 'Hafif sekizgen yıldız mimari zemin',
  },
  frame: {
    id: 'frame',
    label: 'Tezhip Çerçeve & Işıltı',
    detail: 'Kart üstlerinde ince altın/vurgu hattı',
  },
  ottoman: {
    id: 'ottoman',
    label: 'Osmanlı Lâle & Rûmî Tezhip',
    detail: 'Lâle motifi zemin, çift altın varak çerçeve ve tezhip dokusu',
  },
};

export const DESIGN_THEMES: DesignThemeDefinition[] = [
  {
    id: 'mihrab-fildisi',
    name: 'Mihrab Fildişi',
    subtitle: 'Sıcak Parşömen · Topkapı Zümrüdü',
    description:
      'Göz yormayan sıcak fildişi zemin, derin zümrüt yeşili ve antika pirinç detaylarla klasik huzur.',
    mode: 'light',
    defaultFont: 'classic',
    defaultRadius: 'soft',
    defaultPattern: 'none',
    palette: {
      canvas: '#F7F5F0',
      canvasTint: 'rgba(15, 110, 86, 0.035)',
      surface: '#FFFFFF',
      surfaceAlt: '#FAF9F6',
      surfaceMuted: '#EFECE4',
      surfaceHover: '#E6E1D5',
      surfaceElevated: '#FFFFFF',
      border: '#E5E0D5',
      borderStrong: '#D8D1C2',
      divider: '#EEEAE0',
      text: '#171A19',
      textSecondary: '#4A4F4C',
      textMuted: '#666C68',
      accent: '#0F6E56',
      accentHover: '#0B5744',
      accentText: '#0F6E56',
      onAccent: '#FFFFFF',
      gold: '#B4832C',
      goldSoft: '#FEF7E6',
      goldText: '#854D0E',
      danger: '#B91C1C',
      dangerSoft: '#FEF2F2',
      headerBg: 'rgba(247, 245, 240, 0.92)',
      shadowCard: '0 1px 2px rgba(23, 26, 25, 0.04)',
    },
  },
  {
    id: 'osmanli-saray',
    name: 'Osmanlı Sarayı & Lâle',
    subtitle: 'Topkapı Parşömeni · Hümayûn Yakut & Altın Varak',
    description:
      'Klasik Osmanlı tezhip ve ferman estetiğinden ilham alan sıcak fildişi zemin, erguvan yakut vurgular, altın varak çerçeve ve lâle motifi.',
    mode: 'light',
    defaultFont: 'calligraphy',
    defaultRadius: 'soft',
    defaultPattern: 'ottoman',
    palette: {
      canvas: '#F6F0E4',
      canvasTint: 'rgba(176, 124, 27, 0.075)',
      surface: '#FFFDF8',
      surfaceAlt: '#FAF4E7',
      surfaceMuted: '#EFE5D2',
      surfaceHover: '#E5D7BE',
      surfaceElevated: '#FFFFFF',
      border: '#DFD2B9',
      borderStrong: '#CBB894',
      divider: '#ECE1CC',
      text: '#1C1513',
      textSecondary: '#4D3D37',
      textMuted: '#6E5B53',
      accent: '#7E1929',
      accentHover: '#63121F',
      accentText: '#7E1929',
      onAccent: '#FFFDF8',
      gold: '#B07C1B',
      goldSoft: '#FDF5E2',
      goldText: '#7A5108',
      danger: '#B91C1C',
      dangerSoft: '#FEF2F2',
      headerBg: 'rgba(246, 240, 228, 0.93)',
      shadowCard: '0 2px 10px rgba(72, 46, 18, 0.06)',
    },
  },
  {
    id: 'mescid-gece',
    name: 'Mescid-i Nebevî Gecesi',
    subtitle: 'Gece Obsidiyen · Medine Yeşili',
    description:
      'Gece okumaları ve teheccüd vakti için tasarlanmış derin gece laciverdi ve parlak Medine zümrüdü.',
    mode: 'dark',
    defaultFont: 'classic',
    defaultRadius: 'soft',
    defaultPattern: 'geometric',
    palette: {
      canvas: '#0B1117',
      canvasTint: 'rgba(16, 185, 129, 0.045)',
      surface: '#121A24',
      surfaceAlt: '#0D141C',
      surfaceMuted: '#18222E',
      surfaceHover: '#202D3D',
      surfaceElevated: '#233142',
      border: '#1E2936',
      borderStrong: '#283748',
      divider: '#1A2532',
      text: '#EDF2F0',
      textSecondary: '#BCC7D0',
      textMuted: '#8E9BA4',
      accent: '#10B981',
      accentHover: '#34D399',
      accentText: '#34D399',
      onAccent: '#06150F',
      gold: '#FBBF24',
      goldSoft: '#29200C',
      goldText: '#FDE68A',
      danger: '#F87171',
      dangerSoft: '#2E1418',
      headerBg: 'rgba(11, 17, 23, 0.92)',
      shadowCard: '0 4px 16px rgba(0, 0, 0, 0.25)',
    },
  },
  {
    id: 'kabe-kisve',
    name: 'Kâbe Kisvesi & Altın',
    subtitle: 'Siyah İpek · Saf Altın Sırma',
    description:
      'Kâbe örtüsünün siyah ipek dokusundan ve altın sırma hatlarından ilham alan görkemli tasarım.',
    mode: 'dark',
    defaultFont: 'calligraphy',
    defaultRadius: 'architectural',
    defaultPattern: 'geometric',
    palette: {
      canvas: '#090807',
      canvasTint: 'rgba(212, 175, 55, 0.055)',
      surface: '#14120F',
      surfaceAlt: '#0E0C0A',
      surfaceMuted: '#1E1A14',
      surfaceHover: '#29231A',
      surfaceElevated: '#2E271C',
      border: '#2E261B',
      borderStrong: '#423624',
      divider: '#241E15',
      text: '#F6F1E6',
      textSecondary: '#D0C6B2',
      textMuted: '#A1957F',
      accent: '#D4AF37',
      accentHover: '#E6C453',
      accentText: '#ECC95C',
      onAccent: '#140F03',
      gold: '#F59E0B',
      goldSoft: '#261D09',
      goldText: '#FDE68A',
      danger: '#F87171',
      dangerSoft: '#2D1414',
      headerBg: 'rgba(9, 8, 7, 0.92)',
      shadowCard: '0 6px 20px rgba(0, 0, 0, 0.45)',
    },
  },
  {
    id: 'iznik-cini',
    name: 'İznik Çini & Turkuaz',
    subtitle: 'Anadolu Mermeri · Çini Mavisi',
    description:
      'Selçuklu ve Osmanlı çini sanatının ferah kobalt turkuazı ve berrak porselen beyazı uyumu.',
    mode: 'light',
    defaultFont: 'classic',
    defaultRadius: 'soft',
    defaultPattern: 'geometric',
    palette: {
      canvas: '#EFF5F7',
      canvasTint: 'rgba(11, 100, 119, 0.04)',
      surface: '#FFFFFF',
      surfaceAlt: '#F6FAFB',
      surfaceMuted: '#E4EFF3',
      surfaceHover: '#D6E7ED',
      surfaceElevated: '#FFFFFF',
      border: '#D3E2E8',
      borderStrong: '#BACFD8',
      divider: '#E2EDF1',
      text: '#0F1E24',
      textSecondary: '#364B54',
      textMuted: '#566D77',
      accent: '#0B6477',
      accentHover: '#084D5C',
      accentText: '#0B6477',
      onAccent: '#FFFFFF',
      gold: '#B45309',
      goldSoft: '#FEF3C7',
      goldText: '#92400E',
      danger: '#B91C1C',
      dangerSoft: '#FEF2F2',
      headerBg: 'rgba(239, 245, 247, 0.92)',
      shadowCard: '0 2px 6px rgba(11, 100, 119, 0.05)',
    },
  },
  {
    id: 'endulus-saray',
    name: 'Endülüs & Elhamra',
    subtitle: 'Sıcak Traverten · Kurtuba Kızılı',
    description:
      'Elhamra sarayının güneş görmüş traverten dokusu, sıcak safran ve Kurtuba kiremit tonları.',
    mode: 'light',
    defaultFont: 'editorial',
    defaultRadius: 'organic',
    defaultPattern: 'frame',
    palette: {
      canvas: '#F5EFE4',
      canvasTint: 'rgba(140, 59, 43, 0.04)',
      surface: '#FFFDF8',
      surfaceAlt: '#FAF5EB',
      surfaceMuted: '#EFE6D5',
      surfaceHover: '#E4D8C1',
      surfaceElevated: '#FFFFFF',
      border: '#E3D7C3',
      borderStrong: '#D0C0A6',
      divider: '#ECE2D0',
      text: '#231A14',
      textSecondary: '#4F4034',
      textMuted: '#716152',
      accent: '#8C3B2B',
      accentHover: '#6F2C1F',
      accentText: '#8C3B2B',
      onAccent: '#FFFFFF',
      gold: '#A87018',
      goldSoft: '#FDF3DF',
      goldText: '#784D0C',
      danger: '#991B1B',
      dangerSoft: '#FEE2E2',
      headerBg: 'rgba(245, 239, 228, 0.92)',
      shadowCard: '0 2px 8px rgba(82, 54, 34, 0.05)',
    },
  },
  {
    id: 'osmanli-tezhip',
    name: 'Osmanlı Tezhip & Lâcivert',
    subtitle: 'Yazma Eser Lâciverdi · Altın Varak',
    description:
      'Osmanlı mushaf ve tezhip sanatındaki derin lâcivert zemin üzerine varak altın zarafeti.',
    mode: 'dark',
    defaultFont: 'calligraphy',
    defaultRadius: 'soft',
    defaultPattern: 'ottoman',
    palette: {
      canvas: '#0A1124',
      canvasTint: 'rgba(230, 184, 76, 0.05)',
      surface: '#111B36',
      surfaceAlt: '#0C142B',
      surfaceMuted: '#182547',
      surfaceHover: '#223361',
      surfaceElevated: '#233563',
      border: '#213054',
      borderStrong: '#304575',
      divider: '#1B2848',
      text: '#EEF2FF',
      textSecondary: '#C2CCE8',
      textMuted: '#8E9CC2',
      accent: '#E6B84C',
      accentHover: '#F2CA66',
      accentText: '#F0C65E',
      onAccent: '#0B1226',
      gold: '#F59E0B',
      goldSoft: '#282010',
      goldText: '#FDE68A',
      danger: '#F87171',
      dangerSoft: '#2E141C',
      headerBg: 'rgba(10, 17, 36, 0.92)',
      shadowCard: '0 6px 20px rgba(4, 8, 20, 0.45)',
    },
  },
  {
    id: 'kubbe-hadra',
    name: 'Kubbe-i Hadrâ (Zümrüt)',
    subtitle: 'Ravza Yeşili · Huzurlu İbadet',
    description:
      'Yeşil Kubbe’nin derin zümrüt tonları ve yumuşak nane yeşili vurgularla ruhani gece atmosferi.',
    mode: 'dark',
    defaultFont: 'classic',
    defaultRadius: 'organic',
    defaultPattern: 'geometric',
    palette: {
      canvas: '#061812',
      canvasTint: 'rgba(52, 211, 153, 0.05)',
      surface: '#0B241B',
      surfaceAlt: '#081C15',
      surfaceMuted: '#113226',
      surfaceHover: '#194534',
      surfaceElevated: '#1C4B39',
      border: '#183B2E',
      borderStrong: '#245442',
      divider: '#143227',
      text: '#ECF7F2',
      textSecondary: '#BBDACE',
      textMuted: '#84AE9E',
      accent: '#34D399',
      accentHover: '#6EE7B7',
      accentText: '#4ADE80',
      onAccent: '#041B11',
      gold: '#FBBF24',
      goldSoft: '#2A210B',
      goldText: '#FDE68A',
      danger: '#F87171',
      dangerSoft: '#2D1416',
      headerBg: 'rgba(6, 24, 18, 0.92)',
      shadowCard: '0 6px 20px rgba(2, 12, 8, 0.45)',
    },
  },
  {
    id: 'safir-yalin',
    name: 'Modern Safir (Yalın)',
    subtitle: 'Çağdaş Beyaz · Safir Mavisi',
    description:
      'Net geometrik tipografi, keskin çizgiler ve berrak safir mavisiyle yüksek okunaklı modern düzen.',
    mode: 'light',
    defaultFont: 'modern',
    defaultRadius: 'architectural',
    defaultPattern: 'none',
    palette: {
      canvas: '#F3F6FA',
      canvasTint: 'rgba(30, 64, 175, 0.03)',
      surface: '#FFFFFF',
      surfaceAlt: '#F8FAFC',
      surfaceMuted: '#E8EEF5',
      surfaceHover: '#DCE5F0',
      surfaceElevated: '#FFFFFF',
      border: '#DCE3EC',
      borderStrong: '#C5D1E0',
      divider: '#E6ECF3',
      text: '#0F172A',
      textSecondary: '#334155',
      textMuted: '#64748B',
      accent: '#1E40AF',
      accentHover: '#1E3A8A',
      accentText: '#1E40AF',
      onAccent: '#FFFFFF',
      gold: '#B45309',
      goldSoft: '#FEF3C7',
      goldText: '#92400E',
      danger: '#B91C1C',
      dangerSoft: '#FEF2F2',
      headerBg: 'rgba(243, 246, 250, 0.92)',
      shadowCard: '0 1px 3px rgba(15, 23, 42, 0.05)',
    },
  },
];

export function getDesignThemeById(id: string): DesignThemeDefinition {
  return (
    DESIGN_THEMES.find((t) => t.id === id) ?? DESIGN_THEMES[0]
  );
}

export function applyDesignToDocument(prefs: DesignPreferences): {
  theme: DesignThemeDefinition;
  resolvedFont: Exclude<FontPresetId, 'auto'>;
  resolvedRadius: Exclude<RadiusPresetId, 'auto'>;
  resolvedPattern: Exclude<PatternPresetId, 'auto'>;
} {
  const theme = getDesignThemeById(prefs.themeId);
  const resolvedFont =
    prefs.fontPreset === 'auto' ? theme.defaultFont : prefs.fontPreset;
  const resolvedRadius =
    prefs.radiusPreset === 'auto' ? theme.defaultRadius : prefs.radiusPreset;
  const resolvedPattern =
    prefs.patternPreset === 'auto' ? theme.defaultPattern : prefs.patternPreset;

  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    const p = theme.palette;
    const f = FONT_PRESETS[resolvedFont];
    const r = RADIUS_PRESETS[resolvedRadius];

    if (theme.mode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    root.setAttribute('data-theme', theme.id);
    root.setAttribute('data-pattern', resolvedPattern);

    root.style.setProperty('--app-canvas', p.canvas);
    root.style.setProperty('--app-canvas-tint', p.canvasTint);
    root.style.setProperty('--app-surface', p.surface);
    root.style.setProperty('--app-surface-alt', p.surfaceAlt);
    root.style.setProperty('--app-surface-muted', p.surfaceMuted);
    root.style.setProperty('--app-surface-hover', p.surfaceHover);
    root.style.setProperty('--app-surface-elevated', p.surfaceElevated);
    root.style.setProperty('--app-border', p.border);
    root.style.setProperty('--app-border-strong', p.borderStrong);
    root.style.setProperty('--app-divider', p.divider);
    root.style.setProperty('--app-text', p.text);
    root.style.setProperty('--app-text-secondary', p.textSecondary);
    root.style.setProperty('--app-text-muted', p.textMuted);
    root.style.setProperty('--app-accent', p.accent);
    root.style.setProperty('--app-accent-hover', p.accentHover);
    root.style.setProperty('--app-accent-text', p.accentText);
    root.style.setProperty('--app-on-accent', p.onAccent);
    root.style.setProperty('--app-gold', p.gold);
    root.style.setProperty('--app-gold-soft', p.goldSoft);
    root.style.setProperty('--app-gold-text', p.goldText);
    root.style.setProperty('--app-danger', p.danger);
    root.style.setProperty('--app-danger-soft', p.dangerSoft);
    root.style.setProperty('--app-header-bg', p.headerBg);
    root.style.setProperty('--app-shadow-card', p.shadowCard);

    root.style.setProperty('--font-display', f.display);
    root.style.setProperty('--font-sans', f.sans);
    root.style.setProperty('--font-arabic', f.arabic);

    root.style.setProperty('--app-radius-card', r.card);
    root.style.setProperty('--app-radius-inner', r.inner);
    root.style.setProperty('--app-radius-btn', r.btn);

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme.mode === 'dark' ? p.canvas : p.accent);
    }
  }

  return {
    theme,
    resolvedFont,
    resolvedRadius,
    resolvedPattern,
  };
}

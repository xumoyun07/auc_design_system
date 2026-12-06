import { useCallback, useEffect, useRef, useState } from 'react';

export type ThemeChoice = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';
export type DensityMode = 'comfortable' | 'compact';

export const THEME_STORAGE_KEY = 'auc-theme';
export const DENSITY_STORAGE_KEY = 'auc-density';
export const THEME_COOKIE = 'auc_theme_choice';
export const DENSITY_COOKIE = 'auc_density_choice';

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
  return match ? decodeURIComponent(match[1]) : null;
}

function writeCookie(name: string, value: string): void {
  if (typeof document === 'undefined') return;
  document.cookie = name + '=' + encodeURIComponent(value) + '; path=/; max-age=31536000; SameSite=Lax';
}

export interface ThemePalette {
  bgPage: string;
  bgSurface: string;
  bgSurfaceAlt: string;
  bgInset: string;
  textPrimary: string;
  textSecondary: string;
  textInverse: string;
  borderSubtle: string;
  borderStrong: string;
  accent: string;
  accentHover: string;
  accentTint: string;
  accentContrast: string;
  accentSolid: string;
  accentSolidHover: string;
  successBg: string;
  successFg: string;
  successBorder: string;
  warningBg: string;
  warningFg: string;
  warningBorder: string;
  infoBg: string;
  infoFg: string;
  infoBorder: string;
  dangerBg: string;
  dangerFg: string;
  dangerBorder: string;
  bgChrome: string;
  textChrome: string;
  textChromeMuted: string;
}

export const THEME_TOKENS: Record<ResolvedTheme, ThemePalette> = {
  light: {
    bgPage: '#FAF9F7',
    bgSurface: '#FFFFFF',
    bgSurfaceAlt: '#F2F0EC',
    bgInset: '#EFECE6',
    textPrimary: '#141312',
    textSecondary: '#5C5852',
    textInverse: '#FAF9F7',
    borderSubtle: '#E5E2DC',
    borderStrong: '#87827A',
    accent: '#9E1B32',
    accentHover: '#7F1528',
    accentTint: '#FDF2F4',
    accentContrast: '#FFFFFF',
    accentSolid: '#9E1B32',
    accentSolidHover: '#7F1528',
    successBg: '#ECF7F0',
    successFg: '#146C43',
    successBorder: '#217A4F',
    warningBg: '#FDF6E3',
    warningFg: '#7A4F00',
    warningBorder: '#8A5B00',
    infoBg: '#EAF4FA',
    infoFg: '#00496B',
    infoBorder: '#0B638A',
    dangerBg: '#FDF2F4',
    dangerFg: '#9E1B32',
    dangerBorder: '#9E1B32',
    bgChrome: '#141312',
    textChrome: '#FAF9F7',
    textChromeMuted: '#C6C0B8',
  },
  dark: {
    bgPage: '#121110',
    bgSurface: '#1B1A18',
    bgSurfaceAlt: '#242220',
    bgInset: '#2C2A27',
    textPrimary: '#F3F0EB',
    textSecondary: '#B8B2A9',
    textInverse: '#141312',
    borderSubtle: 'rgba(243, 240, 235, 0.14)',
    borderStrong: '#7A756D',
    accent: '#F06A7E',
    accentHover: '#F6899A',
    accentTint: '#2D171B',
    accentContrast: '#FFFFFF',
    accentSolid: '#9E1B32',
    accentSolidHover: '#B41F39',
    successBg: '#13261C',
    successFg: '#6EE0A5',
    successBorder: '#3CA871',
    warningBg: '#29200E',
    warningFg: '#F5C451',
    warningBorder: '#C99728',
    infoBg: '#10232E',
    infoFg: '#6FC6F0',
    infoBorder: '#3B93BE',
    dangerBg: '#2E151A',
    dangerFg: '#F47A8C',
    dangerBorder: '#DC5068',
    bgChrome: '#1A1917',
    textChrome: '#F3F0EB',
    textChromeMuted: '#B8B2A9',
  },
};

export interface DensityScale {
  controlH: string;
  rowH: string;
  cellPx: string;
  cellPy: string;
  stackGap: string;
  sectionGap: string;
}

export const DENSITY_TOKENS: Record<DensityMode, DensityScale> = {
  comfortable: {
    controlH: '44px',
    rowH: '44px',
    cellPx: '16px',
    cellPy: '12px',
    stackGap: '16px',
    sectionGap: '48px',
  },
  compact: {
    controlH: '36px',
    rowH: '36px',
    cellPx: '10px',
    cellPy: '6px',
    stackGap: '10px',
    sectionGap: '32px',
  },
};

export interface ContrastPairSpec {
  id: string;
  label: string;
  fgToken: keyof ThemePalette;
  bgToken: keyof ThemePalette;
  fgCssVar: string;
  bgCssVar: string;
  category: 'body' | 'ui-border';
  minRatio: number;
}

export const CONTRAST_PAIRS: ContrastPairSpec[] = [
  {
    id: 'primary-on-page',
    label: 'Primary text on page',
    fgToken: 'textPrimary',
    bgToken: 'bgPage',
    fgCssVar: '--text-primary',
    bgCssVar: '--bg-page',
    category: 'body',
    minRatio: 4.5,
  },
  {
    id: 'primary-on-surface',
    label: 'Primary text on surface',
    fgToken: 'textPrimary',
    bgToken: 'bgSurface',
    fgCssVar: '--text-primary',
    bgCssVar: '--bg-surface',
    category: 'body',
    minRatio: 4.5,
  },
  {
    id: 'primary-on-surface-alt',
    label: 'Primary text on alt surface',
    fgToken: 'textPrimary',
    bgToken: 'bgSurfaceAlt',
    fgCssVar: '--text-primary',
    bgCssVar: '--bg-surface-alt',
    category: 'body',
    minRatio: 4.5,
  },
  {
    id: 'secondary-on-page',
    label: 'Secondary text on page',
    fgToken: 'textSecondary',
    bgToken: 'bgPage',
    fgCssVar: '--text-secondary',
    bgCssVar: '--bg-page',
    category: 'body',
    minRatio: 4.5,
  },
  {
    id: 'secondary-on-surface',
    label: 'Secondary text on surface',
    fgToken: 'textSecondary',
    bgToken: 'bgSurface',
    fgCssVar: '--text-secondary',
    bgCssVar: '--bg-surface',
    category: 'body',
    minRatio: 4.5,
  },
  {
    id: 'secondary-on-inset',
    label: 'Secondary text on inset',
    fgToken: 'textSecondary',
    bgToken: 'bgInset',
    fgCssVar: '--text-secondary',
    bgCssVar: '--bg-inset',
    category: 'body',
    minRatio: 4.5,
  },
  {
    id: 'inverse-on-primary',
    label: 'Inverse text on primary ink button',
    fgToken: 'textInverse',
    bgToken: 'textPrimary',
    fgCssVar: '--text-inverse',
    bgCssVar: '--text-primary',
    category: 'body',
    minRatio: 4.5,
  },
  {
    id: 'accent-on-page',
    label: 'Accent crimson text on page',
    fgToken: 'accent',
    bgToken: 'bgPage',
    fgCssVar: '--accent',
    bgCssVar: '--bg-page',
    category: 'body',
    minRatio: 4.5,
  },
  {
    id: 'accent-on-surface',
    label: 'Accent crimson text on surface',
    fgToken: 'accent',
    bgToken: 'bgSurface',
    fgCssVar: '--accent',
    bgCssVar: '--bg-surface',
    category: 'body',
    minRatio: 4.5,
  },
  {
    id: 'accent-on-tint',
    label: 'Accent crimson text on accent tint',
    fgToken: 'accent',
    bgToken: 'accentTint',
    fgCssVar: '--accent',
    bgCssVar: '--accent-tint',
    category: 'body',
    minRatio: 4.5,
  },
  {
    id: 'contrast-on-solid-accent',
    label: 'White text on ALFA #9E1B32 button',
    fgToken: 'accentContrast',
    bgToken: 'accentSolid',
    fgCssVar: '--accent-contrast',
    bgCssVar: '--accent-solid',
    category: 'body',
    minRatio: 4.5,
  },
  {
    id: 'contrast-on-solid-accent-hover',
    label: 'White text on ALFA button hover',
    fgToken: 'accentContrast',
    bgToken: 'accentSolidHover',
    fgCssVar: '--accent-contrast',
    bgCssVar: '--accent-solid-hover',
    category: 'body',
    minRatio: 4.5,
  },
  {
    id: 'border-strong-on-page',
    label: 'Strong UI border on page',
    fgToken: 'borderStrong',
    bgToken: 'bgPage',
    fgCssVar: '--border-strong',
    bgCssVar: '--bg-page',
    category: 'ui-border',
    minRatio: 3.0,
  },
  {
    id: 'border-strong-on-surface',
    label: 'Strong UI border on surface',
    fgToken: 'borderStrong',
    bgToken: 'bgSurface',
    fgCssVar: '--border-strong',
    bgCssVar: '--bg-surface',
    category: 'ui-border',
    minRatio: 3.0,
  },
  {
    id: 'border-strong-on-alt',
    label: 'Strong UI border on alt surface',
    fgToken: 'borderStrong',
    bgToken: 'bgSurfaceAlt',
    fgCssVar: '--border-strong',
    bgCssVar: '--bg-surface-alt',
    category: 'ui-border',
    minRatio: 3.0,
  },
  {
    id: 'success-fg-on-bg',
    label: 'Success text on success surface',
    fgToken: 'successFg',
    bgToken: 'successBg',
    fgCssVar: '--success-fg',
    bgCssVar: '--success-bg',
    category: 'body',
    minRatio: 4.5,
  },
  {
    id: 'success-border-on-surface',
    label: 'Success border on surface',
    fgToken: 'successBorder',
    bgToken: 'bgSurface',
    fgCssVar: '--success-border',
    bgCssVar: '--bg-surface',
    category: 'ui-border',
    minRatio: 3.0,
  },
  {
    id: 'warning-fg-on-bg',
    label: 'Warning text on warning surface',
    fgToken: 'warningFg',
    bgToken: 'warningBg',
    fgCssVar: '--warning-fg',
    bgCssVar: '--warning-bg',
    category: 'body',
    minRatio: 4.5,
  },
  {
    id: 'warning-border-on-surface',
    label: 'Warning border on surface',
    fgToken: 'warningBorder',
    bgToken: 'bgSurface',
    fgCssVar: '--warning-border',
    bgCssVar: '--bg-surface',
    category: 'ui-border',
    minRatio: 3.0,
  },
  {
    id: 'info-fg-on-bg',
    label: 'Info text on info surface',
    fgToken: 'infoFg',
    bgToken: 'infoBg',
    fgCssVar: '--info-fg',
    bgCssVar: '--info-bg',
    category: 'body',
    minRatio: 4.5,
  },
  {
    id: 'info-border-on-surface',
    label: 'Info border on surface',
    fgToken: 'infoBorder',
    bgToken: 'bgSurface',
    fgCssVar: '--info-border',
    bgCssVar: '--bg-surface',
    category: 'ui-border',
    minRatio: 3.0,
  },
  {
    id: 'danger-fg-on-bg',
    label: 'Danger text on danger surface',
    fgToken: 'dangerFg',
    bgToken: 'dangerBg',
    fgCssVar: '--danger-fg',
    bgCssVar: '--danger-bg',
    category: 'body',
    minRatio: 4.5,
  },
  {
    id: 'danger-border-on-surface',
    label: 'Danger border on surface',
    fgToken: 'dangerBorder',
    bgToken: 'bgSurface',
    fgCssVar: '--danger-border',
    bgCssVar: '--bg-surface',
    category: 'ui-border',
    minRatio: 3.0,
  },
  {
    id: 'chrome-text-on-chrome',
    label: 'Dark chrome primary text',
    fgToken: 'textChrome',
    bgToken: 'bgChrome',
    fgCssVar: '--text-chrome',
    bgCssVar: '--bg-chrome',
    category: 'body',
    minRatio: 4.5,
  },
  {
    id: 'chrome-muted-on-chrome',
    label: 'Dark chrome secondary text',
    fgToken: 'textChromeMuted',
    bgToken: 'bgChrome',
    fgCssVar: '--text-chrome-muted',
    bgCssVar: '--bg-chrome',
    category: 'body',
    minRatio: 4.5,
  },
];

export interface RgbColor {
  r: number;
  g: number;
  b: number;
  a?: number;
}

export function parseColor(input: string): RgbColor {
  const trimmed = input.trim();
  if (trimmed.startsWith('#')) {
    const hex = trimmed.slice(1);
    if (hex.length === 6) {
      return {
        r: parseInt(hex.slice(0, 2), 16),
        g: parseInt(hex.slice(2, 4), 16),
        b: parseInt(hex.slice(4, 6), 16),
        a: 1,
      };
    }
    if (hex.length === 3) {
      return {
        r: parseInt(hex[0] + hex[0], 16),
        g: parseInt(hex[1] + hex[1], 16),
        b: parseInt(hex[2] + hex[2], 16),
        a: 1,
      };
    }
  }
  const rgbaMatch = trimmed.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)$/i);
  if (rgbaMatch) {
    return {
      r: Number(rgbaMatch[1]),
      g: Number(rgbaMatch[2]),
      b: Number(rgbaMatch[3]),
      a: rgbaMatch[4] !== undefined ? Number(rgbaMatch[4]) : 1,
    };
  }
  throw new Error(`Unsupported color format: ${input}`);
}

export function compositeOver(fg: RgbColor, bg: RgbColor): RgbColor {
  const alpha = fg.a ?? 1;
  if (alpha >= 1) return fg;
  return {
    r: fg.r * alpha + bg.r * (1 - alpha),
    g: fg.g * alpha + bg.g * (1 - alpha),
    b: fg.b * alpha + bg.b * (1 - alpha),
    a: 1,
  };
}

function linearizeChannel(channel255: number): number {
  const s = channel255 / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

export function relativeLuminance(color: RgbColor): number {
  return (
    0.2126 * linearizeChannel(color.r) +
    0.7152 * linearizeChannel(color.g) +
    0.0722 * linearizeChannel(color.b)
  );
}

export function contrastRatio(foreground: string, background: string): number {
  const bg = parseColor(background);
  const fg = compositeOver(parseColor(foreground), bg);
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export interface ContrastAuditRow {
  id: string;
  label: string;
  theme: ResolvedTheme;
  fgCssVar: string;
  bgCssVar: string;
  fgValue: string;
  bgValue: string;
  category: 'body' | 'ui-border';
  minRatio: number;
  ratio: number;
  pass: boolean;
}

export function auditAllContrastPairs(): ContrastAuditRow[] {
  const rows: ContrastAuditRow[] = [];
  for (const theme of ['light', 'dark'] as const) {
    const palette = THEME_TOKENS[theme];
    for (const pair of CONTRAST_PAIRS) {
      const fgValue = palette[pair.fgToken];
      const bgValue = palette[pair.bgToken];
      const ratio = contrastRatio(fgValue, bgValue);
      rows.push({
        id: pair.id,
        label: pair.label,
        theme,
        fgCssVar: pair.fgCssVar,
        bgCssVar: pair.bgCssVar,
        fgValue,
        bgValue,
        category: pair.category,
        minRatio: pair.minRatio,
        ratio,
        pass: ratio >= pair.minRatio,
      });
    }
  }
  return rows;
}

export function resolveTheme(choice: ThemeChoice, prefersDark: boolean): ResolvedTheme {
  if (choice === 'system') return prefersDark ? 'dark' : 'light';
  return choice;
}

export function isValidThemeChoice(value: string | null): value is ThemeChoice {
  return value === 'light' || value === 'dark' || value === 'system';
}

export function isValidDensityMode(value: string | null): value is DensityMode {
  return value === 'comfortable' || value === 'compact';
}

/**
 * Role/screen default density when the user has not persisted an explicit `auc-density` choice:
 * - Public pages, student screens (S*), and applicant screens (A*) default to `comfortable`.
 * - Staff tables, registrar queues (R*), and institutional staff roles default to `compact`.
 */
export function getDefaultDensityForContext(params: {
  shell: 'public' | 'portal';
  role?: string;
  screenId?: string;
}): DensityMode {
  if (params.shell === 'public') return 'comfortable';
  const screen = (params.screenId || '').toUpperCase();
  if (screen.startsWith('A') || screen.startsWith('S')) {
    return 'comfortable';
  }
  if (params.role === 'student' || params.role === 'applicant') {
    return 'comfortable';
  }
  return 'compact';
}

export function readStoredTheme(): ThemeChoice {
  if (typeof window === 'undefined') return 'system';
  const cookieValue = readCookie(THEME_COOKIE);
  if (isValidThemeChoice(cookieValue)) return cookieValue;
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isValidThemeChoice(raw) ? raw : 'system';
  } catch {
    return 'system';
  }
}

export function readStoredDensity(): DensityMode | null {
  if (typeof window === 'undefined') return null;
  const cookieValue = readCookie(DENSITY_COOKIE);
  if (isValidDensityMode(cookieValue)) return cookieValue;
  try {
    const raw = window.localStorage.getItem(DENSITY_STORAGE_KEY);
    return isValidDensityMode(raw) ? raw : null;
  } catch {
    return null;
  }
}

export function getSystemPrefersDark(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function getThemeColorForTheme(theme: ResolvedTheme): string {
  return THEME_TOKENS[theme].bgPage;
}

export function syncBrowserChromeTheme(theme: ResolvedTheme): void {
  if (typeof document === 'undefined') return;
  const themeColor = getThemeColorForTheme(theme);
  document.documentElement.setAttribute('data-theme', theme);
  document.documentElement.style.colorScheme = theme;

  let metaTheme = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (!metaTheme) {
    metaTheme = document.createElement('meta');
    metaTheme.name = 'theme-color';
    document.head.appendChild(metaTheme);
  }
  metaTheme.setAttribute('content', themeColor);

  // Inform host frame / kiosk wrapper when embedded in an iframe
  try {
    if (typeof window !== 'undefined' && window.parent && window.parent !== window) {
      window.parent.postMessage({ type: 'auc-theme-change', theme, themeColor }, '*');
    }
  } catch {
    // ignore cross-origin frame restrictions
  }
}

export interface ThemeDensityController {
  themeChoice: ThemeChoice;
  resolvedTheme: ResolvedTheme;
  setThemeChoice: (next: ThemeChoice) => void;
  density: DensityMode;
  densityIsExplicit: boolean;
  setDensity: (next: DensityMode) => void;
}

export function useThemeAndDensity(
  context: {
    shell: 'public' | 'portal';
    role?: string;
    screenId?: string;
  },
  initial?: { themeChoice?: ThemeChoice | null; density?: DensityMode | null }
): ThemeDensityController {
  const [themeChoice, setThemeChoiceState] = useState<ThemeChoice>(() =>
    initial?.themeChoice === null ? 'system' : initial?.themeChoice ?? readStoredTheme()
  );
  // Starts false so the first client render matches the server (which has no
  // media query); the effect below applies the real OS preference immediately.
  const [prefersDark, setPrefersDark] = useState<boolean>(false);
  const [explicitDensity, setExplicitDensity] = useState<DensityMode | null>(() =>
    initial?.density === undefined ? readStoredDensity() : initial.density
  );

  const resolvedTheme = resolveTheme(themeChoice, prefersDark);
  const contextualDefault = getDefaultDensityForContext(context);

  // After hydration, adopt a preference that exists only in localStorage
  // (first visit without a cookie). Runs once; SSR props stay authoritative.
  const reconciledRef = useRef(false);
  useEffect(() => {
    if (reconciledRef.current) return;
    reconciledRef.current = true;
    if (initial?.themeChoice === null) {
      const stored = readStoredTheme();
      if (stored !== 'system') setThemeChoiceState(stored);
    }
    if (initial?.density === null) {
      const storedDensity = readStoredDensity();
      if (storedDensity) setExplicitDensity(storedDensity);
    }
  }, [initial?.themeChoice, initial?.density]);
  const density: DensityMode = explicitDensity ?? contextualDefault;

  // Listen for live OS theme preference changes
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (event: MediaQueryListEvent) => setPrefersDark(event.matches);
    setPrefersDark(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Apply data-theme attribute, color-scheme, and meta[name="theme-color"] to browser chrome
  useEffect(() => {
    syncBrowserChromeTheme(resolvedTheme);
  }, [resolvedTheme]);

  // Apply data-density attribute to <html>
  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.setAttribute('data-density', density);
  }, [density]);

  // Sync across tabs if localStorage changes externally
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onStorage = (event: StorageEvent) => {
      if (event.key === THEME_STORAGE_KEY && isValidThemeChoice(event.newValue)) {
        setThemeChoiceState(event.newValue);
      }
      if (event.key === DENSITY_STORAGE_KEY) {
        setExplicitDensity(isValidDensityMode(event.newValue) ? event.newValue : null);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const setThemeChoice = useCallback((next: ThemeChoice) => {
    setThemeChoiceState(next);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
      writeCookie(THEME_COOKIE, next);
    } catch {
      // ignore storage restrictions
    }
  }, []);

  const setDensity = useCallback((next: DensityMode) => {
    setExplicitDensity(next);
    try {
      window.localStorage.setItem(DENSITY_STORAGE_KEY, next);
      writeCookie(DENSITY_COOKIE, next);
    } catch {
      // ignore storage restrictions
    }
  }, []);

  return {
    themeChoice,
    resolvedTheme,
    setThemeChoice,
    density,
    densityIsExplicit: explicitDensity !== null,
    setDensity,
  };
}
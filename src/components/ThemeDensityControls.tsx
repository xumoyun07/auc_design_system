import { Sun, Monitor, Moon, Rows3, Rows4 } from 'lucide-react';
import type { DensityMode, ResolvedTheme, ThemeChoice } from '../utils/theme';

interface ThemeDensityControlsProps {
  themeChoice: ThemeChoice;
  resolvedTheme: ResolvedTheme;
  onChangeTheme: (next: ThemeChoice) => void;
  density: DensityMode;
  onChangeDensity: (next: DensityMode) => void;
  /** Density is a staff/table concern; hidden on the public site until the admin ships. */
  showDensity?: boolean;
  showLabels?: boolean;
  /** Compact 24 px controls for the thin utility strip (WCAG 2.2 AA 2.5.8 minimum). */
  compact?: boolean;
  className?: string;
}

const THEME_OPTIONS: Array<{
  value: ThemeChoice;
  label: string;
  Icon: typeof Sun;
}> = [
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'system', label: 'System', Icon: Monitor },
  { value: 'dark', label: 'Dark', Icon: Moon },
];

const DENSITY_OPTIONS: Array<{
  value: DensityMode;
  label: string;
  Icon: typeof Rows3;
}> = [
  { value: 'comfortable', label: 'Comfortable', Icon: Rows3 },
  { value: 'compact', label: 'Compact', Icon: Rows4 },
];

export function ThemeDensityControls({
  themeChoice,
  resolvedTheme,
  onChangeTheme,
  density,
  onChangeDensity,
  showDensity = false,
  showLabels = false,
  compact = false,
  className = '',
}: ThemeDensityControlsProps) {
  const themeStateText =
    themeChoice === 'system'
      ? `Theme: System (${resolvedTheme === 'dark' ? 'Dark' : 'Light'})`
      : `Theme: ${themeChoice === 'dark' ? 'Dark' : 'Light'}`;

  const densityStateText = `Density: ${density === 'compact' ? 'Compact' : 'Comfortable'}`;

  const buttonSize = compact
    ? 'min-h-[22px] min-w-[22px] px-1.5'
    : 'min-h-[44px] min-w-[44px] px-2.5';
  const iconSize = compact ? 'h-3 w-3 shrink-0' : 'h-4 w-4 shrink-0';

  return (
    <div className={`inline-flex flex-wrap items-center gap-2 ${className}`}>
      {/* 3-state Theme Switcher: Light / System / Dark */}
      <div className="group relative inline-flex items-center">
        <div
          role="group"
          aria-label={themeStateText}
          className="inline-flex items-center border border-[var(--border-strong)] bg-[var(--bg-surface)]"
        >
          {THEME_OPTIONS.map(({ value, label, Icon }) => {
            const active = themeChoice === value;
            const fullLabel =
              value === 'system'
                ? `System theme (currently ${resolvedTheme})`
                : `${label} theme`;
            return (
              <button
                key={value}
                type="button"
                aria-pressed={active}
                aria-label={fullLabel}
                title={`${fullLabel} — ${themeStateText}`}
                onClick={() => onChangeTheme(value)}
                /* A11Y_TOUCH_FLOOR: 44x44 default; the utility strip opts into a 24x24 compact target (WCAG 2.2 AA 2.5.8 minimum) */
                className={`inline-flex ${buttonSize} items-center justify-center gap-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--accent-tint)] text-[var(--accent)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-alt)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className={iconSize} aria-hidden="true" />
                {showLabels && <span>{label}</span>}
              </button>
            );
          })}
        </div>
        {!showLabels && (
          <span
            role="tooltip"
            className="pointer-events-none absolute top-full right-0 z-50 mt-1.5 whitespace-nowrap border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] opacity-0 shadow-sm transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
          >
            {themeStateText}
          </span>
        )}
      </div>

      {/* 2-state Density Switcher: Comfortable / Compact (admin only) */}
      {showDensity && (
      <div className="group relative inline-flex items-center">
        <div
          role="group"
          aria-label={densityStateText}
          className="inline-flex items-center border border-[var(--border-strong)] bg-[var(--bg-surface)]"
        >
          {DENSITY_OPTIONS.map(({ value, label, Icon }) => {
            const active = density === value;
            const fullLabel = `${label} density`;
            return (
              <button
                key={value}
                type="button"
                aria-pressed={active}
                aria-label={fullLabel}
                title={`${fullLabel} — ${densityStateText}`}
                onClick={() => onChangeDensity(value)}
                /* A11Y_TOUCH_FLOOR: 44x44 default; the utility strip opts into a 24x24 compact target (WCAG 2.2 AA 2.5.8 minimum) */
                className={`inline-flex ${buttonSize} items-center justify-center gap-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--accent-tint)] text-[var(--accent)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-alt)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className={iconSize} aria-hidden="true" />
                {showLabels && <span>{label}</span>}
              </button>
            );
          })}
        </div>
        {!showLabels && (
          <span
            role="tooltip"
            className="pointer-events-none absolute top-full right-0 z-50 mt-1.5 whitespace-nowrap border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] opacity-0 shadow-sm transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
          >
            {densityStateText}
          </span>
        )}
      </div>
      )}
    </div>
  );
}
import { useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Bell,
  CheckCircle2,
  ChevronRight,
  Info,
  Layers,
  PanelRight,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  DENSITY_TOKENS,
  THEME_TOKENS,
  auditAllContrastPairs,
  type DensityMode,
  type ResolvedTheme,
} from '../utils/theme';

interface SpecimenStudentRow {
  studentNo: string;
  passportName: string;
  nationality: string;
  programme: string;
  attendancePct: number;
  gpa: string;
  status: 'Active' | 'Probation' | 'Deferred' | 'Graduating';
}

const SPECIMEN_NAMES = [
  'Nurul Ain binti Zulkifli',
  'Tan Wei Liang',
  'Amina Bello Yusuf',
  'Kavitha a/p Subramaniam',
  'Ahmad Danial bin Hakim',
  'Li Mei Xin',
  'Siti Hajar binti Roslan',
  'Chong Jun Kai',
  'Rizky Pratama Putra',
  'Priya a/p Rajendran',
];
const SPECIMEN_NATIONALITIES = [
  'Malaysian',
  'Malaysian',
  'Nigerian',
  'Malaysian',
  'Malaysian',
  'Chinese',
  'Malaysian',
  'Malaysian',
  'Indonesian',
  'Malaysian',
];
const SPECIMEN_PROGRAMMES = [
  'Diploma in Pharmacy',
  'BSc (Hons) Software Engineering',
  'Diploma in Graphic Design',
  'Diploma in Interior Architecture',
  'Master of Business Administration',
  'Diploma in Early Childhood Education',
  'Diploma in Culinary Arts',
  'Diploma in Occupational Safety & Health',
];
const SPECIMEN_STATUSES: SpecimenStudentRow['status'][] = [
  'Active',
  'Active',
  'Active',
  'Active',
  'Active',
  'Graduating',
  'Probation',
  'Deferred',
];

const DESIGN_SYSTEM_200_STUDENTS: SpecimenStudentRow[] = Array.from({ length: 200 }, (_, i) => {
  const attendancePct = i % 11 === 0 ? 74 + (i % 5) : 82 + ((i * 7) % 18);
  const gpaNum = i % 11 === 0 ? 2.15 + (i % 4) * 0.12 : 2.95 + ((i * 13) % 105) / 100;
  return {
    studentNo: `AUC-2026-${String(i + 1).padStart(5, '0')}`,
    passportName: `${SPECIMEN_NAMES[i % SPECIMEN_NAMES.length]}${i >= 10 ? ` · Cohort ${Math.floor(i / 10) + 1}` : ''}`,
    nationality: SPECIMEN_NATIONALITIES[i % SPECIMEN_NATIONALITIES.length],
    programme: SPECIMEN_PROGRAMMES[i % SPECIMEN_PROGRAMMES.length],
    attendancePct,
    gpa: Math.min(4.0, gpaNum).toFixed(2),
    status: i % 11 === 0 ? 'Probation' : SPECIMEN_STATUSES[i % SPECIMEN_STATUSES.length],
  };
});

interface DesignSystemViewProps {
  activeTheme: ResolvedTheme;
  activeDensity: DensityMode;
  onNavigatePage: (page: string, slug?: string, tab?: string) => void;
}

const SWATCH_GROUPS: Array<{
  title: string;
  tokens: Array<{ cssVar: string; key: keyof (typeof THEME_TOKENS)['light']; label: string }>;
}> = [
  {
    title: 'Surfaces & Borders',
    tokens: [
      { cssVar: '--bg-page', key: 'bgPage', label: 'Page' },
      { cssVar: '--bg-surface', key: 'bgSurface', label: 'Surface' },
      { cssVar: '--bg-surface-alt', key: 'bgSurfaceAlt', label: 'Surface Alt' },
      { cssVar: '--bg-inset', key: 'bgInset', label: 'Inset' },
      { cssVar: '--border-subtle', key: 'borderSubtle', label: 'Border Subtle' },
      { cssVar: '--border-strong', key: 'borderStrong', label: 'Border Strong' },
    ],
  },
  {
    title: 'Typography & Brand Crimson',
    tokens: [
      { cssVar: '--text-primary', key: 'textPrimary', label: 'Text Primary' },
      { cssVar: '--text-secondary', key: 'textSecondary', label: 'Text Secondary' },
      { cssVar: '--text-inverse', key: 'textInverse', label: 'Text Inverse' },
      { cssVar: '--accent', key: 'accent', label: 'Accent Text/Link' },
      { cssVar: '--accent-solid', key: 'accentSolid', label: 'Accent Solid CTA' },
      { cssVar: '--accent-tint', key: 'accentTint', label: 'Accent Tint' },
    ],
  },
  {
    title: 'Status Triples (BG · FG · Border)',
    tokens: [
      { cssVar: '--success-fg', key: 'successFg', label: 'Success FG' },
      { cssVar: '--success-bg', key: 'successBg', label: 'Success BG' },
      { cssVar: '--warning-fg', key: 'warningFg', label: 'Warning FG' },
      { cssVar: '--warning-bg', key: 'warningBg', label: 'Warning BG' },
      { cssVar: '--info-fg', key: 'infoFg', label: 'Info FG' },
      { cssVar: '--info-bg', key: 'infoBg', label: 'Info BG' },
      { cssVar: '--danger-fg', key: 'dangerFg', label: 'Danger FG' },
      { cssVar: '--danger-bg', key: 'dangerBg', label: 'Danger BG' },
    ],
  },
];

function TokenBadge({ tokens }: { tokens: string[] }) {
  return (
    <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[var(--border-subtle)] pt-2.5">
      {tokens.map((tok) => (
        <code
          key={tok}
          className="border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]"
        >
          {tok}
        </code>
      ))}
    </div>
  );
}

export function DesignSystemView({
  activeTheme,
  activeDensity,
  onNavigatePage,
}: DesignSystemViewProps) {
  const contrastAudit = useMemo(() => auditAllContrastPairs(), []);
  const lightChecks = useMemo(() => contrastAudit.filter((c) => c.theme === 'light'), [contrastAudit]);
  const darkCheckById = useMemo(
    () => new Map(contrastAudit.filter((c) => c.theme === 'dark').map((c) => [c.id, c])),
    [contrastAudit]
  );

  // Interactive Component Showcase State
  const [activeTab, setActiveTab] = useState<'overview' | 'tokens' | 'a11y'>('overview');
  const [activeStep, setActiveStep] = useState(2);
  const [demoPage, setDemoPage] = useState(2);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Interactive Pattern State — Form
  const [formName, setFormName] = useState('Nurul Ain binti Zulkifli');
  const [formProgramme, setFormProgramme] = useState('Diploma in Pharmacy');
  const [formIntake, setFormIntake] = useState('September 2026');
  const [formError, setFormError] = useState('');
  const [formSubmitted, setFormSubmitted] = useState(false);

  // Interactive Pattern State — Filter Bar + 200-Row Registrar Table
  const [tableSearch, setTableSearch] = useState('');
  const [tableStatus, setTableStatus] = useState('All');
  const [tablePage, setTablePage] = useState(1);

  // Interactive Pattern State — Multi-Step Wizard
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3>(1);
  const [wizardTrack, setWizardTrack] = useState<'Malaysian' | 'International'>('Malaysian');
  const [wizardLevel, setWizardLevel] = useState<'Diploma' | "Bachelor's" | "Master's">('Diploma');

  const filteredStudents = useMemo(() => {
    const q = tableSearch.trim().toLowerCase();
    return DESIGN_SYSTEM_200_STUDENTS.filter((s) => {
      if (tableStatus !== 'All' && s.status !== tableStatus) return false;
      if (!q) return true;
      return (
        s.studentNo.toLowerCase().includes(q) ||
        s.passportName.toLowerCase().includes(q) ||
        s.programme.toLowerCase().includes(q) ||
        s.nationality.toLowerCase().includes(q)
      );
    });
  }, [tableSearch, tableStatus]);

  const pageSize = 8;
  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / pageSize));
  const pagedStudents = filteredStudents.slice((tablePage - 1) * pageSize, tablePage * pageSize);

  const densitySpec = DENSITY_TOKENS[activeDensity];

  const handlePatternFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) {
      setFormError('Applicant full name is required.');
      setFormSubmitted(false);
      return;
    }
    setFormError('');
    setFormSubmitted(true);
    setToastMsg(`Draft saved for ${formName.trim()} (${formProgramme}).`);
  };

  return (
    <div className="ds-section mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
      {/* HEADER & LIVE SYSTEM READOUT */}
      <header className="border-b border-[var(--border-subtle)] pb-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.12em] text-[var(--accent)]">
            AUC One · Design System Reference
          </p>
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
            <span className="border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1 text-[var(--text-primary)]">
              theme: {activeTheme}
            </span>
            <span className="border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1 text-[var(--text-primary)]">
              density: {activeDensity} ({densitySpec.controlH})
            </span>
            <span className="border border-[var(--success-border)] bg-[var(--success-bg)] px-2.5 py-1 font-semibold text-[var(--success-fg)]">
              {contrastAudit.filter((c) => c.pass).length}/{contrastAudit.length} WCAG PASS
            </span>
          </div>
        </div>

        <h1 className="mt-3 max-w-4xl font-serif text-3xl font-normal tracking-tight text-[var(--text-primary)] sm:text-5xl">
          Foundations, Components, Patterns &amp; Token Architecture
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[var(--text-secondary)]">
          Single semantic token source powering all 18 public website templates and 134 platform screens of ALFA University College. Theme (<code className="font-mono text-xs text-[var(--text-primary)]">data-theme</code>) and density (<code className="font-mono text-xs text-[var(--text-primary)]">data-density</code>) operate independently with zero CSS filter hacks and zero duplicated component trees.
        </p>

        {/* SECTION NAVIGATION RAIL */}
        <nav aria-label="Design system sections" className="mt-6 flex flex-wrap items-center gap-2">
          {[
            { href: '#ds-foundations', label: '01. Foundations' },
            { href: '#ds-components', label: '02. Components' },
            { href: '#ds-patterns', label: '03. Patterns' },
            { href: '#ds-matrix', label: '04. Theme & Density Matrix' },
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="inline-flex min-h-[var(--control-h)] items-center border border-[var(--border-strong)] bg-[var(--bg-surface)] px-[var(--cell-px)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              {item.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => onNavigatePage('accessibility')}
            className="inline-flex min-h-[var(--control-h)] items-center gap-1.5 border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] px-[var(--cell-px)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <span>WCAG &amp; Mobile Architecture</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </nav>
      </header>

      {/* ==================================================================== */}
      {/* SECTION 01: FOUNDATIONS                                              */}
      {/* ==================================================================== */}
      <section id="ds-foundations" className="mt-12 scroll-mt-24" aria-labelledby="heading-foundations">
        <p className="font-mono text-xs uppercase tracking-wider text-[var(--accent)]">Section 01</p>
        <h2 id="heading-foundations" className="mt-1 font-serif text-2xl font-normal text-[var(--text-primary)] sm:text-3xl">
          Foundations: Colour, Typography, Spacing, Radius, Motion &amp; Contrast
        </h2>

        {/* 1A. COLOUR TOKENS */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {(['light', 'dark'] as ResolvedTheme[]).map((themeKey) => (
            <div
              key={themeKey}
              data-theme={themeKey}
              className="border border-[var(--border-strong)] bg-[var(--bg-page)] p-5 text-[var(--text-primary)]"
            >
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent)]">
                    data-theme=&quot;{themeKey}&quot;
                  </p>
                  <h3 className="font-serif text-lg text-[var(--text-primary)]">
                    {themeKey === 'light' ? 'Warm Paper (Light)' : 'Warm Charcoal (Dark)'}
                  </h3>
                </div>
                <span className="bg-[var(--accent-solid)] px-3 py-1 font-mono text-xs font-medium text-[var(--accent-contrast)]">
                  #9E1B32 Solid CTA
                </span>
              </div>
              <div className="mt-4 space-y-4">
                {SWATCH_GROUPS.map((group) => (
                  <div key={group.title}>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                      {group.title}
                    </p>
                    <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {group.tokens.map((tok) => (
                        <div
                          key={tok.cssVar}
                          className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2"
                        >
                          <div
                            className="h-6 w-full border border-[var(--border-strong)]"
                            style={{ backgroundColor: `var(${tok.cssVar})` }}
                            aria-hidden="true"
                          />
                          <p className="mt-1.5 truncate text-xs font-medium text-[var(--text-primary)]">
                            {tok.label}
                          </p>
                          <p className="truncate font-mono text-[10px] text-[var(--text-secondary)]">
                            {tok.cssVar} · {THEME_TOKENS[themeKey][tok.key]}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* 1B. TYPOGRAPHY, SPACING, RADIUS & MOTION */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 lg:col-span-7">
            <h3 className="font-serif text-xl text-[var(--text-primary)]">Typography Scale</h3>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Density never changes font sizes — only control height, row height, and cell spacing adapt.
            </p>
            <div className="mt-4 divide-y divide-[var(--border-subtle)]">
              <div className="py-3">
                <p className="font-mono text-[11px] text-[var(--accent)]">--font-serif · Fraunces · Display / H1 (36–54px)</p>
                <p className="mt-1 font-serif text-3xl leading-tight text-[var(--text-primary)]">
                  A Leader For All — Subang Jaya
                </p>
              </div>
              <div className="py-3">
                <p className="font-mono text-[11px] text-[var(--accent)]">--font-sans · Plus Jakarta Sans · UI &amp; Body (14–16px)</p>
                <p className="mt-1 max-w-prose text-sm leading-relaxed text-[var(--text-secondary)]">
                  Structured institutional clarity across 62 MQA-accredited programmes, transparent RM/USD fees, and 11 operational portal roles.
                </p>
              </div>
              <div className="py-3">
                <p className="font-mono text-[11px] text-[var(--accent)]">--font-mono · JetBrains Mono · Tabular Figures &amp; MQA Codes (11–14px)</p>
                <p className="mt-1 font-mono text-sm tabular-nums text-[var(--text-primary)]">
                  MQA/FA10482 · RM 18,500 / yr · USD 4,600 / yr · DK283(B)
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-6 lg:col-span-5">
            <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
              <h3 className="font-serif text-xl text-[var(--text-primary)]">Spacing &amp; Density Tokens</h3>
              <dl className="mt-3 divide-y divide-[var(--border-subtle)] text-xs">
                {[
                  { token: '--control-h', comf: '44px', comp: '36px', role: 'Buttons, inputs, selects' },
                  { token: '--row-h', comf: '44px', comp: '36px', role: 'Table & list rows' },
                  { token: '--cell-px / --cell-py', comf: '16px / 12px', comp: '10px / 6px', role: 'Cell inset padding' },
                  { token: '--stack-gap', comf: '16px', comp: '10px', role: 'Form & grid vertical rhythm' },
                  { token: '--section-gap', comf: '48px', comp: '32px', role: 'Page section breathing' },
                ].map((row) => (
                  <div key={row.token} className="flex items-center justify-between gap-2 py-2">
                    <dt>
                      <span className="block font-mono text-[var(--accent)]">{row.token}</span>
                      <span className="block font-normal text-[var(--text-secondary)]">{row.role}</span>
                    </dt>
                    <dd className="font-mono tabular-nums text-[var(--text-primary)]">
                      {row.comf} → {row.comp}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent)]">Radius</p>
                <p className="mt-1.5 font-serif text-lg text-[var(--text-primary)]">0px Institutional</p>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Sharp editorial hairlines everywhere; 6px reserved solely for official Google Sign-In compliance.
                </p>
              </div>
              <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent)]">Motion</p>
                <p className="mt-1.5 font-serif text-lg text-[var(--text-primary)]">150–180ms Ease</p>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Color &amp; border transitions only; <code className="font-mono">prefers-reduced-motion</code> collapses durations to 0.01ms.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 1C. VERIFIED WCAG 2.1 CONTRAST TABLE */}
        <div className="mt-8 border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-5 py-3">
            <h3 className="font-serif text-lg text-[var(--text-primary)]">
              Live Measured WCAG 2.1 Contrast Audit (50 Pairs · Light &amp; Dark)
            </h3>
            <span className="font-mono text-xs text-[var(--text-secondary)]">
              src/utils/theme.ts · auditAllContrastPairs()
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-xs">
              <thead>
                <tr className="ds-row border-b border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] uppercase tracking-wider text-[var(--text-secondary)]">
                  <th className="ds-cell whitespace-nowrap font-medium">Token Pair</th>
                  <th className="ds-cell whitespace-nowrap font-medium">CSS Variables</th>
                  <th className="ds-cell whitespace-nowrap font-medium text-right">Min</th>
                  <th className="ds-cell whitespace-nowrap font-medium text-right">Light</th>
                  <th className="ds-cell whitespace-nowrap font-medium text-right">Dark</th>
                  <th className="ds-cell whitespace-nowrap font-medium text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {lightChecks.map((lc) => {
                  const dc = darkCheckById.get(lc.id);
                  const ok = lc.pass && Boolean(dc?.pass);
                  return (
                    <tr key={lc.id} className="ds-row hover:bg-[var(--bg-surface-alt)]">
                      <td className="ds-cell whitespace-nowrap font-medium text-[var(--text-primary)]">{lc.label}</td>
                      <td className="ds-cell whitespace-nowrap font-mono text-[11px] text-[var(--text-secondary)]">
                        {lc.fgCssVar} / {lc.bgCssVar}
                      </td>
                      <td className="ds-cell whitespace-nowrap text-right font-mono tabular-nums text-[var(--text-secondary)]">
                        {lc.minRatio.toFixed(1)}:1
                      </td>
                      <td className="ds-cell whitespace-nowrap text-right font-mono tabular-nums text-[var(--text-primary)]">
                        {lc.ratio.toFixed(2)}:1
                      </td>
                      <td className="ds-cell whitespace-nowrap text-right font-mono tabular-nums text-[var(--text-primary)]">
                        {dc ? `${dc.ratio.toFixed(2)}:1` : '—'}
                      </td>
                      <td className="ds-cell whitespace-nowrap text-right">
                        <span
                          className={`inline-block border px-2 py-0.5 font-mono text-[11px] font-semibold ${
                            ok
                              ? 'border-[var(--success-border)] bg-[var(--success-bg)] text-[var(--success-fg)]'
                              : 'border-[var(--danger-border)] bg-[var(--danger-bg)] text-[var(--danger-fg)]'
                          }`}
                        >
                          {ok ? 'PASS' : 'FAIL'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* SECTION 02: COMPONENT LIBRARY                                        */}
      {/* ==================================================================== */}
      <section id="ds-components" className="mt-14 scroll-mt-24 border-t border-[var(--border-subtle)] pt-10" aria-labelledby="heading-components">
        <p className="font-mono text-xs uppercase tracking-wider text-[var(--accent)]">Section 02</p>
        <h2 id="heading-components" className="mt-1 font-serif text-2xl font-normal text-[var(--text-primary)] sm:text-3xl">
          Components
        </h2>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          Every component below adapts automatically to the active theme and density switches in the header utility bar.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* 1. BUTTONS */}
          <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <h3 className="font-serif text-lg text-[var(--text-primary)]">Buttons</h3>
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                data-testid="ds-demo-button"
                onClick={() => setToastMsg('Primary crimson CTA clicked.')}
                className="min-h-[var(--control-h)] bg-[var(--accent-solid)] px-[var(--cell-px)] text-sm font-medium text-[var(--accent-contrast)] hover:bg-[var(--accent-solid-hover)]"
              >
                Primary CTA
              </button>
              <button
                type="button"
                onClick={() => setToastMsg('Secondary ink action clicked.')}
                className="min-h-[var(--control-h)] bg-[var(--text-primary)] px-[var(--cell-px)] text-sm font-medium text-[var(--text-inverse)] hover:opacity-90"
              >
                Secondary Ink
              </button>
              <button
                type="button"
                className="min-h-[var(--control-h)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-[var(--cell-px)] text-sm font-medium text-[var(--text-primary)] hover:border-[var(--text-primary)]"
              >
                Outline
              </button>
              <button
                type="button"
                className="min-h-[var(--control-h)] px-[var(--cell-px)] text-sm font-medium text-[var(--accent)] hover:bg-[var(--accent-tint)]"
              >
                Ghost
              </button>
              <button
                type="button"
                disabled
                className="min-h-[var(--control-h)] border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-[var(--cell-px)] text-sm font-medium text-[var(--text-secondary)] opacity-60 cursor-not-allowed"
              >
                Disabled
              </button>
            </div>
            <TokenBadge tokens={['--control-h', '--cell-px', '--accent-solid', '--accent-contrast', '--border-strong']} />
          </div>

          {/* 2. INPUTS & SELECTS */}
          <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <h3 className="font-serif text-lg text-[var(--text-primary)]">Inputs &amp; Selects</h3>
            <div className="mt-4 grid grid-cols-1 gap-[var(--stack-gap)] sm:grid-cols-2">
              <div>
                <label htmlFor="ds-input-default" className="block text-xs font-medium text-[var(--text-primary)]">
                  Passport Name
                </label>
                <input
                  id="ds-input-default"
                  type="text"
                  defaultValue="Amina Bello Yusuf"
                  className="mt-1 min-h-[var(--control-h)] w-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)]"
                />
                <p className="mt-1 text-[11px] text-[var(--text-secondary)]">Must match official passport / MyKad.</p>
              </div>
              <div>
                <label htmlFor="ds-input-error" className="block text-xs font-medium text-[var(--text-primary)]">
                  MQA Code (Error state)
                </label>
                <input
                  id="ds-input-error"
                  type="text"
                  aria-invalid="true"
                  defaultValue="INVALID-00"
                  className="mt-1 min-h-[var(--control-h)] w-full border border-[var(--danger-border)] bg-[var(--danger-bg)] px-3 font-mono text-sm text-[var(--danger-fg)]"
                />
                <p className="mt-1 text-[11px] text-[var(--danger-fg)]">Expected format: MQA/FA12345.</p>
              </div>
              <div>
                <label htmlFor="ds-select-intake" className="block text-xs font-medium text-[var(--text-primary)]">
                  Intake Session
                </label>
                <select
                  id="ds-select-intake"
                  defaultValue="September 2026"
                  className="mt-1 min-h-[var(--control-h)] w-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)]"
                >
                  <option>January 2026</option>
                  <option>May 2026</option>
                  <option>September 2026</option>
                </select>
              </div>
              <div>
                <label htmlFor="ds-input-disabled" className="block text-xs font-medium text-[var(--text-secondary)]">
                  Student ID (Read-only)
                </label>
                <input
                  id="ds-input-disabled"
                  type="text"
                  disabled
                  value="AUC-2026-00417"
                  className="mt-1 min-h-[var(--control-h)] w-full border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3 font-mono text-sm text-[var(--text-secondary)]"
                />
              </div>
            </div>
            <TokenBadge tokens={['--control-h', '--bg-surface', '--bg-inset', '--border-strong', '--danger-border']} />
          </div>

          {/* 3. BADGES & ALERTS */}
          <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <h3 className="font-serif text-lg text-[var(--text-primary)]">Status Badges &amp; Alerts</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              <span className="border border-[var(--success-border)] bg-[var(--success-bg)] px-2.5 py-1 font-mono text-xs font-medium text-[var(--success-fg)]">
                ENROLLED · VERIFIED
              </span>
              <span className="border border-[var(--warning-border)] bg-[var(--warning-bg)] px-2.5 py-1 font-mono text-xs font-medium text-[var(--warning-fg)]">
                EMGS PENDING
              </span>
              <span className="border border-[var(--info-border)] bg-[var(--info-bg)] px-2.5 py-1 font-mono text-xs font-medium text-[var(--info-fg)]">
                OFFER ISSUED
              </span>
              <span className="border border-[var(--danger-border)] bg-[var(--danger-bg)] px-2.5 py-1 font-mono text-xs font-medium text-[var(--danger-fg)]">
                ATTENDANCE &lt; 80%
              </span>
            </div>
            <div className="mt-4 space-y-2.5 text-xs">
              <div className="flex items-start gap-2.5 border border-[var(--success-border)] bg-[var(--success-bg)] p-3 text-[var(--success-fg)]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span><strong>Success:</strong> Billplz deposit RM 3,000 reconciled via hosted webhook.</span>
              </div>
              <div className="flex items-start gap-2.5 border border-[var(--warning-border)] bg-[var(--warning-bg)] p-3 text-[var(--warning-fg)]">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span><strong>Warning:</strong> EMGS eVAL submission paused until verified passport copy is uploaded.</span>
              </div>
              <div className="flex items-start gap-2.5 border border-[var(--info-border)] bg-[var(--info-bg)] p-3 text-[var(--info-fg)]">
                <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span><strong>Info:</strong> Staff and Registrar tables default to Compact density (36px rows).</span>
              </div>
              <div className="flex items-start gap-2.5 border border-[var(--danger-border)] bg-[var(--danger-bg)] p-3 text-[var(--danger-fg)]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span><strong>Danger:</strong> Attendance dropped to 72% — Registrar barred-list review required.</span>
              </div>
            </div>
            <TokenBadge tokens={['--success-bg/fg/border', '--warning-bg/fg/border', '--info-bg/fg/border', '--danger-bg/fg/border']} />
          </div>

          {/* 4. CARDS, TABS, STEPPER, BREADCRUMB, PAGINATION */}
          <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <h3 className="font-serif text-lg text-[var(--text-primary)]">Tabs, Stepper, Breadcrumb &amp; Pagination</h3>

            {/* Breadcrumb */}
            <nav aria-label="Sample breadcrumb" className="mt-3 flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
              <span>Home</span>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Schools</span>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="font-medium text-[var(--text-primary)]">School of Healthcare</span>
            </nav>

            {/* Tabs */}
            <div role="tablist" aria-label="Component specification tabs" className="mt-4 flex border-b border-[var(--border-subtle)]">
              {([
                { id: 'overview', label: 'Overview' },
                { id: 'tokens', label: 'Tokens' },
                { id: 'a11y', label: 'Accessibility' },
              ] as const).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-h-[var(--control-h)] border-b-2 px-[var(--cell-px)] text-xs font-medium transition-colors ${
                    activeTab === tab.id
                      ? 'border-[var(--accent)] text-[var(--accent)]'
                      : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <p className="mt-2.5 text-xs text-[var(--text-secondary)]">
              {activeTab === 'overview' && 'Tabs maintain crisp bottom accent rules and follow --control-h height.'}
              {activeTab === 'tokens' && 'Controlled by --accent, --border-subtle, --text-primary, and --control-h.'}
              {activeTab === 'a11y' && 'Uses semantic role="tablist" and aria-selected with keyboard focus outlines.'}
            </p>

            {/* Stepper */}
            <ol className="mt-5 grid grid-cols-4 gap-2" aria-label="Application steps">
              {['Programme', 'Details', 'Documents', 'Submit'].map((stepLabel, idx) => {
                const stepNum = idx + 1;
                const done = stepNum < activeStep;
                const current = stepNum === activeStep;
                return (
                  <li key={stepLabel}>
                    <button
                      type="button"
                      onClick={() => setActiveStep(stepNum)}
                      className={`min-h-[var(--control-h)] w-full border px-2 text-left text-xs transition-colors ${
                        current
                          ? 'border-[var(--accent)] bg-[var(--accent-tint)] font-semibold text-[var(--accent)]'
                          : done
                            ? 'border-[var(--success-border)] bg-[var(--success-bg)] text-[var(--success-fg)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-page)] text-[var(--text-secondary)]'
                      }`}
                    >
                      <span className="font-mono">0{stepNum}</span> · {stepLabel}
                    </button>
                  </li>
                );
              })}
            </ol>

            {/* Pagination */}
            <div className="mt-5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3">
              <span className="font-mono text-xs tabular-nums text-[var(--text-secondary)]">
                Page {demoPage} of 4
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={demoPage <= 1}
                  onClick={() => setDemoPage((p) => Math.max(1, p - 1))}
                  className="min-h-[var(--control-h)] border border-[var(--border-strong)] px-3 text-xs text-[var(--text-primary)] disabled:opacity-40"
                >
                  Prev
                </button>
                {[1, 2, 3, 4].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setDemoPage(p)}
                    aria-current={demoPage === p ? 'page' : undefined}
                    className={`min-h-[var(--control-h)] min-w-[var(--control-h)] border font-mono text-xs ${
                      demoPage === p
                        ? 'border-[var(--accent-solid)] bg-[var(--accent-solid)] text-[var(--accent-contrast)]'
                        : 'border-[var(--border-strong)] text-[var(--text-primary)]'
                    }`}
                  >
                    {p}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={demoPage >= 4}
                  onClick={() => setDemoPage((p) => Math.min(4, p + 1))}
                  className="min-h-[var(--control-h)] border border-[var(--border-strong)] px-3 text-xs text-[var(--text-primary)] disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
            <TokenBadge tokens={['--control-h', '--accent', '--accent-tint', '--success-bg/fg', '--border-strong']} />
          </div>

          {/* 5. OVERLAYS: DIALOG, DRAWER, TOAST */}
          <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <h3 className="font-serif text-lg text-[var(--text-primary)]">Dialog, Drawer &amp; Toast</h3>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Interactive overlays using semantic surface elevation, hairline borders, and accessible focus dismissal.
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => setDialogOpen(true)}
                className="inline-flex min-h-[var(--control-h)] items-center gap-2 border border-[var(--border-strong)] bg-[var(--bg-page)] px-[var(--cell-px)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
              >
                <Layers className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                Open Dialog
              </button>
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="inline-flex min-h-[var(--control-h)] items-center gap-2 border border-[var(--border-strong)] bg-[var(--bg-page)] px-[var(--cell-px)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
              >
                <PanelRight className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                Open Drawer
              </button>
              <button
                type="button"
                onClick={() => setToastMsg('Institutional record synced to Registrar audit trail.')}
                className="inline-flex min-h-[var(--control-h)] items-center gap-2 bg-[var(--text-primary)] px-[var(--cell-px)] text-xs font-medium text-[var(--text-inverse)] hover:opacity-90"
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
                Trigger Toast
              </button>
            </div>
            <TokenBadge tokens={['--bg-surface', '--border-strong', '--accent-solid', '--control-h']} />
          </div>

          {/* 6. CARDS, AVATAR, PROGRESS, SKELETON & EMPTY STATE */}
          <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <h3 className="font-serif text-lg text-[var(--text-primary)]">Card, Avatar, Progress, Skeleton &amp; Empty State</h3>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Card + Avatar + Progress */}
              <div className="border border-[var(--border-subtle)] bg-[var(--bg-page)] p-4">
                <div className="flex items-center gap-3">
                  <div
                    aria-hidden="true"
                    className="flex h-10 w-10 shrink-0 items-center justify-center border border-[var(--accent)] bg-[var(--accent-tint)] font-mono text-xs font-semibold text-[var(--accent)]"
                  >
                    AB
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[var(--text-primary)]">Amina Bello Yusuf</p>
                    <p className="truncate font-mono text-xs text-[var(--text-secondary)]">AUC-2026-00417 · Pharmacy</p>
                  </div>
                </div>
                <div className="mt-4">
                  <div className="flex justify-between text-xs">
                    <span className="text-[var(--text-secondary)]">Credit Progress</span>
                    <span className="font-mono tabular-nums text-[var(--text-primary)]">74 / 90 cr (82%)</span>
                  </div>
                  <div className="mt-1.5 h-2 w-full bg-[var(--bg-inset)]" role="progressbar" aria-valuenow={82} aria-valuemin={0} aria-valuemax={100} aria-label="Credit completion progress">
                    <div className="h-full bg-[var(--accent-solid)]" style={{ width: '82%' }} />
                  </div>
                </div>
              </div>

              {/* Skeleton + Empty State */}
              <div className="space-y-3">
                <div role="status" className="border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3" aria-label="Loading skeleton specimen">
                  <div className="h-3 w-24 animate-pulse bg-[var(--bg-inset)]" />
                  <div className="mt-2 h-4 w-full animate-pulse bg-[var(--bg-surface-alt)]" />
                  <div className="mt-1.5 h-3 w-2/3 animate-pulse bg-[var(--bg-surface-alt)]" />
                </div>
                <div className="border border-dashed border-[var(--border-strong)] bg-[var(--bg-page)] p-3 text-center">
                  <p className="font-serif text-sm text-[var(--text-primary)]">No pending appeals</p>
                  <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">Queue clears automatically on sign-off.</p>
                </div>
              </div>
            </div>
            <TokenBadge tokens={['--bg-page', '--bg-inset', '--accent-tint', '--accent-solid', '--border-subtle']} />
          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* SECTION 03: INSTITUTIONAL PATTERNS                                   */}
      {/* ==================================================================== */}
      <section id="ds-patterns" className="mt-14 scroll-mt-24 border-t border-[var(--border-subtle)] pt-10" aria-labelledby="heading-patterns">
        <p className="font-mono text-xs uppercase tracking-wider text-[var(--accent)]">Section 03</p>
        <h2 id="heading-patterns" className="mt-1 font-serif text-2xl font-normal text-[var(--text-primary)] sm:text-3xl">
          Patterns: Form, Filter Bar, Multi-Step Wizard &amp; 200-Row Registrar Table
        </h2>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* PATTERN A: FORM */}
          <form onSubmit={handlePatternFormSubmit} className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <h3 className="font-serif text-lg text-[var(--text-primary)]">Pattern 1 · Structured Form</h3>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Single-column clarity with explicit labels, validation feedback, and density-bound controls.
            </p>
            <div className="mt-4 space-y-[var(--stack-gap)]">
              <div>
                <label htmlFor="pat-name" className="block text-xs font-medium text-[var(--text-primary)]">
                  Full Legal Name
                </label>
                <input
                  id="pat-name"
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="mt-1 min-h-[var(--control-h)] w-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)]"
                />
              </div>
              <div className="grid grid-cols-1 gap-[var(--stack-gap)] sm:grid-cols-2">
                <div>
                  <label htmlFor="pat-prog" className="block text-xs font-medium text-[var(--text-primary)]">
                    Programme
                  </label>
                  <select
                    id="pat-prog"
                    value={formProgramme}
                    onChange={(e) => setFormProgramme(e.target.value)}
                    className="mt-1 min-h-[var(--control-h)] w-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)]"
                  >
                    <option>Diploma in Pharmacy</option>
                    <option>Bachelor of Software Engineering (Hons)</option>
                    <option>Diploma in Culinary Arts</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="pat-intake" className="block text-xs font-medium text-[var(--text-primary)]">
                    Intake
                  </label>
                  <select
                    id="pat-intake"
                    value={formIntake}
                    onChange={(e) => setFormIntake(e.target.value)}
                    className="mt-1 min-h-[var(--control-h)] w-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)]"
                  >
                    <option>January 2026</option>
                    <option>May 2026</option>
                    <option>September 2026</option>
                  </select>
                </div>
              </div>
              {formError && <p className="text-xs text-[var(--danger-fg)]">{formError}</p>}
              {formSubmitted && (
                <p className="border border-[var(--success-border)] bg-[var(--success-bg)] px-3 py-2 text-xs text-[var(--success-fg)]">
                  Application draft saved for {formName} ({formIntake}).
                </p>
              )}
              <button
                type="submit"
                className="min-h-[var(--control-h)] bg-[var(--accent-solid)] px-5 text-sm font-medium text-[var(--accent-contrast)] hover:bg-[var(--accent-solid-hover)]"
              >
                Save Application Draft
              </button>
            </div>
            <TokenBadge tokens={['--control-h', '--stack-gap', '--border-strong', '--accent-solid']} />
          </form>

          {/* PATTERN B: MULTI-STEP WIZARD */}
          <div className="flex flex-col justify-between border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <div>
              <h3 className="font-serif text-lg text-[var(--text-primary)]">Pattern 2 · Multi-Step Wizard</h3>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Step-bounded flow used in Admissions Journey F1 (A05–A10) and EMGS intake screening.
              </p>

              <div className="mt-4 flex items-center gap-2 border-b border-[var(--border-subtle)] pb-3 font-mono text-xs">
                {[1, 2, 3].map((step) => (
                  <span
                    key={step}
                    className={`border px-2.5 py-1 ${
                      wizardStep === step
                        ? 'border-[var(--accent)] bg-[var(--accent-tint)] font-semibold text-[var(--accent)]'
                        : wizardStep > step
                          ? 'border-[var(--success-border)] bg-[var(--success-bg)] text-[var(--success-fg)]'
                          : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    Step {step}
                  </span>
                ))}
              </div>

              <div className="mt-4 min-h-[120px]">
                {wizardStep === 1 && (
                  <div className="space-y-3">
                    <p className="text-sm font-medium text-[var(--text-primary)]">Select Applicant Track</p>
                    <div className="flex gap-2">
                      {(['Malaysian', 'International'] as const).map((track) => (
                        <button
                          key={track}
                          type="button"
                          onClick={() => setWizardTrack(track)}
                          className={`min-h-[var(--control-h)] flex-1 border px-3 text-xs font-medium ${
                            wizardTrack === track
                              ? 'border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--accent)]'
                              : 'border-[var(--border-strong)] text-[var(--text-primary)]'
                          }`}
                        >
                          {track} ({track === 'Malaysian' ? 'RM' : 'USD + EMGS'})
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {wizardStep === 2 && (
                  <div className="space-y-3">
                    <p className="text-sm font-medium text-[var(--text-primary)]">Select Qualification Level</p>
                    <div className="flex flex-wrap gap-2">
                      {(['Diploma', "Bachelor's", "Master's"] as const).map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => setWizardLevel(lvl)}
                          className={`min-h-[var(--control-h)] border px-4 text-xs font-medium ${
                            wizardLevel === lvl
                              ? 'border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--accent)]'
                              : 'border-[var(--border-strong)] text-[var(--text-primary)]'
                          }`}
                        >
                          {lvl}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {wizardStep === 3 && (
                  <div className="border border-[var(--border-subtle)] bg-[var(--bg-page)] p-4 text-xs">
                    <p className="font-mono uppercase text-[var(--accent)]">Summary Ready</p>
                    <p className="mt-1.5 text-sm font-semibold text-[var(--text-primary)]">
                      {wizardTrack} · {wizardLevel} Pathway
                    </p>
                    <p className="mt-1 text-[var(--text-secondary)]">
                      Registration deposit: RM 3,000 via Billplz hosted checkout.{' '}
                      {wizardTrack === 'International' ? 'EMGS eVAL workflow enabled.' : 'PTPTN & merit scholarship eligible.'}
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div>
              <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
                <button
                  type="button"
                  disabled={wizardStep === 1}
                  onClick={() => setWizardStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3) : s))}
                  className="min-h-[var(--control-h)] border border-[var(--border-strong)] px-4 text-xs font-medium text-[var(--text-primary)] disabled:opacity-40"
                >
                  Back
                </button>
                {wizardStep < 3 ? (
                  <button
                    type="button"
                    onClick={() => setWizardStep((s) => (s < 3 ? ((s + 1) as 1 | 2 | 3) : s))}
                    className="min-h-[var(--control-h)] bg-[var(--accent-solid)] px-5 text-xs font-medium text-[var(--accent-contrast)] hover:bg-[var(--accent-solid-hover)]"
                  >
                    Continue
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setToastMsg(`Wizard confirmed: ${wizardTrack} ${wizardLevel} pathway.`);
                      setWizardStep(1);
                    }}
                    className="min-h-[var(--control-h)] bg-[var(--text-primary)] px-5 text-xs font-medium text-[var(--text-inverse)]"
                  >
                    Confirm &amp; Reset
                  </button>
                )}
              </div>
              <TokenBadge tokens={['--control-h', '--accent-tint', '--success-bg/fg', '--accent-solid']} />
            </div>
          </div>
        </div>

        {/* PATTERN C + D: FILTER BAR + 200-ROW REGISTRAR TABLE */}
        <div className="mt-6 border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <div className="flex flex-col gap-3 border-b border-[var(--border-subtle)] pb-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h3 className="font-serif text-lg text-[var(--text-primary)]">
                Pattern 3 &amp; 4 · Filter Bar + 200-Row Registrar Table ({DESIGN_SYSTEM_200_STUDENTS.length} Records)
              </h3>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Real high-density student register demonstrating <code className="font-mono">.ds-row</code> (<code className="font-mono">--row-h</code>) and <code className="font-mono">.ds-cell</code> (<code className="font-mono">--cell-py / --cell-px</code>) without line wrap drift.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-secondary)]" aria-hidden="true" />
                <input
                  type="search"
                  aria-label="Search 200 registrar rows"
                  value={tableSearch}
                  onChange={(e) => {
                    setTableSearch(e.target.value);
                    setTablePage(1);
                  }}
                  placeholder="Filter student, ID, programme..."
                  className="min-h-[var(--control-h)] border border-[var(--border-strong)] bg-[var(--bg-surface)] pl-8 pr-3 text-xs text-[var(--text-primary)]"
                />
              </div>
              <select
                aria-label="Filter registrar table by status"
                value={tableStatus}
                onChange={(e) => {
                  setTableStatus(e.target.value);
                  setTablePage(1);
                }}
                className="min-h-[var(--control-h)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-primary)]"
              >
                <option value="All">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Probation">Probation</option>
                <option value="Deferred">Deferred</option>
                <option value="Graduating">Graduating</option>
              </select>
              {(tableSearch || tableStatus !== 'All') && (
                <button
                  type="button"
                  onClick={() => {
                    setTableSearch('');
                    setTableStatus('All');
                    setTablePage(1);
                  }}
                  className="inline-flex min-h-[var(--control-h)] items-center gap-1 border border-[var(--border-strong)] px-3 text-xs text-[var(--accent)]"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                  Clear
                </button>
              )}
            </div>
          </div>

          <div className="mt-4 overflow-x-auto border border-[var(--border-subtle)]">
            <table data-testid="ds-200-row-table" className="w-full min-w-[720px] border-collapse text-left text-xs">
              <thead>
                <tr className="ds-row border-b border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] uppercase text-[var(--text-secondary)]">
                  <th className="ds-cell whitespace-nowrap font-medium">Student No</th>
                  <th className="ds-cell whitespace-nowrap font-medium">Name</th>
                  <th className="ds-cell whitespace-nowrap font-medium">Nationality</th>
                  <th className="ds-cell whitespace-nowrap font-medium">Programme</th>
                  <th className="ds-cell whitespace-nowrap text-right font-medium">Att %</th>
                  <th className="ds-cell whitespace-nowrap text-right font-medium">GPA</th>
                  <th className="ds-cell whitespace-nowrap font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {pagedStudents.map((st) => (
                  <tr key={st.studentNo} className="ds-row hover:bg-[var(--bg-surface-alt)]">
                    <td className="ds-cell whitespace-nowrap font-mono text-[var(--text-primary)]">{st.studentNo}</td>
                    <td className="ds-cell whitespace-nowrap font-medium text-[var(--text-primary)]">{st.passportName}</td>
                    <td className="ds-cell whitespace-nowrap text-[var(--text-secondary)]">{st.nationality}</td>
                    <td className="ds-cell whitespace-nowrap text-[var(--text-secondary)]">{st.programme}</td>
                    <td className={`ds-cell whitespace-nowrap text-right font-mono tabular-nums ${st.attendancePct < 80 ? 'font-semibold text-[var(--danger-fg)]' : 'text-[var(--text-primary)]'}`}>
                      {st.attendancePct}%
                    </td>
                    <td className="ds-cell whitespace-nowrap text-right font-mono tabular-nums text-[var(--text-primary)]">{st.gpa}</td>
                    <td className="ds-cell whitespace-nowrap text-[var(--text-secondary)]">{st.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-mono tabular-nums text-[var(--text-secondary)]">
              Showing {(tablePage - 1) * pageSize + 1}–{Math.min(tablePage * pageSize, filteredStudents.length)} of {filteredStudents.length} records
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={tablePage <= 1}
                onClick={() => setTablePage((p) => Math.max(1, p - 1))}
                className="min-h-[var(--control-h)] border border-[var(--border-strong)] px-3 disabled:opacity-40"
              >
                Prev
              </button>
              <button
                type="button"
                disabled={tablePage >= totalPages}
                onClick={() => setTablePage((p) => Math.min(totalPages, p + 1))}
                className="min-h-[var(--control-h)] border border-[var(--border-strong)] px-3 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
          <TokenBadge tokens={['--row-h', '--cell-px', '--cell-py', '--control-h', '--danger-fg']} />
        </div>
      </section>

      {/* ==================================================================== */}
      {/* SECTION 04: THEME × DENSITY LIVE MATRIX                              */}
      {/* ==================================================================== */}
      <section id="ds-matrix" className="mt-14 scroll-mt-24 border-t border-[var(--border-subtle)] pt-10" aria-labelledby="heading-matrix">
        <p className="font-mono text-xs uppercase tracking-wider text-[var(--accent)]">Section 04</p>
        <h2 id="heading-matrix" className="mt-1 font-serif text-2xl font-normal text-[var(--text-primary)] sm:text-3xl">
          Theme &amp; Density Matrix (Light × Dark · Comfortable × Compact)
        </h2>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          All four orthogonal combinations rendered side-by-side via scoped <code className="font-mono">data-theme</code> and <code className="font-mono">data-density</code> attributes, listing the exact CSS custom properties driving each specimen.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
          {(
            [
              { theme: 'light', density: 'comfortable', title: 'Light · Comfortable (44px)' },
              { theme: 'light', density: 'compact', title: 'Light · Compact (36px)' },
              { theme: 'dark', density: 'comfortable', title: 'Dark · Comfortable (44px)' },
              { theme: 'dark', density: 'compact', title: 'Dark · Compact (36px)' },
            ] as Array<{ theme: ResolvedTheme; density: DensityMode; title: string }>
          ).map((cell) => {
            const dSpec = DENSITY_TOKENS[cell.density];
            return (
              <div
                key={`${cell.theme}-${cell.density}`}
                data-theme={cell.theme}
                data-density={cell.density}
                className="border border-[var(--border-strong)] bg-[var(--bg-page)] p-5 text-[var(--text-primary)]"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
                  <div>
                    <p className="font-mono text-[11px] text-[var(--accent)]">
                      data-theme=&quot;{cell.theme}&quot; · data-density=&quot;{cell.density}&quot;
                    </p>
                    <h3 className="font-serif text-lg text-[var(--text-primary)]">{cell.title}</h3>
                  </div>
                  <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                    --control-h: {dSpec.controlH} · --row-h: {dSpec.rowH}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    className="min-h-[var(--control-h)] bg-[var(--accent-solid)] px-[var(--cell-px)] text-xs font-medium text-[var(--accent-contrast)]"
                  >
                    Approve Offer
                  </button>
                  <input
                    type="text"
                    aria-label={`${cell.title} sample filter input`}
                    readOnly
                    value="AUC-2026-00417"
                    className="min-h-[var(--control-h)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 font-mono text-xs text-[var(--text-primary)]"
                  />
                  <span className="border border-[var(--success-border)] bg-[var(--success-bg)] px-2 py-1 font-mono text-[11px] text-[var(--success-fg)]">
                    VERIFIED
                  </span>
                </div>

                <div className="mt-4 overflow-x-auto border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="ds-row border-b border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-[var(--text-secondary)]">
                        <th className="ds-cell whitespace-nowrap font-medium">Student No</th>
                        <th className="ds-cell whitespace-nowrap font-medium">Name</th>
                        <th className="ds-cell whitespace-nowrap text-right font-medium">Att %</th>
                        <th className="ds-cell whitespace-nowrap font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)]">
                      {DESIGN_SYSTEM_200_STUDENTS.slice(0, 3).map((st) => (
                        <tr key={`${cell.theme}-${cell.density}-${st.studentNo}`} className="ds-row">
                          <td className="ds-cell whitespace-nowrap font-mono">{st.studentNo}</td>
                          <td className="ds-cell whitespace-nowrap font-medium">{st.passportName}</td>
                          <td className={`ds-cell whitespace-nowrap text-right font-mono tabular-nums ${st.attendancePct < 80 ? 'text-[var(--danger-fg)] font-semibold' : ''}`}>
                            {st.attendancePct}%
                          </td>
                          <td className="ds-cell whitespace-nowrap text-[var(--text-secondary)]">{st.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* INTERACTIVE DIALOG */}
      {dialogOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ds-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDialogOpen(false);
          }}
        >
          <div className="w-full max-w-md border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-xs uppercase text-[var(--accent)]">Confirm Institutional Action</p>
                <h3 id="ds-dialog-title" className="mt-1 font-serif text-xl text-[var(--text-primary)]">
                  Publish Semester Results Batch?
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close sample dialog"
                onClick={() => setDialogOpen(false)}
                className="inline-flex min-h-[var(--control-h)] min-w-[var(--control-h)] items-center justify-center border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
              Once released by the Registrar, marks for 44 students in PHM204 become visible in the Student Portal and generate an immutable audit entry.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDialogOpen(false)}
                className="min-h-[var(--control-h)] border border-[var(--border-strong)] px-4 text-xs font-medium text-[var(--text-primary)]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setDialogOpen(false);
                  setToastMsg('Dialog confirmed: PHM204 release action recorded.');
                }}
                className="min-h-[var(--control-h)] bg-[var(--accent-solid)] px-4 text-xs font-medium text-[var(--accent-contrast)] hover:bg-[var(--accent-solid-hover)]"
              >
                Confirm Release
              </button>
            </div>
          </div>
        </div>
      )}

      {/* INTERACTIVE DRAWER */}
      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ds-drawer-title"
          className="fixed inset-0 z-50 flex justify-end bg-black/55"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawerOpen(false);
          }}
        >
          <div className="h-full w-full max-w-md overflow-y-auto border-l border-[var(--border-strong)] bg-[var(--bg-surface)] p-6">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
              <div>
                <p className="font-mono text-xs text-[var(--accent)]">INSPECTOR DRAWER</p>
                <h3 id="ds-drawer-title" className="font-serif text-xl text-[var(--text-primary)]">
                  Token Specification Sheet
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close sample drawer"
                onClick={() => setDrawerOpen(false)}
                className="inline-flex min-h-[var(--control-h)] min-w-[var(--control-h)] items-center justify-center border border-[var(--border-strong)] text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <dl className="mt-5 divide-y divide-[var(--border-subtle)] text-xs">
              <div className="py-2.5">
                <dt className="font-mono text-[var(--accent)]">--bg-surface</dt>
                <dd className="mt-0.5 text-[var(--text-secondary)]">Drawer container elevation surface</dd>
              </div>
              <div className="py-2.5">
                <dt className="font-mono text-[var(--accent)]">--border-strong</dt>
                <dd className="mt-0.5 text-[var(--text-secondary)]">High-contrast 1px hairline separation (≥3.0:1)</dd>
              </div>
              <div className="py-2.5">
                <dt className="font-mono text-[var(--accent)]">--control-h</dt>
                <dd className="mt-0.5 text-[var(--text-secondary)]">44px in comfortable, 36px in compact</dd>
              </div>
            </dl>
          </div>
        </div>
      )}

      {/* LIVE TOAST NOTIFICATION */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-4 z-50 flex max-w-sm items-center justify-between gap-3 border border-[var(--border-strong)] bg-[var(--bg-chrome)] px-4 py-3 text-xs text-[var(--text-chrome)] shadow-lg"
        >
          <span>{toastMsg}</span>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setToastMsg(null)}
            className="inline-flex min-h-[var(--control-h)] min-w-[var(--control-h)] shrink-0 items-center justify-center text-[var(--text-chrome-muted)] hover:text-[var(--text-chrome)]"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

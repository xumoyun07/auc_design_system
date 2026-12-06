import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Columns2,
  Loader2,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import {
  EDITORIAL_PHOTOS,
  PROGRAMMES as STATIC_PROGRAMMES,
  SCHOOLS as STATIC_SCHOOLS,
  type Programme,
  type School,
  type StudyLevel,
  type StudyMode,
} from '../data/catalog';
import {
  COPY,
  formatCurrencyMYR,
  formatCurrencyUSD,
  type Language,
} from '../data/i18n';
import { EditorialPhoto } from './EditorialPhoto';
import { HeaderFigure } from './HeaderFigure';
import { ListToolbar, useListPager } from './ListLimit';
import { InlineFigure } from './InlineFigure';

interface ProgrammesIndexProps {
  lang: Language;
  initialSchool?: string;
  shortlist: string[];
  onToggleShortlist: (slug: string) => void;
  onSelectProgramme: (slug: string) => void;
  onStartApply: (programmeSlug: string) => void;
  programmes?: Programme[];
  schools?: School[];
}

const LEVELS: StudyLevel[] = ['Foundation', 'Certificate', 'Diploma', "Bachelor's", "Master's", 'PhD'];
const MODES: StudyMode[] = ['On Campus', 'Open & Distance Learning (ODL)', 'Work-Based Learning'];

export function ProgrammesIndex({
  lang,
  initialSchool = 'all',
  shortlist,
  onToggleShortlist,
  onSelectProgramme,
  onStartApply,
  programmes,
  schools,
}: ProgrammesIndexProps) {
  const PROGRAMMES = programmes && programmes.length > 0 ? programmes : STATIC_PROGRAMMES;
  const SCHOOLS = schools && schools.length > 0 ? schools : STATIC_SCHOOLS;
  const t = COPY[lang];
  const [schoolFilter, setSchoolFilter] = useState<string>(initialSchool);
  const [levelFilter, setLevelFilter] = useState<string>('all');
  const [modeFilter, setModeFilter] = useState<string>('all');
  const [searchText, setSearchText] = useState<string>('');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);

  // Gemini Semantic Match (gemini-embedding-2)
  const [semanticQuery, setSemanticQuery] = useState('');
  const [semanticScores, setSemanticScores] = useState<Record<string, number> | null>(null);
  const [semanticLoading, setSemanticLoading] = useState(false);
  const [semanticError, setSemanticError] = useState<string | null>(null);

  const activeFilterCount =
    (schoolFilter !== 'all' ? 1 : 0) +
    (levelFilter !== 'all' ? 1 : 0) +
    (modeFilter !== 'all' ? 1 : 0) +
    (searchText.trim() ? 1 : 0);

  const filtered = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    let list = PROGRAMMES.filter((p) => {
      if (schoolFilter !== 'all' && p.schoolSlug !== schoolFilter) return false;
      if (levelFilter !== 'all' && p.level !== levelFilter) return false;
      if (modeFilter !== 'all' && !p.modes.includes(modeFilter as StudyMode)) return false;
      if (
        q &&
        !p.title.toLowerCase().includes(q) &&
        !p.level.toLowerCase().includes(q) &&
        !p.careers.some((c) => c.toLowerCase().includes(q))
      ) {
        return false;
      }
      return true;
    });

    if (semanticScores) {
      list = [...list].sort((a, b) => (semanticScores[b.slug] ?? 0) - (semanticScores[a.slug] ?? 0));
    }
    return list;
  }, [schoolFilter, levelFilter, modeFilter, searchText, semanticScores]);

  // Standard list pager (D14): ten rows, reset on any filter/search/semantic change.
  const pager = useListPager(filtered, [schoolFilter, levelFilter, modeFilter, searchText, semanticScores]);

  const shortlistedProgrammes = useMemo(
    () => PROGRAMMES.filter((p) => shortlist.includes(p.slug)),
    [shortlist]
  );

  const runSemanticSearch = async () => {
    const q = semanticQuery.trim();
    if (q.length < 3) return;
    setSemanticLoading(true);
    setSemanticError(null);
    try {
      const candidates = PROGRAMMES.map((p) => ({
        slug: p.slug,
        text: `${p.title} (${p.level}, ${p.modes.join(', ')}). Careers: ${p.careers.join(', ')}`,
      }));
      const res = await fetch('/api/ai/semantic-match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q, candidates }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to rank programmes semantically.');
      const map: Record<string, number> = {};
      for (const m of data.matches ?? []) {
        map[m.slug] = m.score;
      }
      setSemanticScores(map);
    } catch (err) {
      setSemanticError(err instanceof Error ? err.message : 'Semantic matching error.');
    } finally {
      setSemanticLoading(false);
    }
  };

  const resetFilters = () => {
    setSchoolFilter('all');
    setLevelFilter('all');
    setModeFilter('all');
    setSearchText('');
    setSemanticScores(null);
    setSemanticQuery('');
    setSemanticError(null);
  };

  return (
    <div className="ds-section mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
      {/* Photo-led header band (21:9 desktop / 16:9 mobile) */}
      <EditorialPhoto
        src={EDITORIAL_PHOTOS.libraryCommons.src}
        alt={EDITORIAL_PHOTOS.libraryCommons.alt}
        caption="Learning commons and academic advisory gallery, USJ 1 campus."
        ratio="band"
      />

      <div className="mt-8 flex flex-col justify-between gap-4 border-b border-[var(--border-subtle)] pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-medium text-[var(--accent)]">
            {lang === 'ms' ? 'Katalog Rasmi · 62 Program · 8 Sekolah' : 'Official Catalogue · 62 Programmes · 8 Schools'}
          </p>
          <h1 className="mt-1.5 font-serif text-3xl font-normal text-[var(--text-primary)] sm:text-4xl">
            {lang === 'ms' ? 'Semua Program Pengajian' : 'All Academic Programmes'}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">
            {lang === 'ms'
              ? 'Setiap halaman memaparkan yuran RM/USD, kemasukan, tempoh, mod pengajian dan rujukan MQA. Fakta yang belum disahkan ditanda jelas sebagai "Sedang disahkan".'
              : 'Every programme page reads as structured data: RM and USD tuition, intakes, duration, study modes, and MQA reference. Unconfirmed figures are marked explicitly as "To be confirmed".'}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <InlineFigure desktop="plot" mobile="sieve" />
          <button
            type="button"
            onClick={() => setCompareOpen((v) => !v)}
            disabled={shortlistedProgrammes.length === 0}
            className="ds-control inline-flex items-center gap-2 border border-[var(--text-primary)] bg-[var(--bg-surface)] px-4 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--text-primary)] hover:text-[var(--text-inverse)] disabled:opacity-40 whitespace-nowrap"
          >
            <Columns2 className="h-4 w-4" aria-hidden="true" />
            <span>
              {t.compare} ({shortlistedProgrammes.length})
            </span>
          </button>
        </div>
      </div>

      {/* Gemini Semantic Matcher Bar */}
      <div className="mt-6 border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex-1">
            <label htmlFor="semantic-programme-input" className="block text-xs font-medium text-[var(--text-primary)]">
              {lang === 'ms'
                ? 'Padanan Semantik Kerjaya & Minat'
                : 'Smart Career & Interest Match'}
            </label>
            <input
              id="semantic-programme-input"
              type="text"
              value={semanticQuery}
              onChange={(e) => setSemanticQuery(e.target.value)}
              placeholder={
                lang === 'ms'
                  ? 'Contoh: Saya minat seni bina hijau, hospitaliti dapur atau keselamatan siber...'
                  : 'e.g., I want to work in hospital compounding labs or design sustainable buildings...'
              }
              className="ds-control mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-page)] px-3 text-sm text-[var(--text-primary)] placeholder-[var(--text-secondary)]"
            />
          </div>
          <div className="flex items-center gap-2 sm:self-end">
            <button
              type="button"
              onClick={runSemanticSearch}
              disabled={semanticLoading || semanticQuery.trim().length < 3}
              className="ds-control inline-flex items-center gap-2 bg-[var(--accent-solid)] px-4 text-xs font-medium text-[var(--accent-contrast)] hover:bg-[var(--accent-solid-hover)] disabled:opacity-45 whitespace-nowrap"
            >
              {semanticLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{lang === 'ms' ? 'Susun Mengikut Padanan' : 'Rank 62 Programmes'}</span>
            </button>
            {semanticScores && (
              <button
                type="button"
                onClick={() => {
                  setSemanticScores(null);
                  setSemanticQuery('');
                }}
                className="ds-control inline-flex items-center border border-[var(--border-strong)] px-3 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                Reset
              </button>
            )}
          </div>
        </div>
        {semanticError && <p className="mt-2 text-xs text-[var(--danger-fg)]">{semanticError}</p>}
      </div>

      {/* Side-by-Side Comparison Matrix */}
      {compareOpen && shortlistedProgrammes.length > 0 && (
        <div className="mt-6 border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
            <h2 className="font-serif text-xl text-[var(--text-primary)]">
              {lang === 'ms' ? 'Perbandingan Program Pilihan' : 'Side-by-Side Programme Comparison'}
            </h2>
            <button
              type="button"
              onClick={() => setCompareOpen(false)}
              aria-label="Close comparison table"
              className="inline-flex min-h-[var(--control-h)] min-w-[var(--control-h)] items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <div className="mt-4">
            <ul className="space-y-3 md:hidden">
              {shortlistedProgrammes.slice(0, 4).map((p) => (
                <li key={p.slug} className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs">
                  <p className="font-serif text-base text-[var(--text-primary)]">{p.title}</p>
                  <dl className="mt-2 space-y-1.5">
                    <div className="flex justify-between gap-2">
                      <dt className="text-[var(--text-secondary)]">Level &amp; Duration</dt>
                      <dd className="text-right text-[var(--text-primary)]">{p.level} · {p.duration}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[var(--text-secondary)]">Malaysian Fee / yr</dt>
                      <dd className="text-right font-mono tabular-nums text-[var(--text-primary)]">{formatCurrencyMYR(p.feeMyrPerYear, lang)}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[var(--text-secondary)]">International Fee / yr</dt>
                      <dd className="text-right font-mono tabular-nums text-[var(--text-primary)]">{formatCurrencyUSD(p.feeUsdPerYear, lang)}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[var(--text-secondary)]">MQA Reference</dt>
                      <dd className="text-right font-mono text-[var(--text-primary)]">{p.mqaCode ?? t.tbc}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[var(--text-secondary)]">English Requirement</dt>
                      <dd className="text-right text-[var(--text-primary)]">{p.englishRequirement}</dd>
                    </div>
                  </dl>
                  <button
                    type="button"
                    onClick={() => onStartApply(p.slug)}
                    className="ds-control mt-2 w-full bg-[var(--accent-solid)] px-3 text-xs font-medium text-[var(--accent-contrast)]"
                  >
                    {t.applyNow}
                  </button>
                </li>
              ))}
            </ul>
            <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[600px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
                  <th className="ds-cell font-medium">Attribute</th>
                  {shortlistedProgrammes.slice(0, 4).map((p) => (
                    <th key={p.slug} className="ds-cell font-semibold text-[var(--text-primary)]">
                      {p.title}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                <tr className="ds-row">
                  <td className="ds-cell text-[var(--text-secondary)]">Level &amp; Duration</td>
                  {shortlistedProgrammes.slice(0, 4).map((p) => (
                    <td key={p.slug} className="ds-cell text-[var(--text-primary)]">{p.level} · {p.duration}</td>
                  ))}
                </tr>
                <tr className="ds-row">
                  <td className="ds-cell text-[var(--text-secondary)]">Malaysian Fee / yr</td>
                  {shortlistedProgrammes.slice(0, 4).map((p) => (
                    <td key={p.slug} className="ds-cell font-mono tabular-nums text-[var(--text-primary)]">
                      {formatCurrencyMYR(p.feeMyrPerYear, lang)}
                    </td>
                  ))}
                </tr>
                <tr className="ds-row">
                  <td className="ds-cell text-[var(--text-secondary)]">International Fee / yr</td>
                  {shortlistedProgrammes.slice(0, 4).map((p) => (
                    <td key={p.slug} className="ds-cell font-mono tabular-nums text-[var(--text-primary)]">
                      {formatCurrencyUSD(p.feeUsdPerYear, lang)}
                    </td>
                  ))}
                </tr>
                <tr className="ds-row">
                  <td className="ds-cell text-[var(--text-secondary)]">MQA Reference</td>
                  {shortlistedProgrammes.slice(0, 4).map((p) => (
                    <td key={p.slug} className="ds-cell font-mono text-[var(--text-primary)]">
                      {p.mqaCode ?? t.tbc}
                    </td>
                  ))}
                </tr>
                <tr className="ds-row">
                  <td className="ds-cell text-[var(--text-secondary)]">English Requirement</td>
                  {shortlistedProgrammes.slice(0, 4).map((p) => (
                    <td key={p.slug} className="ds-cell text-[var(--text-primary)]">{p.englishRequirement}</td>
                  ))}
                </tr>
                <tr className="ds-row">
                  <td className="ds-cell text-[var(--text-secondary)]">Action</td>
                  {shortlistedProgrammes.slice(0, 4).map((p) => (
                    <td key={p.slug} className="ds-cell">
                      <button
                        type="button"
                        onClick={() => onStartApply(p.slug)}
                        className="ds-control inline-flex items-center bg-[var(--accent-solid)] px-3 text-xs font-medium text-[var(--accent-contrast)] hover:bg-[var(--accent-solid-hover)]"
                      >
                        {t.applyNow}
                      </button>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
            </div>
          </div>
        </div>
      )}

      {/* MOBILE COMPOSED FILTER CONTROL (<md) vs DESKTOP FILTER BAR (md+) */}
      <div className="mt-6 flex items-center justify-between gap-3 md:hidden">
        <button
          type="button"
          onClick={() => setMobileFiltersOpen((v) => !v)}
          aria-expanded={mobileFiltersOpen}
          className="ds-control inline-flex flex-1 items-center justify-center gap-2 border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-sm font-medium text-[var(--text-primary)]"
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          <span>
            {lang === 'ms' ? 'Tapis Program' : 'Filter Programmes'}
            {activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
          </span>
        </button>
        <span className="font-mono text-xs tabular-nums text-[var(--text-secondary)] whitespace-nowrap">
          {filtered.length} / 62
        </span>
      </div>

      {/* Filter Panel (Always visible on desktop, expandable on mobile) */}
      <div
        className={`mt-4 grid grid-cols-1 gap-[var(--stack-gap)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 md:grid-cols-12 ${
          mobileFiltersOpen ? 'block' : 'hidden md:grid'
        }`}
      >
        <div className="md:col-span-4">
          <label htmlFor="prog-search" className="block text-xs font-medium text-[var(--text-secondary)]">
            {lang === 'ms' ? 'Kata kunci' : 'Keyword'}
          </label>
          <input
            id="prog-search"
            type="text"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder={lang === 'ms' ? 'Farmasi, Seni Bina, MBA...' : 'Pharmacy, Architecture, MBA...'}
            className="ds-control mt-1 w-full border border-[var(--border-strong)] bg-[var(--bg-page)] px-3 text-sm text-[var(--text-primary)] placeholder-[var(--text-secondary)]"
          />
        </div>

        <div className="md:col-span-3">
          <label htmlFor="prog-school" className="block text-xs font-medium text-[var(--text-secondary)]">
            {lang === 'ms' ? 'Sekolah' : 'School'}
          </label>
          <select
            id="prog-school"
            value={schoolFilter}
            onChange={(e) => setSchoolFilter(e.target.value)}
            className="ds-control mt-1 w-full border border-[var(--border-strong)] bg-[var(--bg-page)] px-3 text-sm text-[var(--text-primary)]"
          >
            <option value="all">{lang === 'ms' ? 'Semua 8 sekolah' : 'All 8 schools'}</option>
            {SCHOOLS.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.shortName}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label htmlFor="prog-level" className="block text-xs font-medium text-[var(--text-secondary)]">
            {lang === 'ms' ? 'Tahap' : 'Level'}
          </label>
          <select
            id="prog-level"
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            className="ds-control mt-1 w-full border border-[var(--border-strong)] bg-[var(--bg-page)] px-3 text-sm text-[var(--text-primary)]"
          >
            <option value="all">{lang === 'ms' ? 'Semua tahap' : 'All levels'}</option>
            {LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3 flex items-end gap-2">
          <div className="flex-1">
            <label htmlFor="prog-mode" className="block text-xs font-medium text-[var(--text-secondary)]">
              {lang === 'ms' ? 'Mod' : 'Study Mode'}
            </label>
            <select
              id="prog-mode"
              value={modeFilter}
              onChange={(e) => setModeFilter(e.target.value)}
              className="ds-control mt-1 w-full border border-[var(--border-strong)] bg-[var(--bg-page)] px-3 text-sm text-[var(--text-primary)]"
            >
              <option value="all">{lang === 'ms' ? 'Semua mod' : 'All modes'}</option>
              {MODES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={resetFilters}
              className="ds-control border border-[var(--border-strong)] px-3 text-xs text-[var(--accent)] hover:bg-[var(--accent-tint)] whitespace-nowrap"
            >
              {t.clearFilters}
            </button>
          )}
        </div>
      </div>

      {/* Results Count Bar */}
      <div className="mt-6 flex items-center justify-between border-b border-[var(--border-strong)] pb-2 text-xs text-[var(--text-secondary)]">
        <span className="font-mono tabular-nums">
          Showing {pager.from}–{pager.to} of {filtered.length} programmes
        </span>
        <span className="hidden sm:inline">
          Intakes: January · May · September · Deposit RM 3,000
        </span>
      </div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] py-14 text-center">
          <p className="font-serif text-xl text-[var(--text-primary)]">
            {lang === 'ms' ? 'Tiada program sepadan dengan penapis anda.' : 'No programmes match your current filters.'}
          </p>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            {lang === 'ms' ? 'Kosongkan penapis untuk melihat kesemua 62 program.' : 'Reset your filters to view all 62 programmes across ALFA’s eight schools.'}
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="ds-control mt-5 inline-flex items-center bg-[var(--accent-solid)] px-5 text-xs font-medium text-[var(--accent-contrast)] hover:bg-[var(--accent-solid-hover)]"
          >
            {t.clearFilters}
          </button>
        </div>
      ) : (
        /* Single scannable rows on mobile, structured tabular rows on desktop */
        <div id="programmes-results" className="divide-y divide-[var(--border-subtle)] bg-[var(--bg-surface)] border-b border-[var(--border-subtle)]">
          {pager.items.map((p) => {
            const school = STATIC_SCHOOLS.find((s) => s.slug === p.schoolSlug);
            const saved = shortlist.includes(p.slug);
            const semanticScore = semanticScores?.[p.slug];
            return (
              <div
                key={p.slug}
                className="ds-row ds-cell flex flex-col gap-3 hover:bg-[var(--bg-page)] transition-colors sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--text-secondary)]">
                    <span className="font-medium text-[var(--text-primary)]">{p.level}</span>
                    <span aria-hidden="true">·</span>
                    <span>{school?.shortName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{p.duration}</span>
                    <span aria-hidden="true" className="hidden md:inline">·</span>
                    <span className="hidden md:inline">{p.modes.join(' / ')}</span>
                    {semanticScore !== undefined && semanticScore > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono text-[var(--accent)] tabular-nums">
                          {Math.round(semanticScore * 100)}% semantic match
                        </span>
                      </>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectProgramme(p.slug)}
                    className="mt-1 text-left text-base font-semibold text-[var(--text-primary)] hover:text-[var(--accent)]"
                  >
                    {p.title}
                  </button>
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)] font-mono">
                    MQA Ref: {p.mqaCode ?? t.tbc}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="font-mono text-xs tabular-nums sm:text-right">
                    <p className="font-medium text-[var(--text-primary)]">
                      {formatCurrencyMYR(p.feeMyrPerYear, lang)}
                      {p.feeMyrPerYear ? ' / yr' : ''}
                    </p>
                    <p className="text-[var(--text-secondary)]">
                      Intl: {formatCurrencyUSD(p.feeUsdPerYear, lang)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleShortlist(p.slug)}
                      aria-label={saved ? `Remove ${p.title} from shortlist` : `Save ${p.title} to shortlist`}
                      className={`ds-control inline-flex min-w-[var(--control-h)] items-center justify-center border ${
                        saved
                          ? 'border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--accent)]'
                          : 'border-[var(--border-strong)] text-[var(--text-secondary)] hover:border-[var(--text-primary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectProgramme(p.slug)}
                      className="ds-control inline-flex items-center gap-1 border border-[var(--text-primary)] px-3.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--text-primary)] hover:text-[var(--text-inverse)] whitespace-nowrap"
                    >
                      <span>{lang === 'ms' ? 'Lihat' : 'View'}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {filtered.length > 0 && (
        <ListToolbar
          lang={lang}
          scrollTargetId="programmes-results"
          from={pager.from}
          to={pager.to}
          total={pager.total}
          page={pager.page}
          totalPages={pager.totalPages}
          pageSize={pager.pageSize}
          onPageSizeChange={pager.setPageSize}
          onPrev={pager.prev}
          onNext={pager.next}
        />
      )}
    </div>
  );
}

interface ProgrammeDetailProps {
  programme: Programme;
  lang: Language;
  isShortlisted: boolean;
  onToggleShortlist: (slug: string) => void;
  onBack: () => void;
  onSelectSchool: (slug: string) => void;
  onStartApply: (programmeSlug: string) => void;
}

export function ProgrammeDetail({
  programme,
  lang,
  isShortlisted,
  onToggleShortlist,
  onBack,
  onSelectSchool,
  onStartApply,
}: ProgrammeDetailProps) {
  const t = COPY[lang];
  const school = STATIC_SCHOOLS.find((s) => s.slug === programme.schoolSlug);
  const [feeTab, setFeeTab] = useState<'my' | 'intl'>('my');

  return (
    <div className="relative mx-auto max-w-[1280px] px-4 py-[var(--section-gap)] pb-24 sm:px-6 lg:px-8 lg:pb-16">
      <HeaderFigure desktop="drawer" mobile="stack" />
      <button
        type="button"
        onClick={onBack}
        className="ds-control inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>{lang === 'ms' ? 'Kembali ke 62 Program' : 'Back to all 62 programmes'}</span>
      </button>

      {/* Top Split: Data-First Above-the-Fold Fact Ledger + School-Specific Photo */}
      <div className="mt-4 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-between border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
              <span className="font-medium text-[var(--accent)]">{programme.level}</span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => school && onSelectSchool(school.slug)}
                className="underline hover:text-[var(--text-primary)]"
              >
                {school?.name}
              </button>
            </div>
            <h1 className="mt-2 font-serif text-3xl font-normal text-[var(--text-primary)] sm:text-4xl">
              {programme.title}
            </h1>

            {/* Mobile/Desktop Fee Switcher Tab */}
            <div className="mt-5 flex items-center gap-1 bg-[var(--bg-surface-alt)] p-1 w-fit border border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => setFeeTab('my')}
                className={`ds-control px-3 text-xs font-medium transition-colors whitespace-nowrap ${
                  feeTab === 'my'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Malaysian (RM)
              </button>
              <button
                type="button"
                onClick={() => setFeeTab('intl')}
                className={`ds-control px-3 text-xs font-medium transition-colors whitespace-nowrap ${
                  feeTab === 'intl'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                International (USD)
              </button>
            </div>

            {/* Structured Institutional Fact Ledger (Reads as data, not prose) */}
            <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-[var(--stack-gap)] border-t border-[var(--border-subtle)] pt-5 text-sm">
              <div>
                <dt className="text-xs text-[var(--text-secondary)]">
                  {feeTab === 'my' ? 'Estimated Annual Tuition (MY)' : 'Estimated Annual Tuition (Intl)'}
                </dt>
                <dd className="mt-0.5 font-mono text-base font-medium tabular-nums text-[var(--text-primary)]">
                  {feeTab === 'my'
                    ? formatCurrencyMYR(programme.feeMyrPerYear, lang)
                    : formatCurrencyUSD(programme.feeUsdPerYear, lang)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--text-secondary)]">Registration Deposit (Billplz)</dt>
                <dd className="mt-0.5 font-mono text-base font-medium tabular-nums text-[var(--text-primary)]">
                  {formatCurrencyMYR(programme.depositMyr, lang)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--text-secondary)]">Duration</dt>
                <dd className="mt-0.5 font-medium text-[var(--text-primary)]">{programme.duration}</dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--text-secondary)]">MQA Accreditation Code</dt>
                <dd className="mt-0.5 font-mono text-xs text-[var(--accent)]">
                  {programme.mqaCode ?? t.tbc}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--text-secondary)]">Intakes</dt>
                <dd className="mt-0.5 text-[var(--text-primary)]">{programme.intakes.join(' · ')}</dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--text-secondary)]">Study Modes</dt>
                <dd className="mt-0.5 text-[var(--text-primary)]">{programme.modes.join(' · ')}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs text-[var(--text-secondary)]">English Proficiency Requirement</dt>
                <dd className="mt-0.5 text-[var(--text-primary)]">{programme.englishRequirement}</dd>
              </div>
            </dl>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[var(--border-subtle)] pt-5">
            <button
              type="button"
              onClick={() => onStartApply(programme.slug)}
              className="ds-control inline-flex flex-1 items-center justify-center gap-2 bg-[var(--accent-solid)] px-5 text-sm font-medium text-[var(--accent-contrast)] hover:bg-[var(--accent-solid-hover)] whitespace-nowrap"
            >
              <span>{t.applyNow}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onToggleShortlist(programme.slug)}
              className={`ds-control inline-flex items-center gap-2 border px-4 text-xs font-medium whitespace-nowrap ${
                isShortlisted
                  ? 'border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--accent)]'
                  : 'border-[var(--text-primary)] text-[var(--text-primary)] hover:bg-[var(--text-primary)] hover:text-[var(--text-inverse)]'
              }`}
            >
              {isShortlisted ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
              <span>{isShortlisted ? 'Shortlisted' : t.shortlist}</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 flex flex-col">
          <EditorialPhoto
            src={programme.photoSlot}
            alt={`${programme.title} learning environment at ALFA University College`}
            caption={programme.photoCaption}
            placeholderBrief={programme.photoPlaceholder}
            ratio="16:9"
            priority
          />
          <div className="mt-4 border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-4 text-xs text-[var(--text-secondary)] leading-relaxed">
            <strong className="font-medium text-[var(--text-primary)]">Accreditation &amp; Fee Transparency:</strong>{' '}
            {t.billplzNotice} Any MQA reference or postgraduate fee schedule marked{' '}
            <span className="font-mono text-[var(--accent)]">{t.tbc}</span> is verified directly by the
            Office of the Registrar upon formal offer issuance.
          </div>
        </div>
      </div>

      {/* Entry Requirements, Modules by Semester, Career Outcomes */}
      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-3">
        <section className="border-t border-[var(--border-strong)] pt-5">
          <h2 className="font-serif text-xl text-[var(--text-primary)]">01. Entry Routes</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-[var(--text-primary)]">
            {programme.entryRoutes.map((route) => (
              <li key={route} className="border-b border-[var(--border-subtle)] pb-2.5 leading-relaxed">
                {route}
              </li>
            ))}
          </ul>
        </section>

        <section className="border-t border-[var(--border-strong)] pt-5">
          <h2 className="font-serif text-xl text-[var(--text-primary)]">02. Modules by Stage</h2>
          <div className="mt-4 space-y-4">
            {programme.semesters.map((sem) => (
              <div key={sem.semester} className="border-b border-[var(--border-subtle)] pb-3">
                <p className="text-xs font-medium text-[var(--accent)]">{sem.semester}</p>
                <ul className="mt-1.5 space-y-1 text-sm text-[var(--text-primary)]">
                  {sem.modules.map((mod) => (
                    <li key={mod}>{mod}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className="border-t border-[var(--border-strong)] pt-5">
          <h2 className="font-serif text-xl text-[var(--text-primary)]">03. Career Outcomes &amp; Facilities</h2>
          <ul className="mt-4 space-y-2 text-sm text-[var(--text-primary)]">
            {programme.careers.map((career) => (
              <li key={career} className="border-b border-[var(--border-subtle)] pb-2">
                {career}
              </li>
            ))}
          </ul>
          {school && (
            <div className="mt-5">
              <p className="text-xs font-medium text-[var(--text-secondary)]">Specialist Facilities</p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                {school.facilities.join(' · ')}
              </p>
            </div>
          )}
        </section>
      </div>

      {/* Documentary Detail Band */}
      <div className="mt-10">
        <EditorialPhoto
          alt="Hands, instruments, studio materials and academic notes at USJ 1 campus"
          caption={`Studio and practical detail — ${school?.shortName ?? 'ALFA University College'}, USJ 1 campus.`}
          placeholderBrief={`Close-up documentary study of tools, studio materials, and student workbooks for ${programme.title}, available natural window light`}
          ratio="band"
        />
      </div>

      {/* Mobile Sticky Apply Bar (Strictly <= 15% viewport height: 64px) */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex h-16 items-center justify-between gap-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 lg:hidden">
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-[var(--text-primary)]">{programme.title}</p>
          <p className="font-mono text-xs tabular-nums text-[var(--text-secondary)]">
            {formatCurrencyMYR(programme.feeMyrPerYear, lang)}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onStartApply(programme.slug)}
          className="ds-control inline-flex items-center bg-[var(--accent-solid)] px-4 text-xs font-medium text-[var(--accent-contrast)] hover:bg-[var(--accent-solid-hover)] whitespace-nowrap shrink-0"
        >
          {t.applyNow}
        </button>
      </div>
    </div>
  );
}
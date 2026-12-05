import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, Sparkles, X, ArrowRight, Loader2 } from 'lucide-react';
import { PROGRAMMES, SCHOOLS } from '../data/catalog';
import { NEWS_ARTICLES } from '../data/newsArchive';
import { ALL_SCREENS_134, ROLES, type RoleId } from '../data/platformData';
import type { Language } from '../data/i18n';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
  onSelectProgramme: (slug: string) => void;
  onSelectSchool: (slug: string) => void;
  onSelectArticle: (slug: string) => void;
  onSelectPortalScreen: (role: RoleId, screenId: string) => void;
}

export function CommandPalette({
  open,
  onClose,
  lang,
  onSelectProgramme,
  onSelectSchool,
  onSelectArticle,
  onSelectPortalScreen,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [semanticMatches, setSemanticMatches] = useState<Array<{ slug: string; score: number }>>([]);
  const [semanticLoading, setSemanticLoading] = useState(false);
  const [semanticError, setSemanticError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 30);
    } else {
      setQuery('');
      setSemanticMatches([]);
      setSemanticError(null);
    }
  }, [open]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return {
        programmes: PROGRAMMES.filter((p) => p.featured).slice(0, 5),
        schools: SCHOOLS.slice(0, 4),
        screens: ALL_SCREENS_134.filter((s) => ['A05', 'S01', 'L04', 'O01', 'R01', 'F04'].includes(s.id)),
        news: NEWS_ARTICLES.slice(0, 3),
      };
    }
    return {
      programmes: PROGRAMMES.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.level.toLowerCase().includes(q) ||
          p.careers.some((c) => c.toLowerCase().includes(q))
      ).slice(0, 6),
      schools: SCHOOLS.filter((s) => s.name.toLowerCase().includes(q) || s.summary.toLowerCase().includes(q)).slice(0, 4),
      screens: ALL_SCREENS_134.filter(
        (s) =>
          s.id.toLowerCase().includes(q) ||
          s.title.toLowerCase().includes(q) ||
          s.purpose.toLowerCase().includes(q)
      ).slice(0, 6),
      news: NEWS_ARTICLES.filter((n) => n.title.toLowerCase().includes(q)).slice(0, 3),
    };
  }, [query]);

  const runSemanticMatch = async () => {
    const q = query.trim();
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
      if (!res.ok) throw new Error(data.error || 'Semantic search unavailable');
      setSemanticMatches(data.matches ?? []);
    } catch (err) {
      setSemanticError(err instanceof Error ? err.message : 'Semantic matching error.');
    } finally {
      setSemanticLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 sm:pt-20"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'ms' ? 'Carian global AUC One' : 'AUC One Global Command Palette'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl overflow-hidden border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-xl">
        <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] px-4 py-3">
          <Search className="h-4 w-4 text-[var(--text-secondary)] shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && query.trim().length >= 3 && filtered.programmes.length === 0) {
                runSemanticMatch();
              }
            }}
            placeholder={
              lang === 'ms'
                ? 'Cari 62 program, 8 sekolah, 134 skrin portal atau tanya minat kerjaya...'
                : 'Search 62 programmes, 8 schools, 134 portal screens, or describe a career interest...'
            }
            className="ds-control w-full bg-transparent text-sm text-[var(--text-primary)] placeholder-[var(--text-secondary)] focus:outline-none"
          />
          <button
            type="button"
            onClick={runSemanticMatch}
            disabled={semanticLoading || query.trim().length < 3}
            className="ds-control inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 border border-[var(--border-strong)] px-3 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:opacity-40"
          >
            {semanticLoading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
            )}
            <span>{lang === 'ms' ? 'Padanan Semantik' : 'Semantic Match'}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="inline-flex min-h-[var(--control-h)] min-w-[var(--control-h)] items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] shrink-0"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-[70vh] overflow-y-auto divide-y divide-[var(--border-subtle)]">
          {semanticError && (
            <div className="bg-[var(--danger-bg)] px-4 py-3 text-xs text-[var(--danger-fg)]">
              {semanticError}
            </div>
          )}

          {semanticMatches.length > 0 && (
            <div className="p-4 bg-[var(--bg-page)]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-[var(--accent)]">
                  {lang === 'ms' ? 'Padanan Semantik Teratas' : 'Top Semantic Programme Matches'}
                </span>
                <button
                  type="button"
                  onClick={() => setSemanticMatches([])}
                  className="text-xs text-[var(--text-secondary)] underline"
                >
                  Clear
                </button>
              </div>
              <div className="divide-y divide-[var(--border-subtle)]">
                {semanticMatches.slice(0, 5).map((m) => {
                  const prog = PROGRAMMES.find((p) => p.slug === m.slug);
                  if (!prog) return null;
                  return (
                    <button
                      key={m.slug}
                      type="button"
                      onClick={() => {
                        onSelectProgramme(prog.slug);
                        onClose();
                      }}
                      className="ds-row ds-cell flex w-full items-center justify-between gap-4 text-left hover:bg-[var(--bg-surface)] transition-colors"
                    >
                      <div>
                        <p className="text-sm font-medium text-[var(--text-primary)]">{prog.title}</p>
                        <p className="text-xs text-[var(--text-secondary)]">
                          {prog.level} · {prog.duration}
                        </p>
                      </div>
                      <span className="font-mono text-xs tabular-nums text-[var(--accent)] shrink-0">
                        {Math.round(m.score * 100)}% match
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {filtered.programmes.length > 0 && (
            <div className="p-4">
              <p className="mb-2 text-xs font-medium text-[var(--text-secondary)]">
                {lang === 'ms' ? 'Program (62 jumlah)' : 'Programmes (62 total)'}
              </p>
              <div className="space-y-1">
                {filtered.programmes.map((p) => (
                  <button
                    key={p.slug}
                    type="button"
                    onClick={() => {
                      onSelectProgramme(p.slug);
                      onClose();
                    }}
                    className="ds-row ds-cell flex w-full items-center justify-between gap-3 text-left hover:bg-[var(--bg-surface-alt)]"
                  >
                    <span className="text-sm font-medium text-[var(--text-primary)]">{p.title}</span>
                    <span className="text-xs text-[var(--text-secondary)] whitespace-nowrap shrink-0">
                      {p.level} · {p.duration.split(' ')[0]} {p.duration.split(' ')[1]}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {filtered.screens.length > 0 && (
            <div className="p-4">
              <p className="mb-2 text-xs font-medium text-[var(--text-secondary)]">
                {lang === 'ms' ? 'Skrin Platform AUC One (134 skrin)' : 'AUC One Platform Screens (134 screens)'}
              </p>
              <div className="space-y-1">
                {filtered.screens.map((s) => {
                  const targetRole: RoleId = s.role === 'shared' ? 'student' : s.role;
                  const roleName = ROLES.find((r) => r.id === targetRole)?.label ?? 'Shared';
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        onSelectPortalScreen(targetRole, s.id);
                        onClose();
                      }}
                      className="ds-row ds-cell flex w-full items-center justify-between gap-3 text-left hover:bg-[var(--bg-surface-alt)]"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="font-mono text-xs text-[var(--accent)] shrink-0">{s.id}</span>
                        <span className="text-sm text-[var(--text-primary)] truncate">{s.title}</span>
                      </div>
                      <span className="text-xs text-[var(--text-secondary)] whitespace-nowrap shrink-0 flex items-center gap-1">
                        {roleName} <ArrowRight className="h-3 w-3" aria-hidden="true" />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {filtered.schools.length > 0 && (
            <div className="p-4">
              <p className="mb-2 text-xs font-medium text-[var(--text-secondary)]">
                {lang === 'ms' ? 'Sekolah (8 sekolah)' : 'Schools (8 schools)'}
              </p>
              <div className="space-y-1">
                {filtered.schools.map((sc) => (
                  <button
                    key={sc.slug}
                    type="button"
                    onClick={() => {
                      onSelectSchool(sc.slug);
                      onClose();
                    }}
                    className="ds-row ds-cell flex w-full items-center justify-between text-left hover:bg-[var(--bg-surface-alt)]"
                  >
                    <span className="text-sm text-[var(--text-primary)]">{lang === 'ms' ? sc.nameMs : sc.name}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[var(--text-secondary)]" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {filtered.news.length > 0 && (
            <div className="p-4">
              <p className="mb-2 text-xs font-medium text-[var(--text-secondary)]">
                {lang === 'ms'
                  ? `Berita & Arkib (${NEWS_ARTICLES.length} artikel)`
                  : `News & Archive (${NEWS_ARTICLES.length} articles)`}
              </p>
              <div className="space-y-1">
                {filtered.news.map((n) => (
                  <button
                    key={n.slug}
                    type="button"
                    onClick={() => {
                      onSelectArticle(n.slug);
                      onClose();
                    }}
                    className="ds-row ds-cell flex w-full items-center justify-between gap-3 text-left hover:bg-[var(--bg-surface-alt)]"
                  >
                    <span className="text-sm text-[var(--text-primary)] truncate">{n.title}</span>
                    <span className="font-mono text-xs text-[var(--text-secondary)] shrink-0">{n.date}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {filtered.programmes.length === 0 &&
            filtered.schools.length === 0 &&
            filtered.screens.length === 0 &&
            filtered.news.length === 0 && (
              <div className="p-8 text-center">
                <p className="text-sm font-medium text-[var(--text-primary)]">
                  {lang === 'ms' ? 'Tiada padanan tepat ditemui.' : 'No exact keyword matches found.'}
                </p>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  {lang === 'ms'
                    ? 'Cuba klik "Padanan Semantik" di atas untuk carian berasaskan maksud.'
                    : 'Click "Semantic Match" above to match your career goal across all 62 programmes.'}
                </p>
              </div>
            )}
        </div>
      </div>
    </div>
  );
}

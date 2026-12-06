import { useMemo, useState } from 'react';
import { Globe } from 'lucide-react';
import { LEGACY_URL_MAP } from '../data/legacyMap';
import { HeaderFigure } from './HeaderFigure';
import { ListToolbar, useListPager } from './ListLimit';

interface LegacyUrlMapViewProps {
  onNavigatePage: (page: string, slug?: string, tab?: string) => void;
}

export function LegacyUrlMapView({ onNavigatePage }: LegacyUrlMapViewProps) {
  const [filter, setFilter] = useState<'All' | '200 Page' | '301 Redirect' | '410 Gone'>('All');
  const [q, setQ] = useState('');

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return LEGACY_URL_MAP.filter((m) => {
      if (filter !== 'All' && m.action !== filter) return false;
      if (!query) return true;
      return (
        m.legacyPath.toLowerCase().includes(query) ||
        m.canonicalPath.toLowerCase().includes(query) ||
        m.area.toLowerCase().includes(query) ||
        m.note.toLowerCase().includes(query)
      );
    });
  }, [filter, q]);

  const pager = useListPager(filtered, [filter, q]);
  const [hiddenColumns, setHiddenColumns] = useState<string[]>([]);
  const legacyColumns = [
    { id: 'index', label: '#' },
    { id: 'legacy', label: 'Legacy URL' },
    { id: 'action', label: 'HTTP Action' },
    { id: 'area', label: 'Area' },
    { id: 'note', label: 'Migration Note' },
  ];
  const columnVisible = (id: string) => !hiddenColumns.includes(id);
  const toggleColumn = (id: string) =>
    setHiddenColumns((current) =>
      current.includes(id) ? current.filter((value) => value !== id) : [...current, id]
    );

  const count200 = LEGACY_URL_MAP.filter((m) => m.action === '200 Page').length;
  const count301 = LEGACY_URL_MAP.filter((m) => m.action === '301 Redirect').length;
  const count410 = LEGACY_URL_MAP.filter((m) => m.action === '410 Gone').length;

  return (
    <div className="ds-section mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
      <header className="relative border-b border-[var(--border-subtle)] pb-8">
        <HeaderFigure desktop="patch" mobile="patch" />
        <p className="text-xs font-medium uppercase tracking-[0.12em] text-[var(--accent)]">
          Zero-Loss Migration Audit · alfa.edu.my -&gt; AUC One
        </p>
        <h1 className="mt-2 font-serif text-3xl font-normal text-[var(--text-primary)] sm:text-5xl">
          Complete {LEGACY_URL_MAP.length} Legacy URL Map
        </h1>
        <p className="mt-3 text-sm text-[var(--text-secondary)]">
          Every URL from the legacy WordPress site is explicitly mapped:{' '}
          <strong className="tabular-nums text-[var(--text-primary)]">{count200} canonical 200 pages</strong>,{' '}
          <strong className="tabular-nums text-[var(--text-primary)]">{count301} server-side 301 redirects</strong>, and{' '}
          <strong className="tabular-nums text-[var(--text-primary)]">{count410} retired 410 Gone URLs</strong>. Nothing is left unmapped.
        </p>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <input
            type="search"
            aria-label="Filter legacy paths"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Filter legacy paths (e.g. /programme/, /apply-now, /news/)..."
            className="min-h-[var(--control-h)] w-full max-w-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm"
          />
          <div className="flex flex-wrap gap-2">
            {(['All', '200 Page', '301 Redirect', '410 Gone'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`min-h-[var(--control-h)] border px-[var(--cell-px)] text-xs font-medium ${
                  filter === f
                    ? 'border-[var(--accent-solid)] bg-[var(--accent-solid)] text-[var(--accent-contrast)]'
                    : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div id="legacy-table" className="mt-6 border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <ul className="divide-y divide-[var(--border-subtle)] md:hidden">
          {pager.items.map((row, i) => (
            <li key={row.legacyPath} className="p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] text-[var(--text-secondary)]">{pager.from + i}</span>
                <span className="font-medium text-[var(--accent)]">{row.action}</span>
              </div>
              <p className="mt-2 break-all font-mono text-[11px] leading-snug text-[var(--text-primary)]">{row.legacyPath}</p>
              <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
                {row.area} · {row.note}
              </p>
            </li>
          ))}
        </ul>
        <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[680px] border-collapse text-left text-xs">
          <thead>
            <tr className="ds-row border-b border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] uppercase tracking-wider text-[var(--text-secondary)]">
              {columnVisible('index') && <th className="ds-cell font-medium">#</th>}
              {columnVisible('legacy') && <th className="ds-cell font-medium">Legacy URL</th>}
              {columnVisible('action') && <th className="ds-cell font-medium">HTTP Action</th>}
              {columnVisible('area') && <th className="ds-cell font-medium">Area</th>}
              {columnVisible('note') && <th className="ds-cell font-medium">Migration Note</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {pager.items.map((row, i) => (
              <tr key={row.legacyPath} className="ds-row hover:bg-[var(--bg-surface-alt)]">
                {columnVisible('index') && <td className="ds-cell font-mono tabular-nums text-[var(--text-secondary)]">{pager.from + i}</td>}
                {columnVisible('legacy') && <td className="ds-cell font-mono text-[var(--text-primary)]">{row.legacyPath}</td>}
                {columnVisible('action') && <td className="ds-cell font-medium text-[var(--accent)]">{row.action}</td>}
                {columnVisible('area') && <td className="ds-cell text-[var(--text-secondary)]">{row.area}</td>}
                {columnVisible('note') && <td className="ds-cell text-[var(--text-secondary)]">{row.note}</td>}
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </div>
      <ListToolbar
        scrollTargetId="legacy-table"
        showColumnsOnMobile={false}
        from={pager.from}
        to={pager.to}
        total={pager.total}
        page={pager.page}
        totalPages={pager.totalPages}
        pageSize={pager.pageSize}
        onPageSizeChange={pager.setPageSize}
        onPrev={pager.prev}
        onNext={pager.next}
        columns={legacyColumns.map((column) => ({
          ...column,
          visible: columnVisible(column.id),
          onToggle: () => toggleColumn(column.id),
        }))}
      />
      <div className="mt-6">
        <button
          type="button"
          onClick={() => onNavigatePage('home')}
          className="inline-flex min-h-[var(--control-h)] items-center gap-1.5 text-sm font-medium text-[var(--accent)]"
        >
          <Globe className="h-4 w-4" aria-hidden="true" />
          Return to Public Home
        </button>
      </div>
    </div>
  );
}
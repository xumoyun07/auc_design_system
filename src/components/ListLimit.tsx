import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Columns3 } from 'lucide-react';
import { paginate } from '../utils/pagination';

/** Rows-per-page options for every list/table in the project (D14). */
export const LIST_PAGE_SIZES = [10, 25, 50, 100];
export const DEFAULT_PAGE_SIZE = 10;

export function useListPager<T>(items: T[], resetKeys: unknown[] = [], initialPageSize: number = DEFAULT_PAGE_SIZE) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);

  useEffect(() => {
    setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageSize, ...resetKeys]);

  const slice = paginate(items.length, page, pageSize);

  return {
    items: items.slice(slice.start, slice.start + slice.pageSize),
    page: slice.page,
    pageSize: slice.pageSize,
    total: items.length,
    totalPages: slice.totalPages,
    from: slice.from,
    to: slice.to,
    setPage,
    setPageSize,
    prev: () => setPage((value) => Math.max(1, value - 1)),
    next: () => setPage((value) => Math.min(slice.totalPages, value + 1)),
  };
}

export interface ListColumn {
  id: string;
  label: string;
  visible: boolean;
  onToggle: () => void;
}

function ColumnMenu({
  columns,
  label,
  compact,
}: {
  columns: ListColumn[];
  label: string;
  compact: boolean;
}) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const close = () => {
    setOpen(false);
    buttonRef.current?.focus();
  };

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup={compact ? 'dialog' : 'true'}
        aria-label={label}
        className={
          compact
            ? 'inline-flex h-11 w-11 items-center justify-center border border-[var(--border-strong)] text-[var(--text-primary)]'
            : 'inline-flex items-center gap-1.5 border border-[var(--border-strong)] px-2.5 py-1.5 font-medium text-[var(--text-primary)] hover:border-[var(--text-primary)]'
        }
      >
        <Columns3 className="h-4 w-4" aria-hidden="true" />
        {!compact && label}
      </button>

      {open && compact && (
        <>
          <button
            type="button"
            aria-label={'Close ' + label}
            onClick={close}
            className="fixed inset-0 z-40 bg-black/40"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label={label}
            className="fixed inset-x-0 bottom-0 z-50 max-h-[70vh] overflow-y-auto border-t border-[var(--border-strong)] bg-[var(--bg-surface)] pb-[max(1rem,env(safe-area-inset-bottom))] pt-4"
          >
            <div className="flex items-center justify-between px-4 pb-2">
              <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--text-secondary)]">{label}</span>
              <button
                type="button"
                onClick={close}
                className="min-h-[44px] px-3 text-sm font-medium text-[var(--accent)]"
              >
                Done
              </button>
            </div>
            <div className="px-2">
              {columns.map((column) => (
                <label
                  key={column.id}
                  className="flex min-h-[44px] cursor-pointer items-center gap-3 px-2 text-sm text-[var(--text-primary)]"
                >
                  <input
                    type="checkbox"
                    checked={column.visible}
                    onChange={column.onToggle}
                    className="h-4 w-4 accent-[var(--accent-solid)]"
                  />
                  {column.label}
                </label>
              ))}
            </div>
          </div>
        </>
      )}

      {open && !compact && (
        <div className="absolute right-0 bottom-full z-40 mb-2 w-56 border border-[var(--border-strong)] bg-[var(--bg-surface)] p-2 shadow-sm">
          {columns.map((column) => (
            <label
              key={column.id}
              className="flex min-h-[44px] cursor-pointer items-center gap-2 px-2 text-xs text-[var(--text-primary)] hover:bg-[var(--bg-surface-alt)]"
            >
              <input
                type="checkbox"
                checked={column.visible}
                onChange={column.onToggle}
                className="h-4 w-4 accent-[var(--accent-solid)]"
              />
              {column.label}
            </label>
          ))}
        </div>
      )}
    </div>
  );
}

export function ListToolbar({
  lang = 'en',
  from,
  to,
  total,
  page,
  totalPages,
  pageSize,
  onPageSizeChange,
  onPrev,
  onNext,
  columns,
  scrollTargetId,
  showColumnsOnMobile = true,
  className = '',
}: {
  lang?: 'en' | 'ms';
  from: number;
  to: number;
  total: number;
  totalPages: number;
  page: number;
  pageSize: number;
  onPageSizeChange: (size: number) => void;
  onPrev: () => void;
  onNext: () => void;
  columns?: ListColumn[];
  scrollTargetId?: string;
  /** Card layouts on phones keep fixed fields, so their footer hides Columns below sm. */
  showColumnsOnMobile?: boolean;
  className?: string;
}) {
  const labels =
    lang === 'ms'
      ? { columns: 'Lajur', rows: 'Baris', page: 'Halaman', prev: 'Sebelum', next: 'Seterusnya', of: 'daripada' }
      : { columns: 'Columns', rows: 'Rows', page: 'Page', prev: 'Previous page', next: 'Next page', of: 'of' };

  const lastKey = useRef(page + ':' + pageSize);

  useEffect(() => {
    const key = page + ':' + pageSize;
    if (lastKey.current === key) return;
    lastKey.current = key;
    if (!scrollTargetId || typeof window === 'undefined') return;
    if (!window.matchMedia('(max-width: 639px)').matches) return;
    const target = document.getElementById(scrollTargetId);
    if (!target) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }, [page, pageSize, scrollTargetId]);

  if (total <= pageSize && (!columns || columns.length === 0)) return null;

  const select = (
    <select
      value={pageSize}
      onChange={(event) => onPageSizeChange(Number(event.target.value))}
      aria-label={labels.rows}
      className="h-11 w-[4.5rem] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 font-mono text-xs tabular-nums text-[var(--text-primary)] sm:h-auto sm:w-auto sm:py-1.5"
    >
      {LIST_PAGE_SIZES.map((size) => (
        <option key={size} value={size}>
          {size}
        </option>
      ))}
    </select>
  );

  const navButton = (direction: 'prev' | 'next') => {
    const disabled = direction === 'prev' ? page <= 1 : page >= totalPages;
    const onClick = direction === 'prev' ? onPrev : onNext;
    const Icon = direction === 'prev' ? ChevronLeft : ChevronRight;
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-label={direction === 'prev' ? labels.prev : labels.next}
        className="inline-flex h-11 w-11 items-center justify-center border border-[var(--border-strong)] text-[var(--text-primary)] disabled:border-[var(--border-subtle)] disabled:text-[var(--text-secondary)] sm:h-8 sm:w-8"
      >
        <Icon className="h-4 w-4" aria-hidden="true" />
      </button>
    );
  };

  return (
    <div className={'mt-4 border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-secondary)] ' + className}>
      <p aria-live="polite" className="sr-only">
        {labels.page} {page} {labels.of} {totalPages}, {from}–{to} {labels.of} {total}
      </p>

      {/* Phone: two calm rows */}
      <div className="sm:hidden">
        <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-3 py-2">
          <span className="font-mono text-[11px] tabular-nums">
            {from}–{to} {labels.of} {total}
          </span>
          {showColumnsOnMobile && columns && columns.length > 0 && (
            <ColumnMenu columns={columns} label={labels.columns} compact />
          )}
        </div>
        <div className="flex items-center gap-1.5 px-2 py-1.5">
          {navButton('prev')}
          <span className="flex-1 text-center font-mono text-xs tabular-nums text-[var(--text-primary)]">
            {page} / {totalPages}
          </span>
          {navButton('next')}
          <span className="ml-1 flex items-center gap-1 text-[11px]">
            <span>{labels.rows}</span>
            {select}
          </span>
        </div>
      </div>

      {/* Desktop: one row with labels */}
      <div className="hidden items-center justify-between gap-3 px-3 py-2 sm:flex">
        <div className="flex items-center gap-2">
          {columns && columns.length > 0 && (
            <ColumnMenu columns={columns} label={labels.columns} compact={false} />
          )}
          <span className="font-mono tabular-nums">
            {from}–{to} {labels.of} {total}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-1.5">
            <span>{labels.rows}</span>
            {select}
          </label>
          <span className="font-mono tabular-nums">
            {labels.page} {page} / {totalPages}
          </span>
          {navButton('prev')}
          {navButton('next')}
        </div>
      </div>
    </div>
  );
}

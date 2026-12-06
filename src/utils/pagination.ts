export interface PageSlice {
  page: number;
  pageSize: number;
  totalPages: number;
  from: number;
  to: number;
  start: number;
}

/** Clamps the page into range and returns the visible slice bounds. */
export function paginate(total: number, page: number, pageSize: number): PageSlice {
  const size = Math.max(1, Math.floor(pageSize) || 1);
  const safeTotal = Math.max(0, Math.floor(total) || 0);
  const totalPages = Math.max(1, Math.ceil(safeTotal / size));
  const current = Math.min(Math.max(1, Math.floor(page) || 1), totalPages);
  const start = (current - 1) * size;
  return {
    page: current,
    pageSize: size,
    totalPages,
    start,
    from: safeTotal === 0 ? 0 : start + 1,
    to: Math.min(start + size, safeTotal),
  };
}

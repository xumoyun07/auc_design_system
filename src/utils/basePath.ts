/**
 * Base URL for deployments under a sub-path (GitHub Pages project sites).
 * Vite replaces import.meta.env.BASE_URL at build time; plain Node leaves it undefined.
 */
export const APP_BASE: string =
  (typeof import.meta !== 'undefined' && (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL) || '/';

function normalizedBase(): string {
  return APP_BASE.endsWith('/') ? APP_BASE.slice(0, -1) : APP_BASE;
}

/** Prefixes an internal absolute path with the deployment base. */
export function withBase(path: string): string {
  if (!path.startsWith('/')) return path;
  const base = normalizedBase();
  if (!base) return path;
  if (path === base || path.startsWith(base + '/')) return path;
  return base + path;
}

/** Removes the deployment base from a pathname. */
export function stripBase(pathname: string): string {
  const base = normalizedBase();
  if (!base) return pathname;
  if (pathname === base) return '/';
  if (pathname.startsWith(base + '/')) return pathname.slice(base.length);
  return pathname;
}

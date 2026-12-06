export const LOCALES = ['en', 'ms'] as const;
export type Locale = (typeof LOCALES)[number];

export interface LocaleSplit {
  lang: Locale | null;
  path: string;
}

/** Splits a leading /en or /ms segment off a pathname. */
export function splitLocalePath(pathname: string): LocaleSplit {
  const match = pathname.match(/^\/(en|ms)(?=\/|$)/i);
  if (!match) return { lang: null, path: pathname || '/' };
  const rest = pathname.slice(match[0].length);
  return { lang: match[1].toLowerCase() as Locale, path: rest || '/' };
}

/** Prefers an explicit cookie, then Accept-Language, and falls back to English. */
export function pickLocale(cookieLang?: string | undefined, acceptLanguage?: string | undefined): Locale {
  if (cookieLang === 'ms') return 'ms';
  if (cookieLang === 'en') return 'en';
  const header = (acceptLanguage || '').toLowerCase();
  if (!header) return 'en';
  const first = header.split(',')[0]?.split(';')[0]?.trim() || '';
  return first === 'ms' || first.startsWith('ms-') ? 'ms' : 'en';
}

/** Prefixes a site path with its locale unless it already carries one or is external. */
export function withLocale(pathname: string, lang: Locale): string {
  if (!pathname.startsWith('/')) return pathname;
  if (pathname.startsWith('/en/') || pathname === '/en' || pathname.startsWith('/ms/') || pathname === '/ms') {
    return pathname;
  }
  return pathname === '/' ? '/' + lang : '/' + lang + pathname;
}

/** Removes a locale prefix from an internal URL, keeping its query string. */
export function stripLocaleFromUrl(url: string): string {
  if (!url.startsWith('/')) return url;
  const queryIndex = url.indexOf('?');
  const pathname = queryIndex >= 0 ? url.slice(0, queryIndex) : url;
  const query = queryIndex >= 0 ? url.slice(queryIndex) : '';
  return splitLocalePath(pathname).path + query;
}

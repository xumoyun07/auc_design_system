import { PROGRAMMES, SCHOOLS } from '../data/catalog';
import type { RoleId } from '../data/platformData';

export interface ClientRouteMatch {
  page: string;
  slug?: string;
  tab?: string;
}

const SCHOOL_ALIASES: Record<string, string> = {
  'business-management-technology-accounting': 'business-management-accounting',
  'school-of-business-management-technology-accounting': 'business-management-accounting',
  'hospitality-tourism-management': 'hospitality-tourism',
  'school-of-hospitality-tourism-management': 'hospitality-tourism',
  'school-of-built-environment': 'built-environment',
  'school-of-education-language-general-studies': 'education-language-general-studies',
  'school-of-engineering': 'engineering',
  'school-of-healthcare': 'healthcare',
  'school-of-information-technology': 'information-technology',
  'school-of-visual-communication': 'visual-communication',
};

const STATIC_PATH_MAP: Record<string, ClientRouteMatch> = {
  '/': { page: 'home' },
  '/programmes': { page: 'programmes' },
  '/schools': { page: 'schools' },
  '/news': { page: 'news' },
  '/admissions': { page: 'admissions' },
  '/apply-now': { page: 'admissions' },
  '/admissions/local': { page: 'admissions', tab: 'local' },
  '/malaysian-students': { page: 'admissions', tab: 'local' },
  '/admissions/international': { page: 'admissions', tab: 'international' },
  '/international-students': { page: 'admissions', tab: 'international' },
  '/admissions/english-requirements': { page: 'admissions', tab: 'english' },
  '/admissions/apel': { page: 'admissions', tab: 'apel' },
  '/fees': { page: 'fees' },
  '/fees/scholarships': { page: 'fees', tab: 'scholarships' },
  '/financial-assistance': { page: 'fees', tab: 'scholarships' },
  '/fees/payment': { page: 'fees', tab: 'payment' },
  '/fees/payment-methods': { page: 'fees', tab: 'payment' },
  '/fees/refund-policy': { page: 'fees', tab: 'refund' },
  '/research': { page: 'research' },
  '/advancing-knowledge-through-research-innovation': { page: 'research' },
  '/research/publications': { page: 'research' },
  '/articles-and-journals': { page: 'research' },
  '/research/grants': { page: 'research' },
  '/external-research-grants': { page: 'research' },
  '/research/conferences': { page: 'research' },
  '/conferences': { page: 'research' },
  '/research/supervisors': { page: 'research' },
  '/supervisors': { page: 'research' },
  '/research/events': { page: 'research' },
  '/campus-life': { page: 'campus-life' },
  '/life-at-alfa': { page: 'campus-life' },
  '/study/language-centre': { page: 'language-centre' },
  '/language-centre': { page: 'language-centre' },
  '/pilc-language-center': { page: 'language-centre' },
  '/about': { page: 'about' },
  '/about-alfa': { page: 'about' },
  '/about/leadership': { page: 'about', tab: 'leadership' },
  '/leadership-governance': { page: 'about', tab: 'leadership' },
  '/about/organisation': { page: 'about', tab: 'organisation' },
  '/organizational-chart': { page: 'about', tab: 'organisation' },
  '/about/careers': { page: 'about', tab: 'careers' },
  '/career': { page: 'about', tab: 'careers' },
  '/about/policies': { page: 'about', tab: 'policies' },
  '/policies': { page: 'about', tab: 'policies' },
  '/about/policies/lifelong-learning': { page: 'about', tab: 'policies' },
  '/lifelong-learning-access-policy': { page: 'about', tab: 'policies' },
  '/about/policies/forms': { page: 'about', tab: 'policies' },
  '/about/partners': { page: 'about', tab: 'partners' },
  '/university-partners': { page: 'about', tab: 'partners' },
  '/about/sustainability': { page: 'about', tab: 'sustainability' },
  '/sustainable-development-goals': { page: 'about', tab: 'sustainability' },
  '/contact': { page: 'contact' },
  '/contact-us': { page: 'contact' },
  '/agents': { page: 'agents' },
  '/privacy-notice': { page: 'privacy' },
  '/accessibility': { page: 'accessibility' },
  '/design-system': { page: 'design-system' },
  '/foundations': { page: 'design-system' },
  '/legacy-map': { page: 'url-map' },
  '/url-map': { page: 'url-map' },
};

const PROGRAMME_SLUGS = new Set(PROGRAMMES.map((p) => p.slug.toLowerCase()));
const SCHOOL_SLUGS = new Set(SCHOOLS.map((s) => s.slug.toLowerCase()));

function normalizePath(rawPath: string): string {
  const withoutQuery = rawPath.split('?')[0].split('#')[0];
  let decoded = withoutQuery;
  try {
    decoded = decodeURIComponent(withoutQuery);
  } catch {
    decoded = withoutQuery;
  }
  return (decoded.replace(/\/+$/, '') || '/').toLowerCase();
}

/**
 * Lightweight client-side route matcher so the main entry bundle does not import
 * the 881 kB news.json archive or 56 kB legacy-url-map-canonical.json.
 * The Express server continues to use full src/utils/routes.ts for exact SSR, 301, and 410 handling.
 */

/** Canonical path for a page, used so client navigation writes clean URLs. */
const PATH_BY_ROUTE = new Map<string, string>();
for (const [path, route] of Object.entries(STATIC_PATH_MAP)) {
  const key = route.page + '|' + (route.tab ?? '');
  if (!PATH_BY_ROUTE.has(key)) PATH_BY_ROUTE.set(key, path);
}

export function buildPublicPath(page: string, slug?: string, tab?: string): string {
  if (page === 'home') return '/';
  if (page === 'programme' && slug) return '/programme/' + slug;
  if (page === 'school' && slug) return '/school/' + slug;
  if (page === 'article' && slug) return '/news/' + slug;
  const withTab = PATH_BY_ROUTE.get(page + '|' + (tab ?? ''));
  if (withTab) return withTab;
  const bare = PATH_BY_ROUTE.get(page + '|');
  if (bare) return bare;
  return '/' + page;
}

export function resolveClientPathname(rawPath: string): ClientRouteMatch {
  const norm = normalizePath(rawPath);
  const direct = STATIC_PATH_MAP[norm];
  if (direct) return direct;

  if (norm.startsWith('/news/')) {
    const slug = norm.slice('/news/'.length);
    return slug ? { page: 'article', slug } : { page: 'news' };
  }

  if (norm.startsWith('/programme/') || norm.startsWith('/programmes/')) {
    const slug = norm.replace(/^\/programmes?\//, '');
    if (PROGRAMME_SLUGS.has(slug)) return { page: 'programme', slug };
    return { page: 'article', slug };
  }

  if (norm.startsWith('/school/') || norm.startsWith('/schools/')) {
    const rawSlug = norm.replace(/^\/schools?\//, '');
    const resolved = SCHOOL_ALIASES[rawSlug] ?? rawSlug;
    if (SCHOOL_SLUGS.has(resolved)) return { page: 'school', slug: resolved };
  }

  const rootSlug = norm.slice(1);
  if (rootSlug && !rootSlug.includes('/')) {
    const schoolAlias = SCHOOL_ALIASES[rootSlug];
    if (schoolAlias && SCHOOL_SLUGS.has(schoolAlias)) {
      return { page: 'school', slug: schoolAlias };
    }
    if (PROGRAMME_SLUGS.has(rootSlug)) {
      return { page: 'programme', slug: rootSlug };
    }
    // Any remaining single-segment legacy path resolved with 200 by server.ts is a news article slug
    return { page: 'article', slug: rootSlug };
  }

  return { page: 'not-found' };
}

/**
 * Infers the portal RoleId from a screen code prefix without bundling ALL_SCREENS_134 into App.tsx.
 */
export function inferRoleFromScreenId(screenId: string): RoleId {
  const prefix = (screenId || 'A05').charAt(0).toUpperCase();
  switch (prefix) {
    case 'A':
      return 'applicant';
    case 'G':
      return 'agent';
    case 'S':
      return 'student';
    case 'L':
      return 'lecturer';
    case 'O':
      return 'admissions';
    case 'R':
      return 'registrar';
    case 'F':
      return 'finance';
    case 'H':
      return 'hr';
    case 'M':
      return 'management';
    case 'D':
      return 'admin';
    case 'U':
      return 'auditor';
    default:
      return 'applicant';
  }
}
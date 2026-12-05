import rawNewsArticles from './news.json' with { type: 'json' };
import legacyNewsSlugsData from './legacy-news-slugs.json' with { type: 'json' };
import type { NewsArticle } from './catalog.ts';

// 163 genuine articles extracted verbatim from the legacy alfa.edu.my WordPress archive (date descending)
export const NEWS_ARTICLES: NewsArticle[] = rawNewsArticles as NewsArticle[];

// Canonical 104-slug legacy news list audited from alfa.edu.my (102 article pages + 2 redirects)
export const LEGACY_NEWS_PAGE_SLUGS: readonly string[] = legacyNewsSlugsData.pages.map((p) => p.slug);
export const LEGACY_NEWS_ALL_SLUGS: readonly string[] = legacyNewsSlugsData.allSlugs;
export const LEGACY_NEWS_REDIRECTS: ReadonlyArray<{
  slug: string;
  legacyPath: string;
  status: number;
  to: string;
}> = legacyNewsSlugsData.redirects;

const LEGACY_NEWS_PAGE_SLUG_SET = new Set<string>(LEGACY_NEWS_PAGE_SLUGS);

// Exact membership in the canonical legacy news list (no slicing, no date filtering)
export const LEGACY_MAP_NEWS_ARTICLES: NewsArticle[] = NEWS_ARTICLES.filter((n) =>
  LEGACY_NEWS_PAGE_SLUG_SET.has(n.sourceSlug)
);

import type { NewsArticle } from '../data/catalog';

/** Raw row shape returned by the published-news query. */
export interface PublicNewsRow {
  slug: string;
  source_slug: string | null;
  source: string | null;
  category: string;
  published_at: string;
  author: string | null;
  read_time: string | null;
  image: string | null;
  image_caption: string | null;
  image_alt: string | null;
  title: string;
  title_short: string | null;
  excerpt: string;
  body: string[] | null;
}

export interface HomeNewsData {
  items: NewsArticle[];
  total: number;
}

export type NewsIndexData = HomeNewsData;

export function toNewsArticle(row: PublicNewsRow): NewsArticle {
  return {
    slug: row.slug,
    sourceSlug: row.source_slug ?? row.slug,
    source: row.source ?? 'alfa.edu.my WordPress archive',
    title: row.title,
    titleShort: row.title_short ?? undefined,
    category: row.category,
    date: row.published_at,
    author: row.author ?? undefined,
    readTime: row.read_time ?? undefined,
    excerpt: row.excerpt,
    body: row.body ?? [],
    image: row.image ?? undefined,
    imageCaption: row.image_caption ?? '',
    imageAlt: row.image_alt ?? '',
  };
}

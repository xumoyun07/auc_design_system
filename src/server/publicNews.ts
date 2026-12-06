import { getPool } from '../db/client.ts';
import { toNewsArticle, type HomeNewsData, type NewsIndexData, type PublicNewsRow } from '../utils/newsMap.ts';
import type { NewsArticle } from '../data/catalog.ts';

const TTL_MS = Number(process.env.AUC_PUBLIC_CACHE_MS ?? 60_000) || 60_000;
let cache: { at: number; data: HomeNewsData } | null = null;
let indexCache: { at: number; data: NewsIndexData } | null = null;
const articleCache = new Map<string, { at: number; data: NewsArticle }>();

function disabled(): boolean {
  return process.env.AUC_PUBLIC_NEWS === 'static';
}

/**
 * Published home-page news from PostgreSQL, in the shape the templates already
 * use. Returns null when the database is disabled, unreachable, or still has
 * nothing published, so the server falls back to the static editorial preview.
 */
export async function loadHomeNews(limit = 4): Promise<HomeNewsData | null> {
  if (disabled()) return null;
  if (cache && Date.now() - cache.at < TTL_MS) return cache.data;

  try {
    const pool = getPool();
    const [itemsResult, totalResult] = await Promise.all([
      pool.query<PublicNewsRow>(
        'SELECT n.slug, n.source_slug, n.source, n.category, n.published_at::text AS published_at, ' +
          'n.author, n.read_time, n.image, n.image_caption, n.image_alt, ' +
          't.title, t.title_short, t.excerpt, t.body ' +
          'FROM news_articles n ' +
          'JOIN news_translations t ON t.article_id = n.id AND t.locale = $2 ' +
          'WHERE n.published = true ' +
          'ORDER BY n.published_at DESC, n.id DESC LIMIT $1',
        [limit, 'en']
      ),
      pool.query<{ count: string }>(
        'SELECT count(*)::text AS count FROM news_articles WHERE published = true'
      ),
    ]);

    const items = itemsResult.rows.map(toNewsArticle);
    if (items.length === 0) return null;

    const data: HomeNewsData = { items, total: Number(totalResult.rows[0]?.count ?? items.length) };
    cache = { at: Date.now(), data };
    return data;
  } catch (error) {
    console.warn('[public-news] falling back to static preview:', error instanceof Error ? error.message : error);
    return null;
  }
}
const SELECT_FIELDS =
  'n.slug, n.source_slug, n.source, n.category, n.published_at::text AS published_at, ' +
  'n.author, n.read_time, n.image, n.image_caption, n.image_alt, ' +
  't.title, t.title_short, t.excerpt, t.body ';

// The index never needs article bodies; omitting them keeps the SSR payload small.
const INDEX_FIELDS =
  'n.slug, n.source_slug, n.source, n.category, n.published_at::text AS published_at, ' +
  'n.author, n.read_time, n.image, n.image_caption, n.image_alt, ' +
  't.title, t.title_short, t.excerpt, NULL::jsonb AS body ';

/** All published news, without bodies — enough for the archive index. */
export async function loadNewsIndex(locale: 'en' | 'ms' = 'en'): Promise<NewsIndexData | null> {
  if (disabled()) return null;
  if (indexCache && Date.now() - indexCache.at < TTL_MS) return indexCache.data;
  try {
    const pool = getPool();
    const result = await pool.query<PublicNewsRow>(
      'SELECT ' + INDEX_FIELDS +
        'FROM news_articles n ' +
        'JOIN news_translations t ON t.article_id = n.id AND t.locale = $1 ' +
        'WHERE n.published = true ' +
        'ORDER BY n.published_at DESC, n.id DESC',
      [locale]
    );
    const items = result.rows.map(toNewsArticle);
    if (items.length === 0) return null;
    const data: NewsIndexData = { items, total: items.length };
    indexCache = { at: Date.now(), data };
    return data;
  } catch (error) {
    console.warn('[public-news] index fallback:', error instanceof Error ? error.message : error);
    return null;
  }
}

/** A single published article with its body. */
export async function loadNewsArticle(slug: string, locale: 'en' | 'ms' = 'en'): Promise<NewsArticle | null> {
  if (disabled() || !slug) return null;
  const hit = articleCache.get(slug);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.data;
  try {
    const pool = getPool();
    const result = await pool.query<PublicNewsRow>(
      'SELECT ' + SELECT_FIELDS +
        'FROM news_articles n ' +
        'JOIN news_translations t ON t.article_id = n.id AND t.locale = $2 ' +
        'WHERE n.published = true AND n.slug = $1 LIMIT 1',
      [slug, locale]
    );
    const row = result.rows[0];
    if (!row) return null;
    const data = toNewsArticle(row);
    articleCache.set(slug, { at: Date.now(), data });
    return data;
  } catch (error) {
    console.warn('[public-news] article fallback:', error instanceof Error ? error.message : error);
    return null;
  }
}
/** Clears cached news so the next request reads fresh rows (CMS publish hook). */
export function resetNewsCache(): void {
  cache = null;
  indexCache = null;
  articleCache.clear();
}

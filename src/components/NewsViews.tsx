import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronRight, Search } from 'lucide-react';
import { NEWS_ARTICLES } from '../data/newsArchive';
import type { NewsArticle } from '../data/catalog';
import { formatMalaysianDate, type Language } from '../data/i18n';
import { EditorialPhoto } from './EditorialPhoto';
import { HeaderFigure } from './HeaderFigure';
import { ListToolbar, useListPager } from './ListLimit';

interface NewsViewsProps {
  lang: Language;
  onNavigatePage: (page: string, slug?: string, tab?: string) => void;
}

export function NewsIndexView({ lang, onNavigatePage, articles }: NewsViewsProps & { articles?: NewsArticle[] }) {
  const source = articles && articles.length > 0 ? articles : NEWS_ARTICLES;
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('All');
  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const article of source) {
      counts.set(article.category, (counts.get(article.category) ?? 0) + 1);
    }
    const sorted = Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([cat]) => cat);
    return ['All', ...sorted];
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return source.filter((a) => {
      if (category !== 'All' && a.category !== category) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        (a.author ? a.author.toLowerCase().includes(q) : false)
      );
    });
  }, [search, category]);

  // Standard list pager (D14); the lead story stays on page one.
  const pager = useListPager(filtered, [search, category]);
  const lead = pager.page === 1 ? pager.items[0] : undefined;
  const rest = pager.page === 1 ? pager.items.slice(1) : pager.items;

  const totalArticles = source.length;

  return (
    <div className="ds-section mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
      <header className="relative border-b border-[var(--border-subtle)] pb-8">
        <HeaderFigure desktop="hub" mobile="format" />
        <p className="text-xs font-medium uppercase tracking-[0.12em] text-[var(--accent)]">
          {lang === 'ms' ? `Arkib Rasmi · ${totalArticles} Artikel` : `Official Archive · ${totalArticles} Articles`}
        </p>
        <h1 className="mt-2 font-serif text-3xl font-normal tracking-tight text-[var(--text-primary)] sm:text-5xl">
          {lang === 'ms' ? 'Berita & Laporan Kampus' : 'Campus News & Institutional Dispatches'}
        </h1>

        <div className="mt-6 flex flex-col gap-[var(--stack-gap)]">
          <div className="relative w-full max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" aria-hidden="true" />
            <input
              type="search"
              aria-label={lang === 'ms' ? 'Cari artikel berita' : 'Search news articles'}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                lang === 'ms'
                  ? `Cari ${totalArticles} artikel berita...`
                  : `Search all ${totalArticles} news articles...`
              }
              className="min-h-[var(--control-h)] w-full border border-[var(--border-strong)] bg-[var(--bg-surface)] pl-10 pr-4 text-sm text-[var(--text-primary)]"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategory(cat);
                }}
                className={`min-h-[var(--control-h)] border px-[var(--cell-px)] text-xs font-medium ${
                  category === cat
                    ? 'border-[var(--accent-solid)] bg-[var(--accent-solid)] text-[var(--accent-contrast)]'
                    : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </header>

      {filtered.length === 0 ? (
        <div className="mt-10 border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center">
          <p className="font-serif text-xl text-[var(--text-primary)]">No articles matched your filter</p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setCategory('All');
            }}
            className="mt-4 min-h-[var(--control-h)] border border-[var(--text-primary)] px-5 text-sm font-medium text-[var(--text-primary)]"
          >
            Reset archive filter
          </button>
        </div>
      ) : (
        <>
          {lead && (
            <article className="mt-8 grid grid-cols-1 gap-6 border-b border-[var(--border-subtle)] pb-10 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <EditorialPhoto
                  src={lead.image}
                  alt={lead.imageAlt}
                  caption={lead.imageCaption}
                  ratio="16:9"
                  priority
                />
              </div>
              <div className="flex flex-col justify-between lg:col-span-5">
                <div>
                  <p className="text-xs font-medium text-[var(--accent)]">
                    {lead.category} · {formatMalaysianDate(lead.date, lang)}
                  </p>
                  <h2 className="mt-2 font-serif text-2xl font-normal text-[var(--text-primary)] sm:text-3xl">
                    <button
                      type="button"
                      onClick={() => onNavigatePage('article', lead.slug)}
                      className="text-left hover:text-[var(--accent)]"
                    >
                      {lead.title}
                    </button>
                  </h2>
                  <p className="mt-3 text-sm text-[var(--text-secondary)] leading-relaxed">{lead.excerpt}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigatePage('article', lead.slug)}
                  className="mt-6 inline-flex min-h-[var(--control-h)] items-center gap-1.5 text-sm font-medium text-[var(--accent)] hover:text-[var(--accent-hover)]"
                >
                  {lang === 'ms' ? 'Baca laporan penuh' : 'Read full dispatch'}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          )}

          <div id="news-results" className="mt-8 divide-y divide-[var(--border-subtle)] border-b border-[var(--border-subtle)]">
            {rest.map((article) => (
              <article
                key={article.slug}
                className="grid grid-cols-1 gap-2 py-[var(--cell-py)] sm:grid-cols-12 sm:items-baseline"
              >
                <div className="text-xs text-[var(--text-secondary)] sm:col-span-3">
                  <span className="font-medium text-[var(--accent)]">{article.category}</span>
                  <span className="mx-1.5">·</span>
                  <span>{formatMalaysianDate(article.date, lang)}</span>
                </div>
                <div className="sm:col-span-7">
                  <h3 className="font-serif text-lg font-normal text-[var(--text-primary)]">
                    <button
                      type="button"
                      onClick={() => onNavigatePage('article', article.slug)}
                      className="text-left hover:text-[var(--accent)]"
                    >
                      {article.title}
                    </button>
                  </h3>
                  <p className="mt-1 text-xs text-[var(--text-secondary)] line-clamp-2">{article.excerpt}</p>
                </div>
                <div className="sm:col-span-2 sm:text-right">
                  <button
                    type="button"
                    onClick={() => onNavigatePage('article', article.slug)}
                    className="inline-flex min-h-[var(--control-h)] items-center gap-1 text-xs font-medium text-[var(--text-primary)] hover:text-[var(--accent)]"
                  >
                    Read
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>

          {filtered.length > 0 && (
            <ListToolbar
              lang={lang}
              scrollTargetId="news-results"
              from={pager.from}
              to={pager.to}
              total={pager.total}
              page={pager.page}
              totalPages={pager.totalPages}
              pageSize={pager.pageSize}
              onPageSizeChange={pager.setPageSize}
              onPrev={pager.prev}
              onNext={pager.next}
            />
          )}
        </>
      )}
    </div>
  );
}

export function ArticleDetailView({
  slug,
  lang,
  onNavigatePage,
  article: articleOverride,
}: NewsViewsProps & { slug: string; article?: NewsArticle | null }) {
  const article = articleOverride ?? NEWS_ARTICLES.find((a) => a.slug === slug) ?? NEWS_ARTICLES[0];
  return (
    <article className="ds-section relative mx-auto max-w-3xl px-4 sm:px-6">
      <HeaderFigure desktop="format" mobile="format" />
      <button
        type="button"
        onClick={() => onNavigatePage('news')}
        className="inline-flex min-h-[var(--control-h)] items-center gap-2 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to {NEWS_ARTICLES.length} News Articles
      </button>
      <p className="mt-6 text-xs font-medium uppercase tracking-[0.12em] text-[var(--accent)]">
        {article.category} · {formatMalaysianDate(article.date, lang)}
        {article.readTime ? ` · ${article.readTime}` : ''}
      </p>
      <h1 className="mt-2 font-serif text-3xl font-normal leading-tight text-[var(--text-primary)] sm:text-4xl">
        {article.title}
      </h1>
      {article.author && <p className="mt-2 text-xs text-[var(--text-secondary)]">By {article.author}</p>}

      <div className="mt-8">
        <EditorialPhoto
          src={article.image}
          alt={article.imageAlt}
          caption={article.imageCaption}
          ratio="16:9"
          priority
        />
      </div>

      <div className="mt-8 space-y-5 text-base leading-relaxed text-[var(--text-primary)]">
        {article.body.map((para, idx) => (
          <p key={idx}>{para}</p>
        ))}
      </div>
    </article>
  );
}
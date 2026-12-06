import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { z } from 'zod';
import {
  analyzeUploadedFile,
  runDeepAcademicReasoning,
  semanticMatchProgrammes,
} from './src/server/gemini.ts';
import { LEGACY_URL_MAP } from './src/data/programmes.ts';
import {
  renderGoneHtml,
  renderRouteHtmlIntoTemplate,
  resolvePublicRoute,
} from './src/utils/routes.ts';
import { pickLocale, splitLocalePath, withLocale } from './src/utils/locale.ts';
import { loadHomeNews, loadNewsArticle, loadNewsIndex } from './src/server/publicNews.ts';
import { loadCatalogIndex, loadProgrammeDetail, loadSchoolDetail } from './src/server/publicCatalog.ts';
import { resetNewsCache } from './src/server/publicNews.ts';
import { clearRenderCache, getRenderCache, renderCacheKey, setRenderCache } from './src/server/renderCache.ts';
import { resetCatalogCache } from './src/server/publicCatalog.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const AnalyzeRequestSchema = z.object({
  base64Data: z.string().min(10).max(18_000_000),
  mimeType: z.string().min(3).max(120),
  fileName: z.string().min(1).max(200),
  question: z.string().min(2).max(1500),
  highThinking: z.boolean().optional(),
});

const ReasoningRequestSchema = z.object({
  question: z.string().min(3).max(2000),
  role: z.string().min(2).max(80).default('Applicant'),
  language: z.enum(['en', 'ms']).default('en'),
});

const SemanticMatchSchema = z.object({
  query: z.string().min(2).max(500),
  candidates: z
    .array(
      z.object({
        slug: z.string().min(1).max(140),
        text: z.string().min(2).max(600),
      })
    )
    .min(1)
    .max(70),
});

function isAssetOrInternalPath(pathname: string): boolean {
  if (
    pathname.startsWith('/api/') ||
    pathname.startsWith('/src/') ||
    pathname.startsWith('/@') ||
    pathname.startsWith('/node_modules/') ||
    pathname.startsWith('/assets/')
  ) {
    return true;
  }
  return /\.[a-z0-9]{2,5}$/i.test(pathname);
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT || 3000);

  // Security headers (cookie-free privacy posture; iframe-compatible)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  app.use(express.json({ limit: '20mb' }));

  // Locale negotiation: bare "/" lands on /en or /ms (cookie, then Accept-Language).
  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    if (req.path !== '/' || req.query.page || req.query.view) return next();
    const cookieLang = readCookie(req.headers.cookie, 'auc_lang');
    return res.redirect(302, '/' + pickLocale(cookieLang, req.headers['accept-language']));
  });

  // 410 Gone & 301 Redirects for canonical alfa.edu.my legacy URLs
  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    const rawPath = req.originalUrl.split('?')[0];
    if (isAssetOrInternalPath(rawPath)) return next();

    const locale = splitLocalePath(rawPath);
    const lang = locale.lang || pickLocale(readCookie(req.headers.cookie, 'auc_lang'), req.headers['accept-language']);
    const resolved = resolvePublicRoute(locale.path);
    if (resolved.status === 410) {
      return res.status(410).type('html').send(renderGoneHtml(resolved));
    }
    if (resolved.status === 301) {
      const target = resolved.location.startsWith('/') ? withLocale(resolved.location, lang) : resolved.location;
      return res.redirect(301, target);
    }
    next();
  });

  // Health & legacy map inspection endpoint
  app.get('/api/health', (_req, res) => {
    const pages200 = LEGACY_URL_MAP.filter((e) => e.action === '200 Page').length;
    const redirects301 = LEGACY_URL_MAP.filter((e) => e.action === '301 Redirect').length;
    const gone410 = LEGACY_URL_MAP.filter((e) => e.action === '410 Gone').length;
    res.json({
      ok: true,
      service: 'auc-one',
      legacyMapTotal: LEGACY_URL_MAP.length,
      pages200,
      redirects301,
      gone410,
    });
  });

  // Public JSON for client-side detail navigation; the same cached loaders back SSR.
  app.get('/api/public/programme/:slug', async (req, res) => {
    const data = await loadProgrammeDetail(String(req.params.slug));
    if (!data) return res.status(404).json({ error: 'Programme not found' });
    res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    return res.json(data);
  });

  app.get('/api/public/school/:slug', async (req, res) => {
    const data = await loadSchoolDetail(String(req.params.slug));
    if (!data) return res.status(404).json({ error: 'School not found' });
    res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    return res.json(data);
  });

  // Cache invalidation hook for the CMS publish flow (token-gated until the admin exists).
  app.post('/api/public/cache/reset', (req, res) => {
    if (process.env.AUC_CACHE_RESET_TOKEN && req.headers['x-auc-token'] !== process.env.AUC_CACHE_RESET_TOKEN) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    resetNewsCache();
    resetCatalogCache();
    clearRenderCache();
    return res.json({ ok: true });
  });

  // Document, Image & Video Analyzer
  app.post('/api/ai/analyze-file', async (req, res) => {
    const parsed = AnalyzeRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid file analysis request.', details: parsed.error.flatten() });
    }
    try {
      const result = await analyzeUploadedFile(parsed.data);
      return res.json({ ok: true, result });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unable to analyze uploaded file.';
      return res.status(502).json({ error: message });
    }
  });

  // Academic & Admissions Advisor
  app.post('/api/ai/reason', async (req, res) => {
    const parsed = ReasoningRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid advisor query.', details: parsed.error.flatten() });
    }
    try {
      const result = await runDeepAcademicReasoning(parsed.data);
      return res.json({ ok: true, result });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unable to process advisor query.';
      return res.status(502).json({ error: message });
    }
  });

  // Semantic Programme Search & Match
  app.post('/api/ai/semantic-match', async (req, res) => {
    const parsed = SemanticMatchSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid semantic match request.', details: parsed.error.flatten() });
    }
    try {
      const matches = await semanticMatchProgrammes(parsed.data);
      return res.json({ ok: true, matches });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unable to compute semantic matches.';
      return res.status(502).json({ error: message });
    }
  });

  // Serve generated editorial campus photography in both dev and production
  app.use('/src/assets/images', express.static(path.resolve(__dirname, 'src/assets/images')));

  const requestedLang = (req: express.Request) => {
    const locale = splitLocalePath(req.originalUrl.split('?')[0]);
    if (locale.lang) return locale.lang;
    const value = new URL(req.originalUrl, 'http://localhost').searchParams.get('lang');
    if (value === 'ms' || value === 'en') return value;
    return pickLocale(readCookie(req.headers.cookie, 'auc_lang'), req.headers['accept-language']);
  };

  const readCookie = (header: string | undefined, name: string) => {
    if (!header) return undefined;
    for (const part of header.split(';')) {
      const index = part.indexOf('=');
      if (index < 0) continue;
      if (part.slice(0, index).trim() === name) return decodeURIComponent(part.slice(index + 1).trim());
    }
    return undefined;
  };

  const initialThemeState = (req: express.Request) => {
    const themeCookie = readCookie(req.headers.cookie, 'auc_theme_choice');
    const densityCookie = readCookie(req.headers.cookie, 'auc_density_choice');
    const themeChoice =
      themeCookie === 'light' || themeCookie === 'dark' || themeCookie === 'system' ? themeCookie : null;
    const density = densityCookie === 'comfortable' || densityCookie === 'compact' ? densityCookie : null;
    return { themeChoice, density };
  };

  const loadNewsForRoute = async (resolved: ReturnType<typeof resolvePublicRoute>) => {
    if (resolved.status !== 200) return { homeNews: null, newsIndex: null, newsArticle: null, programmeDetail: null, schoolDetail: null, catalogIndex: null };
    if (resolved.page === 'home') return { homeNews: await loadHomeNews(), newsIndex: null, newsArticle: null, programmeDetail: null, schoolDetail: null, catalogIndex: null };
    if (resolved.page === 'news') return { homeNews: null, newsIndex: await loadNewsIndex(), newsArticle: null, programmeDetail: null, schoolDetail: null, catalogIndex: null };
    if (resolved.page === 'article' && resolved.slug) {
      return { homeNews: null, newsIndex: null, newsArticle: await loadNewsArticle(resolved.slug), programmeDetail: null, schoolDetail: null, catalogIndex: null };
    }
    if (resolved.page === 'programmes' || resolved.page === 'schools') {
      return { homeNews: null, newsIndex: null, newsArticle: null, programmeDetail: null, schoolDetail: null, catalogIndex: await loadCatalogIndex() };
    }
    if (resolved.page === 'programme' && resolved.slug) {
      return { homeNews: null, newsIndex: null, newsArticle: null, programmeDetail: await loadProgrammeDetail(resolved.slug), schoolDetail: null, catalogIndex: null };
    }
    if (resolved.page === 'school' && resolved.slug) {
      return { homeNews: null, newsIndex: null, newsArticle: null, programmeDetail: null, schoolDetail: await loadSchoolDetail(resolved.slug), catalogIndex: null };
    }
    return { homeNews: null, newsIndex: null, newsArticle: null, programmeDetail: null, schoolDetail: null, catalogIndex: null };
  };

  const noStore = (res: express.Response) => res.setHeader('Cache-Control', 'no-store, must-revalidate');
  // Public HTML stays user-private (theme cookie) but revalidates cheaply via ETag;
  // the server-side render cache absorbs the SSR cost.
  const pageHeaders = (res: express.Response, cacheable: boolean) => {
    if (cacheable) {
      res.setHeader('Cache-Control', 'private, max-age=0, must-revalidate');
      res.setHeader('Vary', 'Cookie');
    } else {
      noStore(res);
    }
  };

  const injectSsr = (
    template: string,
    body: string,
    url: string,
    initial: {
      themeChoice?: string | null;
      density?: string | null;
      homeNews?: unknown;
      newsIndex?: unknown;
      newsArticle?: unknown;
      programmeDetail?: unknown;
      schoolDetail?: unknown;
      catalogIndex?: unknown;
    },
    lang: 'en' | 'ms'
  ) =>
    template
      .replace('<html lang="en"', '<html lang="' + lang + '"')
      .replace('<!--app-html-->', body)
      .replace(
        '<!--app-state-->',
        '<script>window.__AUC_INITIAL__=' +
          JSON.stringify({
            url,
            lang,
            themeChoice: initial.themeChoice,
            density: initial.density,
            homeNews: initial.homeNews,
            newsIndex: initial.newsIndex,
            newsArticle: initial.newsArticle,
            programmeDetail: initial.programmeDetail,
            schoolDetail: initial.schoolDetail,
            catalogIndex: initial.catalogIndex,
          }).replace(/</g, '\\u003c') +
          '</script>'
      );

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') return next();
      const rawPath = req.originalUrl.split('?')[0];
      if (isAssetOrInternalPath(rawPath)) return next();

      try {
        const locale = splitLocalePath(rawPath);
        const lang = requestedLang(req);
        const queryIndex = req.originalUrl.indexOf('?');
        const renderUrl = locale.path + (queryIndex >= 0 ? req.originalUrl.slice(queryIndex) : '');
        const resolved = resolvePublicRoute(locale.path);
        let template = fs.readFileSync(path.resolve(__dirname, 'index.html'), 'utf-8');
        let body = '';
        let status = resolved.status === 404 ? 404 : 200;
        const initial = { ...initialThemeState(req), ...(await loadNewsForRoute(resolved)) };
        try {
          const mod = await vite.ssrLoadModule('/src/entry-server.tsx');
          const rendered = await mod.render(renderUrl, lang, initial);
          body = rendered.html;
        } catch (renderError) {
          console.error('[ssr] render failed:', renderError);
          status = 500;
        }
        template = injectSsr(template, body, renderUrl, initial, lang);
        const html = await vite.transformIndexHtml(req.originalUrl, template);
        noStore(res);
        return res.status(status).type('html').send(html);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        return next(err);
      }
    });
  } else {
    const distClient = path.resolve(__dirname, 'dist/client');
    const distServer = path.resolve(__dirname, 'dist/server/entry-server.js');
    const template = fs.readFileSync(path.join(distClient, 'index.html'), 'utf-8');
    const serverModule = await import(pathToFileURL(distServer).href);

    app.use(express.static(distClient, { index: false }));

    app.get('*', async (req, res, next) => {
      const rawPath = req.originalUrl.split('?')[0];
      if (isAssetOrInternalPath(rawPath)) return next();

      const locale = splitLocalePath(rawPath);
      const lang = requestedLang(req);
      const queryIndex = req.originalUrl.indexOf('?');
      const renderUrl = locale.path + (queryIndex >= 0 ? req.originalUrl.slice(queryIndex) : '');
      const resolved = resolvePublicRoute(locale.path);
      const themeState = initialThemeState(req);
      const isPortalView = renderUrl.indexOf('view=portal') >= 0;
      const cacheable = resolved.status === 200 && !isPortalView && process.env.AUC_RENDER_CACHE !== 'off';
      const cacheKey = renderCacheKey(renderUrl, lang, themeState.themeChoice, themeState.density);
      if (cacheable) {
        const cached = getRenderCache(cacheKey);
        if (cached) {
          res.setHeader('X-AUC-Cache', 'HIT');
          pageHeaders(res, true);
          return res.status(cached.status).type('html').send(cached.html);
        }
      }
      let body = '';
      let status = resolved.status === 404 ? 404 : 200;
      const initial = { ...themeState, ...(await loadNewsForRoute(resolved)) };
      try {
        const rendered = await serverModule.render(renderUrl, lang, initial);
        body = rendered.html;
        status = resolved.status === 404 ? 404 : rendered.status;
      } catch (renderError) {
        console.error('[ssr] render failed:', renderError);
        status = 500;
      }
      pageHeaders(res, cacheable);
      const html = injectSsr(template, body, renderUrl, initial, lang);
      if (cacheable && status === 200) {
        setRenderCache(cacheKey, html, status);
        res.setHeader('X-AUC-Cache', 'MISS');
      }
      return res.status(status).type('html').send(html);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AUC One server running on http://localhost:${PORT}`);
  });
}

startServer();
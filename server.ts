import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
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

  // 410 Gone & 301 Redirects for canonical alfa.edu.my legacy URLs
  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    const rawPath = req.originalUrl.split('?')[0];
    if (isAssetOrInternalPath(rawPath)) return next();

    const resolved = resolvePublicRoute(rawPath);
    if (resolved.status === 410) {
      return res.status(410).type('html').send(renderGoneHtml(resolved));
    }
    if (resolved.status === 301) {
      return res.redirect(301, resolved.location);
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

  // Vite dev middleware or production static assets + route-aware HTML for all clean & legacy 200 pages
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
        const templatePath = path.resolve(__dirname, 'index.html');
        let template = fs.readFileSync(templatePath, 'utf-8');
        const resolved = resolvePublicRoute(rawPath);
        if (resolved.status === 200) {
          template = renderRouteHtmlIntoTemplate(template, resolved);
        }
        const html = await vite.transformIndexHtml(req.originalUrl, template);
        return res.status(resolved.status === 404 ? 404 : 200).type('html').send(html);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        return next(err);
      }
    });
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    const distIndexHtml = fs.readFileSync(path.join(distPath, 'index.html'), 'utf-8');
    app.use(express.static(distPath, { index: false }));

    app.get('*', (req, res, next) => {
      const rawPath = req.originalUrl.split('?')[0];
      if (isAssetOrInternalPath(rawPath)) return next();

      const resolved = resolvePublicRoute(rawPath);
      if (resolved.status === 200) {
        const html = renderRouteHtmlIntoTemplate(distIndexHtml, resolved);
        return res.status(200).type('html').send(html);
      }
      return res.status(404).type('html').send(distIndexHtml);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AUC One server running on http://localhost:${PORT}`);
  });
}

startServer();

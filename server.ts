import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { FAQ_CATEGORIES, FAQ_DATASET } from './server/faqs.ts';
import { DEFAULT_SIMILARITY_THRESHOLD, faqEngine } from './server/nlp.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const LOCAL_DEV_ORIGINS = [
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
];

function parseAllowedOrigins(rawValue: string | undefined): Set<string> {
  const allowed = new Set<string>();

  if (!IS_PRODUCTION) {
    LOCAL_DEV_ORIGINS.forEach((origin) => allowed.add(origin));
  }

  if (!rawValue) {
    return allowed;
  }

  rawValue
    .split(',')
    .map((entry) => entry.trim().replace(/\/+$/, ''))
    .filter((entry) => entry.length > 0 && entry !== '*')
    .forEach((entry) => {
      try {
        const parsed = new URL(entry);
        if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
          allowed.add(parsed.origin);
        }
      } catch {
        // Ignore malformed origin entries
      }
    });

  return allowed;
}

const ALLOWED_CORS_ORIGINS = parseAllowedOrigins(process.env.CORS_ORIGIN);

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Baseline HTTP security headers
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Strict CORS allowlist for cross-origin API requests (e.g., Vercel frontend -> Render backend)
  app.use('/api', (req: Request, res: Response, next: NextFunction) => {
    const requestOrigin = req.headers.origin;
    if (!requestOrigin) {
      next();
      return;
    }

    let normalizedOrigin = '';
    try {
      normalizedOrigin = new URL(requestOrigin).origin;
    } catch {
      res.status(403).json({ error: 'Invalid request origin.' });
      return;
    }

    if (ALLOWED_CORS_ORIGINS.has(normalizedOrigin)) {
      res.setHeader('Access-Control-Allow-Origin', normalizedOrigin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
      res.setHeader('Access-Control-Max-Age', '600');

      if (req.method === 'OPTIONS') {
        res.status(204).end();
        return;
      }

      next();
      return;
    }

    res.status(403).json({ error: 'Origin not allowed by CORS policy.' });
  });

  // Strict JSON payload limit for REST APIs
  app.use(express.json({ limit: '16kb' }));

  // Handle malformed JSON bodies cleanly
  app.use((err: Error & { status?: number; type?: string }, _req: Request, res: Response, next: NextFunction) => {
    if (err.type === 'entity.parse.failed') {
      res.status(400).json({ error: 'Invalid JSON request body.' });
      return;
    }
    if (err.status === 413) {
      res.status(413).json({ error: 'Request payload is too large.' });
      return;
    }
    next(err);
  });

  // GET /api/health
  app.get('/api/health', (_req: Request, res: Response) => {
    res.status(200).json({
      status: 'ok',
      service: 'SmartFAQ NLP API',
      faqCount: FAQ_DATASET.length,
      categoryCount: FAQ_CATEGORIES.length,
      similarityThreshold: DEFAULT_SIMILARITY_THRESHOLD,
      timestamp: new Date().toISOString(),
    });
  });

  // GET /api/faqs
  app.get('/api/faqs', (req: Request, res: Response) => {
    const rawCategory = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const rawSearch = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';

    if (rawSearch.length > 150) {
      res.status(400).json({ error: 'Search query must be 150 characters or fewer.' });
      return;
    }

    let results = FAQ_DATASET;

    if (rawCategory && rawCategory.toLowerCase() !== 'all') {
      const matchedCategory = FAQ_CATEGORIES.find(
        (category) => category.toLowerCase() === rawCategory.toLowerCase()
      );
      if (!matchedCategory) {
        res.status(400).json({
          error: 'Unknown FAQ category.',
          validCategories: FAQ_CATEGORIES,
        });
        return;
      }
      results = results.filter((faq) => faq.category === matchedCategory);
    }

    if (rawSearch) {
      results = results.filter(
        (faq) =>
          faq.question.toLowerCase().includes(rawSearch) ||
          faq.answer.toLowerCase().includes(rawSearch) ||
          faq.category.toLowerCase().includes(rawSearch) ||
          faq.keywords.some((kw) => kw.toLowerCase().includes(rawSearch))
      );
    }

    res.status(200).json({
      count: results.length,
      totalCount: FAQ_DATASET.length,
      categories: FAQ_CATEGORIES,
      similarityThreshold: DEFAULT_SIMILARITY_THRESHOLD,
      faqs: results.map(({ id, category, question, answer }) => ({
        id,
        category,
        question,
        answer,
      })),
    });
  });

  // POST /api/chat
  app.post('/api/chat', (req: Request, res: Response) => {
    const body = req.body as { question?: unknown; message?: unknown; threshold?: unknown } | undefined;

    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Request body must be a JSON object.' });
      return;
    }

    const rawInput = body.question !== undefined ? body.question : body.message;
    if (typeof rawInput !== 'string') {
      res.status(400).json({ error: 'Please provide a text question in the "question" field.' });
      return;
    }

    const question = rawInput.trim();
    if (question.length === 0) {
      res.status(400).json({ error: 'Question cannot be empty.' });
      return;
    }

    if (question.length > 500) {
      res.status(400).json({ error: 'Question must be 500 characters or fewer.' });
      return;
    }

    let customThreshold: number | undefined;
    if (body.threshold !== undefined) {
      const parsed = Number(body.threshold);
      if (!Number.isFinite(parsed) || parsed < 0.05 || parsed > 0.95) {
        res.status(400).json({ error: 'Threshold must be a number between 0.05 and 0.95.' });
        return;
      }
      customThreshold = parsed;
    }

    const result = faqEngine.match(question, customThreshold);

    res.status(200).json({
      ...result,
      timestamp: new Date().toISOString(),
    });
  });

  // Return JSON 404 for unknown API routes
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  if (IS_PRODUCTION) {
    const candidateDistDirs = [
      path.resolve(__dirname, 'dist'),
      path.resolve(__dirname, '..', 'dist'),
    ];
    const distDir = candidateDistDirs.find((dir) =>
      fs.existsSync(path.resolve(dir, 'index.html'))
    );

    if (distDir) {
      app.use(express.static(distDir));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.resolve(distDir, 'index.html'));
      });
    } else {
      // Backend-only deployment mode (e.g., Render API paired with Vercel frontend)
      app.get('/', (_req: Request, res: Response) => {
        res.status(200).json({
          status: 'ok',
          service: 'SmartFAQ NLP API',
          endpoints: ['/api/health', '/api/faqs', '/api/chat'],
        });
      });
      app.get('*', (_req: Request, res: Response) => {
        res.status(404).json({ error: 'Route not found. Use /api/health, /api/faqs, or /api/chat.' });
      });
    }
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  // Centralized error handler
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error('[SmartFAQ Server Error]', err.message);
    if (!res.headersSent) {
      res.status(500).json({ error: 'An unexpected server error occurred. Please try again.' });
    }
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SmartFAQ server running on http://localhost:${PORT} (${IS_PRODUCTION ? 'production' : 'development'})`);
    console.log(`Loaded ${FAQ_DATASET.length} FAQs across ${FAQ_CATEGORIES.length} categories (threshold=${DEFAULT_SIMILARITY_THRESHOLD})`);
    console.log(`Allowed CORS origins: ${ALLOWED_CORS_ORIGINS.size > 0 ? Array.from(ALLOWED_CORS_ORIGINS).join(', ') : '(same-origin only)'}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start SmartFAQ server:', err);
  process.exit(1);
});

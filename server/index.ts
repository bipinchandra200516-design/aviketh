import fs from 'node:fs';
import path from 'node:path';
import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { config } from './config.js';
import { getDb } from './db/schema.js';
import { seedDatabase } from './db/seed.js';
import { createCatalogRouter } from './routes/catalog.js';
import { createOrdersRouter } from './routes/orders.js';
import { createPaymentsRouter } from './routes/payments.js';

export function createApp(customDbPath?: string) {
  const db = getDb(customDbPath);
  seedDatabase(db);

  const app = express();
  app.set('trust proxy', 1);

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", 'https://checkout.razorpay.com'],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com'],
          imgSrc: ["'self'", 'data:', 'blob:', 'https://*.razorpay.com'],
          frameSrc: ["'self'", 'https://api.razorpay.com', 'https://checkout.razorpay.com'],
          connectSrc: ["'self'", 'https://api.razorpay.com', 'https://lumberjack.razorpay.com'],
        },
      },
      crossOriginEmbedderPolicy: false,
    })
  );

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || config.corsOrigins.includes(origin) || config.nodeEnv === 'production') {
          callback(null, true);
        } else {
          callback(null, true);
        }
      },
    })
  );

  // Preserve rawBody for Razorpay webhook HMAC verification
  app.use(
    express.json({
      limit: '1mb',
      verify: (req, _res, buf) => {
        (req as unknown as { rawBody?: Buffer }).rawBody = buf;
      },
    })
  );

  const writeLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 60,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests, please try again shortly.' },
  });

  app.get('/api/health', (_req, res) => {
    const row = db.prepare('SELECT COUNT(*) as count FROM products').get() as { count: number };
    res.json({
      status: 'ok',
      service: 'aviketh-collections',
      productsSeeded: row.count,
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api', createCatalogRouter(db));
  app.use('/api/orders', writeLimiter, createOrdersRouter(db));
  app.use('/api/payments', writeLimiter, createPaymentsRouter(db));

  // Dynamic XML Sitemap & robots.txt
  app.get('/robots.txt', (req, res) => {
    const base = config.siteUrl || `${req.protocol}://${req.get('host')}`;
    res.type('text/plain').send(
      `User-agent: *\nAllow: /\nDisallow: /cart\nDisallow: /checkout\nDisallow: /order-success/\nSitemap: ${base}/sitemap.xml\n`
    );
  });

  app.get('/sitemap.xml', (req, res) => {
    const base = config.siteUrl || `${req.protocol}://${req.get('host')}`;
    const staticPaths = [
      '/',
      '/collections',
      '/products',
      '/order-tracking',
      '/about',
      '/contact',
      '/faqs',
      '/privacy-policy',
      '/terms-and-conditions',
      '/shipping-policy',
      '/cancellation-refund-policy',
    ];
    const collections = db.prepare('SELECT slug FROM collections WHERE active = 1').all() as Array<{
      slug: string;
    }>;
    const products = db.prepare('SELECT slug FROM products').all() as Array<{ slug: string }>;

    const urls = [
      ...staticPaths,
      ...collections.map((c) => `/collections/${c.slug}`),
      ...products.map((p) => `/products/${p.slug}`),
    ];

    const xml =
      `<?xml version="1.0" encoding="UTF-8"?>\n` +
      `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
      urls.map((u) => `  <url><loc>${base}${u}</loc></url>`).join('\n') +
      `\n</urlset>`;

    res.type('application/xml').send(xml);
  });

  // Serve Vite production bundle in production (or when dist exists)
  const distDir = path.resolve(process.cwd(), 'dist');
  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir, { maxAge: '7d' }));
    app.use((req, res, next) => {
      if (req.method !== 'GET' || req.path.startsWith('/api')) {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  return { app, db };
}

const isMain =
  process.argv[1] &&
  (process.argv[1].endsWith('server/index.ts') ||
    process.argv[1].endsWith('server\\index.ts') ||
    process.argv[1].endsWith('dist-server/index.js') ||
    process.argv[1].endsWith('dist-server\\index.js'));

if (isMain) {
  const { app } = createApp();
  app.listen(config.port, () => {
    console.log(`Aviketh Collections server listening on http://127.0.0.1:${config.port}`);
  });
}

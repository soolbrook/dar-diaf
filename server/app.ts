import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { getDb } from './db.ts';
import { seedInitialData } from './seed.ts';
import { publicRouter } from './routes/public.ts';
import { operationsRouter } from './routes/operations.ts';
import { businessRouter } from './routes/business.ts';
import { aiRouter } from './routes/ai.ts';

let initialized = false;

export function createApp(): express.Express {
  if (!initialized) {
    getDb();
    seedInitialData();
    initialized = true;
  }

  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '12mb' }));

  const uploadsDir = process.env.VERCEL
    ? path.join('/tmp', 'kingdom-luxury-uploads')
    : path.resolve(process.cwd(), 'public', 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  app.use('/uploads', express.static(uploadsDir));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'kingdom-luxury-pms', timezone: 'Africa/Algiers' });
  });

  app.use('/api/public', publicRouter);
  app.use('/api/ai', aiRouter);
  app.use('/api/admin', operationsRouter);
  app.use('/api/admin', businessRouter);

  const distDir = path.resolve(process.cwd(), 'dist');
  if (!process.env.VERCEL && process.env.NODE_ENV === 'production' && fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('/{*path}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error('[API Error]', err);
    res.status(err?.status || 500).json({
      error: err?.message || 'Internal server error',
    });
  });

  return app;
}

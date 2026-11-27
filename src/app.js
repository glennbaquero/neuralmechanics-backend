import cors from 'cors';
import express from 'express';

export function createApp({ corsOrigin = process.env.CORS_ORIGIN } = {}) {
  const app = express();

  app.disable('x-powered-by');
  app.use(cors(corsOrigin ? { origin: corsOrigin.split(',') } : undefined));
  app.use(express.json({ limit: '10kb' }));

  app.get('/api/v1/health', (req, res) => res.json({ status: 'ok' }));

  app.use((req, res) => {
    res.status(404).json({
      error: 'Not Found',
      message: `Route ${req.method} ${req.path} not found`,
    });
  });

  return app;
}

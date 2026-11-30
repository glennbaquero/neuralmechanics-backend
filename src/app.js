import cors from 'cors';
import express from 'express';
import { HttpError } from './lib/errors.js';
import patientsRouter from './routes/patients.js';
import riskAssessmentRouter from './routes/riskAssessment.js';

export function createApp({ corsOrigin = process.env.CORS_ORIGIN } = {}) {
  const app = express();

  app.disable('x-powered-by');
  app.use(cors(corsOrigin ? { origin: corsOrigin.split(',') } : undefined));
  app.use(express.json({ limit: '10kb' }));

  app.get('/api/v1/health', (req, res) => res.json({ status: 'ok' }));
  app.use('/api/v1/patients', patientsRouter);
  app.use('/api/v1/risk-assessment', riskAssessmentRouter);

  app.use((req, res) => {
    res.status(404).json({
      error: 'Not Found',
      message: `Route ${req.method} ${req.path} not found`,
    });
  });

  app.use((err, req, res, next) => {
    if (err instanceof HttpError) {
      const body = { error: httpReason(err.status), message: err.message };
      if (err.details) body.details = err.details;
      return res.status(err.status).json(body);
    }
    if (err.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'Bad Request', message: 'Malformed JSON body' });
    }
    if (err.type === 'entity.too.large') {
      return res
        .status(413)
        .json({ error: 'Payload Too Large', message: 'Request body too large' });
    }
    console.error(err);
    return res.status(500).json({ error: 'Internal Server Error', message: 'Unexpected error' });
  });

  return app;
}

const REASONS = { 400: 'Bad Request', 404: 'Not Found' };
const httpReason = (status) => REASONS[status] ?? 'Error';

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { env } from './config/env.js';
import { connectDB, getDbStatus } from './config/db.js';
import { initializeDataStore } from './services/dataStore.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/authRoutes.js';
import geoRoutes from './routes/geoRoutes.js';
import destinationRoutes from './routes/destinationRoutes.js';
import tripRoutes from './routes/tripRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import {
  guideRoutes,
  experienceRoutes,
  safetyRoutes,
  reviewRoutes,
  partnerRoutes,
  userRoutes,
} from './routes/communityRoutes.js';

export function createApp() {
  const app = express();

  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(
    cors({
      origin: (origin, cb) => {
        if (!origin || origin === env.clientOrigin || origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:')) {
          cb(null, true);
        } else {
          cb(null, true);
        }
      },
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));

  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
  });
  app.use('/api', limiter);

  app.get('/api/health', (_req, res) => {
    res.json({
      success: true,
      service: 'GUIDOO API',
      launchMarket: 'Kanyakumari District, Tamil Nadu, India',
      db: getDbStatus(),
      aiProvider: env.aiProvider !== 'none' && (env.openaiApiKey || env.geminiApiKey) ? env.aiProvider : 'rule-based-fallback',
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/geo', geoRoutes);
  app.use('/api/destinations', destinationRoutes);
  app.use('/api/trips', tripRoutes);
  app.use('/api/guides', guideRoutes);
  app.use('/api/experiences', experienceRoutes);
  app.use('/api/safety', safetyRoutes);
  app.use('/api/reviews', reviewRoutes);
  app.use('/api/partners', partnerRoutes);
  app.use('/api/user', userRoutes);
  app.use('/api/admin', adminRoutes);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}

const isDirectRun = process.argv[1] && process.argv[1].endsWith('index.js');

if (isDirectRun) {
  (async () => {
    await connectDB();
    await initializeDataStore();
    const app = createApp();
    app.listen(env.port, () => {
      console.log(`[GUIDOO] API server running at http://localhost:${env.port}`);
      console.log(`[GUIDOO] Active launch market: Kanyakumari district, Tamil Nadu, India`);
      console.log(`[GUIDOO] Database mode: ${getDbStatus().mode}`);
    });
  })();
}

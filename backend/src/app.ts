import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { AppConfig, loadConfig } from './config/env';
import { errorHandler } from './middlewares/errorHandler';
import authRoutes from './routes/auth.routes';
import bookingsRoutes from './routes/bookings.routes';
import carsRoutes from './routes/cars.routes';
import servicesRoutes from './routes/services.routes';

export function createApp(config: AppConfig = loadConfig()) {
  const app = express();
  app.disable('x-powered-by');

  app.use(helmet());
  app.use(
    cors({
      origin(origin, callback) {
        // Non-browser clients have no Origin header. Browser origins must
        // be explicitly allow-listed; credentials are never paired with *.
        if (!origin || config.corsOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        const error = new Error('Origin is not allowed by CORS') as Error & {
          statusCode: number;
          code: string;
        };
        error.statusCode = 403;
        error.code = 'CORS_ORIGIN_NOT_ALLOWED';
        callback(error);
      },
      credentials: true
    })
  );

  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 300,
      standardHeaders: 'draft-7',
      legacyHeaders: false
    })
  );

  app.use(express.json({ limit: '100kb' }));

  const writeLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: {
      success: false,
      code: 'RATE_LIMITED',
      message: 'Too many requests. Please try again later.'
    }
  });

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: {
      success: false,
      code: 'RATE_LIMITED',
      message: 'Too many login attempts. Please try again later.'
    }
  });

  app.get('/health', (_req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
  });

  app.use('/api/cars', carsRoutes);
  app.use('/api/bookings', writeLimiter, bookingsRoutes);
  app.use('/api/services', writeLimiter, servicesRoutes);
  app.use('/api/auth', authLimiter, authRoutes);

  app.use((_req, res) => {
    res.status(404).json({
      success: false,
      code: 'NOT_FOUND',
      message: 'Route not found'
    });
  });

  app.use(errorHandler);
  return app;
}

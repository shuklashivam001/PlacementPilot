
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import env from './config/env.js';
import routes from './routes/index.js';
import notFound from './middleware/notFound.js';
import errorHandler from './middleware/errorHandler.js';
import { apiLimiter } from './middleware/rateLimiters.js';

const app = express();

if (env.trustProxy) app.set('trust proxy', 1);

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      scriptSrc: ["'self'", 'https://accounts.google.com/gsi/client'],
      frameSrc: ["'self'", 'https://accounts.google.com/gsi/'],
      connectSrc: ["'self'", 'https://accounts.google.com/gsi/'],
    },
  },
}));
app.use(cors({ origin: env.clientUrl }));
app.use(express.json({ limit: '1mb' }));

// Backend health check route
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'PlacementPilot Backend is running successfully!',
  });
});

// API routes
app.use('/api', apiLimiter, routes);

// Handle unknown routes
app.use(notFound);

// Global error handler
app.use(errorHandler);

export default app;

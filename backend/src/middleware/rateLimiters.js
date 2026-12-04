import rateLimit from 'express-rate-limit';
import env from '../config/env.js';

const tooManyRequests = (_req, res) =>
  res.status(429).json({
    success: false,
    message: 'Too many attempts, try again later',
  });

export const authLimiter = rateLimit({
  windowMs: env.authRateLimitWindowMs,
  limit: env.authRateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
  handler: tooManyRequests,
});

export const apiLimiter = rateLimit({
  windowMs: env.apiRateLimitWindowMs,
  limit: env.apiRateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
  handler: tooManyRequests,
});

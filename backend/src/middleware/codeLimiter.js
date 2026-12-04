import rateLimit from 'express-rate-limit';

const limitResponse = (_req, res) => res.status(429).json({
  success: false,
  message: 'Code execution limit reached. Try again later.',
});

export const codeLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: limitResponse,
});

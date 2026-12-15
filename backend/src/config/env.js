import dotenv from 'dotenv';

dotenv.config();

const positiveInteger = (value, fallback) => {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
};

const mongoUri = process.env.MONGODB_URI?.trim();

if (!mongoUri) {
  throw new Error('MONGODB_URI is not set in .env');
}

const jwtSecret = process.env.JWT_SECRET?.trim();

if (!jwtSecret) {
  throw new Error('JWT_SECRET is not set in .env');
}

if (jwtSecret.length < 32) {
  throw new Error('JWT_SECRET must be at least 32 characters');
}

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  mongoUri,
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  googleClientId: process.env.GOOGLE_CLIENT_ID?.trim() || '',
  trustProxy: process.env.TRUST_PROXY === 'true',
  authRateLimitWindowMs: positiveInteger(process.env.AUTH_RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
  authRateLimitMax: positiveInteger(process.env.AUTH_RATE_LIMIT_MAX, 10),
  apiRateLimitWindowMs: positiveInteger(process.env.API_RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
  apiRateLimitMax: positiveInteger(process.env.API_RATE_LIMIT_MAX, 300),
  aiServiceUrl: process.env.AI_SERVICE_URL?.trim() || 'http://localhost:8000',
  aiServiceKey: process.env.AI_SERVICE_KEY?.trim() || '',
  judge0Url: process.env.JUDGE0_URL?.trim() || '',
  judge0ApiKey: process.env.JUDGE0_API_KEY?.trim() || '',
  judge0HostHeader: process.env.JUDGE0_HOST_HEADER?.trim() || '',
  judge0AuthMode: process.env.JUDGE0_AUTH_MODE?.trim().toLowerCase() || 'judge0',
};

export default env;

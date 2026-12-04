import env from '../config/env.js';

// Express ko pata chalne ke liye 4 parameters zaroori hain
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  const isInvalidJson =
    err instanceof SyntaxError && err.status === 400 && 'body' in err;
  const isJwtError = ['JsonWebTokenError', 'TokenExpiredError'].includes(err.name);
  const isMongooseValidationError = err.name === 'ValidationError';
  const statusCode = isInvalidJson
    ? 400
    : isJwtError
      ? 401
      : isMongooseValidationError
        ? 400
        : err.statusCode || err.status || 500;
  const message = isInvalidJson
    ? 'Invalid JSON in request body'
    : isJwtError
      ? 'Invalid or expired token'
      : err.message;

  if (statusCode === 500) {
    console.error(err);
  }

  res.status(statusCode).json({
    success: false,
    message:
      statusCode === 500 && env.nodeEnv === 'production'
        ? 'Internal server error'
      : message,
  });
};

export default errorHandler;

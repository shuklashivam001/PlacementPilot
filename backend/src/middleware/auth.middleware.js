import jwt from 'jsonwebtoken';
import ApiError from '../utils/ApiError.js';
import env from '../config/env.js';
import User from '../models/User.model.js';

export const protect = async (req, res, next) => {
  const authorization = req.get('authorization');
  const [scheme, token] = authorization?.split(/\s+/, 2) || [];

  if (scheme !== 'Bearer' || !token) {
    return next(new ApiError(401, 'Authentication required'));
  }

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
  } catch {
    return next(new ApiError(401, 'Invalid or expired token'));
  }

  const user = await User.findById(payload.sub);
  if (!user) return next(new ApiError(401, 'Invalid or expired token'));

  req.user = user;
  return next();
};

export const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(new ApiError(403, 'Forbidden'));
  }

  return next();
};

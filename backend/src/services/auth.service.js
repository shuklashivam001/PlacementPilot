import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import ApiError from '../utils/ApiError.js';
import env from '../config/env.js';
import User from '../models/User.model.js';

const dummyHash = bcrypt.hash('placementpilot-dummy-login-password', 12);

export const toPublicUser = (user) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  role: user.role,
  createdAt: user.createdAt,
});

const createToken = (user) =>
  jwt.sign(
    { sub: user._id.toString(), role: user.role },
    env.jwtSecret,
    { algorithm: 'HS256', expiresIn: env.jwtExpiresIn },
  );

const authResult = (user) => ({ user: toPublicUser(user), token: createToken(user) });

export const registerUser = async ({ name, email, password }) => {
  const existingUser = await User.findOne({ email }).select('_id');
  if (existingUser) throw new ApiError(409, 'Email already registered');

  const passwordHash = await bcrypt.hash(password, 12);

  try {
    const user = await User.create({ name, email, passwordHash });
    return authResult(user);
  } catch (error) {
    if (error.code === 11000) throw new ApiError(409, 'Email already registered');
    throw error;
  }
};

export const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select('+passwordHash');
  const passwordHash = user?.passwordHash || (await dummyHash);
  const passwordMatches = await bcrypt.compare(password, passwordHash);

  if (!user || !passwordMatches) {
    throw new ApiError(401, 'Invalid email or password');
  }

  return authResult(user);
};

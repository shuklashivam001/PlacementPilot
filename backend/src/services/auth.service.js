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

const verifyGoogleIdToken = async (idToken) => {
  if (!env.googleClientId) throw new ApiError(503, 'Google sign-in is not configured');

  let response;
  try {
    response = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`, {
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    throw new ApiError(503, 'Google sign-in could not be reached. Please try again.');
  }

  if (!response.ok) throw new ApiError(401, 'Invalid Google credential');
  let claims;
  try {
    claims = await response.json();
  } catch {
    throw new ApiError(401, 'Invalid Google credential');
  }

  const expiresAt = Number(claims.exp);
  if (
    claims.aud !== env.googleClientId ||
    (claims.iss !== 'https://accounts.google.com' && claims.iss !== 'accounts.google.com') ||
    claims.email_verified !== 'true' ||
    typeof claims.sub !== 'string' || !claims.sub ||
    typeof claims.email !== 'string' || !claims.email ||
    !Number.isFinite(expiresAt) || expiresAt <= Math.floor(Date.now() / 1000)
  ) {
    throw new ApiError(401, 'Invalid Google credential');
  }

  const displayName = typeof claims.name === 'string' && claims.name.trim()
    ? claims.name.trim().slice(0, 60)
    : claims.email.split('@')[0].slice(0, 60);

  return {
    googleId: claims.sub,
    email: claims.email.trim().toLowerCase(),
    name: displayName.length >= 2 ? displayName : 'Google Student',
  };
};

export const loginWithGoogle = async ({ credential }) => {
  const identity = await verifyGoogleIdToken(credential);
  let user = await User.findOne({ googleId: identity.googleId });

  if (!user) {
    user = await User.findOne({ email: identity.email }).select('+googleId');
    if (user) {
      if (user.googleId && user.googleId !== identity.googleId) {
        throw new ApiError(409, 'This email is linked to a different Google account');
      }
      user.googleId = identity.googleId;
      await user.save();
    } else {
      try {
        user = await User.create({ ...identity });
      } catch (error) {
        if (error.code !== 11000) throw error;
        user = await User.findOne({ googleId: identity.googleId });
        if (!user) throw new ApiError(409, 'This email is already registered');
      }
    }
  }

  return authResult(user);
};

import { loginUser, loginWithGoogle, registerUser, toPublicUser } from '../services/auth.service.js';

export const register = async (req, res) => {
  const data = await registerUser(req.body);
  return res.status(201).json({ success: true, data });
};

export const login = async (req, res) => {
  const data = await loginUser(req.body);
  return res.status(200).json({ success: true, data });
};

export const googleLogin = async (req, res) => {
  const data = await loginWithGoogle(req.body);
  return res.status(200).json({ success: true, data });
};

export const me = (req, res) =>
  res.status(200).json({
    success: true,
    data: { user: toPublicUser(req.user) },
  });

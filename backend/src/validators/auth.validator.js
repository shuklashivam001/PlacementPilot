import { z } from 'zod';

const emailSchema = z.string().trim().toLowerCase().email('Must be a valid email');

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(60),
  email: emailSchema,
  password: z
    .string()
    .min(8)
    .max(72)
    .regex(/[A-Za-z]/, 'Password must contain at least one letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required'),
});

export const googleLoginSchema = z.object({
  credential: z.string().min(1).max(5000),
});

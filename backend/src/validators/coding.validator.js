import { z } from 'zod';

const sourceCode = z.string().min(1, 'Source code is required').max(20 * 1024, 'Source code must be at most 20 KB')
  .refine((value) => Buffer.byteLength(value, 'utf8') <= 20 * 1024, 'Source code must be at most 20 KB');

export const runCodeSchema = z.object({
  language: z.enum(['python', 'javascript', 'java', 'cpp']),
  sourceCode,
}).strict();

export const submitCodeSchema = runCodeSchema;

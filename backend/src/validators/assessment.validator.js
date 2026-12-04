import mongoose from 'mongoose';
import { z } from 'zod';

export const startAssessmentSchema = z.object({
  type: z.enum(['aptitude', 'technical']),
  topic: z.string().trim().min(1).max(80).optional(),
  difficulty: z.enum(['easy', 'medium', 'hard']).optional(),
  count: z.coerce.number().int().min(5).max(30),
}).strict();

export const submitAssessmentSchema = z.object({
  answers: z.array(z.object({
    questionId: z.string().refine(mongoose.isValidObjectId, 'Invalid question ID'),
    selectedIndex: z.number().int().min(0).max(3),
    timeSpentSec: z.number().int().min(0).max(3600),
  }).strict()).min(1).max(30),
}).strict();

export const objectIdSchema = z.string().refine(mongoose.isValidObjectId, 'Invalid ID');

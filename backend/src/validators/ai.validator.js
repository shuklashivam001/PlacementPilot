import { z } from 'zod';

export const jobDescriptionSchema = z.object({
  description: z.string().trim().min(50).max(20_000),
});

export const resumeJobDescriptionSchema = z.object({
  job_description: z.string().trim().min(50).max(20_000),
});

export const assessmentSchema = z.object({
  track: z.enum(['aptitude', 'technical', 'coding']),
  difficulty: z.enum(['easy', 'medium', 'hard']).default('medium'),
});

export const codingAnswerSchema = z.object({
  attempt_token: z.string().min(1).max(5000),
  answer: z.string().trim().min(1).max(10_000),
});

export const assessmentAttemptSchema = z.object({
  attempt_token: z.string().min(1).max(5000),
  answers: z.record(z.string(), z.string().max(500)),
});

export const interviewSchema = z.object({
  interview_type: z.enum(['hr', 'technical', 'mixed']),
  role: z.string().trim().min(2).max(120),
  focus_areas: z.string().trim().max(2000).default(''),
});

export const interviewAnswerSchema = z.object({
  role: z.string().trim().min(2).max(120),
  interview_type: z.enum(['hr', 'technical', 'mixed']),
  question: z.string().trim().min(1).max(1200),
  evaluation_focus: z.array(z.string().min(1).max(200)).min(1).max(8),
  answer: z.string().trim().min(20).max(5000),
});

export const learningQuestionSchema = z.object({
  question: z.string().trim().min(5).max(2000),
});

export const plannerSchema = z.object({
  target_role: z.string().trim().max(120).default(''),
});

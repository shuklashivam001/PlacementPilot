import mongoose from 'mongoose';
import ApiError from '../utils/ApiError.js';
import * as assessmentService from '../services/assessment.service.js';
import { objectIdSchema } from '../validators/assessment.validator.js';

export const topics = async (_req, res) => {
  res.json({ success: true, data: { topics: await assessmentService.getTopics() } });
};

export const start = async (req, res) => {
  const data = await assessmentService.startAssessment(req.user._id, req.body);
  res.status(201).json({ success: true, data });
};

export const submit = async (req, res) => {
  const id = objectIdSchema.safeParse(req.params.attemptId);
  if (!id.success) throw new ApiError(400, 'Invalid attempt ID');
  res.json({ success: true, data: await assessmentService.submitAssessment(req.user._id, id.data, req.body.answers) });
};

export const history = async (req, res) => {
  res.json({ success: true, data: { attempts: await assessmentService.listAttempts(req.user._id) } });
};

export const detail = async (req, res) => {
  const id = objectIdSchema.safeParse(req.params.id);
  if (!id.success) throw new ApiError(400, 'Invalid attempt ID');
  res.json({ success: true, data: { attempt: await assessmentService.getAttempt(req.user._id, id.data) } });
};

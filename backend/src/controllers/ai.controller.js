import { analyzeJobDescription, analyzeResume, askLearningAssistant, generateAssessment, generatePreparationPlan, gradeCodingAnswer, getAiServiceHealth, reviewInterviewAnswer, startMockInterview } from '../services/aiClient.service.js';
import { getDashboardProgress, getRecentPrepActivities, recordAssessmentActivity, recordInterviewActivity } from '../services/prepActivity.service.js';
import ApiError from '../utils/ApiError.js';
import { createCipheriv, createDecipheriv, createHash, randomBytes, randomUUID } from 'node:crypto';
import env from '../config/env.js';

const assessmentKey = createHash('sha256').update(env.jwtSecret).digest();
const sealAssessment = (payload) => {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', assessmentKey, iv);
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(payload)), cipher.final()]);
  return [iv, cipher.getAuthTag(), encrypted].map((part) => part.toString('base64url')).join('.');
};
const openAssessment = (token) => {
  const [iv, tag, encrypted] = token.split('.').map((part) => Buffer.from(part, 'base64url'));
  if (!iv || iv.length !== 12 || !tag || tag.length !== 16 || !encrypted?.length) throw new Error('Invalid token');
  const decipher = createDecipheriv('aes-256-gcm', assessmentKey, iv);
  decipher.setAuthTag(tag);
  return JSON.parse(Buffer.concat([decipher.update(encrypted), decipher.final()]).toString('utf8'));
};

export const getAiHealth = async (_req, res) => {
  const health = await getAiServiceHealth();
  return res.status(200).json({ success: true, data: health });
};

export const analyzeJob = async (req, res) => {
  const analysis = await analyzeJobDescription(req.body.description);
  return res.status(200).json({ success: true, data: { analysis } });
};

export const analyzeResumeUpload = async (req, res) => {
  if (!req.file) throw new ApiError(400, 'Resume PDF is required');
  const analysis = await analyzeResume(req.file, req.body.job_description);
  return res.status(200).json({ success: true, data: { analysis } });
};

export const createAssessment = async (req, res) => {
  const assessment = await generateAssessment(req.body.track, req.body.difficulty);
  if (req.body.track !== 'coding') {
    const attemptToken = sealAssessment({ userId: String(req.user._id), attemptId: randomUUID(), type: 'mcq', expiresAt: Date.now() + 30 * 60 * 1000, track: req.body.track, answers: assessment.questions.map(({ id, prompt, correct_answer, explanation }) => ({ id, prompt, correct_answer, explanation })) });
    assessment.questions = assessment.questions.map(({ correct_answer, explanation, ...question }) => question);
    return res.status(200).json({ success: true, data: { assessment, attemptToken } });
  }
  const question = assessment.questions[0];
  const attemptToken = sealAssessment({
    userId: String(req.user._id),
    attemptId: randomUUID(),
    type: 'coding',
    expiresAt: Date.now() + 30 * 60 * 1000,
    prompt: question.prompt,
    rubric: question.rubric,
  });
  assessment.questions = assessment.questions.map(({ correct_answer, explanation, ...question }) => question);
  return res.status(200).json({ success: true, data: { assessment, attemptToken } });
};

export const gradeAssessment = async (req, res) => {
  let payload;
  try {
    payload = openAssessment(req.body.attempt_token);
  } catch {
    throw new ApiError(400, 'This practice set expired; generate a new one');
  }
  if (payload.userId !== String(req.user._id)) throw new ApiError(404, 'Assessment attempt not found');
  if (payload.type !== 'mcq' || !payload.attemptId || !Array.isArray(payload.answers) || payload.expiresAt < Date.now()) throw new ApiError(400, 'This practice set expired; generate a new one');
  const results = payload.answers.map((question) => ({
    id: question.id,
    prompt: question.prompt,
    correct: req.body.answers[question.id] === question.correct_answer,
    correct_answer: question.correct_answer,
    explanation: question.explanation,
  }));
  const correct = results.filter((item) => item.correct).length;
  try {
    await recordAssessmentActivity({
      userId: req.user._id,
      activityKey: payload.attemptId,
      category: payload.track,
      correct,
      total: results.length,
      strengths: results.filter((item) => item.correct).map((item) => item.prompt.slice(0, 240)),
      weakAreas: results.filter((item) => !item.correct).map((item) => item.prompt.slice(0, 240)),
    });
  } catch (error) {
    if (error?.code === 11000) throw new ApiError(409, 'This assessment attempt was already submitted');
    throw error;
  }
  return res.status(200).json({ success: true, data: { score: correct, total: results.length, results } });
};

export const gradeCode = async (req, res) => {
  let payload;
  try { payload = openAssessment(req.body.attempt_token); } catch { throw new ApiError(400, 'This coding challenge expired; generate a new one'); }
  if (payload.userId !== String(req.user._id)) throw new ApiError(404, 'Coding attempt not found');
  if (payload.type !== 'coding' || !payload.attemptId || typeof payload.prompt !== 'string' || !Array.isArray(payload.rubric) || payload.expiresAt < Date.now()) {
    throw new ApiError(400, 'This coding challenge expired; generate a new one');
  }
  const grade = await gradeCodingAnswer({ prompt: payload.prompt, rubric: payload.rubric, answer: req.body.answer });
  try {
    await recordAssessmentActivity({
      userId: req.user._id,
      activityKey: payload.attemptId,
      category: 'coding',
      correct: grade.score,
      total: 100,
      strengths: grade.strengths,
      weakAreas: grade.improvements,
    });
  } catch (error) {
    if (error?.code === 11000) throw new ApiError(409, 'This coding challenge was already submitted');
    throw error;
  }
  return res.status(200).json({ success: true, data: { grade } });
};

export const startInterview = async (req, res) => {
  const session = await startMockInterview(req.body);
  return res.status(200).json({ success: true, data: { session } });
};

export const reviewInterview = async (req, res) => {
  const feedback = await reviewInterviewAnswer(req.body);
  await recordInterviewActivity({
    userId: req.user._id,
    role: req.body.role,
    category: req.body.interview_type,
    score: feedback.score,
    strengths: feedback.strengths,
    weakAreas: feedback.improvements,
  });
  return res.status(200).json({ success: true, data: { feedback } });
};

export const askLearningQuestion = async (req, res) => {
  const result = await askLearningAssistant(req.body.question);
  return res.status(200).json({ success: true, data: result });
};

export const getPreparationPlan = async (req, res) => {
  const activities = await getRecentPrepActivities(req.user._id);
  if (!activities.length) {
    return res.status(200).json({
      success: true,
      data: { has_history: false, activities: [], plan: null, message: 'Complete an assessment or mock interview to build your personalized plan.' },
    });
  }
  const plan = await generatePreparationPlan(req.body.target_role, activities);
  return res.status(200).json({
    success: true,
    data: {
      has_history: true,
      activities: activities.map(({ kind, category, title, score, strengths, weakAreas, createdAt }) => ({ kind, category, title, score, strengths, weakAreas, createdAt })),
      plan,
    },
  });
};

export const getProgress = async (req, res) => {
  const progress = await getDashboardProgress(req.user._id);
  return res.status(200).json({ success: true, data: { progress } });
};

import { Router } from 'express';
import { analyzeJob, analyzeResumeUpload, askLearningQuestion, createAssessment, getAiHealth, getPreparationPlan, getProgress, gradeAssessment, gradeCode, reviewInterview, startInterview } from '../controllers/ai.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import validate from '../middleware/validate.js';
import { assessmentAttemptSchema, assessmentSchema, codingAnswerSchema, interviewAnswerSchema, interviewSchema, jobDescriptionSchema, learningQuestionSchema, plannerSchema, resumeJobDescriptionSchema } from '../validators/ai.validator.js';
import { resumeUpload } from '../middleware/resumeUpload.js';

const router = Router();

router.get('/health', protect, getAiHealth);
router.post('/jobs/analyze', protect, validate(jobDescriptionSchema), analyzeJob);
router.post('/resume/analyze', protect, resumeUpload, validate(resumeJobDescriptionSchema), analyzeResumeUpload);
router.post('/assessments', protect, validate(assessmentSchema), createAssessment);
router.post('/assessments/grade', protect, validate(assessmentAttemptSchema), gradeAssessment);
router.post('/assessments/grade-code', protect, validate(codingAnswerSchema), gradeCode);
router.post('/interviews', protect, validate(interviewSchema), startInterview);
router.post('/interviews/answer', protect, validate(interviewAnswerSchema), reviewInterview);
router.post('/learning/ask', protect, validate(learningQuestionSchema), askLearningQuestion);
router.post('/planner', protect, validate(plannerSchema), getPreparationPlan);
router.get('/progress', protect, getProgress);

export default router;

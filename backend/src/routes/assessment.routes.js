import { Router } from 'express';
import { protect } from '../middleware/auth.middleware.js';
import validate from '../middleware/validate.js';
import * as controller from '../controllers/assessment.controller.js';
import { startAssessmentSchema, submitAssessmentSchema } from '../validators/assessment.validator.js';

const router = Router();
router.use(protect);
router.get('/topics', controller.topics);
router.post('/start', validate(startAssessmentSchema), controller.start);
router.get('/attempts', controller.history);
router.get('/attempts/:id', controller.detail);
router.post('/:attemptId/submit', validate(submitAssessmentSchema), controller.submit);

export default router;

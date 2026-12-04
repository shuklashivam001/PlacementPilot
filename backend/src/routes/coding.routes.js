import { Router } from 'express';
import { protect } from '../middleware/auth.middleware.js';
import { codeLimiter } from '../middleware/codeLimiter.js';
import validate from '../middleware/validate.js';
import * as controller from '../controllers/coding.controller.js';
import { runCodeSchema, submitCodeSchema } from '../validators/coding.validator.js';

const router = Router();
router.get('/problems', protect, controller.problems);
router.get('/problems/:slug', protect, controller.problem);
router.post('/problems/:slug/run', protect, codeLimiter, validate(runCodeSchema), controller.run);
router.post('/problems/:slug/submit', protect, codeLimiter, validate(submitCodeSchema), controller.submit);
router.get('/submissions', protect, controller.submissions);

export default router;

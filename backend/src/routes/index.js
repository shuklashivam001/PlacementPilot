import { Router } from 'express';
import healthRoutes from './health.routes.js';
import authRoutes from './auth.routes.js';
import aiRoutes from './ai.routes.js';
import assessmentRoutes from './assessment.routes.js';
import codingRoutes from './coding.routes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/ai', aiRoutes);
router.use('/assessment', assessmentRoutes);
router.use('/coding', codingRoutes);

export default router;

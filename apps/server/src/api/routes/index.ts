import { Router } from 'express';
import jobsRoutes from './jobs.routes';
import tasksRoutes from './tasks.routes';
import candidateRoutes from './candidates.routes';

const router = Router();

router.use('/jobs', jobsRoutes);
router.use('/tasks', tasksRoutes);
router.use('/candidates', candidateRoutes);

export default router;

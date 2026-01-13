import { Router } from 'express';
import {
	createJob,
	getJobById,
	getJobs,
	createSourcingTask,
} from '../controllers/jobs.controller';
import {
	checkJobCache,
	checkJobByIdCache,
} from '../middleware/jobs.middleware';

const router = Router();

router.post('/', createJob);
router.get('/', checkJobCache, getJobs);
router.get('/:id', checkJobByIdCache, getJobById);
router.post('/:id/sourcing-tasks', createSourcingTask);

export default router;

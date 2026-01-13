import { Router } from 'express';
import { getTaskById } from '../controllers/tasks.controller';

const router = Router();

router.get('/:taskId', getTaskById);

export default router;

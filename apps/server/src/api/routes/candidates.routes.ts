import { Router } from 'express';
import {
	getCandidatesByJobId,
	scoreCandidate,
	outreachCandidate,
	getCandidateById,
	simulateResponse,
} from '../controllers/candidates.controller';
import {
	checkJobCandidatesCache,
	checkOutreachCache,
} from '../middleware/candidates.middleware';

const router = Router();

router.get('/job/:jobId', checkJobCandidatesCache, getCandidatesByJobId);
router.post('/:id/scores', scoreCandidate);
router.post('/:id/outreach', checkOutreachCache, outreachCandidate);

// New Routes
router.get('/:id', getCandidateById); // For details page
router.post('/:id/responses', simulateResponse);

export default router;

import { Request, Response, NextFunction } from 'express';
import { CandidateRepository } from '../../repositories/CandidateRepository';
import { JobRepository } from '../../repositories/JobRepository';
import { MessageRepository } from '../../repositories/MessageRepository';
import { ScoringService } from '../../services/scoring/ScoringService';
import { OutreachService } from '../../services/outreach/OutreachService';
import { ResponseService } from '../../services/response/ResponseService';
import { CacheService } from '../../services/CacheService';

const candidateRepository = new CandidateRepository();
const messageRepository = new MessageRepository();
// const jobRepository = new JobRepository();

export const getCandidatesByJobId = async (
	req: Request,
	res: Response,
	next: NextFunction
) => {
	try {
		const { jobId } = req.params;

		// 1. Check Cache Hit (middleware populated this)
		if ((req as any).isCacheHit && (req as any).cacheData) {
			return res.status(200).json({
				success: true,
				source: 'cache',
				data: (req as any).cacheData,
			});
		}

		// Validation handled by middleware

		// 2. Fetch from DB
		const candidates = await candidateRepository.findByJobId(jobId);

		// 3. Update Cache
		const key = `candidates:job:${jobId}`;
		await CacheService.set(key, JSON.stringify(candidates), 300); // Cache for 5 mins

		res.status(200).json({ success: true, data: candidates });
	} catch (error) {
		console.error('Get Candidates Error:', error);
		next(error);
	}
};

export const getCandidateById = async (
	req: Request,
	res: Response,
	next: NextFunction
) => {
	try {
		const { id } = req.params;
		const candidate = await candidateRepository.findById(id);
		if (!candidate)
			return res
				.status(404)
				.json({ success: false, error: 'Candidate not found' });

		// Fetch latest outreach message
		const message = await messageRepository.findLatestByCandidateId(id);

		res.status(200).json({
			success: true,
			data: {
				...candidate.toObject(),
				outreach: message
					? {
							status: message.status,
							content: message.content,
							sentAt: message.createdAt,
						}
					: null,
			},
		});
	} catch (error) {
		console.error('Get Candidate Error:', error);
		next(error);
	}
};

export const scoreCandidate = async (
	req: Request,
	res: Response,
	next: NextFunction
) => {
	try {
		const { id } = req.params;
		const service = new ScoringService();
		const result = await service.scoreCandidate(id);
		res.status(200).json({ success: true, data: result });
	} catch (error) {
		console.error('Scoring Error:', error);
		next(error);
	}
};

export const outreachCandidate = async (
	req: Request,
	res: Response,
	next: NextFunction
) => {
	try {
		const { id } = req.params;
		const { jobId } = req.body;

		// Validation handled by middleware

		const service = new OutreachService();
		const task = await service.createOutreachTask(id, jobId);

		res.status(200).json({
			success: true,
			data: {
				taskId: task._id,
				status: task.status,
			},
		});
	} catch (error) {
		console.error('Outreach Error:', error);
		next(error);
	}
};

export const simulateResponse = async (
	req: Request,
	res: Response,
	next: NextFunction
) => {
	try {
		const { id } = req.params;
		const { response } = req.body;

		// Validation handled by middleware

		const service = new ResponseService();
		const task = await service.createResponseTask(id, response);

		res.status(200).json({
			success: true,
			data: {
				taskId: task._id,
				status: task.status,
			},
		});
	} catch (error) {
		console.error('Response Simulation Error:', error);
		next(error);
	}
};

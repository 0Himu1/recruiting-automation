import { Request, Response, NextFunction } from 'express';
import { CacheService } from '../../services/CacheService';

export const checkJobCandidatesCache = async (
	req: Request,
	res: Response,
	next: NextFunction
) => {
	try {
		const { jobId } = req.params;
		if (!jobId) return next();

		const key = `candidates:job:${jobId}`;
		const cachedData = await CacheService.get(key);

		if (cachedData) {
			req.isCacheHit = true;
			req.cacheData = JSON.parse(cachedData);
			console.log(`Cache HIT for key: ${key}`);
		} else {
			req.isCacheHit = false;
			console.log(`Cache MISS for key: ${key}`);
		}

		next();
	} catch (error) {
		console.error('Cache Middleware Error:', error);
		next();
	}
};

import Message from '../../models/Message.model';

export const checkOutreachCache = async (
	req: Request,
	res: Response,
	next: NextFunction
) => {
	try {
		const { id: candidateId } = req.params;
		const { jobId } = req.body;

		if (!candidateId || !jobId) return next();

		const cacheKey = `outreach:msg:${candidateId}:${jobId}`;

		// 1. Check Redis
		const cachedContent = await CacheService.get(cacheKey);
		if (cachedContent) {
			console.log(`[Outreach] Cache HIT for ${cacheKey}`);
			return res.status(200).json({
				success: true,
				data: {
					status: 'completed',
					result: { messageContent: cachedContent },
				},
			});
		}

		// 2. Check DB
		const existingMessage = await Message.findOne({ candidateId, jobId });
		if (existingMessage) {
			console.log(`[Outreach] DB HIT for ${candidateId}`);
			// Populate cache for next time
			await CacheService.set(cacheKey, existingMessage.content, 86400); // 24h

			return res.status(200).json({
				success: true,
				data: {
					status: 'completed',
					result: { messageContent: existingMessage.content },
				},
			});
		}

		next();
	} catch (error) {
		console.error('Outreach Cache Middleware Error:', error);
		next();
	}
};

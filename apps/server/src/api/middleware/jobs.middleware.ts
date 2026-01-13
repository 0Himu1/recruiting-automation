import { Request, Response, NextFunction } from 'express';
import { CacheService } from '../../services/CacheService';

// Extend Express Request interface
declare global {
	namespace Express {
		interface Request {
			isCacheHit?: boolean;
			cacheData?: any;
		}
	}
}

export const checkJobCache = async (
	req: Request,
	res: Response,
	next: NextFunction
) => {
	try {
		const page = req.query.page || '1';
		const limit = req.query.limit || '10';

		// Key format: jobs:page:1:limit:10
		const key = `jobs:page:${page}:limit:${limit}`;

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
		next(); // Proceed even if cache fails
	}
};

export const checkJobByIdCache = async (
	req: Request,
	res: Response,
	next: NextFunction
) => {
	try {
		const { id } = req.params;
		if (!id) return next();

		const key = `jobs:id:${id}`;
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

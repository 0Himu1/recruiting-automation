import { Request, Response } from 'express';
import Job from '../../models/Job.model';
import { CacheService } from '../../services/CacheService';
import { QueueService } from '../../services/QueueService';
import { SourcingService } from '../../services/sourcing/SourcingService';

const sourcingService = new SourcingService();

export const createJob = async (req: Request, res: Response) => {
	try {
		const job = new Job(req.body);
		await job.save();
		// Add to Cache Queue (Write-Behind)
		await QueueService.addCacheJob(job.toObject());
		res.status(201).json({ success: true, data: job });
	} catch (error) {
		res.status(500).json({ success: false, error: 'Internal Server Error' });
	}
};

export const createSourcingTask = async (req: Request, res: Response) => {
	try {
		const { id } = req.params;
		const { query, limit } = req.body;

		if (!query) {
			return res
				.status(400)
				.json({ success: false, error: 'Query is required' });
		}

		const task = await sourcingService.createSourcingTask(id, query, limit);

		res.status(202).json({
			success: true,
			data: {
				taskId: task._id,
				status: task.status,
			},
		});
	} catch (error) {
		console.error('Sourcing Task Error:', error);
		res
			.status(500)
			.json({ success: false, error: 'Failed to create sourcing task' });
	}
};

export const getJobs = async (req: Request, res: Response) => {
	try {
		// 1. Check Cache Hit
		if (req.isCacheHit && req.cacheData) {
			return res
				.status(200)
				.json({ success: true, data: req.cacheData, source: 'cache' });
		}

		// 2. Fetch from DB
		// Basic pagination logic (would need Query helper)
		const page = parseInt(req.query.page as string) || 1;
		const limit = parseInt(req.query.limit as string) || 10;

		const jobs = await Job.find()
			.sort({ createdAt: -1 })
			.skip((page - 1) * limit)
			.limit(limit);

		// 3. Set Cache
		const key = `jobs:page:${page}:limit:${limit}`;
		await CacheService.set(key, JSON.stringify(jobs), 60 * 5); // 5 Minutes TTL

		res.status(200).json({ success: true, data: jobs, source: 'db' });
	} catch (error) {
		res.status(500).json({ success: false, error: 'Failed to fetch jobs' });
	}
};

export const getJobById = async (req: Request, res: Response) => {
	try {
		// 1. Check Cache
		if (req.isCacheHit && req.cacheData) {
			return res
				.status(200)
				.json({ success: true, data: req.cacheData, source: 'cache' });
		}

		// 2. Fetch from DB
		const job = await Job.findById(req.params.id);
		if (!job) {
			return res.status(404).json({ success: false, error: 'Job not found' });
		}

		// 3. Set Cache
		const key = `jobs:id:${req.params.id}`;
		await CacheService.set(key, JSON.stringify(job), 60 * 60); // 1 Hour TTL

		res.status(200).json({ success: true, data: job, source: 'db' });
	} catch (error) {
		res.status(500).json({ success: false, error: 'Failed to fetch job' });
	}
};

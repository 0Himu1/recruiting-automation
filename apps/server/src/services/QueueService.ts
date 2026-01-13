import {
	sourcingQueue,
	outreachQueue,
	cacheQueue,
	responseQueue,
	QUEUE_NAMES,
} from '../config/queue';

export class QueueService {
	static async addCacheJob(jobData: any) {
		return await cacheQueue.add(QUEUE_NAMES.CACHE, jobData);
	}
	static async addSourcingJob(taskId: string, jobId: string, query: string) {
		return await sourcingQueue.add(QUEUE_NAMES.SOURCING, {
			taskId,
			jobId,
			query,
		});
	}

	static async addOutreachJob(
		taskId: string,
		candidateId: string,
		jobId: string
	) {
		return await outreachQueue.add(QUEUE_NAMES.OUTREACH, {
			taskId,
			candidateId,
			jobId,
		});
	}

	static async addResponseJob(
		taskId: string,
		candidateId: string,
		response: string
	) {
		return await responseQueue.add(QUEUE_NAMES.RESPONSE, {
			taskId,
			candidateId,
			response,
		});
	}
}

import { SerperProvider } from '../providers/SerperProvider';
import { ApifyProvider } from '../providers/ApifyProvider'; // Import
import { Deduplicator } from './deduplicator';
import Candidate from '../../models/Candidate.model';
import Task from '../../models/Task.model';
import { IScraperProvider } from '../providers/interfaces/IScraperProvider';
import { QueueService } from '../QueueService';
import { CacheService } from '../CacheService';

export class SourcingService {
	private provider: IScraperProvider;
	private activeProvider: string = 'apify'; // 'serper' or 'apify'

	constructor() {
		if (this.activeProvider === 'apify') {
			this.provider = new ApifyProvider(process.env.APIFY_API_TOKEN || '');
		} else {
			this.provider = new SerperProvider(process.env.SERPER_API_KEY || '');
		}
	}

	/**
	 * Entry point for API: Creates a Task record and queues a job.
	 */
	async createSourcingTask(jobId: string, query: string, limit: number = 10) {
		// 1. Create a Task record in DB
		const task = new Task({
			type: 'SOURCING',
			status: 'queued',
			jobId,
			data: { query, limit },
		});
		await task.save();

		// 2. Add to Queue
		await QueueService.addSourcingJob(task._id.toString(), jobId, query);

		return task;
	}

	/**
	 * Logic executed by Worker: Performs search and updates DB.
	 * Returns the list of saved candidates.
	 */
	async processSourcingTask(jobId: string, query: string): Promise<any[]> {
		// 1. Scrape
		const rawCandidates = await this.provider.search(query, 10);

		// 2. Deduplicate
		const newCandidates = await Deduplicator.filterDuplicates(rawCandidates);

		// 3. Save
		const savedCandidates = [];
		for (const c of newCandidates) {
			if (c) {
				const candidate = new Candidate({
					...c,
					jobId,
					status: 'new',
				});
				await candidate.save();
				savedCandidates.push(candidate);
			}
		}

		// 4. Invalidate Cache
		// Because we've added new candidates, the old cache for this job (if any) is stale.
		// We invalidate it so the next fetch will hit the DB and re-cache the updated list.
		await CacheService.clear(`candidates:job:${jobId}`);

		return savedCandidates;
	}
}

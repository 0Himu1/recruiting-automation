import { Job } from 'bullmq';
import { CacheService } from '../../services/CacheService';
import { IJob } from '@recruiting/shared';

export const cacheProcessor = async (job: Job) => {
	try {
		const jobData = job.data as IJob;
		console.log(`Processing Cache Update for Job: ${jobData._id}`);

		// 1. Cache the specific Job ID
		if (jobData._id) {
			await CacheService.set(
				`jobs:id:${jobData._id}`,
				JSON.stringify(jobData),
				60 * 60
			);
		}

		// 2. Update List Cache (Example: Page 1, Limit 10)
		// "Write-Behind" Logic: Fetch current page 1 cache, update it, and save back.
		const page1Key = 'jobs:page:1:limit:10';
		const cachedList = await CacheService.get(page1Key);

		if (cachedList) {
			let jobsList: IJob[] = JSON.parse(cachedList);

			// Add new job to the beginning
			jobsList.unshift(jobData);

			// Maintain limit (10)
			if (jobsList.length > 10) {
				jobsList = jobsList.slice(0, 10);
			}

			await CacheService.set(page1Key, JSON.stringify(jobsList), 60 * 5);
			console.log('Updated Job List Cache (Page 1)');
		} else {
			// Option: Logic to fetch from DB if cache is empty is usually done by the Read-Through controller.
			// We can just leave it empty and let the next read populate it.
			console.log('Page 1 Cache missing, skipping update.');
		}
	} catch (error) {
		console.error('Cache Processor Error:', error);
		throw error;
	}
};

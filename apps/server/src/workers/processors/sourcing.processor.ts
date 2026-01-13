import { Job } from 'bullmq';
import { SourcingService } from '../../services/sourcing/SourcingService';
import Task from '../../models/Task.model';

const sourcingService = new SourcingService();

export const sourcingProcessor = async (job: Job) => {
	const { taskId, jobId, query } = job.data;
	console.log(
		`[SourcingWorker] Processing job ${job.id} for Task ${taskId} (JobId: ${jobId})`
	);

	try {
		// 1. Update Task to Processing
		console.log(
			`[SourcingWorker] Updating Task ${taskId} status to 'processing'`
		);
		await Task.findByIdAndUpdate(taskId, { status: 'processing' });

		// 2. Execute Sourcing
		console.log(`[SourcingWorker] Invoking SourcingService for Task ${taskId}`);
		const candidates = await sourcingService.processSourcingTask(jobId, query);

		// 3. Update Task to Completed
		await Task.findByIdAndUpdate(taskId, {
			status: 'completed',
			result: {
				candidatesCount: candidates.length,
				candidates: candidates.map(c => c._id),
			},
		});

		console.log(
			`[SourcingWorker] Task ${taskId} completed. Found ${candidates.length} candidates.`
		);
	} catch (error: any) {
		console.error(`[SourcingWorker] Task ${taskId} failed:`, error);
		await Task.findByIdAndUpdate(taskId, {
			status: 'failed',
			error: error.message,
		});
		throw error;
	}
};

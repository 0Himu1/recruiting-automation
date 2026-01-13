import { Job } from 'bullmq';
import Task from '../../models/Task.model';
import { OutreachService } from '../../services/outreach/OutreachService';

export const outreachProcessor = async (job: Job) => {
	const { taskId, candidateId, jobId } = job.data;
	console.log(
		`[OutreachWorker] Processing Task ${taskId} for Candidate ${candidateId}`
	);

	try {
		// 1. Update Task to Processing
		await Task.findByIdAndUpdate(taskId, { status: 'processing' });

		// 2. Run Service
		const service = new OutreachService();
		const message = await service.processOutreachTask(
			taskId,
			candidateId,
			jobId
		);

		// 3. Update Task to Completed
		await Task.findByIdAndUpdate(taskId, {
			status: 'completed',
			result: {
				messageId: message?._id,
				status: 'sent',
				messageContent: message?.content,
			},
		});

		console.log(`[OutreachWorker] Task ${taskId} completed.`);
	} catch (error: any) {
		console.error(`[OutreachWorker] Task ${taskId} failed:`, error);
		await Task.findByIdAndUpdate(taskId, {
			status: 'failed',
			error: error.message,
		});
		throw error;
	}
};

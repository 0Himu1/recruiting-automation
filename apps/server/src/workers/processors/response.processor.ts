import { Job } from 'bullmq';
import Task from '../../models/Task.model';
import { ResponseService } from '../../services/response/ResponseService';

export const responseProcessor = async (job: Job) => {
	const { taskId, candidateId, response } = job.data;
	console.log(
		`[ResponseWorker] Processing Task ${taskId} for Candidate ${candidateId}`
	);

	try {
		await Task.findByIdAndUpdate(taskId, { status: 'processing' });

		const service = new ResponseService();
		const result = await service.processResponseTask(
			taskId,
			candidateId,
			response
		);

		await Task.findByIdAndUpdate(taskId, {
			status: 'completed',
			result: result,
		});

		console.log(`[ResponseWorker] Task ${taskId} completed.`);
	} catch (error: any) {
		console.error(`[ResponseWorker] Task ${taskId} failed:`, error);
		await Task.findByIdAndUpdate(taskId, {
			status: 'failed',
			error: error.message,
		});
		throw error;
	}
};

import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app';
import { env } from '../src/config/env';

beforeAll(async () => {
	// Connect to MongoDB
	if (mongoose.connection.readyState === 0) {
		await mongoose.connect(env.MONGO_URI);
	}
});

afterAll(async () => {
	// Force close connection
	await mongoose.connection.close();
});

describe('Sourcing Task Integration Test', () => {
	jest.setTimeout(60000); // 1 minute timeout for sourcing

	it('should iterate through jobs, create a task, and poll until completion', async () => {
		// 1. Fetch all jobs
		console.log('1. Fetching all jobs...');
		const jobsRes = await request(app).get('/api/jobs');

		expect(jobsRes.status).toBe(200);
		const jobs = jobsRes.body.data;

		if (!jobs || jobs.length === 0) {
			console.warn('No jobs found. Skipping task creation. (Seed DB first)');
			return;
		}

		// Pick random job
		const job = jobs[Math.floor(Math.random() * jobs.length)];
		console.log(`Picked Job: ${job.title} (${job._id})`);

		// 2. Create Sourcing Task
		console.log('2. Creating Sourcing Task...');
		const query = `${job.title}`;
		const taskRes = await request(app)
			.post(`/api/jobs/${job._id}/sourcing-tasks`)
			.send({ query, limit: 5 });

		expect(taskRes.status).toBe(202);
		const taskId = taskRes.body.data.taskId;
		const initialStatus = taskRes.body.data.status;
		console.log(`Task Created. ID: ${taskId}, Status: ${initialStatus}`);

		expect(taskId).toBeDefined();

		// 3. Poll Task Status
		console.log('3. Polling Task Status...');
		let status = initialStatus;
		let attempts = 0;
		const maxAttempts = 30; // 30 seconds max

		while (
			status !== 'completed' &&
			status !== 'failed' &&
			attempts < maxAttempts
		) {
			await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1s
			attempts++;

			const statusRes = await request(app).get(`/api/tasks/${taskId}`);
			const newStatus = statusRes.body.data.status;

			if (newStatus !== status) {
				console.log(`\nStatus changed: ${status} -> ${newStatus}`);
				status = newStatus;
			} else {
				// Stdout write doesn't work well in Jest/Node environment consistently without newline
				// so we just log periodically or silently wait
			}
		}

		console.log(`\nTask Finished with status: ${status}`);

		// 4. Verification
		if (status === 'completed') {
			const finalRes = await request(app).get(`/api/tasks/${taskId}`);
			expect(finalRes.body.data.result).toBeDefined();
			console.log(
				'Result:',
				JSON.stringify(finalRes.body.data.result, null, 2)
			);
			expect(finalRes.body.data.result.candidates.length).toBeGreaterThan(0);
		} else if (status === 'failed') {
			const finalRes = await request(app).get(`/api/tasks/${taskId}`);
			console.error('Error:', finalRes.body.data.error);
			// Fail test if task failed
			throw new Error(`Task failed: ${finalRes.body.data.error}`);
		} else {
			throw new Error('Task timed out');
		}
	});
});

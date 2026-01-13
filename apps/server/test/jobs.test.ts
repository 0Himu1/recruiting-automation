import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app'; // Make sure app is exported from src/app.ts
import { CacheService } from '../src/services/CacheService';
import testJobs from './jobs.data.json';
import { env } from '../src/config/env';

// We need to connect to the real DB/Redis as per user request to "populate" it
// CAUTION: This will write to the connected database.

beforeAll(async () => {
	// Connect to MongoDB
	if (mongoose.connection.readyState === 0) {
		await mongoose.connect(env.MONGO_URI);
	}
	// Redis connection is handled inside CacheService on first use
});

afterAll(async () => {
	await mongoose.connection.close();
	// Force exit is handled by jest config, but good practice to close
});

describe('Jobs API Integration Test', () => {
	let createdJobIds: string[] = [];

	// 1. Populate Database
	it('should populate the database with 10 jobs', async () => {
		console.log('Seeding database with jobs...');

		for (const jobData of testJobs) {
			const res = await request(app).post('/api/jobs').send(jobData);

			expect(res.status).toBe(201);
			expect(res.body.success).toBe(true);
			expect(res.body.data.title).toBe(jobData.title);

			if (res.body.data._id) {
				createdJobIds.push(res.body.data._id);
			}
		}

		expect(createdJobIds.length).toBe(10);
		console.log(`Successfully created ${createdJobIds.length} jobs.`);
	}, 60000); // Increased timeout for multiple requests

	// 2. Test List Caching
	it('should return cache miss on first list request and cache hit on second', async () => {
		// Clear specific cache key to ensure clean slate for this test
		const listKey = 'jobs:page:1:limit:10';
		await CacheService.clear(listKey); // Note: You might need to expose a delete/clear method or use pattern

		// Request 1: Cache Miss
		const res1 = await request(app).get('/api/jobs?page=1&limit=10');
		expect(res1.status).toBe(200);
		expect(res1.body.source).toBe('db');
		const firstTime = Date.now();

		// Request 2: Cache Hit
		const res2 = await request(app).get('/api/jobs?page=1&limit=10');
		const secondTime = Date.now();

		expect(res2.status).toBe(200);
		// Note: The controller logic sets cache AFTER response for "db" source (write-through/aside),
		// so the subsequent request should hit cache.
		expect(res2.body.source).toBe('cache');
		expect(res2.body.data.length).toBeGreaterThan(0);

		console.log('List Cache Test Passed.');
	});

	// 3. Test ID Caching (Write-Behind verification is tricky in async test, but we can test read-through)
	it('should return jobs by ID (forcing cache population if needed)', async () => {
		const jobId = createdJobIds[0];

		// Ensure cache is clear for this ID (optional, but good for testing read-through)
		// Note: The POST request might have already triggered the write-behind cache.
		// Let's just check if we can get it.

		const res = await request(app).get(`/api/jobs/${jobId}`);
		expect(res.status).toBe(200);
		expect(res.body.success).toBe(true);
		expect(res.body.data._id).toBe(jobId);

		// We can't strictly guarantee 'db' or 'cache' here because the background worker
		// might have already populated the cache.
		// But we can check that if we request it AGAIN, it should definitely be 'cache'.

		const res2 = await request(app).get(`/api/jobs/${jobId}`);
		expect(res2.status).toBe(200);
		expect(res2.body.source).toBe('cache');

		console.log('ID Cache Test Passed.');
	});
});

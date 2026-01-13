import { Worker } from 'bullmq';
import {
	sourcingQueue,
	outreachQueue,
	cacheQueue,
	responseQueue,
	QUEUE_NAMES,
} from '../config/queue';
import { cacheProcessor } from './processors/cache.processor';
import { sourcingProcessor } from './processors/sourcing.processor';
import { outreachProcessor } from './processors/outreach.processor';
import { responseProcessor } from './processors/response.processor';

import Database from '../config/database';

// Connect to Database for Workers
Database.getConnection();

export const startWorkers = () => {
	console.log('Starting Background Workers...');

	// Sourcing Worker
	const sourcingWorker = new Worker(QUEUE_NAMES.SOURCING, sourcingProcessor, {
		connection: sourcingQueue.opts.connection,
		concurrency: 5,
	});

	sourcingWorker.on('completed', job => {
		console.log(`[Sourcing] Job ${job.id} completed!`);
	});

	sourcingWorker.on('failed', (job, err) => {
		console.error(`[Sourcing] Job ${job?.id} failed: ${err}`);
	});

	// Cache Worker
	const cacheWorker = new Worker(QUEUE_NAMES.CACHE, cacheProcessor, {
		connection: cacheQueue.opts.connection,
	});

	// Outreach Worker
	new Worker(QUEUE_NAMES.OUTREACH, outreachProcessor, {
		connection: outreachQueue.opts.connection,
	});

	// Response Worker
	new Worker(QUEUE_NAMES.RESPONSE, responseProcessor, {
		connection: responseQueue.opts.connection,
	});
};

startWorkers();

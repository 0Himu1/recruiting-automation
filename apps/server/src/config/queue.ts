import { Queue, QueueOptions } from 'bullmq';
import { env } from './env';

const connectionOptions: QueueOptions = {
	connection: {
		host: env.REDIS_HOST,
		port: parseInt(env.REDIS_PORT),
		password: env.REDIS_PASSWORD || undefined,
		...(process.env.REDIS_TLS_ENABLED === 'true' ? { tls: {} } : {}),
	},
};

// Queue Names
export const QUEUE_NAMES = {
	SOURCING: 'sourcing',
	OUTREACH: 'outreach',
	CACHE: 'cache',
	RESPONSE: 'response',
} as const;

// Create Queues (Singleton)
export const sourcingQueue = new Queue(QUEUE_NAMES.SOURCING, connectionOptions);
export const outreachQueue = new Queue(QUEUE_NAMES.OUTREACH, connectionOptions);
export const cacheQueue = new Queue(QUEUE_NAMES.CACHE, connectionOptions);
export const responseQueue = new Queue(QUEUE_NAMES.RESPONSE, connectionOptions);

// Helper to create Worker connection
export const getWorkerConnection = () => connectionOptions;

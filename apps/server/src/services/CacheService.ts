import { createClient, RedisClientType } from 'redis';
import { env } from '../config/env';

class RedisManager {
	private static instance: RedisManager;
	private client: RedisClientType;
	private isConnecting: boolean = false;

	private constructor() {
		this.client = createClient({
			url: `redis://${env.REDIS_HOST}:${env.REDIS_PORT}`,
			password: env.REDIS_PASSWORD || undefined,
			...(process.env.REDIS_TLS_ENABLED === 'true'
				? { socket: { tls: true } }
				: {}),
			socket: {
				reconnectStrategy: retries => {
					if (retries > 5) return new Error('Max retries reached');
					return Math.min(retries * 50, 2000);
				},
			},
		});

		this.client.on('error', (err: any) => {
			// Log but don't crash
			console.error('Redis Client Error:', err.message);
		});
	}

	public static getInstance(): RedisManager {
		if (!RedisManager.instance) {
			RedisManager.instance = new RedisManager();
		}
		return RedisManager.instance;
	}

	public async getClient(): Promise<RedisClientType | null> {
		if (this.client.isOpen) return this.client;

		if (this.isConnecting) return null; // Prevent concurrent connection attempts spam

		try {
			this.isConnecting = true;
			await this.client.connect();
			this.isConnecting = false;
			return this.client;
		} catch (error) {
			this.isConnecting = false;
			console.error('Failed to connect to Redis:', error);
			return null;
		}
	}
}

export class CacheService {
	static async get(key: string): Promise<string | null> {
		try {
			const redis = RedisManager.getInstance();
			const client = await redis.getClient();
			if (!client || !client.isOpen) return null;

			return await client.get(key);
		} catch (error) {
			console.error('Cache Get Error (Fallback to DB):', error);
			return null;
		}
	}

	static async set(
		key: string,
		// eslint-disable-next-line @typescript-eslint/explicit-module-boundary-types
		value: any,
		ttlSeconds: number = 3600
	): Promise<void> {
		try {
			const redis = RedisManager.getInstance();
			const client = await redis.getClient();
			if (!client || !client.isOpen) return;

			const stringValue =
				typeof value === 'string' ? value : JSON.stringify(value);
			await client.set(key, stringValue, { EX: ttlSeconds });
		} catch (error) {
			console.error('Cache Set Error:', error);
		}
	}

	static async clear(pattern: string): Promise<void> {
		try {
			const redis = RedisManager.getInstance();
			const client = await redis.getClient();
			if (!client || !client.isOpen) return;

			const keys = await client.keys(pattern);
			if (keys.length > 0) {
				await client.del(keys);
			}
		} catch (error) {
			console.error('Cache Clear Error:', error);
		}
	}
}

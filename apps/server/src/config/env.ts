import { z } from 'zod';
import dotenv from 'dotenv';
import path from 'path';

// Load .env from root or local
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const envSchema = z.object({
	NODE_ENV: z
		.enum(['development', 'production', 'test'])
		.default('development'),
	PORT: z.string().default('3001'),

	// Database
	MONGO_URI: z.string(),

	// Redis
	REDIS_HOST: z.string().default('localhost'),
	REDIS_PORT: z.string().default('6379'),
	REDIS_PASSWORD: z.string().optional(),

	// APIs
	OPENAI_API_KEY: z.string().optional(), // Made optional for now to prevent startup crash if not set
	SERPER_API_KEY: z.string().optional(),
	GEMINI_API_KEY: z.string().optional(),
	GROQ_API_KEY: z.string().optional(),
	APIFY_API_TOKEN: z.string().optional(),
});

export const env = envSchema.parse(process.env);

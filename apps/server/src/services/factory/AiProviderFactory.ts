import { GroqProvider } from '../providers/GroqProvider';
import { GeminiProvider } from '../providers/GeminiProvider';
import { env } from '../../config/env';

export interface IAiProvider {
	generateScore(
		candidateProfile: string,
		jobRequirements: string
	): Promise<{ score: number; reasoning: string }>;

	generateMessage(candidate: any, job: any): Promise<string>;

	classifyIntent(
		response: string
	): Promise<'INTERESTED' | 'NOT_INTERESTED' | 'UNCLEAR'>;
}

export type AiProviderType = 'groq' | 'gemini';

export class AiProviderFactory {
	static getProvider(type: AiProviderType = 'groq'): IAiProvider {
		switch (type) {
			case 'groq':
				return new GroqProvider(env.GROQ_API_KEY || '');
			case 'gemini':
				return new GeminiProvider(env.GEMINI_API_KEY || '');
			default:
				throw new Error(`Unsupported AI Provider: ${type}`);
		}
	}
}

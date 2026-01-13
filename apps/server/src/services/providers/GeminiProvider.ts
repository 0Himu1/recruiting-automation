import { GoogleGenAI } from '@google/genai';
import { IAiProvider } from '../factory/AiProviderFactory';
import {
	SCORING_PROMPT,
	OUTREACH_PROMPT,
	INTENT_PROMPT,
} from '../../config/prompts';

export class GeminiProvider implements IAiProvider {
	private client: GoogleGenAI;
	private model: string;

	constructor(apiKey: string) {
		if (!apiKey) {
			throw new Error('Gemini API Key is missing');
		}
		this.client = new GoogleGenAI({ apiKey });
		this.model = 'gemini-2.0-flash-exp';
	}

	async generateScore(
		candidateProfile: string,
		jobRequirements: string
	): Promise<{ score: number; reasoning: string }> {
		const prompt = SCORING_PROMPT.replace(
			'{jobRequirements}',
			jobRequirements
		).replace('{candidateProfile}', candidateProfile);

		try {
			const response = await this.client.models.generateContent({
				model: this.model,
				contents: [
					{
						role: 'user',
						parts: [{ text: prompt }],
					},
				],
				config: {
					responseMimeType: 'application/json',
				},
			});

			const text = response.text;
			if (typeof text !== 'string') {
				throw new Error('Empty response from AI or invalid format');
			}

			const data = JSON.parse(text);

			return {
				score: typeof data.score === 'number' ? data.score : 0,
				reasoning: data.reasoning || 'No reasoning provided.',
			};
		} catch (error: any) {
			console.error('Gemini API Error:', error);

			// Map HTTP errors to friendly messages
			if (error.status === 400 || error.message?.includes('400'))
				throw new Error('Bad Request: Invalid prompt or data.');
			if (error.status === 401 || error.message?.includes('401'))
				throw new Error('Invalid API Key.');
			if (error.status === 403 || error.message?.includes('403'))
				throw new Error('Access Denied: Check model permissions.');
			if (error.status === 404 || error.message?.includes('404'))
				throw new Error('Model Not Found.');
			if (error.status === 429 || error.message?.includes('429'))
				throw new Error('Quota Exceeded: Please try again later.');
			if (error.status === 500 || error.message?.includes('500'))
				throw new Error('Internal AI Service Error.');
			if (error.status === 503 || error.message?.includes('503'))
				throw new Error('AI Service Unavailable.');

			throw new Error(`AI Error: ${error.message}`);
		}
	}
	async generateMessage(candidate: any, job: any): Promise<string> {
		const prompt = OUTREACH_PROMPT.replace(
			'{company}',
			job.company || 'our company'
		)
			.replace('{candidateName}', candidate.name)
			.replace('{jobTitle}', job.title)
			.replace('{jobDescription}', job.description)
			.replace('{candidateName}', candidate.name)
			.replace('{candidateBio}', candidate.bio || 'N/A')
			.replace('{candidateRole}', candidate.currentRole || 'N/A')
			.replace('{candidateCompany}', candidate.company || 'N/A');

		try {
			const response = await this.client.models.generateContent({
				model: this.model,
				contents: [{ role: 'user', parts: [{ text: prompt }] }],
			});
			const text = response.text;
			return typeof text === 'string' ? text : 'Failed to generate message.';
		} catch (error: any) {
			console.error('Gemini Message Error:', error);
			throw new Error('Failed to generate outreach message.');
		}
	}
	async classifyIntent(
		response: string
	): Promise<'INTERESTED' | 'NOT_INTERESTED' | 'UNCLEAR'> {
		const prompt = INTENT_PROMPT.replace('{response}', response);

		try {
			const result = await this.client.models.generateContent({
				model: this.model,
				contents: [{ role: 'user', parts: [{ text: prompt }] }],
			});
			const intent = result.text?.trim().toUpperCase();
			if (['INTERESTED', 'NOT_INTERESTED', 'UNCLEAR'].includes(intent || '')) {
				return intent as 'INTERESTED' | 'NOT_INTERESTED' | 'UNCLEAR';
			}
			return 'UNCLEAR';
		} catch (error: any) {
			console.error('Gemini Intent Error:', error);
			throw new Error('Failed to classify intent.');
		}
	}
}

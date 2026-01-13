import Groq from 'groq-sdk';
import { IAiProvider } from '../factory/AiProviderFactory';
import {
	SCORING_PROMPT,
	OUTREACH_PROMPT,
	INTENT_PROMPT,
} from '../../config/prompts';

export class GroqProvider implements IAiProvider {
	private client: Groq;
	private model: string;

	constructor(apiKey: string) {
		if (!apiKey) {
			throw new Error('Groq API Key is missing');
		}
		this.client = new Groq({ apiKey });
		this.model = 'openai/gpt-oss-120b'; // Updated to active model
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
			const completion = await this.client.chat.completions.create({
				messages: [
					{
						role: 'user',
						content: prompt,
					},
				],
				model: this.model,
				response_format: { type: 'json_object' }, // Groq supports JSON mode
			});

			const content = completion.choices[0]?.message?.content;

			if (!content) {
				throw new Error('Empty response from AI');
			}

			const data = JSON.parse(content);

			return {
				score: typeof data.score === 'number' ? data.score : 0,
				reasoning: data.reasoning || 'No reasoning provided.',
			};
		} catch (error: any) {
			console.error('Groq API Error:', error);

			// Map standard HTTP errors based on Groq API docs
			if (error.status === 400 || error.message?.includes('400'))
				throw new Error('Bad Request: Invalid prompt or model decommissioned.');
			if (error.status === 401 || error.message?.includes('401'))
				throw new Error('Invalid Groq API Key.');
			if (error.status === 403 || error.message?.includes('403'))
				throw new Error('Access Denied: Check model permissions.');
			if (error.status === 404 || error.message?.includes('404'))
				throw new Error('Model Not Found.');
			if (error.status === 413 || error.message?.includes('413'))
				throw new Error('Request Too Large: Reduce prompt size.');
			if (error.status === 429 || error.message?.includes('429'))
				throw new Error('Groq Quota Exceeded: Please try again later.');
			if (error.status === 500 || error.message?.includes('500'))
				throw new Error('Groq Internal Server Error.');
			if (error.status === 503 || error.message?.includes('503'))
				throw new Error('Groq Service Unavailable.');

			throw new Error(`Groq AI Error: ${error.message}`);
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
			.replace('{candidateName}', candidate.name) // Double replacement just in case
			.replace('{candidateBio}', candidate.bio || 'N/A')
			.replace('{candidateRole}', candidate.currentRole || 'N/A')
			.replace('{candidateCompany}', candidate.company || 'N/A');

		try {
			const completion = await this.client.chat.completions.create({
				messages: [{ role: 'user', content: prompt }],
				model: this.model,
			});
			return (
				completion.choices[0]?.message?.content || 'Failed to generate message.'
			);
		} catch (error: any) {
			console.error('Groq Message Error:', error);
			throw new Error('Failed to generate outreach message.');
		}
	}
	async classifyIntent(
		response: string
	): Promise<'INTERESTED' | 'NOT_INTERESTED' | 'UNCLEAR'> {
		const prompt = INTENT_PROMPT.replace('{response}', response);

		try {
			const completion = await this.client.chat.completions.create({
				messages: [{ role: 'user', content: prompt }],
				model: this.model,
			});
			const intent = completion.choices[0]?.message?.content
				?.trim()
				.toUpperCase();
			if (['INTERESTED', 'NOT_INTERESTED', 'UNCLEAR'].includes(intent || '')) {
				return intent as 'INTERESTED' | 'NOT_INTERESTED' | 'UNCLEAR';
			}
			return 'UNCLEAR';
		} catch (error: any) {
			console.error('Groq Intent Error:', error);
			throw new Error('Failed to classify intent.');
		}
	}
}

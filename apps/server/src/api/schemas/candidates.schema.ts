import { z } from 'zod';

export const triggerOutreachSchema = z.object({
	body: z.object({
		jobId: z.string({ required_error: 'Job ID is required' }),
	}),
	params: z.object({
		id: z.string({ required_error: 'Candidate ID is required' }),
	}),
});

export const simulateResponseSchema = z.object({
	body: z.object({
		response: z.string({ required_error: 'Response content is required' }),
	}),
	params: z.object({
		id: z.string({ required_error: 'Candidate ID is required' }),
	}),
});

export const getCandidatesSchema = z.object({
	params: z.object({
		jobId: z.string({ required_error: 'Job ID is required' }),
	}),
});

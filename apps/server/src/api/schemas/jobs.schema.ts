import { z } from 'zod';

export const createJobSchema = z.object({
	body: z.object({
		title: z.string({ required_error: 'Job title is required' }),
		company: z.string({ required_error: 'Company name is required' }),
		description: z.string({ required_error: 'Description is required' }),
		requirements: z
			.array(z.string())
			.min(1, 'At least one requirement is needed'),
		location: z.string().optional(),
	}),
});

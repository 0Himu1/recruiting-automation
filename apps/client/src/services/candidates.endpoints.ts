import { apiSlice } from './apiSlice';
import { IApiResponse } from '@recruiting/shared';

// Temporary Candidate Interface until shared types are updated or verified
export interface ICandidate {
	_id: string;
	name: string;
	currentRole: string;
	linkedInUrl: string;
	location?: string;
	status: string;
	jobId: string;
	createdAt?: string;
	score?: number;
	reasoning?: string;
	responseContent?: string;
	responseIntent?: 'INTERESTED' | 'NOT_INTERESTED' | 'UNCLEAR';
}

// Define the endpoints for Candidates
export const candidatesApi = apiSlice.injectEndpoints({
	endpoints: builder => ({
		getCandidatesByJob: builder.query<IApiResponse<ICandidate[]>, string>({
			query: jobId => `/candidates/job/${jobId}`,
			providesTags: (result, error, jobId) =>
				result && result.data
					? [
							...result.data.map(({ _id }) => ({
								type: 'Candidates' as const,
								id: _id,
							})),
							{ type: 'Candidates', id: `LIST_${jobId}` },
						]
					: [{ type: 'Candidates', id: `LIST_${jobId}` }],
		}),
		getCandidateById: builder.query<IApiResponse<ICandidate>, string>({
			query: id => `/candidates/${id}`,
			providesTags: (result, error, id) => [{ type: 'Candidates', id }],
		}),
		scoreCandidate: builder.mutation<
			IApiResponse<{ score: number; reasoning: string }>,
			string
		>({
			query: candidateId => ({
				url: `/candidates/${candidateId}/scores`,
				method: 'POST',
			}),
			invalidatesTags: (result, error, candidateId) => [
				{ type: 'Candidates', id: candidateId },
			],
		}),
		triggerOutreach: builder.mutation<
			IApiResponse<{ taskId?: string; status: string; result?: any }>,
			{ candidateId: string; jobId: string }
		>({
			query: ({ candidateId, jobId }) => ({
				url: `/candidates/${candidateId}/outreach`,
				method: 'POST',
				body: { jobId },
			}),
		}),
		simulateResponse: builder.mutation<
			IApiResponse<{ taskId: string; status: string }>,
			{ candidateId: string; response: string }
		>({
			query: ({ candidateId, response }) => ({
				url: `/candidates/${candidateId}/responses`,
				method: 'POST',
				body: { response },
			}),
			invalidatesTags: (result, error, { candidateId }) => [
				{ type: 'Candidates', id: candidateId },
			],
		}),
	}),
});

export const {
	useGetCandidatesByJobQuery,
	useScoreCandidateMutation,
	useTriggerOutreachMutation,
	useGetCandidateByIdQuery,
	useSimulateResponseMutation,
} = candidatesApi;

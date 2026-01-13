import { apiSlice } from './apiSlice';
import { IJob, IApiResponse } from '@recruiting/shared';

// Define the endpoints for Jobs
export const jobsApi = apiSlice.injectEndpoints({
	endpoints: builder => ({
		getJobs: builder.query<
			IApiResponse<IJob[]>,
			{ page?: number; limit?: number }
		>({
			query: ({ page = 1, limit = 10 }) => `/jobs?page=${page}&limit=${limit}`,
			providesTags: result =>
				result && result.data
					? [
							...result.data.map(({ _id }) => ({
								type: 'Jobs' as const,
								id: _id,
							})),
							{ type: 'Jobs', id: 'LIST' },
						]
					: [{ type: 'Jobs', id: 'LIST' }],
		}),
		getJobById: builder.query<IApiResponse<IJob>, string>({
			query: id => `/jobs/${id}`,
			providesTags: (result, error, id) => [{ type: 'Jobs', id }],
		}),
		createJob: builder.mutation<IApiResponse<IJob>, Partial<IJob>>({
			query: body => ({
				url: '/jobs',
				method: 'POST',
				body,
			}),
			// Invalidate the list so it refetches (and writes to cache via write-behind if configured differently, but here simple refetch)
			invalidatesTags: [{ type: 'Jobs', id: 'LIST' }],
		}),
	}),
});

export const { useGetJobsQuery, useGetJobByIdQuery, useCreateJobMutation } =
	jobsApi;

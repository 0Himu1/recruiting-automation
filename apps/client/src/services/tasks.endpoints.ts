import { apiSlice } from './apiSlice';
import { IApiResponse } from '@recruiting/shared';

// Define the endpoints for Tasks
export const tasksApi = apiSlice.injectEndpoints({
	endpoints: builder => ({
		createSourcingTask: builder.mutation<
			IApiResponse<{ taskId: string; status: string }>,
			{ jobId: string; query: string; limit?: number }
		>({
			query: ({ jobId, ...body }) => ({
				url: `/jobs/${jobId}/sourcing-tasks`,
				method: 'POST',
				body,
			}),
			invalidatesTags: ['Tasks'],
		}),
		getTaskById: builder.query<
			IApiResponse<{
				taskId: string;
				status: string;
				result?: any;
				error?: string;
			}>,
			string
		>({
			query: taskId => `/tasks/${taskId}`,
			providesTags: (result, error, id) => [{ type: 'Tasks', id }],
		}),
	}),
});

export const { useCreateSourcingTaskMutation, useGetTaskByIdQuery } = tasksApi;

import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

// Define the base API slice
export const apiSlice = createApi({
	reducerPath: 'api',
	baseQuery: fetchBaseQuery({ baseUrl: '/api' }), // Proxied by Vite to http://localhost:3001
	tagTypes: ['Jobs', 'Tasks', 'Candidates'], // Define tags for cache invalidation
	endpoints: builder => ({}), // Endpoints injected in separate files
});

export interface IJob {
	_id?: string;
	title: string;
	description: string;
	requirements: string[];
	status: 'open' | 'closed';
	createdAt?: Date;
}

export interface ICandidate {
	_id?: string;
	name: string;
	email?: string;
	linkedInUrl: string;
	status:
		| 'new'
		| 'screened'
		| 'contacted'
		| 'rejected'
		| 'hired'
		| 'interested';
	jobId: string;
	score?: number;
	notes?: string;
}

export interface IApiResponse<T> {
	success: boolean;
	data?: T;
	error?: string;
}

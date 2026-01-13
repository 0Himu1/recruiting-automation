export enum JOB_STATUS {
	OPEN = 'open',
	CLOSED = 'closed',
}

export enum CANDIDATE_STATUS {
	NEW = 'new',
	SCREENED = 'screened',
	CONTACTED = 'contacted',
	REJECTED = 'rejected',
	HIRED = 'hired',
	INTERESTED = 'interested',
}

export const QUEUE_NAMES = {
	SOURCING: 'sourcing',
	OUTREACH: 'outreach',
} as const;

import { BaseRepository } from './BaseRepository';
import Job, { IJobDocument } from '../models/Job.model';

export class JobRepository extends BaseRepository<IJobDocument> {
	constructor() {
		super(Job);
	}

	// Add specific job methods here if needed, e.g. findByCompany
}

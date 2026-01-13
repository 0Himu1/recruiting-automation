import { BaseRepository } from './BaseRepository';
import Candidate, { ICandidateDocument } from '../models/Candidate.model';

export class CandidateRepository extends BaseRepository<ICandidateDocument> {
	constructor() {
		super(Candidate);
	}

	async findByJobId(jobId: string): Promise<ICandidateDocument[]> {
		return await this.model.find({ jobId }).sort({ createdAt: -1 }).exec();
	}

	async findByLinkedInUrl(
		jobId: string,
		url: string
	): Promise<ICandidateDocument | null> {
		return await this.model.findOne({ jobId, linkedinUrl: url }).exec();
	}
}

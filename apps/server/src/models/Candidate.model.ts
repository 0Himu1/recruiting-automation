import mongoose, { Schema, Document } from 'mongoose';
import { ICandidate, CANDIDATE_STATUS } from '@recruiting/shared';

export interface ICandidateDocument extends Omit<ICandidate, '_id'>, Document {
	title?: string;
	company?: string;
	location?: string;
	bio?: string;
	skills?: string[];
	score?: number;
	reasoning?: string;
	notes?: string;
	responseContent?: string;
	responseIntent?: 'INTERESTED' | 'NOT_INTERESTED' | 'UNCLEAR';
}

const CandidateSchema: Schema = new Schema({
	name: { type: String, required: true },
	email: { type: String },
	linkedInUrl: { type: String, required: true, unique: true },
	title: { type: String },
	company: { type: String },
	location: { type: String },
	bio: { type: String },
	skills: { type: [String] },
	status: {
		type: String,
		enum: Object.values(CANDIDATE_STATUS),
		default: CANDIDATE_STATUS.NEW,
	},
	jobId: { type: Schema.Types.ObjectId, ref: 'Job', required: true },
	score: { type: Number },
	reasoning: { type: String },
	notes: { type: String },
	responseContent: { type: String },
	responseIntent: {
		type: String,
		enum: ['INTERESTED', 'NOT_INTERESTED', 'UNCLEAR'],
	},
	createdAt: { type: Date, default: Date.now },
});

export default mongoose.model<ICandidateDocument>('Candidate', CandidateSchema);

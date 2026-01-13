import mongoose, { Schema, Document } from 'mongoose';
import { IJob, JOB_STATUS } from '@recruiting/shared';

export interface IJobDocument extends Omit<IJob, '_id'>, Document {}

const JobSchema: Schema = new Schema({
	title: { type: String, required: true },
	description: { type: String, required: true },
	requirements: [{ type: String }],
	status: {
		type: String,
		enum: Object.values(JOB_STATUS),
		default: JOB_STATUS.OPEN,
	},
	createdAt: { type: Date, default: Date.now },
});

export default mongoose.model<IJobDocument>('Job', JobSchema);

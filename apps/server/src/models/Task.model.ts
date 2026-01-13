import mongoose, { Schema, Document } from 'mongoose';

export interface ITask extends Document {
	type: string;
	status: 'queued' | 'pending' | 'processing' | 'completed' | 'failed';
	jobId?: string;
	data: any;
	result?: any;
	error?: string;
	createdAt: Date;
	updatedAt: Date;
}

const TaskSchema: Schema = new Schema(
	{
		type: { type: String, required: true },
		status: {
			type: String,
			enum: ['queued', 'pending', 'processing', 'completed', 'failed'],
			default: 'queued',
		},
		jobId: { type: String }, // Optional association with a Job
		data: { type: Schema.Types.Mixed },
		result: { type: Schema.Types.Mixed },
		error: { type: String },
	},
	{ timestamps: true }
);

export default mongoose.model<ITask>('Task', TaskSchema);

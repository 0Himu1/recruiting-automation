import mongoose, { Schema, Document } from 'mongoose';

export interface IMessage extends Document {
	candidateId: string;
	jobId: string;
	content: string;
	status: 'pending' | 'sent' | 'failed';
	taskId?: string; // Link to the background task
	createdAt: Date;
}

const MessageSchema: Schema = new Schema({
	candidateId: {
		type: Schema.Types.ObjectId,
		ref: 'Candidate',
		required: true,
	},
	jobId: { type: Schema.Types.ObjectId, ref: 'Job', required: true },
	content: { type: String },
	status: {
		type: String,
		enum: ['pending', 'sent', 'failed'],
		default: 'pending',
	},
	taskId: { type: Schema.Types.ObjectId, ref: 'Task' },
	createdAt: { type: Date, default: Date.now },
});

export default mongoose.model<IMessage>('Message', MessageSchema);

import { BaseRepository } from './BaseRepository';
import Message, { IMessage } from '../models/Message.model';

export class MessageRepository extends BaseRepository<IMessage> {
	constructor() {
		super(Message);
	}

	async findLatestByCandidateId(candidateId: string): Promise<IMessage | null> {
		return await this.model
			.findOne({ candidateId })
			.sort({ createdAt: -1 })
			.exec();
	}

	async findByTaskId(taskId: string): Promise<IMessage | null> {
		return await this.model.findOne({ taskId }).exec();
	}
}

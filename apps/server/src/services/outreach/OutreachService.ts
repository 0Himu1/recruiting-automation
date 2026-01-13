import Candidate from '../../models/Candidate.model';
import Job from '../../models/Job.model';
import Task from '../../models/Task.model';
import Message from '../../models/Message.model';
import { QueueService } from '../QueueService';
import { CacheService } from '../CacheService';
import { AiProviderFactory, IAiProvider } from '../factory/AiProviderFactory';
import { CandidateRepository } from '../../repositories/CandidateRepository';
import { JobRepository } from '../../repositories/JobRepository';
import { MessageRepository } from '../../repositories/MessageRepository';

export class OutreachService {
	private aiProvider: IAiProvider;
	private candidateRepository: CandidateRepository;
	private jobRepository: JobRepository;
	private messageRepository: MessageRepository;

	constructor() {
		this.aiProvider = AiProviderFactory.getProvider('groq');
		this.candidateRepository = new CandidateRepository();
		this.jobRepository = new JobRepository();
		this.messageRepository = new MessageRepository();
	}

	async createOutreachTask(candidateId: string, jobId: string) {
		// 1. Create Task
		const task = new Task({
			type: 'OUTREACH',
			status: 'queued',
			jobId,
			data: { candidateId, jobId },
		});
		await task.save();

		// 2. Create Message with Pending Status
		await this.messageRepository.create({
			candidateId,
			jobId,
			content: '', // Empty initially
			status: 'pending',
			taskId: task._id.toString(),
		});

		// 3. Add to Queue
		await QueueService.addOutreachJob(task._id.toString(), candidateId, jobId);

		return task;
	}

	async processOutreachTask(
		taskId: string,
		candidateId: string,
		jobId: string
	) {
		// 1. Fetch Data
		const candidate = await this.candidateRepository.findById(candidateId);
		const job = await this.jobRepository.findById(jobId);
		const message = await this.messageRepository.findByTaskId(taskId);

		if (!candidate || !job) {
			throw new Error('Candidate or Job not found');
		}

		// 2. Generate Message
		let messageContent = '';
		try {
			messageContent = await this.aiProvider.generateMessage(candidate, job);
		} catch (error: any) {
			console.error('Outreach AI Error:', error);
			// Update message status to failed
			if (message) {
				await this.messageRepository.update(message._id.toString(), {
					status: 'failed',
				});
			}
			throw new Error(`AI generation failed: ${error.message}`);
		}

		// 3. Update Message
		if (message) {
			await this.messageRepository.update(message._id.toString(), {
				content: messageContent,
				status: 'sent',
			});
		} else {
			// Fallback if message wasn't created for some reason (backward compatibility)
			await this.messageRepository.create({
				candidateId,
				jobId,
				content: messageContent,
				status: 'sent',
				taskId,
			});
		}

		// 4. Cache Result
		await CacheService.set(
			`outreach:msg:${candidateId}:${jobId}`,
			messageContent,
			86400
		);

		return message;
	}
}

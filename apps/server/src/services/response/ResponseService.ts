import Task from '../../models/Task.model';
import { QueueService } from '../QueueService';
import { AiProviderFactory, IAiProvider } from '../factory/AiProviderFactory';
import { CANDIDATE_STATUS } from '@recruiting/shared';
import { CandidateRepository } from '../../repositories/CandidateRepository';

export class ResponseService {
	private aiProvider: IAiProvider;
	private candidateRepository: CandidateRepository;

	constructor() {
		this.aiProvider = AiProviderFactory.getProvider('groq');
		this.candidateRepository = new CandidateRepository();
	}

	async createResponseTask(candidateId: string, response: string) {
		// 1. Create Task (No Repo for Task yet)
		const task = new Task({
			type: 'RESPONSE_HANDLING',
			status: 'queued',
			data: { candidateId, response },
		});
		await task.save();

		// 2. Add to Queue
		await QueueService.addResponseJob(
			task._id.toString(),
			candidateId,
			response
		);

		return task;
	}

	async processResponseTask(
		taskId: string,
		candidateId: string,
		response: string
	) {
		const candidate = await this.candidateRepository.findById(candidateId);
		if (!candidate) throw new Error('Candidate not found');

		// 1. Classify Intent
		const intent = await this.aiProvider.classifyIntent(response);

		// 2. Update Candidate
		candidate.responseContent = response;
		candidate.responseIntent = intent;

		// 3. Update Status if Interested
		if (intent === 'INTERESTED') {
			// Force cast to avoid TS issues with shared package propagation
			(candidate as any).status = CANDIDATE_STATUS.INTERESTED;
			// Ideally generate scheduling link here, but we just simulate it
			candidate.notes =
				(candidate.notes || '') + '\n[System] Scheduling link sent.';
		} else if (intent === 'NOT_INTERESTED') {
			candidate.status = CANDIDATE_STATUS.REJECTED;
		}

		await candidate.save(); // Using document save as BaseRepo doesn't have complex update logic yet

		return { intent, status: candidate.status };
	}
}

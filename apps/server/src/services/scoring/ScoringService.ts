import { AiProviderFactory, IAiProvider } from '../factory/AiProviderFactory';
import { CacheService } from '../CacheService';
import { CandidateRepository } from '../../repositories/CandidateRepository';
import { JobRepository } from '../../repositories/JobRepository';

export class ScoringService {
	private aiProvider: IAiProvider;
	private candidateRepository: CandidateRepository;
	private jobRepository: JobRepository;

	constructor() {
		this.aiProvider = AiProviderFactory.getProvider('groq');
		this.candidateRepository = new CandidateRepository();
		this.jobRepository = new JobRepository();
	}

	async scoreCandidate(candidateId: string) {
		// 1. Check Cache
		const cacheKey = `score:${candidateId}`;
		const cachedScore = await CacheService.get(cacheKey);
		if (cachedScore) return cachedScore;

		// 2. Fetch Data
		const candidate = await this.candidateRepository.findById(candidateId);
		if (!candidate) throw new Error('Candidate not found');

		const job = await this.jobRepository.findById(candidate.jobId.toString());
		if (!job) throw new Error('Job not found');

		// 3. Generate Score
		const c = candidate as any; // Temporary cast until shared types are updated
		const profile = `
        Bio: ${c.bio || 'N/A'}
        Current Role: ${c.currentRole || 'N/A'}
        Experience: ${(c.workHistory || [])
					.map((w: any) => `${w.title} at ${w.company}`)
					.join(', ')}
        Skills: ${(c.skills || []).join(', ')}
        `;

		const requirements = `
        Description: ${job.description}
        Requirements: ${(job.requirements || []).join(', ')}
        `;

		const { score, reasoning } = await this.aiProvider.generateScore(
			profile,
			requirements
		);

		// 4. Save to DB
		candidate.score = score;
		// @ts-ignore
		candidate.analysis = reasoning;
		await candidate.save();

		// 5. Update Cache
		await CacheService.set(
			cacheKey,
			JSON.stringify({ score, reasoning }),
			86400
		); // 24h cache

		// update the candidate list cache of the job
		await CacheService.clear(`candidates:job:${job._id}`);

		return { score, reasoning };
	}
}

import Candidate from '../../models/Candidate.model';

export class Deduplicator {
	static async isDuplicate(linkedInUrl: string): Promise<boolean> {
		const exists = await Candidate.exists({ linkedInUrl });
		return !!exists;
	}

	static async filterDuplicates(candidates: { linkedInUrl: string }[]) {
		const results = await Promise.all(
			candidates.map(async c => {
				const isDup = await this.isDuplicate(c.linkedInUrl);
				return isDup ? null : c;
			})
		);
		return results.filter(Boolean);
	}
}

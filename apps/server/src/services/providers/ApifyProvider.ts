import { ApifyClient } from 'apify-client';
import { IScraperProvider, ISearchResult } from './interfaces/IScraperProvider';

export class ApifyProvider implements IScraperProvider {
	private client: ApifyClient;

	constructor(apiToken: string) {
		if (!apiToken) {
			throw new Error('Apify API Token is missing');
		}
		this.client = new ApifyClient({
			token: apiToken,
		});
	}

	async search(query: string, limit: number): Promise<ISearchResult[]> {
		try {
			// 1. Clean query
			const cleanQuery = query.replace(/candidate/gi, '').trim();
			const searchQuery = `site:linkedin.com/in "${cleanQuery}"`;

			console.log(`[Apify] Searching for: ${searchQuery} (Limit: ${limit})`);

			// 2. RUN THE ACTOR (The Fix is Here)
			// We use 'apify/google-search-scraper' instead of 'nFJndFXDA5zjX29w'
			const run = await this.client.actor('apify/google-search-scraper').call({
				queries: searchQuery,
				resultsPerPage: limit,
				maxPagesPerQuery: 1,
				countryCode: 'us',
			});

			// 3. Fetch results from dataset
			const { items } = await this.client
				.dataset(run.defaultDatasetId)
				.listItems();

			// 4. Map Results (Remains the same)
			const results: ISearchResult[] = [];

			for (const item of items) {
				const organicResults = (item as any).organicResults || [];

				for (const result of organicResults) {
					if (
						result.url.includes('/in/') &&
						!result.url.includes('/posts/') &&
						!result.url.includes('/pulse/') &&
						!result.url.includes('/jobs/')
					) {
						const titleParts = result.title.split(' - ');
						const name = titleParts[0].replace('| LinkedIn', '').trim();
						const role = titleParts[1] || '';
						// Title often: "Name - Role - Company | LinkedIn"
						const company = titleParts[2]
							? titleParts[2].replace('| LinkedIn', '').trim()
							: '';

						const snippet = result.description || result.snippet || '';

						results.push({
							name: name,
							linkedInUrl: result.url,
							currentRole: role || snippet.substring(0, 50) + '...',
							company: company,
							bio: snippet, // Store full snippet as bio/summary
							location: '', // Helper to extract location if possible, often not in title
							skills: [], // Hard to extract without NLP on snippet, but we store specific keywords if we find them?
							// Actually, let's just dump snippet to bio, the AI Scorer can parse it!
						});
					}
				}
			}

			console.log(`[Apify] Found ${results.length} valid profiles.`);
			return results.slice(0, limit);
		} catch (error) {
			console.error('Apify API Error:', error);
			throw new Error('Failed to fetch candidates via Apify');
		}
	}
}

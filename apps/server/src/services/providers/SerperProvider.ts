import axios from 'axios';
import { IScraperProvider, ISearchResult } from './interfaces/IScraperProvider';

export class SerperProvider implements IScraperProvider {
	private apiKey: string;

	constructor(apiKey: string) {
		this.apiKey = apiKey;
	}

	async search(query: string, limit: number): Promise<ISearchResult[]> {
		try {
			// 1. Clean the query: Ensure it targets /in/ profiles specifically
			// We strip "candidate" as it usually returns articles, not people
			const cleanQuery = query.replace(/candidate/gi, '').trim();
			const searchQuery = `site:linkedin.com/in "${cleanQuery}"`;

			console.log(`[Serper] Searching for: ${searchQuery}`);

			const response = await axios.post(
				'https://google.serper.dev/search',
				{
					q: searchQuery,
					num: limit,
				},
				{
					headers: {
						'X-API-KEY': this.apiKey,
						'Content-Type': 'application/json',
					},
				}
			);

			// 2. Map and Filter results
			const results: ISearchResult[] =
				response.data.organic
					?.filter((item: any) => {
						// --- CRITICAL FILTER ---
						// Only accept links that contain /in/ (Profiles)
						// Reject links with /posts/, /pulse/, /jobs/
						return (
							item.link.includes('/in/') &&
							!item.link.includes('/posts/') &&
							!item.link.includes('/pulse/')
						);
					})
					.map((item: any) => {
						// Try to extract name from title or URL
						// Title format: "Name - Title | LinkedIn" or just "Name"
						const titleParts = item.title.split(' - ');
						const name = titleParts[0].replace('| LinkedIn', '').trim();

						return {
							name: name,
							linkedInUrl: item.link,
							currentRole:
								titleParts[1] || item.snippet.substring(0, 50) + '...', // Fallback to snippet
						};
					}) || [];

			console.log(`[Serper] Found ${results.length} valid profiles.`);
			return results;
		} catch (error) {
			console.error('Serper API Error:', error);
			throw new Error('Failed to fetch candidates via Serper');
		}
	}
}

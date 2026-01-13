export interface ISearchResult {
	name: string;
	linkedInUrl: string;
	currentRole?: string;
	location?: string;
	company?: string;
	bio?: string;
	skills?: string[];
}

export interface IScraperProvider {
	search(query: string, limit: number): Promise<ISearchResult[]>;
}

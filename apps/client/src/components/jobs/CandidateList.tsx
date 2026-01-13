import { useState } from 'react';
import {
	useGetCandidatesByJobQuery,
	useScoreCandidateMutation,
	ICandidate,
} from '../../services/candidates.endpoints';
import {
	MapPin,
	Briefcase,
	Loader2,
	PlayCircle,
	Star,
	Linkedin,
	Eye,
	Users,
} from 'lucide-react';
import { Button } from '../common/Button';
import { OutreachButton } from './OutreachButton';

interface CandidateListProps {
	jobId: string;
}

import { useNavigate } from 'react-router-dom';

export const CandidateList = ({ jobId }: CandidateListProps) => {
	const navigate = useNavigate();
	const {
		data: response,
		isLoading,
		isError,
	} = useGetCandidatesByJobQuery(jobId, {
		pollingInterval: 0,
		refetchOnMountOrArgChange: true,
	});

	const [scoreCandidate] = useScoreCandidateMutation();
	const [scoringId, setScoringId] = useState<string | null>(null);

	const candidates = response?.data || [];

	const handleScore = async (candidateId: string) => {
		setScoringId(candidateId);
		try {
			await scoreCandidate(candidateId).unwrap();
		} catch (error) {
			console.error('Failed to score:', error);
		} finally {
			setScoringId(null);
		}
	};

	if (isLoading)
		return (
			<div className="py-8 text-center text-slate-500">
				Loading candidates...
			</div>
		);
	if (isError)
		return (
			<div className="py-8 text-center text-red-500">
				Failed to load candidates.
			</div>
		);
	if (candidates.length === 0)
		return (
			<div className="py-12 flex flex-col items-center text-center">
				<div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
					<Users className="w-8 h-8 text-slate-400" />
				</div>
				<h3 className="text-lg font-medium text-slate-900 mb-1">
					No candidates yet
				</h3>
				<p className="text-slate-500 max-w-sm mx-auto">
					Start an outsourcing task to find talent for this position.
				</p>
			</div>
		);

	return (
		<div className="overflow-hidden border border-slate-200 rounded-lg">
			<table className="min-w-full divide-y divide-slate-200">
				<thead className="bg-slate-50">
					<tr>
						<th
							scope="col"
							className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider"
						>
							Candidate
						</th>
						<th
							scope="col"
							className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider"
						>
							Role
						</th>
						<th
							scope="col"
							className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider"
						>
							Location
						</th>
						<th
							scope="col"
							className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider"
						>
							AI Score
						</th>
						<th
							scope="col"
							className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider"
						>
							Action
						</th>
					</tr>
				</thead>
				<tbody className="bg-white divide-y divide-slate-200">
					{candidates.map((candidate: ICandidate) => (
						<tr
							key={candidate._id}
							className="hover:bg-slate-50 transition-colors"
						>
							<td className="px-6 py-4 whitespace-nowrap">
								<div className="text-sm font-medium text-slate-900">
									{candidate.name}
								</div>
							</td>
							<td className="px-6 py-4 whitespace-nowrap">
								<div className="flex items-center text-sm text-slate-500">
									<Briefcase className="w-3 h-3 mr-1.5" />
									{candidate.currentRole}
								</div>
							</td>
							<td className="px-6 py-4 whitespace-nowrap">
								{candidate.location && (
									<div className="flex items-center text-sm text-slate-500">
										<MapPin className="w-3 h-3 mr-1.5" />
										{candidate.location}
									</div>
								)}
							</td>
							<td className="px-6 py-4 whitespace-normal max-w-xs">
								{typeof candidate.score === 'number' ? (
									<div>
										<div className="flex items-center font-medium text-slate-900">
											<Star className="w-4 h-4 text-amber-500 mr-1.5 fill-amber-500" />
											{candidate.score}/100
										</div>
										{candidate.reasoning && (
											<p
												className="text-xs text-slate-500 mt-1 line-clamp-2"
												title={candidate.reasoning}
											>
												{candidate.reasoning}
											</p>
										)}
									</div>
								) : (
									<Button
										size="sm"
										variant="outline"
										onClick={() => handleScore(candidate._id)}
										disabled={scoringId === candidate._id}
									>
										{scoringId === candidate._id ? (
											<Loader2 className="w-3 h-3 animate-spin mr-1.5" />
										) : (
											<PlayCircle className="w-3 h-3 mr-1.5" />
										)}
										Check Score
									</Button>
								)}
							</td>
							<td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
								<div className="flex items-center justify-end gap-1">
									<div className="flex bg-slate-50 rounded-lg p-1 border border-slate-100 shadow-sm">
										<button
											className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-white rounded-md transition-all"
											title="View Details"
											onClick={() => navigate(`/candidates/${candidate._id}`)}
										>
											<Eye className="w-4 h-4" />
										</button>
										<a
											href={candidate.linkedInUrl}
											target="_blank"
											rel="noopener noreferrer"
											className="p-1.5 text-blue-600 hover:text-blue-700 hover:bg-white rounded-md transition-all"
											title="View LinkedIn Profile"
										>
											<Linkedin className="w-4 h-4" />
										</a>
									</div>
									<OutreachButton candidateId={candidate._id} jobId={jobId} />
								</div>
							</td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
};

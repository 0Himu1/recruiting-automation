import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
	useGetCandidateByIdQuery,
	useSimulateResponseMutation,
	useScoreCandidateMutation,
} from '../services/candidates.endpoints';
import { useGetTaskByIdQuery } from '../services/tasks.endpoints';
import { Button } from '../components/common/Button';
import { OutreachButton } from '../components/jobs/OutreachButton';
import {
	ArrowLeft,
	User,
	Briefcase,
	MapPin,
	Star,
	Mail,
	MessageSquare,
	BrainCircuit,
	Loader2,
} from 'lucide-react';

export const CandidateDetails = () => {
	const { id } = useParams<{ id: string }>();
	const navigate = useNavigate();

	// Candidate Data
	const {
		data: response,
		isLoading,
		isError,
	} = useGetCandidateByIdQuery(id || '', {
		pollingInterval: 3000, // Poll to get updates on score/intent
	});
	const candidate = response?.data;

	// Response Simulation State
	const [responseText, setResponseText] = useState('');
	const [simulateResponse, { isLoading: isSimulating }] =
		useSimulateResponseMutation();
	const [scoreCandidate, { isLoading: isScoring }] =
		useScoreCandidateMutation();
	const [activeTaskId, setActiveTaskId] = useState<string | null>(null);

	// Poll Task Status
	const { data: taskResponse } = useGetTaskByIdQuery(activeTaskId || '', {
		skip: !activeTaskId,
		pollingInterval: 2000,
	});

	useEffect(() => {
		if (taskResponse?.data?.status === 'completed') {
			setActiveTaskId(null); // Stop polling task
			setResponseText(''); // Clear input
			// Candidate query polling will pick up the changes
		}
	}, [taskResponse]);

	const handleSimulate = async () => {
		if (!id || !responseText.trim()) return;
		try {
			const { data } = await simulateResponse({
				candidateId: id,
				response: responseText,
			}).unwrap();
			if (data?.taskId) {
				setActiveTaskId(data.taskId);
			}
		} catch (error) {
			console.error('Simulation Failed:', error);
		}
	};

	if (isLoading) return <div className="p-8 text-center">Loading...</div>;
	if (isError || !candidate)
		return (
			<div className="p-8 text-center text-red-500">Candidate not found</div>
		);

	return (
		<div className="max-w-4xl mx-auto p-6 md:p-8">
			<Button
				variant="outline"
				size="sm"
				onClick={() => navigate(-1)}
				className="mb-6"
			>
				<ArrowLeft className="w-4 h-4 mr-2" /> Back
			</Button>

			{/* Header */}
			<div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
				<div className="flex justify-between items-start">
					<div>
						<h1 className="text-2xl font-bold text-slate-900 mb-2">
							{candidate.name}
						</h1>
						<div className="flex flex-wrap gap-4 text-slate-500 text-sm mb-4">
							<div className="flex items-center">
								<Briefcase className="w-4 h-4 mr-1.5" /> {candidate.currentRole}
							</div>
							<div className="flex items-center">
								<MapPin className="w-4 h-4 mr-1.5" />{' '}
								{candidate.location || 'Remote'}
							</div>
						</div>
						{/* Action Buttons */}
						<div className="flex gap-3"></div>
					</div>
					<span
						className={`px-3 py-1 rounded-full text-sm font-medium border ${
							candidate.status === 'interested'
								? 'bg-green-50 text-green-700 border-green-200'
								: candidate.status === 'rejected'
									? 'bg-red-50 text-red-700 border-red-200'
									: 'bg-slate-100 text-slate-600 border-slate-200'
						}`}
					>
						{candidate.status.toUpperCase()}
					</span>
				</div>
			</div>

			<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
				{/* Left: AI Analysis */}
				<div className="space-y-6">
					{/* Score Card */}
					{/* Score Card */}
					<div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
						<div className="flex justify-between items-center mb-4">
							<h2 className="text-lg font-semibold text-slate-900 flex items-center">
								<Star className="w-5 h-5 mr-2 text-amber-500" /> Match Score
							</h2>
							<Button
								variant="outline"
								size="sm"
								onClick={() => scoreCandidate(candidate._id)}
								disabled={isScoring}
							>
								{isScoring ? (
									<Loader2 className="w-3 h-3 animate-spin mr-1" />
								) : (
									<Star className="w-3 h-3 mr-1" />
								)}
								{candidate.score ? 'Re-check Score' : 'Check Score'}
							</Button>
						</div>
						{candidate.score ? (
							<div>
								<div className="text-3xl font-bold text-slate-900 mb-2">
									{candidate.score}/100
								</div>
								<p className="text-sm text-slate-600">{candidate.reasoning}</p>
							</div>
						) : (
							<div className="text-slate-400 italic">
								No score generated yet. Click "Check Score" to analyze.
							</div>
						)}
					</div>

					{/* Outreach Status Card */}
					<div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
						<h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center">
							<Mail className="w-5 h-5 mr-2 text-blue-500" /> Outreach Status
						</h2>

						{(candidate as any).outreach ? (
							<div className="space-y-4">
								<div className="flex items-center justify-between">
									<span className="text-sm text-slate-500">Status:</span>
									<span
										className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${
											(candidate as any).outreach.status === 'sent'
												? 'bg-green-50 text-green-700 border-green-200'
												: (candidate as any).outreach.status === 'failed'
													? 'bg-red-50 text-red-700 border-red-200'
													: 'bg-yellow-50 text-yellow-700 border-yellow-200'
										}`}
									>
										{(candidate as any).outreach.status.toUpperCase()}
									</span>
								</div>

								{(candidate as any).outreach.content && (
									<div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
										<h3 className="text-xs font-semibold text-slate-500 uppercase mb-1">
											Generated Message
										</h3>
										<p className="text-slate-700 text-sm whitespace-pre-wrap">
											{(candidate as any).outreach.content}
										</p>
									</div>
								)}
							</div>
						) : (
							<div className="text-center py-6">
								<p className="text-sm text-slate-500 mb-3">
									No outreach initiated yet.
								</p>
								<OutreachButton
									candidateId={candidate._id}
									jobId={candidate.jobId}
								/>
							</div>
						)}
					</div>

					{/* Response Analysis Card */}
					<div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
						<h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center">
							<BrainCircuit className="w-5 h-5 mr-2 text-indigo-500" /> Response
							Analysis
						</h2>
						{candidate.responseContent ? (
							<div className="space-y-4">
								<div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
									<h3 className="text-xs font-semibold text-slate-500 uppercase mb-1">
										Last Response
									</h3>
									<p className="text-slate-700 italic">
										"{candidate.responseContent}"
									</p>
								</div>
								<div>
									<h3 className="text-xs font-semibold text-slate-500 uppercase mb-1">
										AI Detected Intent
									</h3>
									<div
										className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium ${
											candidate.responseIntent === 'INTERESTED'
												? 'bg-green-100 text-green-800'
												: candidate.responseIntent === 'NOT_INTERESTED'
													? 'bg-red-100 text-red-800'
													: 'bg-yellow-100 text-yellow-800'
										}`}
									>
										{candidate.responseIntent || 'UNKNOWN'}
									</div>
								</div>
							</div>
						) : (
							<div className="text-center py-8 text-slate-500 bg-slate-50 rounded-lg border border-slate-100 border-dashed">
								<MessageSquare className="w-8 h-8 mx-auto text-slate-300 mb-2" />
								<p>No interaction yet.</p>
								<p className="text-xs mt-1">
									Simulate a response to see AI analysis.
								</p>
							</div>
						)}
					</div>
				</div>

				{/* Right: Simulation */}
				<div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
					<h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center">
						<MessageSquare className="w-5 h-5 mr-2 text-blue-500" /> Simulate
						Response
					</h2>
					<p className="text-sm text-slate-500 mb-4">
						Manually enter a response from the candidate to test AI intent
						classification.
					</p>
					<textarea
						className="w-full h-32 p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none mb-4"
						placeholder="e.g. Hi, thanks for reaching out! I am interested in learning more..."
						value={responseText}
						onChange={e => setResponseText(e.target.value)}
						disabled={isSimulating || !!activeTaskId}
					/>
					<Button
						onClick={handleSimulate}
						disabled={!responseText.trim() || isSimulating || !!activeTaskId}
						className="w-full"
					>
						{isSimulating || activeTaskId ? (
							<>
								<Loader2 className="w-4 h-4 mr-2 animate-spin" /> Analyzing...
							</>
						) : (
							'Simulate & Analyze'
						)}
					</Button>
				</div>
			</div>
		</div>
	);
};

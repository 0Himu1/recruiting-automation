import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useGetJobByIdQuery } from '../services/jobs.endpoints';
import { useGetTaskByIdQuery } from '../services/tasks.endpoints';
import { apiSlice } from '../services/apiSlice'; // Need dispatch to invalidate
import { useAppDispatch } from '../store/hooks';
import { Navbar } from '../components/layout/Navbar';
import { Button } from '../components/common/Button';
import { SourcingModal } from '../components/jobs/SourcingModal';
import { CandidateList } from '../components/jobs/CandidateList';
import {
	ArrowLeft,
	Clock,
	MapPin,
	Briefcase,
	Users,
	Loader2,
} from 'lucide-react';

export const JobDetail = () => {
	const { id } = useParams<{ id: string }>();
	const dispatch = useAppDispatch();
	const [isSourcingModalOpen, setIsSourcingModalOpen] = useState(false);
	const [activeTaskId, setActiveTaskId] = useState<string | null>(null);

	const {
		data: response,
		isLoading,
		isError,
	} = useGetJobByIdQuery(id || '', {
		skip: !id,
	});
	const job = response?.data;

	// Poll for task status if we have an active task
	const { data: taskResponse } = useGetTaskByIdQuery(activeTaskId || '', {
		skip: !activeTaskId,
		pollingInterval: 2000, // Poll every 2s
	});

	useEffect(() => {
		if (taskResponse?.data) {
			const status = taskResponse.data.status;
			if (status === 'completed') {
				setActiveTaskId(null); // Stop polling
				// Refetch candidates
				// We can't easily trigger refetch of another query here without invalidation
				// So we invalidate the Candidates tag for this Job
				dispatch(
					apiSlice.util.invalidateTags([
						{ type: 'Candidates', id: `LIST_${id}` },
					])
				);
			} else if (status === 'failed') {
				setActiveTaskId(null); // Stop polling on error
				console.error('Task failed:', taskResponse.data.error);
			}
		}
	}, [taskResponse, id, dispatch]);

	if (isLoading)
		return (
			<div className="min-h-screen bg-slate-50 flex items-center justify-center">
				<Loader2 className="w-8 h-8 animate-spin text-blue-600" />
			</div>
		);
	if (isError || !job)
		return (
			<div className="min-h-screen bg-slate-50 flex items-center justify-center">
				Job not found.
			</div>
		);

	return (
		<div className="min-h-screen bg-slate-50">
			<Navbar />
			<main className="container mx-auto px-4 py-8 max-w-7xl">
				<Link
					to="/"
					className="inline-flex items-center text-slate-500 hover:text-slate-700 mb-6 transition-colors"
				>
					<ArrowLeft className="w-4 h-4 mr-2" />
					Back to Jobs
				</Link>

				<div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mb-8">
					<div className="p-8 border-b border-slate-100">
						<div className="flex justify-between items-start">
							<div>
								<h1 className="text-3xl font-bold text-slate-900">
									{job.title}
								</h1>
								<div className="flex items-center gap-4 mt-4 text-slate-500 text-sm">
									<span className="flex items-center gap-1.5">
										<Briefcase className="w-4 h-4" />
										Full-time
									</span>
									<span className="flex items-center gap-1.5">
										<MapPin className="w-4 h-4" />
										Remote
									</span>
									<span className="flex items-center gap-1.5">
										<Clock className="w-4 h-4" />
										Posted{' '}
										{new Date(job.createdAt || Date.now()).toLocaleDateString()}
									</span>
								</div>
							</div>
							<div className="flex gap-3">
								{activeTaskId && (
									<div className="flex items-center px-4 py-2 bg-blue-50 text-blue-700 rounded-lg text-sm font-medium border border-blue-100 shadow-sm animate-pulse">
										<Loader2 className="w-4 h-4 mr-2 animate-spin" />
										{taskResponse?.data?.status === 'processing'
											? 'Searching Candidates...'
											: 'Sourcing Queued...'}
									</div>
								)}
								{!activeTaskId && (
									<Button
										variant="outline"
										onClick={() => setIsSourcingModalOpen(true)}
									>
										<Users className="w-4 h-4 mr-2" />
										Outsource Candidates
									</Button>
								)}
							</div>
						</div>
					</div>

					<div className="p-8 space-y-8">
						<section>
							<h2 className="text-xl font-semibold text-slate-900 mb-4">
								About the Role
							</h2>
							<p className="text-slate-600 leading-relaxed whitespace-pre-wrap">
								{job.description}
							</p>
						</section>

						<section>
							<h2 className="text-xl font-semibold text-slate-900 mb-4">
								Requirements
							</h2>
							<ul className="space-y-3">
								{job.requirements.map((req, index) => (
									<li key={index} className="flex items-start text-slate-600">
										<span className="mr-3 h-1.5 w-1.5 rounded-full bg-blue-600 mt-2.5 flex-shrink-0" />
										{req}
									</li>
								))}
							</ul>
						</section>
					</div>
				</div>

				{/* Candidates Section */}
				<div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
					<div className="p-6 border-b border-slate-100">
						<h2 className="text-lg font-semibold text-slate-900">
							Sourced Candidates
						</h2>
					</div>
					{job._id && <CandidateList jobId={job._id} />}
				</div>
			</main>

			{/* Sourcing Modal */}
			{job._id && (
				<SourcingModal
					isOpen={isSourcingModalOpen}
					onClose={() => setIsSourcingModalOpen(false)}
					jobId={job._id}
					jobTitle={job.title}
					onTaskCreated={taskId => setActiveTaskId(taskId)}
				/>
			)}
		</div>
	);
};

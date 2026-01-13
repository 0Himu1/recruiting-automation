import { useState } from 'react';
import { JobCard } from '../components/jobs/JobCard';
import { Navbar } from '../components/layout/Navbar';
import { useGetJobsQuery } from '../services/jobs.endpoints';
import { CreateJobModal } from '../components/jobs/CreateJobModal';

export const JobsList = () => {
	const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
	const {
		data: response,
		isLoading,
		isError,
	} = useGetJobsQuery({ page: 1, limit: 10 });
	const jobs = response?.data || [];

	return (
		<div className="min-h-screen bg-slate-50">
			<Navbar />
			<main className="container mx-auto px-4 py-8 max-w-7xl">
				<div className="flex justify-between items-center mb-8">
					<div>
						<h1 className="text-2xl font-bold text-slate-900">
							Open Positions
						</h1>
						<p className="text-slate-500 mt-1">
							Manage and track all your active job listings.
						</p>
					</div>
					<button
						onClick={() => setIsCreateModalOpen(true)}
						className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
					>
						+ Create New Job
					</button>
				</div>

				<CreateJobModal
					isOpen={isCreateModalOpen}
					onClose={() => setIsCreateModalOpen(false)}
				/>

				{isLoading && (
					<div className="flex justify-center py-12">
						<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
					</div>
				)}

				{isError && (
					<div className="bg-red-50 text-red-600 p-4 rounded-lg">
						Failed to load jobs. Please try again later.
					</div>
				)}

				<div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
					{jobs.map(job => (
						<JobCard key={job._id} job={job} />
					))}
				</div>
			</main>
		</div>
	);
};

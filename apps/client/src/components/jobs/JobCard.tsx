import { useNavigate } from 'react-router-dom';
import { Button } from '../common/Button';
import { IJob } from '@recruiting/shared';
import { Clock, MapPin } from 'lucide-react';

interface JobCardProps {
	job: IJob;
}

export const JobCard = ({ job }: JobCardProps) => {
	const navigate = useNavigate();

	return (
		<div
			onClick={() => navigate(`/jobs/${job._id}`)}
			className="group p-6 border border-slate-200 rounded-xl bg-white shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col h-full"
		>
			<div className="flex justify-between items-start mb-4">
				<div>
					<h3 className="text-lg font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
						{job.title}
					</h3>
					<div className="flex gap-3 text-xs text-slate-500 mt-2">
						<span className="flex items-center gap-1">
							<MapPin className="w-3 h-3" /> Remote
						</span>
						<span className="flex items-center gap-1">
							<Clock className="w-3 h-3" /> Full-time
						</span>
					</div>
				</div>
				<span className="px-2 py-1 bg-green-50 text-green-700 text-xs rounded-full font-medium capitalize">
					{job.status || 'Active'}
				</span>
			</div>

			<p className="text-slate-600 text-sm line-clamp-3 mb-6 flex-grow">
				{job.description}
			</p>

			<div className="flex flex-wrap gap-2 mb-6">
				{job.requirements.slice(0, 3).map((req, i) => (
					<span
						key={i}
						className="px-2.5 py-1 bg-slate-100 text-xs rounded-md text-slate-600 font-medium"
					>
						{req}
					</span>
				))}
				{job.requirements.length > 3 && (
					<span className="px-2.5 py-1 bg-slate-50 text-xs rounded-md text-slate-500">
						+{job.requirements.length - 3}
					</span>
				)}
			</div>

			<div className="mt-auto pt-4 border-t border-slate-100 flex justify-end">
				<Button variant="outline" className="text-sm">
					View Details
				</Button>
			</div>
		</div>
	);
};

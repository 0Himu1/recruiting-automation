import { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { useCreateSourcingTaskMutation } from '../../services/tasks.endpoints';
import { Loader2 } from 'lucide-react';

interface SourcingModalProps {
	isOpen: boolean;
	onClose: () => void;
	jobId: string;
	jobTitle: string;
	onTaskCreated: (taskId: string) => void;
}

export const SourcingModal = ({
	isOpen,
	onClose,
	jobId,
	jobTitle,
	onTaskCreated,
}: SourcingModalProps) => {
	const [query, setQuery] = useState('');
	const [createTask, { isLoading }] = useCreateSourcingTaskMutation();

	useEffect(() => {
		if (isOpen && jobTitle) {
			setQuery(jobTitle); // Default query to job title
		}
	}, [isOpen, jobTitle]);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!query.trim()) return;

		try {
			const result = await createTask({
				jobId,
				query: query.trim(),
				limit: 10,
			}).unwrap();
			if (result.success && result.data) {
				onTaskCreated(result.data.taskId);
				onClose();
			}
		} catch (error) {
			console.error('Failed to create sourcing task', error);
		}
	};

	return (
		<Modal isOpen={isOpen} onClose={onClose} title="Outsource Candidates">
			<form onSubmit={handleSubmit} className="space-y-6">
				<div>
					<label className="block text-sm font-medium text-slate-700 mb-1">
						Search Query
					</label>
					<input
						type="text"
						value={query}
						onChange={e => setQuery(e.target.value)}
						className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
						placeholder="e.g. Senior React Developer"
						autoFocus
					/>
					<p className="mt-1 text-xs text-slate-500">
						We'll search for LinkedIn profiles matching this query.
					</p>
				</div>

				<div className="flex justify-end gap-3 pt-2">
					<Button type="button" variant="outline" onClick={onClose}>
						Cancel
					</Button>
					<Button type="submit" disabled={isLoading || !query.trim()}>
						{isLoading ? (
							<>
								<Loader2 className="w-4 h-4 mr-2 animate-spin" />
								Starting...
							</>
						) : (
							'Start Sourcing'
						)}
					</Button>
				</div>
			</form>
		</Modal>
	);
};

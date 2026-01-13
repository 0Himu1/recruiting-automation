import { useState } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { ChipInput } from '../common/ChipInput';
import { useCreateJobMutation } from '../../services/jobs.endpoints';

interface CreateJobModalProps {
	isOpen: boolean;
	onClose: () => void;
}

const REQUIREMENT_PRESETS = [
	'React',
	'TypeScript',
	'Node.js',
	'Next.js',
	'Tailwind CSS',
	'MongoDB',
	'PostgreSQL',
	'AWS',
	'Docker',
	'Kubernetes',
	'GraphQL',
	'Rest API',
	'Python',
	'Go',
	'Rust',
	'CI/CD',
	'Git',
	'Agile',
	'Scrum',
	'Team Leadership',
];

export const CreateJobModal = ({ isOpen, onClose }: CreateJobModalProps) => {
	const [createJob, { isLoading }] = useCreateJobMutation();
	const [title, setTitle] = useState('');
	const [description, setDescription] = useState('');
	const [requirements, setRequirements] = useState<string[]>([]);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		try {
			await createJob({
				title,
				description,
				requirements,
				status: 'open',
			}).unwrap();

			// Reset and close
			setTitle('');
			setDescription('');
			setRequirements([]);
			onClose();
		} catch (error) {
			console.error('Failed to create job:', error);
		}
	};

	return (
		<Modal isOpen={isOpen} onClose={onClose} title="Create New Job">
			<form onSubmit={handleSubmit} className="space-y-4 relative">
				<div>
					<label className="block text-sm font-medium text-slate-700 mb-1">
						Job Title
					</label>
					<input
						type="text"
						required
						className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50"
						value={title}
						onChange={e => setTitle(e.target.value)}
						placeholder="e.g. Senior Frontend Engineer"
					/>
				</div>

				<div>
					<label className="block text-sm font-medium text-slate-700 mb-1">
						Description
					</label>
					<textarea
						required
						rows={4}
						className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50"
						value={description}
						onChange={e => setDescription(e.target.value)}
						placeholder="Describe the role and responsibilities..."
					/>
				</div>

				<ChipInput
					label="Requirements"
					value={requirements}
					onChange={setRequirements}
					presets={REQUIREMENT_PRESETS}
					placeholder="Select or type requirements..."
				/>

				<div className="flex justify-end pt-4 gap-3">
					<Button type="button" variant="secondary" onClick={onClose}>
						Cancel
					</Button>
					<Button type="submit" disabled={isLoading}>
						{isLoading ? 'Creating...' : 'Create Job'}
					</Button>
				</div>
			</form>
		</Modal>
	);
};

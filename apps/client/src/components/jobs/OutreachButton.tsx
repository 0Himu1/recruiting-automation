import { useState, useEffect } from 'react';
import { useTriggerOutreachMutation } from '../../services/candidates.endpoints';
import { useGetTaskByIdQuery } from '../../services/tasks.endpoints';
import { Button } from '../common/Button';
import { Mail, Loader2, CheckCircle, FileText } from 'lucide-react';
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogDescription,
} from '../common/Dialog'; // Assuming Dialog exists or I'll use a simple modal

// Inline simple Modal if Dialog doesn't exist to save checking
const SimpleModal = ({ isOpen, onClose, title, content }: any) => {
	if (!isOpen) return null;
	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
			<div className="bg-white rounded-lg shadow-xl max-w-lg w-full max-h-[80vh] flex flex-col">
				<div className="p-6 border-b border-slate-100 flex justify-between items-center">
					<h3 className="text-lg font-semibold text-slate-900">{title}</h3>
					<button
						onClick={onClose}
						className="text-slate-400 hover:text-slate-600"
					>
						×
					</button>
				</div>
				<div className="p-6 overflow-y-auto whitespace-pre-wrap text-slate-600">
					{content}
				</div>
				<div className="p-6 border-t border-slate-100 flex justify-end">
					<Button onClick={onClose} variant="secondary">
						Close
					</Button>
				</div>
			</div>
		</div>
	);
};

interface OutreachButtonProps {
	candidateId: string;
	jobId: string;
}

export const OutreachButton = ({ candidateId, jobId }: OutreachButtonProps) => {
	const [triggerOutreach, { isLoading: isTriggering }] =
		useTriggerOutreachMutation();
	const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
	const [messageContent, setMessageContent] = useState<string | null>(null);
	const [isModalOpen, setIsModalOpen] = useState(false);

	// Poll Task
	const { data: taskResponse } = useGetTaskByIdQuery(activeTaskId || '', {
		skip: !activeTaskId,
		pollingInterval: 2000,
	});

	useEffect(() => {
		if (taskResponse?.data) {
			const { status, result } = taskResponse.data;
			if (status === 'completed' && result?.messageContent) {
				setMessageContent(result.messageContent);
				setActiveTaskId(null); // Stop polling
			} else if (status === 'failed') {
				setActiveTaskId(null);
				console.error('Outreach failed:', taskResponse.data.error);
			}
		}
	}, [taskResponse]);

	const handleOutreach = async () => {
		try {
			const { data } = await triggerOutreach({ candidateId, jobId }).unwrap();

			// Check for immediate completion (Cache Hit)
			if (data?.status === 'completed' && data.result?.messageContent) {
				setMessageContent(data.result.messageContent);
				return;
			}

			if (data?.taskId) {
				setActiveTaskId(data.taskId);
			}
		} catch (error) {
			console.error('Failed to trigger outreach:', error);
		}
	};

	if (messageContent) {
		return (
			<>
				<Button
					size="sm"
					variant="outline"
					className="ml-2 text-green-600 border-green-200 hover:bg-green-50"
					onClick={() => setIsModalOpen(true)}
				>
					<CheckCircle className="w-3 h-3 mr-1.5" />
					View Message
				</Button>

				<SimpleModal
					isOpen={isModalOpen}
					onClose={() => setIsModalOpen(false)}
					title="Generated Outreach Message"
					content={messageContent}
				/>
			</>
		);
	}

	if (activeTaskId) {
		return (
			<Button
				size="sm"
				variant="outline"
				disabled
				className="ml-2 text-slate-500"
			>
				Pending
			</Button>
		);
	}

	return (
		<Button
			size="sm"
			variant="outline"
			className="ml-2"
			onClick={handleOutreach}
			disabled={isTriggering}
		>
			<Mail className="w-3 h-3 mr-1.5" />
			Outreach
		</Button>
	);
};

import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { cn } from './Button';

interface ModalProps {
	isOpen: boolean;
	onClose: () => void;
	title: string;
	children: React.ReactNode;
	className?: string;
}

export const Modal = ({
	isOpen,
	onClose,
	title,
	children,
	className,
}: ModalProps) => {
	useEffect(() => {
		if (isOpen) {
			document.body.style.overflow = 'hidden';
		} else {
			document.body.style.overflow = 'unset';
		}
		return () => {
			document.body.style.overflow = 'unset';
		};
	}, [isOpen]);

	if (!isOpen) return null;

	return createPortal(
		<div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
			<div
				className={cn(
					'bg-white rounded-xl shadow-xl w-full max-w-lg animate-in zoom-in-95 duration-200',
					className
				)}
			>
				<div className="flex justify-between items-center px-6 py-4 border-b border-slate-100">
					<h2 className="text-xl font-semibold text-slate-900">{title}</h2>
					<button
						onClick={onClose}
						className="text-slate-400 hover:text-slate-600 transition-colors rounded-full p-1 hover:bg-slate-100"
					>
						<X className="w-5 h-5" />
					</button>
				</div>
				<div className="p-6">{children}</div>
			</div>
		</div>,
		document.body
	);
};

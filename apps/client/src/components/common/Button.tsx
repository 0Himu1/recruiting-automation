import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
	variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
	size?: 'sm' | 'md' | 'lg' | 'icon';
}

export const Button = ({
	className,
	variant = 'primary',
	size = 'md',
	...props
}: ButtonProps) => {
	return (
		<button
			className={cn(
				'rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-slate-950 disabled:pointer-events-none disabled:opacity-50',
				// Variants
				variant === 'primary' &&
					'bg-blue-600 text-white hover:bg-blue-700 shadow',
				variant === 'secondary' &&
					'bg-slate-200 text-slate-900 hover:bg-slate-300',
				variant === 'outline' &&
					'border border-slate-200 bg-transparent hover:bg-slate-100 text-slate-900',
				variant === 'ghost' && 'hover:bg-slate-100 text-slate-900',
				// Sizes
				size === 'sm' && 'h-8 px-3 text-xs',
				size === 'md' && 'h-9 px-4 py-2',
				size === 'lg' && 'h-10 px-8',
				size === 'icon' && 'h-9 w-9 p-0 flex items-center justify-center',
				className
			)}
			{...props}
		/>
	);
};

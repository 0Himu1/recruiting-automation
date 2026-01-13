import { useState, useRef, useEffect } from 'react';
import { X, Plus } from 'lucide-react';
import { cn } from './Button';

interface ChipInputProps {
	label: string;
	value: string[];
	onChange: (value: string[]) => void;
	presets?: string[];
	placeholder?: string;
}

export const ChipInput = ({
	label,
	value,
	onChange,
	presets = [],
	placeholder,
}: ChipInputProps) => {
	const [inputValue, setInputValue] = useState('');
	const [isOpen, setIsOpen] = useState(false);
	const wrapperRef = useRef<HTMLDivElement>(null);

	// Close dropdown when clicking outside
	useEffect(() => {
		const handleClickOutside = (event: MouseEvent) => {
			if (
				wrapperRef.current &&
				!wrapperRef.current.contains(event.target as Node)
			) {
				setIsOpen(false);
			}
		};
		document.addEventListener('mousedown', handleClickOutside);
		return () => document.removeEventListener('mousedown', handleClickOutside);
	}, []);

	const handleAdd = (item: string) => {
		const trimmed = item.trim();
		if (trimmed && !value.includes(trimmed)) {
			onChange([...value, trimmed]);
		}
		setInputValue('');
	};

	const handleRemove = (itemToRemove: string) => {
		onChange(value.filter(item => item !== itemToRemove));
	};

	const handleKeyDown = (e: React.KeyboardEvent) => {
		if (e.key === 'Enter') {
			e.preventDefault();
			handleAdd(inputValue);
		} else if (e.key === 'Backspace' && !inputValue && value.length > 0) {
			handleRemove(value[value.length - 1]);
		}
	};

	const filteredPresets = presets.filter(
		preset =>
			!value.includes(preset) &&
			preset.toLowerCase().includes(inputValue.toLowerCase())
	);

	return (
		<div className="space-y-2" ref={wrapperRef}>
			<label className="block text-sm font-medium text-slate-700">
				{label}
			</label>

			<div
				className={cn(
					'w-full px-3 py-2 border border-slate-200 rounded-lg bg-white min-h-[42px] flex flex-wrap gap-2 focus-within:ring-2 focus-within:ring-blue-500/50 focus-within:border-blue-500 transition-all'
				)}
				onClick={() => setIsOpen(true)}
			>
				{value.map((chip, index) => (
					<span
						key={index}
						className="inline-flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-700 text-sm rounded-md border border-blue-100 animate-in zoom-in-95 duration-200"
					>
						{chip}
						<button
							type="button"
							onClick={e => {
								e.stopPropagation();
								handleRemove(chip);
							}}
							className="hover:bg-blue-200 rounded-full p-0.5 transition-colors"
						>
							<X className="w-3 h-3" />
						</button>
					</span>
				))}

				<input
					type="text"
					className="flex-grow min-w-[120px] outline-none text-sm bg-transparent"
					value={inputValue}
					onChange={e => {
						setInputValue(e.target.value);
						setIsOpen(true);
					}}
					onKeyDown={handleKeyDown}
					onFocus={() => setIsOpen(true)}
					placeholder={value.length === 0 ? placeholder : ''}
				/>
			</div>

			{/* Dropdown for Presets */}
			{isOpen && (filteredPresets.length > 0 || inputValue.length > 0) && (
				<div className="absolute z-50 w-full max-w-lg mt-1 bg-white border border-slate-200 rounded-lg shadow-xl max-h-60 overflow-auto animate-in fade-in zoom-in-95 duration-100">
					{inputValue.length > 0 &&
						!value.includes(inputValue) &&
						!filteredPresets.some(
							p => p.toLowerCase() === inputValue.toLowerCase()
						) && (
							<button
								type="button"
								className="w-full text-left px-4 py-2 hover:bg-slate-50 text-sm text-blue-600 flex items-center gap-2"
								onClick={() => handleAdd(inputValue)}
							>
								<Plus className="w-4 h-4" />
								Add "{inputValue}"
							</button>
						)}

					{filteredPresets.map(preset => (
						<button
							key={preset}
							type="button"
							className="w-full text-left px-4 py-2 hover:bg-slate-50 text-sm text-slate-700 hover:text-slate-900 transition-colors flex items-center justify-between"
							onClick={() => handleAdd(preset)}
						>
							{preset}
						</button>
					))}
				</div>
			)}

			{/* Helper text */}
			<p className="text-xs text-slate-400">
				Type and press Enter to add custom requirements, or select from the
				list.
			</p>
		</div>
	);
};

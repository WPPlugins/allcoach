import type { ActivityField } from '@/admin/api/activities';
import { cn } from '@/lib/utils';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Plus, Trash2 } from 'lucide-react';
import BlockPicker from './block-picker';
import FieldContent from './field-content';
import type { PickerTarget } from './types';

type Props = {
	field: ActivityField;
	onChange: (f: ActivityField) => void;
	onDelete: () => void;
	pickerTarget: PickerTarget;
	onShowPicker: () => void;
	onSlashTrigger: () => void;
	onPickerSelect: (type: ActivityField['type']) => void;
};

const SortableBlockRow = ({
	field,
	onChange,
	onDelete,
	pickerTarget,
	onShowPicker,
	onSlashTrigger,
	onPickerSelect,
}: Props) => {
	const {
		attributes,
		listeners,
		setNodeRef,
		transform,
		transition,
		isDragging,
	} = useSortable({ id: field.id });

	const isPickerOpen =
		pickerTarget?.kind === 'after' && pickerTarget.fieldId === field.id;

	return (
		<div
			ref={setNodeRef}
			style={{ transform: CSS.Transform.toString(transform), transition }}
			className={cn('relative', isDragging && 'opacity-40')}
		>
			<div className="group flex items-start">
				{/* Left side panel */}
				<div className="mr-2 flex w-[46px] shrink-0 items-end gap-1 opacity-0 transition-opacity group-hover:opacity-100">
					<button
						type="button"
						{...attributes}
						{...listeners}
						className="flex size-6 cursor-grab touch-none items-center justify-center rounded text-gray-400 hover:bg-gray-200"
					>
						<GripVertical className="size-3.5" />
					</button>
					<button
						type="button"
						onMouseDown={(e) => {
							e.preventDefault();
							onShowPicker();
						}}
						className="flex size-6 items-center justify-center rounded text-gray-400 hover:bg-gray-200"
					>
						<Plus className="size-3.5" />
					</button>
				</div>

				{/* Content */}
				<div className="min-w-0 flex-1 py-1">
					<FieldContent
						field={field}
						onChange={onChange}
						onSlashTrigger={onSlashTrigger}
					/>
				</div>

				{/* Delete */}
				<div className="flex w-8 shrink-0 justify-center opacity-0 transition-opacity group-hover:opacity-100">
					<button
						type="button"
						onClick={onDelete}
						className="flex size-6 items-center justify-center rounded text-gray-300 transition-colors hover:bg-red-50 hover:text-red-500"
					>
						<Trash2 className="size-3.5" />
					</button>
				</div>
			</div>

			{/* Inline picker below this row */}
			{isPickerOpen && (
				<div
					className="absolute top-full left-[46px] z-50 mt-1"
					onMouseDown={(e) => e.stopPropagation()}
				>
					<BlockPicker onSelect={onPickerSelect} />
				</div>
			)}
		</div>
	);
};

export default SortableBlockRow;

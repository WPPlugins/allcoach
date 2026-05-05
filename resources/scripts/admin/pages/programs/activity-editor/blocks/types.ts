import type { ActivityField } from '@/admin/api/activities';
import {
	AlignJustify,
	AlignLeft,
	Calendar,
	CheckSquare,
	FileUp,
	Image,
	List,
	Music,
	Type,
	Video,
} from 'lucide-react';

export const uid = () => Math.random().toString(36).slice(2, 9);

export function createDefaultField(type: ActivityField['type']): ActivityField {
	const id = uid();
	switch (type) {
		case 'content':
			return { id, type, content: '' };
		case 'short_text':
			return { id, type, label: '', placeholder: '', required: false };
		case 'long_text':
			return { id, type, label: '', placeholder: '', required: false };
		case 'multiple_choice':
			return {
				id,
				type,
				label: '',
				options: [{ id: uid(), label: '' }],
				required: false,
			};
		case 'checkbox':
			return {
				id,
				type,
				label: '',
				options: [{ id: uid(), label: '' }],
				required: false,
			};
		case 'date':
			return { id, type, label: '', required: false };
		case 'image':
			return { id, type, url: '', title: '' };
		case 'video':
			return { id, type, url: '', title: '' };
		case 'audio':
			return { id, type, url: '', title: '' };
		case 'file':
			return { id, type, label: '', accept: '', required: false };
	}
}

// Block type meta

export const BLOCK_TYPES: {
	type: ActivityField['type'];
	label: string;
	description: string;
	icon: React.ElementType;
}[] = [
	{
		type: 'content',
		label: 'Text',
		description: 'Plain text paragraph',
		icon: Type,
	},
	{
		type: 'short_text',
		label: 'Short Answer',
		description: 'Single line text field',
		icon: AlignLeft,
	},
	{
		type: 'long_text',
		label: 'Long Answer',
		description: 'Multi-line text area',
		icon: AlignJustify,
	},
	{
		type: 'multiple_choice',
		label: 'Single Choice',
		description: 'Single select with options',
		icon: List,
	},
	{
		type: 'checkbox',
		label: 'Checkboxes',
		description: 'Multi-select with options',
		icon: CheckSquare,
	},
	{ type: 'date', label: 'Date', description: 'Date picker', icon: Calendar },
	{
		type: 'file',
		label: 'File Upload',
		description: 'Client uploads a file',
		icon: FileUp,
	},
	{
		type: 'image',
		label: 'Image',
		description: 'Upload an image from library',
		icon: Image,
	},
	{
		type: 'video',
		label: 'Video',
		description: 'Upload a video from library',
		icon: Video,
	},
	{
		type: 'audio',
		label: 'Audio',
		description: 'Upload an audio from library',
		icon: Music,
	},
];

export const BLOCK_TYPE_MAP = Object.fromEntries(
	BLOCK_TYPES.map((b) => [b.type, b]),
);

export const PICKER_CATEGORIES: {
	label: string | null;
	types: ActivityField['type'][];
}[] = [
	{ label: null, types: ['content'] },
	{
		label: 'Input Elements',
		types: [
			'short_text',
			'long_text',
			'multiple_choice',
			'checkbox',
			'date',
			'file',
		],
	},
	{ label: 'Media', types: ['image', 'video', 'audio'] },
];

// Picker target type

export type PickerTarget =
	| { kind: 'after'; fieldId: string }
	| { kind: 'end' }
	| null;

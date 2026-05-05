import {
	Placeholder,
	PlusButton,
	StarterKit,
	TiptapLink,
	TiptapUnderline,
} from '@/admin/features/activity-editor/core';
import { cn } from '@/lib/utils';
import { HorizontalRule } from '@tiptap/extension-horizontal-rule';

const starterKit = StarterKit.configure({
	bulletList: {
		HTMLAttributes: {
			class: cn('list-disc list-outside leading-3'),
		},
	},
	orderedList: {
		HTMLAttributes: {
			class: cn('list-decimal list-outside leading-3'),
		},
	},
	listItem: {
		HTMLAttributes: {
			class: cn('leading-normal -mb-2'),
		},
	},
	blockquote: {
		HTMLAttributes: {
			class: cn('border-l-4 border-primary'),
		},
	},
	codeBlock: {
		HTMLAttributes: {
			class: cn(
				'rounded-md bg-muted text-muted-foreground border p-5 font-mono font-medium',
			),
		},
	},
	code: {
		HTMLAttributes: {
			class: cn('rounded-md bg-muted  px-1.5 py-1 font-mono font-medium'),
			spellcheck: 'false',
		},
	},
	horizontalRule: false,
	dropcursor: {
		color: '#DBEAFE',
		width: 4,
	},
	gapcursor: false,
});

const horizontalRule = HorizontalRule.configure({
	HTMLAttributes: {
		class: cn('mt-4 mb-6 border-t border-muted-foreground'),
	},
});

const tiptapLink = TiptapLink.configure({
	HTMLAttributes: {
		class: cn(
			'text-muted-foreground underline underline-offset-[3px] hover:text-primary transition-colors cursor-pointer',
		),
	},
});

const placeholder = Placeholder;

export const defaultExtensions = [
	starterKit,
	tiptapLink,
	horizontalRule,
	TiptapUnderline,
	placeholder,
	PlusButton,
];

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';

export interface ModalOptions {
	/** Modal content — HTML string, DOM element, or selector string (e.g. '#my-template'). */
	content: HTMLElement | string;
	/** Optional title rendered in the header. */
	title?: string;
	/** Modal width preset. Default: 'md'. */
	size?: ModalSize;
	/** Show the built-in close (×) button. Default: true. */
	showClose?: boolean;
	/** Close when clicking the backdrop. Default: true. */
	closeOnBackdrop?: boolean;
	/** Close when pressing Escape. Default: true. */
	closeOnEsc?: boolean;
	/** Additional CSS class(es) on the dialog element. */
	className?: string;
	/** Called after the modal is fully open (transition complete). */
	onOpen?: (modal: ModalInstance) => void;
	/** Called before the modal starts closing. Return false to prevent. */
	onBeforeClose?: (modal: ModalInstance) => boolean | void;
	/** Called after the modal is removed from the DOM. */
	onClose?: () => void;
}

export interface ModalInstance {
	/** The dialog container element. */
	el: HTMLElement;
	/** The content wrapper inside the dialog. */
	bodyEl: HTMLElement;
	/** Programmatically close this modal. */
	close: () => void;
	/** Update the modal title. */
	setTitle: (title: string) => void;
	/** Update the modal body content. */
	setContent: (content: HTMLElement | string) => void;
	/** Whether this modal is currently open. */
	isOpen: () => boolean;
}

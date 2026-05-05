import type { Booking } from '@/admin/api/orders';
import { ordersApi } from '@/admin/api/orders';
import { Button } from '@/components/ui/button';
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { dateI18n, getSettings } from '@wordpress/date';
import { __ } from '@wordpress/i18n';
import { useState } from 'react';
import { toast } from 'sonner';
import { STATUS_LABELS, STATUS_STYLES } from './order-columns';

interface ViewOrderDialogProps {
	order: Booking | null;
	onClose: () => void;
}

const ViewOrderDialog = ({ order, onClose }: ViewOrderDialogProps) => {
	const queryClient = useQueryClient();
	const [editNotes, setEditNotes] = useState('');

	const confirmBooking = useMutation({
		mutationFn: (id: number) => ordersApi.confirm(id),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['orders'] });
			toast.success(__('Order confirmed.', 'allcoach'));
			onClose();
		},
		onError: () => {
			toast.error(__('Failed to confirm order.', 'allcoach'));
		},
	});

	const cancelBooking = useMutation({
		mutationFn: (id: number) => ordersApi.cancel(id),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['orders'] });
			toast.success(__('Order cancelled.', 'allcoach'));
			onClose();
		},
		onError: () => {
			toast.error(__('Failed to cancel order.', 'allcoach'));
		},
	});

	const reactivateBooking = useMutation({
		mutationFn: (id: number) => ordersApi.reactivate(id),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['orders'] });
			toast.success(__('Order reactivated.', 'allcoach'));
			onClose();
		},
		onError: () => {
			toast.error(__('Failed to reactivate order.', 'allcoach'));
		},
	});

	const handleOpen = (open: boolean) => {
		if (open && order) {
			setEditNotes(order.notes ?? '');
		}
		if (!open) onClose();
	};

	const detailRows = order
		? [
				{
					label: __('Client', 'allcoach'),
					value: order.client_name || `#${order.client_id}`,
				},
				{
					label: __('Program', 'allcoach'),
					value: order.program_title || `#${order.program_id}`,
				},
				{
					label: __('Status', 'allcoach'),
					value: (
						<span
							className={cn(
								'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium',
								STATUS_STYLES[order.status],
							)}
						>
							{STATUS_LABELS[order.status]}
						</span>
					),
				},
				{
					label: __('Amount', 'allcoach'),
					value: `${order.amount} ${order.currency.toUpperCase()}`,
				},
				{
					label: __('Payment Method', 'allcoach'),
					value: (
						<span className="capitalize">{order.payment_method}</span>
					),
				},
				{
					label: __('Payment Status', 'allcoach'),
					value: (
						<span className="capitalize">{order.payment_status}</span>
					),
				},
				...(order.transaction_id
					? [
							{
								label: __('Transaction ID', 'allcoach'),
								value: (
									<span className="font-mono break-all">
										{order.transaction_id}
									</span>
								),
							},
						]
					: []),
				...(order.paid_at
					? [
							{
								label: __('Paid At', 'allcoach'),
								value: `${dateI18n(getSettings().formats.date, order.paid_at)} ${dateI18n(getSettings().formats.time, order.paid_at)}`,
							},
						]
					: []),
			]
		: [];

	return (
		<Dialog open={order !== null} onOpenChange={handleOpen}>
			<DialogContent className="flex max-h-[90svh] flex-col overflow-hidden sm:max-w-3xl">
				<DialogHeader className="gap-0.5">
					<DialogTitle>
						{__('View Order', 'allcoach')} #{order?.id}
					</DialogTitle>
					{order && (
						<p className="text-xs text-gray-400">
							{dateI18n(getSettings().formats.date, order.created_at)}{' '}
							{dateI18n(getSettings().formats.time, order.created_at)}
						</p>
					)}
				</DialogHeader>

				{order && (
					<div className="flex flex-col gap-4 overflow-x-hidden overflow-y-auto py-1 pb-4">
						{/* Detail rows */}
						<div className="divide-y divide-gray-100 text-sm">
							{detailRows.map(({ label, value }) => (
								<div
									key={label}
									className="flex items-center justify-between gap-4 py-2.5"
								>
									<span className="shrink-0 text-gray-500">{label}</span>
									<span className="text-end font-medium text-gray-900">
										{value}
									</span>
								</div>
							))}
						</div>

						{/* Notes */}
						<div className="flex flex-col gap-1.5">
							<Label htmlFor="order-notes">{__('Notes', 'allcoach')}</Label>
							<Textarea
								id="order-notes"
								value={editNotes}
								onChange={(e) => setEditNotes(e.target.value)}
								placeholder={__('Add notes…', 'allcoach')}
								rows={3}
							/>
						</div>

						{/* Actions */}
						{order.status !== 'completed' && (
							<div className="flex gap-2">
								{order.status === 'pending' && (
									<Button
										variant="outline"
										size="sm"
										className="cursor-pointer border-teal-200 text-teal-600 hover:bg-teal-50"
										disabled={confirmBooking.isPending}
										onClick={() => confirmBooking.mutate(order.id)}
									>
										{__('Confirm Order', 'allcoach')}
									</Button>
								)}
								{order.status === 'cancelled' && (
									<>
										<Button
											variant="outline"
											size="sm"
											className="cursor-pointer border-teal-200 text-teal-600 hover:bg-teal-50"
											disabled={reactivateBooking.isPending}
											onClick={() => reactivateBooking.mutate(order.id)}
										>
											{__('Set Pending', 'allcoach')}
										</Button>
										<Button
											variant="outline"
											size="sm"
											className="cursor-pointer border-teal-200 text-teal-600 hover:bg-teal-50"
											disabled={confirmBooking.isPending}
											onClick={() => confirmBooking.mutate(order.id)}
										>
											{__('Confirm Order', 'allcoach')}
										</Button>
									</>
								)}
								{(order.status === 'pending' ||
									order.status === 'confirmed') && (
									<Button
										variant="outline"
										size="sm"
										className="cursor-pointer border-red-200 text-red-600 hover:bg-red-50"
										disabled={cancelBooking.isPending}
										onClick={() => cancelBooking.mutate(order.id)}
									>
										{__('Cancel Order', 'allcoach')}
									</Button>
								)}
							</div>
						)}
					</div>
				)}
			</DialogContent>
		</Dialog>
	);
};

export default ViewOrderDialog;

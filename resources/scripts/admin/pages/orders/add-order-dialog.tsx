import { clientsApi } from '@/admin/api/clients';
import type { CreateBookingData } from '@/admin/api/orders';
import { ordersApi } from '@/admin/api/orders';
import { programsApi } from '@/admin/api/programs';
import { Button } from '@/components/ui/button';
import {
	Dialog,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { __ } from '@wordpress/i18n';
import { useState } from 'react';
import { toast } from 'sonner';

const DEFAULTS = {
	client_id: '',
	program_id: '',
	status: 'pending' as 'pending' | 'confirmed',
	payment_method: 'offline' as const,
	amount: '',
	currency: 'USD',
	notes: '',
};

interface AddOrderDialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

const AddOrderDialog = ({ open, onOpenChange }: AddOrderDialogProps) => {
	const queryClient = useQueryClient();
	const [form, setForm] = useState(DEFAULTS);

	const { data: clientsData } = useQuery({
		queryKey: ['clients', 'all'],
		queryFn: () => clientsApi.list({ per_page: 100 }),
		enabled: open,
	});

	const { data: programsData } = useQuery({
		queryKey: ['programs', 'all'],
		queryFn: () => programsApi.list({ per_page: 100 }),
		enabled: open,
	});

	const createOrder = useMutation({
		mutationFn: (data: CreateBookingData) => ordersApi.create(data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['orders'] });
			toast.success(__('Order created.', 'allcoach'));
			onOpenChange(false);
		},
		onError: () => {
			toast.error(__('Failed to create order. Please try again.', 'allcoach'));
		},
	});

	const handleCreate = () => {
		if (!form.client_id || !form.program_id) return;
		createOrder.mutate({
			client_id: Number(form.client_id),
			program_id: Number(form.program_id),
			status: form.status,
			payment_method: form.payment_method,
			amount: form.amount ? Number(form.amount) : undefined,
			currency: form.currency.trim() || undefined,
			notes: form.notes.trim() || undefined,
		});
	};

	const isValid = !!form.client_id && !!form.program_id;

	const handleOpenChange = (nextOpen: boolean) => {
		if (nextOpen) setForm(DEFAULTS);
		onOpenChange(nextOpen);
	};

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogContent className="flex max-h-[90svh] flex-col overflow-hidden sm:max-w-lg">
				<DialogHeader>
					<DialogTitle>{__('New Order', 'allcoach')}</DialogTitle>
				</DialogHeader>

				<div className="flex flex-col gap-4 overflow-x-hidden overflow-y-auto pt-2 pb-4">
					{/* Client */}
					<div className="flex flex-col gap-1.5">
						<Label htmlFor="new-order-client">
							{__('Client', 'allcoach')}{' '}
							<span className="text-red-500">*</span>
						</Label>
						<Select
							value={form.client_id}
							onValueChange={(v) =>
								setForm((f) => ({ ...f, client_id: v }))
							}
						>
							<SelectTrigger id="new-order-client" className="w-full">
								<SelectValue
									placeholder={__('Select a client…', 'allcoach')}
								/>
							</SelectTrigger>
							<SelectContent className="!z-[999999] max-h-60">
								<SelectGroup>
									{(clientsData?.clients ?? []).map((c) => (
										<SelectItem key={c.id} value={String(c.id)}>
											<span className="font-medium">{c.name}</span>
											<span className="ms-1.5 text-xs text-gray-400">
												{c.email}
											</span>
										</SelectItem>
									))}
								</SelectGroup>
							</SelectContent>
						</Select>
					</div>

					{/* Program */}
					<div className="flex flex-col gap-1.5">
						<Label htmlFor="new-order-program">
							{__('Program', 'allcoach')}{' '}
							<span className="text-red-500">*</span>
						</Label>
						<Select
							value={form.program_id}
							onValueChange={(v) =>
								setForm((f) => ({ ...f, program_id: v }))
							}
						>
							<SelectTrigger id="new-order-program" className="w-full">
								<SelectValue
									placeholder={__('Select a program…', 'allcoach')}
								/>
							</SelectTrigger>
							<SelectContent className="!z-[999999] max-h-60">
								<SelectGroup>
									{(programsData?.programs ?? []).map((p) => (
										<SelectItem key={p.id} value={String(p.id)}>
											{p.title}
										</SelectItem>
									))}
								</SelectGroup>
							</SelectContent>
						</Select>
					</div>

					{/* Status */}
					<div className="flex flex-col gap-1.5">
						<Label htmlFor="new-order-status">
							{__('Status', 'allcoach')}
						</Label>
						<Select
							value={form.status}
							onValueChange={(v) =>
								setForm((f) => ({
									...f,
									status: v as 'pending' | 'confirmed',
								}))
							}
						>
							<SelectTrigger id="new-order-status" className="w-full">
								<SelectValue />
							</SelectTrigger>
							<SelectContent className="!z-[999999]">
								<SelectItem value="pending">
									{__('Pending', 'allcoach')}
								</SelectItem>
								<SelectItem value="confirmed">
									{__('Confirmed', 'allcoach')}
								</SelectItem>
							</SelectContent>
						</Select>
					</div>

					{/* Payment Method */}
					<div className="flex flex-col gap-1.5">
						<Label htmlFor="new-order-payment-method">
							{__('Payment Method', 'allcoach')}
						</Label>
						<Select
							value={form.payment_method}
							onValueChange={(v) =>
								setForm((f) => ({ ...f, payment_method: v as 'offline' }))
							}
						>
							<SelectTrigger id="new-order-payment-method" className="w-full">
								<SelectValue />
							</SelectTrigger>
							<SelectContent className="!z-[999999]">
								<SelectItem value="offline">
									{__('Offline / Manual', 'allcoach')}
								</SelectItem>
							</SelectContent>
						</Select>
					</div>

					{/* Amount + Currency */}
					<div className="grid grid-cols-2 gap-3">
						<div className="flex flex-col gap-1.5">
							<Label htmlFor="new-order-amount">
								{__('Amount', 'allcoach')}
							</Label>
							<Input
								id="new-order-amount"
								type="number"
								min="0"
								step="0.01"
								value={form.amount}
								onChange={(e) =>
									setForm((f) => ({ ...f, amount: e.target.value }))
								}
								placeholder="0.00"
							/>
						</div>
						<div className="flex flex-col gap-1.5">
							<Label htmlFor="new-order-currency">
								{__('Currency', 'allcoach')}
							</Label>
							<Input
								id="new-order-currency"
								value={form.currency}
								onChange={(e) =>
									setForm((f) => ({
										...f,
										currency: e.target.value.toUpperCase(),
									}))
								}
								placeholder="USD"
								maxLength={3}
							/>
						</div>
					</div>

					{/* Notes */}
					<div className="flex flex-col gap-1.5">
						<Label htmlFor="new-order-notes">{__('Notes', 'allcoach')}</Label>
						<Textarea
							id="new-order-notes"
							value={form.notes}
							onChange={(e) =>
								setForm((f) => ({ ...f, notes: e.target.value }))
							}
							placeholder={__('Optional notes…', 'allcoach')}
							rows={3}
						/>
					</div>
				</div>

				<DialogFooter>
					<Button
						variant="outline"
						className="cursor-pointer"
						onClick={() => onOpenChange(false)}
					>
						{__('Cancel', 'allcoach')}
					</Button>
					<Button
						className="cursor-pointer"
						disabled={!isValid || createOrder.isPending}
						onClick={handleCreate}
					>
						{createOrder.isPending && <Spinner />}
						{__('Create Order', 'allcoach')}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
};

export default AddOrderDialog;

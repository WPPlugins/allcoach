import type { CreateAppointmentData } from '@/admin/api/appointments';
import { appointmentsApi } from '@/admin/api/appointments';
import { availabilitiesApi } from '@/admin/api/availabilities';
import { clientsApi } from '@/admin/api/clients';
import { enrollmentsApi } from '@/admin/api/enrollments';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
	Dialog,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from '@/components/ui/popover';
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
import { cn } from '@/lib/utils';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { dateI18n, getSettings } from '@wordpress/date';
import { __ } from '@wordpress/i18n';
import { CalendarIcon } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

const DEFAULTS = {
	client_id: '',
	enrollment_id: '',
	scheduled_date: '',
	start_time: '',
	end_time: '',
	notes: '',
};

function extractErrorMessage(error: unknown, fallback: string): string {
	const err = error as any;
	const validationError =
		err?.code === 'allcoach_validation_error' &&
		Object.values<string>(err?.data?.additional_data?.errors ?? {})[0];
	return validationError
		? (new DOMParser().parseFromString(validationError, 'text/html').body
				.textContent ?? validationError)
		: err?.message || fallback;
}

interface AddAppointmentDialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

const AddAppointmentDialog = ({
	open,
	onOpenChange,
}: AddAppointmentDialogProps) => {
	const queryClient = useQueryClient();
	const [form, setForm] = useState(DEFAULTS);

	const { data: clientsData } = useQuery({
		queryKey: ['clients', 'all'],
		queryFn: () => clientsApi.list({ per_page: 100 }),
		enabled: open,
	});

	const { data: enrollmentsData, isFetching: enrollmentsFetching } = useQuery({
		queryKey: ['enrollments', form.client_id],
		queryFn: () => enrollmentsApi.list({ client_id: Number(form.client_id) }),
		enabled: open && !!form.client_id,
	});

	const { data: availableDaysData } = useQuery({
		queryKey: ['availability-days', form.enrollment_id],
		queryFn: () => availabilitiesApi.availableDays(Number(form.enrollment_id)),
		enabled: open && !!form.enrollment_id,
	});

	const { data: slotsData, isFetching: slotsFetching } = useQuery({
		queryKey: ['availability-slots', form.enrollment_id, form.scheduled_date],
		queryFn: () =>
			availabilitiesApi.slots(Number(form.enrollment_id), form.scheduled_date),
		enabled: open && !!form.enrollment_id && !!form.scheduled_date,
	});

	const enrollments = enrollmentsData?.enrollments ?? [];
	const noEnrollments =
		!!form.client_id && !enrollmentsFetching && enrollments.length === 0;

	const createAppointment = useMutation({
		mutationFn: (data: CreateAppointmentData) => appointmentsApi.create(data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['session-bookings'] });
			toast.success(__('Appointment created.', 'allcoach'));
			onOpenChange(false);
		},
		onError: (error: unknown) => {
			toast.error(
				extractErrorMessage(
					error,
					__('Failed to create appointment. Please try again.', 'allcoach'),
				),
			);
		},
	});

	const handleCreate = () => {
		if (
			!form.enrollment_id ||
			!form.scheduled_date ||
			!form.start_time ||
			!form.end_time
		)
			return;
		createAppointment.mutate({
			enrollment_id: Number(form.enrollment_id),
			scheduled_date: form.scheduled_date,
			start_time: form.start_time,
			end_time: form.end_time,
			notes: form.notes.trim() || undefined,
		});
	};

	const isValid =
		!!form.enrollment_id &&
		!!form.scheduled_date &&
		!!form.start_time &&
		!!form.end_time;

	const handleOpenChange = (nextOpen: boolean) => {
		if (nextOpen) setForm(DEFAULTS);
		onOpenChange(nextOpen);
	};

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogContent className="flex max-h-[90svh] flex-col overflow-hidden sm:max-w-lg">
				<DialogHeader>
					<DialogTitle>{__('New Appointment', 'allcoach')}</DialogTitle>
				</DialogHeader>

				<div className="flex flex-col gap-4 overflow-y-auto pe-0.5 pt-2 pb-4">
					{/* Client */}
					<div className="flex flex-col gap-1.5">
						<Label htmlFor="new-apt-client">
							{__('Client', 'allcoach')} <span className="text-red-500">*</span>
						</Label>
						<Select
							value={form.client_id}
							onValueChange={(v) =>
								setForm((f) => ({ ...f, client_id: v, enrollment_id: '' }))
							}
						>
							<SelectTrigger id="new-apt-client" className="w-full">
								<SelectValue placeholder={__('Select a client…', 'allcoach')} />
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

					{/* Enrollment / Program */}
					<div className="flex flex-col gap-1.5">
						<Label htmlFor="new-apt-enrollment">
							{__('Program', 'allcoach')}{' '}
							<span className="text-red-500">*</span>
						</Label>
						<Select
							value={form.enrollment_id}
							onValueChange={(v) =>
								setForm((f) => ({
									...f,
									enrollment_id: v,
									scheduled_date: '',
									start_time: '',
									end_time: '',
								}))
							}
							disabled={!form.client_id || enrollmentsFetching || noEnrollments}
						>
							<SelectTrigger
								id="new-apt-enrollment"
								className={cn(
									'w-full',
									noEnrollments && 'border-orange-200 text-orange-500',
								)}
							>
								<SelectValue
									placeholder={
										!form.client_id
											? __('Select a client first…', 'allcoach')
											: enrollmentsFetching
												? __('Loading…', 'allcoach')
												: noEnrollments
													? __('No active enrollments', 'allcoach')
													: __('Select a program…', 'allcoach')
									}
								/>
							</SelectTrigger>
							<SelectContent className="!z-[999999] max-h-60">
								<SelectGroup>
									{enrollments.map((e) => (
										<SelectItem key={e.id} value={String(e.id)}>
											{e.program?.title ?? `#${e.program_id}`}
										</SelectItem>
									))}
								</SelectGroup>
							</SelectContent>
						</Select>
						{noEnrollments && (
							<p className="text-xs text-orange-500">
								{__(
									'This client has no active program enrollments. Create an order first.',
									'allcoach',
								)}
							</p>
						)}
					</div>

					{/* Date */}
					<div className="flex flex-col gap-1.5">
						<Label>
							{__('Date', 'allcoach')} <span className="text-red-500">*</span>
						</Label>
						<Popover>
							<PopoverTrigger asChild>
								<Button
									variant="outline"
									className={cn(
										'w-full justify-start gap-2 text-start font-normal',
										!form.scheduled_date && 'text-muted-foreground',
									)}
								>
									<CalendarIcon className="size-4 shrink-0" />
									{form.scheduled_date
										? dateI18n(
												getSettings().formats.date,
												form.scheduled_date + 'T00:00:00',
											)
										: __('Pick a date…', 'allcoach')}
								</Button>
							</PopoverTrigger>
							<PopoverContent className="!z-[999999] w-auto p-0" align="start">
								<Calendar
									mode="single"
									selected={
										form.scheduled_date
											? new Date(form.scheduled_date + 'T00:00:00')
											: undefined
									}
									onSelect={(d) =>
										setForm((f) => ({
											...f,
											scheduled_date: d
												? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
												: '',
											start_time: '',
											end_time: '',
										}))
									}
									startMonth={new Date()}
									disabled={[
										{ before: new Date() },
										(date) => {
											const days = availableDaysData?.available_days;
											if (!days || days.length === 0) return false;
											return !days.includes(date.getDay());
										},
									]}
									autoFocus
								/>
							</PopoverContent>
						</Popover>
					</div>

					{/* Time Slots */}
					{form.enrollment_id && form.scheduled_date && (
						<div className="flex flex-col gap-1.5">
							<Label>
								{__('Available Time Slots', 'allcoach')}{' '}
								<span className="text-red-500">*</span>
							</Label>
							{slotsFetching ? (
								<div className="flex h-16 items-center justify-center">
									<Spinner className="size-4" />
								</div>
							) : !slotsData?.slots.length ? (
								<p className="rounded-lg border border-gray-100 bg-gray-50 py-4 text-center text-xs text-gray-400">
									{__('No slots available for this date.', 'allcoach')}
								</p>
							) : (
								<div className="grid grid-cols-4 gap-1.5">
									{slotsData.slots.map((slot) => {
										const isSelected = form.start_time === slot.start_time;
										return (
											<button
												key={slot.start_time}
												type="button"
												disabled={!slot.available}
												onClick={() =>
													setForm((f) => ({
														...f,
														start_time: slot.start_time,
														end_time: slot.end_time,
													}))
												}
												className={cn(
													'rounded-md border px-2 py-1.5 text-xs font-medium transition-colors',
													isSelected
														? 'border-primary bg-primary text-primary-foreground'
														: slot.available
															? 'hover:border-primary hover:bg-primary/5 hover:text-primary cursor-pointer border-gray-200'
															: 'cursor-not-allowed border-gray-100 text-gray-300 line-through',
												)}
											>
												{slot.start_time}
											</button>
										);
									})}
								</div>
							)}
							{form.start_time && (
								<p className="text-xs text-gray-500">
									{__('Selected:', 'allcoach')} {form.start_time} –{' '}
									{form.end_time}
								</p>
							)}
						</div>
					)}

					{/* Notes */}
					<div className="flex flex-col gap-1.5">
						<Label htmlFor="new-apt-notes">{__('Notes', 'allcoach')}</Label>
						<Textarea
							id="new-apt-notes"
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
						disabled={!isValid || createAppointment.isPending}
						onClick={handleCreate}
					>
						{createAppointment.isPending && <Spinner />}
						{__('Create Appointment', 'allcoach')}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
};

export default AddAppointmentDialog;

import type { Appointment } from '@/admin/api/appointments';
import { appointmentsApi } from '@/admin/api/appointments';
import { Button } from '@/components/ui/button';
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { dateI18n, getSettings } from '@wordpress/date';
import { __ } from '@wordpress/i18n';
import { Video } from 'lucide-react';
import { toast } from 'sonner';
import { STATUS_LABELS, STATUS_STYLES } from './appointment-columns';

interface ViewAppointmentDialogProps {
	appointment: Appointment | null;
	onClose: () => void;
	onCancel: (id: number) => void;
}

const ViewAppointmentDialog = ({
	appointment,
	onClose,
	onCancel,
}: ViewAppointmentDialogProps) => {
	const queryClient = useQueryClient();

	const completeAppointment = useMutation({
		mutationFn: (id: number) => appointmentsApi.complete(id),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['session-bookings'] });
			toast.success(__('Appointment marked as completed.', 'allcoach'));
			onClose();
		},
		onError: () => {
			toast.error(__('Failed to complete appointment.', 'allcoach'));
		},
	});

	return (
		<Dialog
			open={appointment !== null}
			onOpenChange={(open) => !open && onClose()}
		>
			<DialogContent className="flex max-h-[90svh] flex-col overflow-hidden sm:max-w-2xl">
				<DialogHeader className="gap-0.5">
					<div className="flex items-center gap-2">
						<DialogTitle>
							{__('Appointment', 'allcoach')} #{appointment?.id}
						</DialogTitle>
						{appointment && (
							<span
								className={cn(
									'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium',
									STATUS_STYLES[appointment.status],
								)}
							>
								{STATUS_LABELS[appointment.status]}
							</span>
						)}
					</div>
					{appointment && (
						<div className="flex items-center justify-between gap-2">
							<p className="text-xs text-gray-400">
								{__('Created at:', 'allcoach')}{' '}
								{dateI18n(getSettings().formats.date, appointment.created_at)}{' '}
								{dateI18n(getSettings().formats.time, appointment.created_at)}
							</p>
							{appointment.meeting_url &&
								appointment.status !== 'completed' && (
									<Button asChild size="xs">
										<a
											href={appointment.meeting_url}
											target="_blank"
											rel="noreferrer"
											className="!text-primary-foreground"
										>
											<Video className="size-3.5" />
											{__('Join Meeting', 'allcoach')}
										</a>
									</Button>
								)}
						</div>
					)}
				</DialogHeader>

				{appointment && (
					<div className="flex flex-col gap-3 overflow-x-hidden overflow-y-auto py-1 pb-4">
						{/* Participants */}
						<div className="grid grid-cols-2 gap-4 rounded-lg border border-gray-100 bg-gray-50 p-4 text-sm">
							<div>
								<p className="mb-1 text-xs font-medium tracking-wide text-gray-400 uppercase">
									{__('Client', 'allcoach')}
								</p>
								<p className="font-semibold text-gray-800">
									{!appointment.client?.first_name &&
									!appointment.client?.last_name
										? `-`
										: (appointment.client?.first_name ?? '') +
											' ' +
											(appointment.client?.last_name ?? '')}
								</p>
								{appointment.client?.email && (
									<p className="text-xs text-gray-400">
										{appointment.client.email}
									</p>
								)}
								{appointment.client?.phone && (
									<p className="text-xs text-gray-400">
										{appointment.client.phone}
									</p>
								)}
							</div>
							<div>
								<p className="mb-1 text-xs font-medium tracking-wide text-gray-400 uppercase">
									{__('Coach', 'allcoach')}
								</p>
								<p className="font-semibold text-gray-800">
									{appointment.coach?.name ?? '—'}
								</p>
								{appointment.coach?.email && (
									<p className="text-xs text-gray-400">
										{appointment.coach.email}
									</p>
								)}
							</div>
						</div>

						{/* Program + Schedule */}
						<div className="divide-y divide-gray-100 rounded-lg border border-gray-100 bg-gray-50 text-sm">
							<div className="grid grid-cols-3 gap-x-2 gap-y-0 p-3">
								<div>
									<p className="mb-1 text-xs font-medium tracking-wide text-gray-400 uppercase">
										{__('Program', 'allcoach')}
									</p>
									<p className="font-semibold text-gray-800">
										{appointment.program?.title ?? '—'}
									</p>
								</div>
								<div>
									<p className="mb-1 text-xs font-medium tracking-wide text-gray-400 uppercase">
										{__('Date', 'allcoach')}
									</p>
									<p className="font-medium text-gray-800">
										{dateI18n(
											getSettings().formats.date,
											appointment.scheduled_date + 'T00:00:00',
										)}
									</p>
								</div>
								<div>
									<p className="mb-1 text-xs font-medium tracking-wide text-gray-400 uppercase">
										{__('Time', 'allcoach')}
									</p>
									<p className="font-medium text-gray-800">
										{appointment.start_time} – {appointment.end_time}
									</p>
									{appointment.client?.timezone && (
										<p className="text-xs text-gray-400">
											{appointment.client.timezone}
										</p>
									)}
								</div>
							</div>
							{appointment.notes && (
								<div className="p-3">
									<p className="mb-0.5 text-xs font-medium tracking-wide text-gray-400 uppercase">
										{__('Notes', 'allcoach')}
									</p>
									<p className="text-sm text-gray-600">{appointment.notes}</p>
								</div>
							)}
						</div>

						{appointment.status === 'scheduled' && (
							<div className="flex gap-2">
								<Button
									variant="outline"
									size="sm"
									className="cursor-pointer border-teal-200 text-teal-600 hover:bg-teal-50"
									disabled={completeAppointment.isPending}
									onClick={() => completeAppointment.mutate(appointment.id)}
								>
									{__('Mark as Completed', 'allcoach')}
								</Button>
								<Button
									variant="outline"
									size="sm"
									className="cursor-pointer border-red-200 text-red-600 hover:bg-red-50"
									onClick={() => {
										onClose();
										onCancel(appointment.id);
									}}
								>
									{__('Cancel Appointment', 'allcoach')}
								</Button>
							</div>
						)}
					</div>
				)}
			</DialogContent>
		</Dialog>
	);
};

export default ViewAppointmentDialog;

import type { Appointment, AppointmentStatus } from '@/admin/api/appointments';
import { Button, buttonVariants } from '@/components/ui/button';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { createColumnHelper } from '@tanstack/react-table';
import { dateI18n, getSettings } from '@wordpress/date';
import { __ } from '@wordpress/i18n';
import {
	AlertTriangle,
	EyeIcon,
	MoreVertical,
	Trash2,
	Video,
} from 'lucide-react';

export const STATUS_LABELS: Record<AppointmentStatus, string> = {
	scheduled: __('Scheduled', 'allcoach'),
	completed: __('Completed', 'allcoach'),
	cancelled: __('Cancelled', 'allcoach'),
	no_show: __('No Show', 'allcoach'),
};

export const STATUS_STYLES: Record<AppointmentStatus, string> = {
	scheduled: 'bg-teal-50 text-teal-700 border-teal-200',
	completed: 'bg-gray-100 text-gray-600 border-gray-200',
	cancelled: 'bg-red-50 text-red-600 border-red-200',
	no_show: 'bg-orange-50 text-orange-600 border-orange-200',
};

const col = createColumnHelper<Appointment>();

export function createAppointmentColumns({
	onView,
	onCancel,
}: {
	onView: (apt: Appointment) => void;
	onCancel: (id: number) => void;
}) {
	return [
		col.accessor('id', {
			header: 'ID',
			cell: ({ getValue }) => (
				<span className="font-mono text-sm text-gray-500">#{getValue()}</span>
			),
		}),
		col.accessor('scheduled_date', {
			header: __('Appointment Date', 'allcoach'),
			cell: ({ getValue, row }) => {
				const { start_time, end_time } = row.original;
				return (
					<div className="flex flex-col gap-0.5">
						<span className="text-gray-700">
							{dateI18n(getSettings().formats.date, getValue() + 'T00:00:00')}
						</span>
						<span className="text-xs text-gray-400">
							{start_time} – {end_time}
						</span>
					</div>
				);
			},
		}),
		col.accessor('client', {
			header: __('Client', 'allcoach'),
			cell: ({ getValue, row }) => {
				const client = getValue();
				return (
					<div className="flex flex-col gap-0.5">
						<span className="font-semibold text-gray-800">
							{!client?.first_name && !client?.last_name
								? `#${row.original.enrollment_id}`
								: (client?.first_name ?? '') + ' ' + (client?.last_name ?? '')}
						</span>
						{client?.email && (
							<span className="text-xs text-gray-400">{client.email}</span>
						)}
					</div>
				);
			},
		}),
		col.accessor('program', {
			header: __('Program', 'allcoach'),
			cell: ({ getValue }) => (
				<span className="font-medium text-gray-700">
					{getValue()?.title ?? '—'}
				</span>
			),
		}),
		col.accessor('coach', {
			header: __('Coach', 'allcoach'),
			cell: ({ getValue }) => (
				<span className="text-gray-600">{getValue()?.name ?? '—'}</span>
			),
		}),
		col.accessor('status', {
			header: __('Status', 'allcoach'),
			cell: ({ getValue, row }) => {
				const status = getValue() as AppointmentStatus;
				const missingMeetingUrl =
					status === 'scheduled' && !row.original.meeting_url;
				return (
					<div className="flex items-center gap-1.5">
						<span
							className={cn(
								'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium',
								STATUS_STYLES[status],
							)}
						>
							{STATUS_LABELS[status]}
						</span>
						{missingMeetingUrl && (
							<Tooltip>
								<TooltipTrigger asChild>
									<AlertTriangle className="size-4 shrink-0 text-orange-400" />
								</TooltipTrigger>
								<TooltipContent side="top" className="!z-[999999]">
									{__("Meeting URL doesn't exist", 'allcoach')}
								</TooltipContent>
							</Tooltip>
						)}
					</div>
				);
			},
		}),
		col.display({
			id: 'actions',
			header: __('Actions', 'allcoach'),
			cell: ({ row }) => {
				const apt = row.original;
				return (
					<div className="flex items-center gap-1.5">
						<Button
							variant="outline"
							size="xs"
							className="w-18 cursor-pointer"
							onClick={() => onView(apt)}
						>
							<EyeIcon /> {__('View', 'allcoach')}
						</Button>
						<DropdownMenu>
							<DropdownMenuTrigger
								className={cn(
									buttonVariants({ variant: 'outline', size: 'icon-xs' }),
									'cursor-pointer',
								)}
							>
								<MoreVertical className="size-4" />
							</DropdownMenuTrigger>
							<DropdownMenuContent align="end">
								<DropdownMenuItem
									className="cursor-pointer"
									onClick={() => onView(apt)}
								>
									<EyeIcon className="size-3.5" />
									{__('View', 'allcoach')}
								</DropdownMenuItem>
								{apt.meeting_url && apt.status !== 'completed' ? (
									<DropdownMenuItem className="cursor-pointer" asChild>
										<a
											href={apt.meeting_url}
											target="_blank"
											rel="noreferrer"
											className="!text-inherit"
										>
											<Video className="size-3.5" />
											{__('Join Meeting', 'allcoach')}
										</a>
									</DropdownMenuItem>
								) : (
									<DropdownMenuItem disabled className="opacity-40">
										<Video className="size-3.5" />
										{__('Join Meeting', 'allcoach')}
									</DropdownMenuItem>
								)}
								<DropdownMenuItem
									className="cursor-pointer text-red-600 focus:bg-red-50 focus:text-red-600"
									onClick={() => onCancel(apt.id)}
								>
									<Trash2 className="size-3.5" />
									{__('Cancel', 'allcoach')}
								</DropdownMenuItem>
							</DropdownMenuContent>
						</DropdownMenu>
					</div>
				);
			},
		}),
	];
}

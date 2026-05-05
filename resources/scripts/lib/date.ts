import { dateI18n, getSettings } from '@wordpress/date';
import type { DateRange } from 'react-day-picker';

export function formatDateRange(range: DateRange): string {
	const fmt = (d: Date) =>
		dateI18n(getSettings().formats.date, d.toISOString());
	if (range.from && range.to) return `${fmt(range.from)} – ${fmt(range.to)}`;
	if (range.from) return fmt(range.from);
	return '';
}

export const toDateStr = (d: Date) => d.toISOString().split('T')[0];

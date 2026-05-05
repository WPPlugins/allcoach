import { request, toQuery } from './client';
import type { PaginatedMeta, PaginationParams } from './client';

export type Coach = {
	id: number;
	name: string;
	email: string;
	[key: string]: unknown;
};

export type CoachesListResponse = PaginatedMeta & { coaches: Coach[] };

export type CreateCoachData = {
	name: string;
	email: string;
	[key: string]: unknown;
};

export type UpdateCoachData = Partial<CreateCoachData>;

export const coachesApi = {
	list: (params?: PaginationParams) =>
		request<CoachesListResponse>('/coaches' + toQuery(params)),

	get: (id: number) => request<Coach>(`/coaches/${id}`),

	create: (data: CreateCoachData) =>
		request<Coach>('/coaches', { method: 'POST', data }),

	update: (id: number, data: UpdateCoachData) =>
		request<Coach>(`/coaches/${id}`, { method: 'POST', data }),

	delete: (id: number) =>
		request<{ deleted: boolean; id: number }>(`/coaches/${id}`, {
			method: 'DELETE',
		}),
};

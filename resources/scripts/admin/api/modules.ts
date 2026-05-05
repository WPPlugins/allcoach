import { request } from './client';

export type Module = {
	id: string;
	name: string;
	description: string;
	version: string;
	enabled: boolean;
};

export const modulesApi = {
	list: () => request<{ modules: Module[] }>('/modules'),

	get: (id: string) => request<Module>(`/modules/${id}`),

	enable: (id: string) =>
		request<{ message: string; module: Module }>(`/modules/${id}/enable`, {
			method: 'POST',
		}),

	disable: (id: string) =>
		request<{ message: string; module: Module }>(`/modules/${id}/disable`, {
			method: 'POST',
		}),
};

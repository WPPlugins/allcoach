import type { ProgramCategory } from '@/admin/api/program-categories';
import { programCategoriesApi } from '@/admin/api/program-categories';
import { Button } from '@/components/ui/button';
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { __ } from '@wordpress/i18n';
import { PencilIcon, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

interface ManageCategoriesDialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	categories: ProgramCategory[];
}

const ManageCategoriesDialog = ({
	open,
	onOpenChange,
	categories,
}: ManageCategoriesDialogProps) => {
	const queryClient = useQueryClient();
	const [editingCatId, setEditingCatId] = useState<number | null>(null);
	const [editingCatName, setEditingCatName] = useState('');
	const [newCatName, setNewCatName] = useState('');

	const handleOpenChange = (nextOpen: boolean) => {
		onOpenChange(nextOpen);
		if (!nextOpen) {
			setEditingCatId(null);
			setEditingCatName('');
			setNewCatName('');
		}
	};

	const createCategory = useMutation({
		mutationFn: (name: string) => programCategoriesApi.create({ name }),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['program-categories'] });
			setNewCatName('');
			toast.success(__('Category created.', 'allcoach'));
		},
		onError: () => toast.error(__('Failed to create category.', 'allcoach')),
	});

	const updateCategory = useMutation({
		mutationFn: ({ id, name }: { id: number; name: string }) =>
			programCategoriesApi.update(id, { name }),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['program-categories'] });
			setEditingCatId(null);
			setEditingCatName('');
			toast.success(__('Category updated.', 'allcoach'));
		},
		onError: () => toast.error(__('Failed to update category.', 'allcoach')),
	});

	const deleteCategory = useMutation({
		mutationFn: (id: number) => programCategoriesApi.delete(id),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['program-categories'] });
			queryClient.invalidateQueries({ queryKey: ['programs'] });
			toast.success(__('Category deleted.', 'allcoach'));
		},
		onError: () => toast.error(__('Failed to delete category.', 'allcoach')),
	});

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogContent className="gap-0 p-0 sm:max-w-md">
				<DialogHeader className="px-6 py-4 pe-12">
					<DialogTitle className="text-[15px] font-semibold text-gray-900">
						{__('Manage Categories', 'allcoach')}
					</DialogTitle>
				</DialogHeader>
				<div className="max-h-[400px] overflow-y-auto border-t border-gray-100">
					<ul className="divide-y divide-gray-100">
						{categories.map((cat) => (
							<li
								key={cat.id}
								className="flex items-center gap-2 px-4 py-2.5"
							>
								{editingCatId === cat.id ? (
									<>
										<Input
											autoFocus
											value={editingCatName}
											onChange={(e) => setEditingCatName(e.target.value)}
											onKeyDown={(e) => {
												if (e.key === 'Enter' && editingCatName.trim()) {
													updateCategory.mutate({
														id: cat.id,
														name: editingCatName.trim(),
													});
												} else if (e.key === 'Escape') {
													setEditingCatId(null);
													setEditingCatName('');
												}
											}}
											className="h-7 flex-1 text-[13px]"
										/>
										<Button
											size="xs"
											className="cursor-pointer bg-teal-600 text-[12px] hover:bg-teal-700"
											disabled={
												!editingCatName.trim() || updateCategory.isPending
											}
											onClick={() => {
												if (editingCatName.trim()) {
													updateCategory.mutate({
														id: cat.id,
														name: editingCatName.trim(),
													});
												}
											}}
										>
											{__('Save', 'allcoach')}
										</Button>
										<Button
											size="xs"
											variant="outline"
											className="cursor-pointer text-[12px]"
											onClick={() => {
												setEditingCatId(null);
												setEditingCatName('');
											}}
										>
											{__('Cancel', 'allcoach')}
										</Button>
									</>
								) : (
									<>
										<span className="flex-1 text-[13px] text-gray-700">
											{cat.name}
										</span>
										<Button
											variant="ghost"
											size="icon-xs"
											className="cursor-pointer text-gray-400 hover:text-gray-700"
											onClick={() => {
												setEditingCatId(cat.id);
												setEditingCatName(cat.name);
											}}
										>
											<PencilIcon className="size-3.5" />
										</Button>
										<Button
											variant="ghost"
											size="icon-xs"
											className="cursor-pointer text-gray-400 hover:text-red-600"
											onClick={() => deleteCategory.mutate(cat.id)}
										>
											<Trash2 className="size-3.5" />
										</Button>
									</>
								)}
							</li>
						))}

						{/* Add row */}
						{editingCatId === -1 ? (
							<li className="flex items-center gap-2 px-4 py-2.5">
								<Input
									autoFocus
									value={newCatName}
									onChange={(e) => setNewCatName(e.target.value)}
									onKeyDown={(e) => {
										if (e.key === 'Enter' && newCatName.trim()) {
											createCategory.mutate(newCatName.trim());
											setEditingCatId(null);
										} else if (e.key === 'Escape') {
											setEditingCatId(null);
											setNewCatName('');
										}
									}}
									placeholder={__('Category name…', 'allcoach')}
									className="h-7 flex-1 text-[13px]"
								/>
								<Button
									size="xs"
									className="cursor-pointer bg-teal-600 text-[12px] hover:bg-teal-700"
									disabled={!newCatName.trim() || createCategory.isPending}
									onClick={() => {
										if (newCatName.trim()) {
											createCategory.mutate(newCatName.trim());
											setEditingCatId(null);
										}
									}}
								>
									{__('Save', 'allcoach')}
								</Button>
								<Button
									size="xs"
									variant="outline"
									className="cursor-pointer text-[12px]"
									onClick={() => {
										setEditingCatId(null);
										setNewCatName('');
									}}
								>
									{__('Cancel', 'allcoach')}
								</Button>
							</li>
						) : (
							<li>
								<button
									className="flex w-full cursor-pointer items-center gap-2 px-4 py-2.5 text-[13px] text-gray-400 hover:bg-gray-50 hover:text-gray-600"
									onClick={() => {
										setNewCatName('');
										setEditingCatId(-1);
									}}
								>
									<Plus className="size-3.5" />
									{__('Add a category', 'allcoach')}
								</button>
							</li>
						)}
					</ul>
				</div>
			</DialogContent>
		</Dialog>
	);
};

export default ManageCategoriesDialog;

import { useEffect, useState } from 'react';
import { useDebouncedValue } from './useDebouncedValue';

interface UseListSearchOptions<TSearch extends { search?: string }> {
	search: TSearch;
	navigate: (opts: { search: TSearch }) => void;
}

function useListSearch<TSearch extends { search?: string }>({
	search,
	navigate,
}: UseListSearchOptions<TSearch>) {
	const [searchInput, setSearchInput] = useState(search.search ?? '');
	const debouncedSearch = useDebouncedValue(searchInput);

	useEffect(() => {
		setSearchInput(search.search ?? '');
	}, [search.search]);

	useEffect(() => {
		if (debouncedSearch !== (search.search ?? '')) {
			navigate({
				search: {
					...search,
					search: debouncedSearch || undefined,
					page: 1,
				} as TSearch,
			});
		}
	}, [debouncedSearch]);

	const setFilter = (updates: Partial<TSearch>) => {
		navigate({ search: { ...search, ...updates, page: 1 } as TSearch });
	};

	return { searchInput, setSearchInput, debouncedSearch, setFilter };
}

export { useListSearch };

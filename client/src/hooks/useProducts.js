import { useInfiniteQuery } from '@tanstack/react-query';
import api from '../lib/api';

const PAGE_SIZE = 12;

const toParams = (filters) => {
  const params = {};
  Object.entries(filters).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return;
    params[key] = Array.isArray(value) ? value.join(',') : value;
  });
  return params;
};

const useProducts = (filters = {}, { enabled = true } = {}) => {
  const params = toParams({ limit: PAGE_SIZE, ...filters });

  const query = useInfiniteQuery({
    queryKey: ['products', params],
    queryFn: async ({ pageParam }) => {
      const { data } = await api.get('/products', { params: { ...params, page: pageParam } });
      return data;
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => (lastPage.page < lastPage.pages ? lastPage.page + 1 : undefined),
    enabled,
  });

  return {
    products: query.data?.pages.flatMap((page) => page.products) ?? [],
    total: query.data?.pages[0]?.total ?? 0,
    isLoading: query.isPending && enabled,
    error: query.error,
    fetchNextPage: query.fetchNextPage,
    hasNextPage: Boolean(query.hasNextPage),
    isFetchingNextPage: query.isFetchingNextPage,
    refetch: query.refetch,
  };
};

export default useProducts;
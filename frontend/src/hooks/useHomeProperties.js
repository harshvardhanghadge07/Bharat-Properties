import { useInfiniteQuery } from '@tanstack/react-query'
import { propertyApi } from '../services/api'

export default function useHomeProperties() {
  return useInfiniteQuery({
    queryKey: ['properties', 'home'],
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) =>
      propertyApi.getAll(
        { status: 'ACTIVE', sort: 'createdAt', page: pageParam, limit: 12 },
        { signal }
      ),
    getNextPageParam: (lastPage) =>
      lastPage.pagination.page < lastPage.pagination.pages
        ? lastPage.pagination.page + 1
        : undefined,
  })
}

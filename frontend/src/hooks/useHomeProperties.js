import { useInfiniteQuery } from '@tanstack/react-query'
import { propertyApi } from '../services/api'

const HOME_CACHE_KEY = 'bp_home_props_v1'
const HOME_CACHE_TTL_MS = 1000 * 60 * 30 // 30 min max stale cache for instant paint

function readCachedHomePage() {
  try {
    const raw = localStorage.getItem(HOME_CACHE_KEY)
    if (!raw) return undefined
    const parsed = JSON.parse(raw)
    if (!parsed?.data?.properties || !parsed?.updatedAt) return undefined
    if (Date.now() - parsed.updatedAt > HOME_CACHE_TTL_MS) return undefined
    return {
      data: { pages: [parsed.data], pageParams: [1] },
      updatedAt: parsed.updatedAt,
    }
  } catch {
    return undefined
  }
}

function writeCachedHomePage(pageData) {
  try {
    if (!pageData?.properties) return
    localStorage.setItem(
      HOME_CACHE_KEY,
      JSON.stringify({ data: pageData, updatedAt: Date.now() })
    )
  } catch {
    // ignore storage quota errors
  }
}

export default function useHomeProperties() {
  const cached = readCachedHomePage()

  return useInfiniteQuery({
    queryKey: ['properties', 'home'],
    initialPageParam: 1,
    initialData: cached?.data,
    initialDataUpdatedAt: cached?.updatedAt,
    queryFn: async ({ pageParam, signal }) => {
      const res = await propertyApi.getAll(
        { status: 'ACTIVE', sort: 'createdAt', page: pageParam, limit: 12 },
        { signal }
      )
      if (pageParam === 1) writeCachedHomePage(res)
      return res
    },
    getNextPageParam: (lastPage) =>
      lastPage.pagination.page < lastPage.pagination.pages
        ? lastPage.pagination.page + 1
        : undefined,
  })
}

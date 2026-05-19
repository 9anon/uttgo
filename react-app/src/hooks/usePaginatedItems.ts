import { useMemo } from 'react'
import { useQueryClient } from '@tanstack/react-query'

interface PaginatedItems<T> {
  items: T[]
}

export function usePaginatedItems<T extends { id: number | string }>(
  data: PaginatedItems<T> | undefined,
  page: number,
  getQueryKey?: (page: number) => readonly unknown[],
) {
  const queryClient = useQueryClient()

  return useMemo(() => {
    const seen = new Set<T['id']>()
    const items: T[] = []

    for (let currentPage = 1; currentPage <= page; currentPage += 1) {
      const pageData = currentPage === page || !getQueryKey
        ? data
        : queryClient.getQueryData<PaginatedItems<T>>(getQueryKey(currentPage))

      pageData?.items.forEach(item => {
        if (seen.has(item.id)) return
        seen.add(item.id)
        items.push(item)
      })
    }

    return items
  }, [data, getQueryKey, page, queryClient])
}

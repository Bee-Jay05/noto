
'use client'

import { useQuery } from '@tanstack/react-query'
import { searchNotes } from '@/lib/api/notes-client'

const SEARCH_STALE_TIME = 30 * 1000

export const searchKeys = {
  all: ['notes', 'search'] as const,
  query: (query: string) => [...searchKeys.all, query] as const,
}

export function useSearch(query: string, enabled = true) {
  const normalizedQuery = query.trim()

  return useQuery({
    queryKey: searchKeys.query(normalizedQuery),
    queryFn: () => searchNotes(normalizedQuery),
    enabled: enabled && normalizedQuery.length > 0,
    staleTime: SEARCH_STALE_TIME,
  })
}

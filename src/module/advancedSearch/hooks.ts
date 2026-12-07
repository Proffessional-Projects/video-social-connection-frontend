import { REACT_QUERY_KEYS } from '@/api/queryKeys'
import { useQuery } from '@tanstack/react-query'

import { searchCreators } from './services'
import type { AdvancedCreatorSearchFiltersDto } from './types'

/**
 * Advanced Creator Search Hook
 * Fetches creators with advanced filtering and sorting
 */
export const useAdvancedSearch = (
  filters: AdvancedCreatorSearchFiltersDto,
  options?: { enabled?: boolean }
) => {
  return useQuery({
    queryKey: [REACT_QUERY_KEYS.ADVANCED_SEARCH, filters],
    queryFn: () => searchCreators(filters),
    enabled: options?.enabled !== false,
    retry: false
  })
}

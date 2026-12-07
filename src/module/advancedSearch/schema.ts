import { z } from 'zod'

import { ONBOARDING_NICHES } from '@/module/common/constants/common'

// Create niche enum values: 'all' + all OnboardingNiche values
const nicheEnumValues = [
  'all',
  ...ONBOARDING_NICHES
] as const satisfies readonly string[]

export const advancedSearchFiltersSchema = z.object({
  minSubscribers: z.number().optional(),
  maxSubscribers: z.number().optional(),
  minAvgViews: z.number().optional(),
  niche: z.enum(nicheEnumValues).optional(),
  uploadActivity: z.enum(['all', 'daily', 'weekly', 'monthly']).optional(),
  sortBy: z.enum(['avgViews', 'subscribers', 'growth']).optional()
})

export type AdvancedSearchFiltersFormData = z.infer<
  typeof advancedSearchFiltersSchema
>

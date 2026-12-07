import type { User } from '@/module/auth/types'

/**
 * Check if user has completed onboarding
 * Returns false if:
 * - isOnboarded is explicitly false (if provided)
 * - contentNiches is missing, undefined, or empty array
 * - connectedPlatforms is missing, undefined, or empty array
 */
export const isOnboardingComplete = (user: User | null): boolean => {
  if (!user) return false

  // Check isOnboarded field first if it exists
  if (user.isOnboarded !== undefined) {
    return user.isOnboarded
  }

  // Fallback to checking niches and platforms
  const niches = user.contentNiches ?? user.niches ?? []
  const hasNiches = Array.isArray(niches) && niches.length > 0

  const connectedPlatforms = user.connectedPlatforms ?? []
  const hasConnectedPlatforms =
    Array.isArray(connectedPlatforms) && connectedPlatforms.length > 0

  return hasNiches || hasConnectedPlatforms
}

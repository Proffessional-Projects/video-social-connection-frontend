import AsyncListState from '@/components/core/AsyncListState'
import { cn } from '@/lib/utils'
import strings from '@/locales/en.json'

type NicheSelectionGridProps = {
  niches?: readonly string[] | null
  selectedNiches: Set<string>
  isLoading?: boolean
  onToggleNiche: (niche: string) => void
  className?: string
  gridClassName?: string
  emptyHeading?: string
  emptyDescription?: string
  loader?: React.ReactNode
}

const NicheSelectionGrid = ({
  niches,
  selectedNiches,
  isLoading = false,
  onToggleNiche,
  className,
  gridClassName,
  emptyHeading = strings.common.noOptionsAvailable,
  emptyDescription,
  loader
}: NicheSelectionGridProps) => {
  // Determine skeleton count based on niches length, default to 6 if not available
  const skeletonCount = niches?.length ?? 6

  return (
    <AsyncListState
      isLoading={isLoading}
      items={niches}
      emptyHeading={emptyHeading}
      emptyDescription={emptyDescription}
      loader={
        loader || (
          <div className={cn('grid grid-cols-2 gap-3', gridClassName)}>
            {Array.from({ length: skeletonCount }).map((_, index) => {
              // Calculate row and column for diagonal pattern
              const row = Math.floor(index / 3)
              const col = index % 3
              // Diagonal pattern: (row + col) % 3 === 0 creates a diagonal effect
              const isSelected = (row + col) % 3 === 0
              return (
                <div
                  key={`skeleton-${index}`}
                  className={cn(
                    'h-12 w-full animate-pulse rounded-xl',
                    isSelected
                      ? 'bg-blue-500/20 shadow-lg shadow-blue-500/10'
                      : 'bg-zinc-800'
                  )}
                />
              )
            })}
          </div>
        )
      }
    >
      {(items) => (
        <div className={cn('grid grid-cols-2 gap-3', gridClassName)}>
          {items.map((niche) => {
            const selected = selectedNiches.has(niche)
            return (
              <button
                key={niche}
                type="button"
                onClick={() => onToggleNiche(niche)}
                className={cn(
                  'h-20 w-full transform rounded-xl border-2 text-base font-semibold transition-all duration-200 hover:scale-105',
                  selected
                    ? 'border-blue-500 bg-blue-500/10 text-blue-400 shadow-lg shadow-blue-500/20'
                    : 'border-zinc-700 text-gray-300 hover:border-blue-500/50',
                  className
                )}
                aria-pressed={selected}
              >
                {niche}
              </button>
            )
          })}
        </div>
      )}
    </AsyncListState>
  )
}

export default NicheSelectionGrid

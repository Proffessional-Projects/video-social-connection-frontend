import { Play, TrendingUp } from 'lucide-react'

import Typography from '@/components/core/Typography'
import { cn } from '@/lib/utils'
import strings from '@/locales/en.json'
import { formatNumber } from '@/module/viral/utils'

import type {
  ShortsAnalyticsOutlierVideo,
  ShortsAnalyticsRecentShort
} from '../types'

export type ShortItemData =
  | ShortsAnalyticsOutlierVideo
  | ShortsAnalyticsRecentShort

export type ShortItemProps = {
  short: ShortItemData
  onClick?: () => void
  variant?: 'outlier' | 'recent'
}

const ShortItem = ({ short, onClick, variant = 'recent' }: ShortItemProps) => {
  // Determine if it's an outlier based on variant and data structure
  const isOutlier =
    variant === 'outlier'
      ? 'isOutlier' in short && short.isOutlier
      : 'outlier' in short && short.outlier

  // Use variant-specific colors and labels
  const colors = {
    outlier: {
      border: 'border-orange-500/30',
      bg: 'bg-orange-500/5',
      hover: 'hover:border-zinc-600',
      badge: 'bg-orange-500/80',
      playButton: 'bg-orange-500/80',
      progress: 'bg-gradient-to-r from-orange-500 to-orange-600',
      progressInactive: 'bg-gradient-to-r from-orange-400/50 to-orange-500/50'
    },
    recent: {
      border: 'border-blue-500/30',
      bg: 'bg-blue-500/5',
      hover: 'hover:border-zinc-600',
      badge: 'bg-blue-500/80',
      playButton: 'bg-blue-500/80',
      progress: 'bg-gradient-to-r from-blue-500 to-blue-600',
      progressInactive: 'bg-gradient-to-r from-blue-400/50 to-blue-500/50'
    }
  }

  const colorScheme = colors[variant]
  const badgeLabel =
    variant === 'outlier'
      ? strings.shortsAnalytics.outliers.highPerformer
      : strings.shortsAnalytics.recent.outlier
  const labels =
    variant === 'outlier'
      ? strings.shortsAnalytics.outliers
      : strings.shortsAnalytics.recent

  return (
    <div
      className={cn(
        'group flex gap-4 rounded-xl border-2 p-3 transition-all 2xl:p-4',
        isOutlier
          ? `${colorScheme.border} ${colorScheme.bg}`
          : 'border-zinc-700 bg-zinc-800/30',
        colorScheme.hover,
        onClick && 'cursor-pointer'
      )}
      onClick={onClick}
    >
      <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded bg-zinc-800 2xl:h-20 2xl:w-32">
        {short.thumbnail ? (
          <img
            src={short.thumbnail}
            alt={short.title}
            className="size-full object-cover"
            loading="lazy"
          />
        ) : null}
        <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-all group-hover:bg-black/50">
          <div
            className={cn(
              'flex size-6 scale-0 items-center justify-center rounded-full opacity-0 backdrop-blur-sm transition-all group-hover:scale-100 group-hover:opacity-100 2xl:size-10',
              colorScheme.playButton
            )}
          >
            <Play className="ml-0.5 size-3 fill-white text-white 2xl:size-5" />
          </div>
        </div>
        {short.duration && (
          <div className="absolute bottom-1 right-1 rounded bg-black/70 px-1.5 py-0.5 text-[8px] font-medium text-white 2xl:text-xs">
            {short.duration}
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <Typography
            variant="verySmall"
            className="line-clamp-2 font-medium text-white"
          >
            {short.title}
          </Typography>

          {isOutlier && (
            <span
              className={cn(
                'flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-3 py-1 text-[10px] font-semibold text-white 2xl:text-xs',
                colorScheme.badge
              )}
            >
              <TrendingUp className="size-3" />
              {badgeLabel}
            </span>
          )}
        </div>

        <div
          className={cn(
            'mt-2 grid gap-4 text-[10px] text-gray-400 2xl:text-xs',
            short.comments != null ? 'grid-cols-4' : 'grid-cols-3'
          )}
        >
          <div>
            <span className="text-gray-500">{labels.views}</span>
            {formatNumber(short.views)}
          </div>
          <div>
            <span className="text-gray-500">{labels.likes}</span>
            {short.likes.toLocaleString()}
          </div>
          {short.comments != null && (
            <div>
              <span className="text-gray-500">{labels.comments}</span>
              {short.comments.toLocaleString()}
            </div>
          )}
          <div className="text-right">{short.age}</div>
        </div>

        <div className="mt-3">
          <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-800">
            <div
              className={cn(
                'h-2 rounded-full transition-all',
                isOutlier ? colorScheme.progress : colorScheme.progressInactive
              )}
              style={{ width: `${short.score}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

export default ShortItem

import AsyncListState from '@/components/core/AsyncListState'
import Typography from '@/components/core/Typography'

import type {
  ShortsAnalyticsOutlierVideo,
  ShortsAnalyticsRecentShort
} from '../types'

import RecentShortItemSkeleton from './RecentShortItemSkeleton'
import ShortItem, { type ShortItemData } from './ShortItem'

export type ShortItemListProps = {
  isLoading: boolean
  items?: readonly ShortItemData[] | null
  emptyHeading: string
  emptyDescription: string
  skeletonCount?: number
  variant?: 'outlier' | 'recent'
  title?: string
  onVideoClick?: (
    video: ShortsAnalyticsOutlierVideo | ShortsAnalyticsRecentShort
  ) => void
}

const ShortItemList = ({
  isLoading,
  items,
  emptyHeading,
  emptyDescription,
  skeletonCount = 5,
  variant = 'recent',
  title,
  onVideoClick
}: ShortItemListProps) => {
  return (
    <>
      {title && (
        <Typography
          variant="subtitle"
          className="mb-4 font-semibold text-white 2xl:mb-6"
        >
          {title}
        </Typography>
      )}
      <AsyncListState
        isLoading={isLoading}
        items={items}
        emptyHeading={emptyHeading}
        emptyDescription={emptyDescription}
        loader={
          <div className="mt-4 space-y-3">
            {Array.from({ length: skeletonCount }).map((_, idx) => (
              <RecentShortItemSkeleton key={idx} />
            ))}
          </div>
        }
      >
        {(list) => (
          <div className="mt-4 space-y-3">
            {list.map((video) => (
              <ShortItem
                key={video.id}
                short={video}
                variant={variant}
                onClick={() => onVideoClick?.(video)}
              />
            ))}
          </div>
        )}
      </AsyncListState>
    </>
  )
}

export default ShortItemList

import { useNavigate } from 'react-router-dom'

import strings from '@/locales/en.json'
import ShortItemList from '@/module/shortsAnalytics/components/ShortItemList'
import type { ShortsAnalyticsRecentShort } from '@/module/shortsAnalytics/types'
import type { ViralContentVideo } from '@/module/viral/types'
import { ROUTES } from '@/routes'

import { transformRecentVideoToShortItem } from '../utils'

type RecentVideosListProps = {
  videos: ViralContentVideo[]
  isLoading?: boolean
  maxItems?: number
}

const RecentVideosList = ({
  videos,
  isLoading = false,
  maxItems = 5
}: RecentVideosListProps) => {
  const navigate = useNavigate()

  // Transform videos to ShortItemData format
  const shortItems: ShortsAnalyticsRecentShort[] = videos
    .slice(0, maxItems)
    .map(transformRecentVideoToShortItem)

  const handleVideoClick = () => {
    // Navigate to saved videos page when a video is clicked
    navigate(ROUTES.SAVED_VIDEOS)
  }

  return (
    <ShortItemList
      isLoading={isLoading}
      items={shortItems}
      emptyHeading={strings.dashboardOverview.recentlySavedVideos.empty}
      emptyDescription=""
      skeletonCount={3}
      variant="recent"
      onVideoClick={handleVideoClick}
    />
  )
}

export default RecentVideosList

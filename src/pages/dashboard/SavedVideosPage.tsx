import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bookmark, ChevronLeft } from 'lucide-react'

import AsyncListState from '@/components/core/AsyncListState'
import SectionHeader from '@/components/project_components/SectionHeader'
import { Button } from '@/components/ui/button'
import strings from '@/locales/en.json'
import { useRecentVideos } from '@/module/dashboard/hooks'
import VideoModal from '@/module/viral/components/VideoModal'
import ViralVideoCard from '@/module/viral/components/ViralVideoCard'
import ViralVideoCardSkeleton from '@/module/viral/components/ViralVideoCardSkeleton'
import type { ViralContentVideo } from '@/module/viral/types'
import { formatDuration, formatNumber } from '@/module/viral/utils'

const SavedVideosPage = () => {
  const navigate = useNavigate()
  const [selectedVideo, setSelectedVideo] = useState<ViralContentVideo | null>(
    null
  )
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false)

  const { data: recentVideos, isLoading } = useRecentVideos()

  const handleVideoClick = (video: ViralContentVideo) => {
    const viralVideo = {
      _id: video._id,
      videoId: video.videoId,
      platform: video.platform,
      niches: video.niches,
      title: video.title,
      thumbnail: video.thumbnail,
      videoUrl: video.videoUrl,
      url: video.url,
      contentType: video.contentType,
      views: video.views,
      likes: video.likes,
      shares: video.shares,
      comments: video.comments,
      hashtags: video.hashtags,
      mentions: video.mentions,
      category: video.category,
      fetchedAt: video.fetchedAt,
      createdAt: video.createdAt,
      updatedAt: video.updatedAt
    }
    setSelectedVideo(viralVideo)
    setIsVideoModalOpen(true)
  }

  const handleCloseVideoModal = () => {
    setIsVideoModalOpen(false)
    setSelectedVideo(null)
  }

  return (
    <section className="relative z-10 mx-auto w-full max-w-6xl space-y-6">
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          icon={<ChevronLeft className="!size-6" />}
          className="w-fit hover:bg-transparent"
          onClick={() => navigate(-1)}
        />
        <SectionHeader
          title={strings.dashboardOverview.recentlySavedVideos.title}
          subtitle="All your saved videos in one place"
          icon={<Bookmark className="size-8 text-blue-400" />}
        />
      </div>

      <AsyncListState
        isLoading={isLoading}
        items={recentVideos}
        emptyHeading={strings.dashboardOverview.recentlySavedVideos.empty}
        emptyDescription="Start saving videos to see them here."
        loader={
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {Array.from({ length: 6 }).map((_, idx) => (
              <ViralVideoCardSkeleton key={idx} />
            ))}
          </div>
        }
      >
        {(items) => (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {items.map((video) => (
              <ViralVideoCard
                key={video._id}
                duration={formatDuration(video.duration)}
                platform={video.platform}
                title={video.title}
                hashtags={video.hashtags}
                views={formatNumber(video.views)}
                likes={formatNumber(video.likes)}
                thumbnail={video.thumbnail}
                videoUrl={video.videoUrl}
                videoId={video.videoId}
                isSaved={video.isSaved}
                tagClassName="line-clamp-1"
                onOpen={() => handleVideoClick(video)}
              />
            ))}
          </div>
        )}
      </AsyncListState>

      <VideoModal
        open={isVideoModalOpen}
        onClose={handleCloseVideoModal}
        video={selectedVideo}
      />
    </section>
  )
}

export default SavedVideosPage

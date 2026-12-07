import { useMemo } from 'react'

import Modal from '@/components/core/Modal'
import Typography from '@/components/core/Typography'
import AnalyticsCard from '@/components/dashboard/AnalyticsCard'
import { cn } from '@/lib/utils'
import strings from '@/locales/en.json'
import { PLATFORM } from '@/module/auth/constant'

import { STAT_CARD_CLASSNAME, VIDEO_STATS } from '../constants'
import type { ViralContentVideo } from '../types'
import { formatNumber } from '../utils'

import InstagramPreview from './InstagramPreview'

const { viralContent } = strings

interface VideoModalProps {
  open: boolean
  onClose: () => void
  video: ViralContentVideo | null
}

const getEmbedUrl = (video: ViralContentVideo): string | null => {
  const { platform, videoUrl, url } = video

  // Use videoUrl if available, otherwise fall back to url
  const sourceUrl = videoUrl || url
  if (!sourceUrl) return null

  const urlObj = new URL(sourceUrl)

  switch (platform) {
    case PLATFORM.YOUTUBE: {
      // Handle YouTube URLs
      // Format: https://www.youtube.com/watch?v=VIDEO_ID
      // Or: https://youtu.be/VIDEO_ID
      // Or: https://www.youtube.com/shorts/VIDEO_ID
      let videoId: string | null = null

      if (urlObj.hostname.includes('youtu.be')) {
        videoId = urlObj.pathname.slice(1)
      } else if (urlObj.pathname.includes('/shorts/')) {
        videoId = urlObj.pathname.split('/shorts/')[1]?.split('?')[0]
      } else {
        videoId = urlObj.searchParams.get('v')
      }

      if (videoId) {
        return `https://www.youtube.com/embed/${videoId}`
      }
      break
    }

    case PLATFORM.TIKTOK: {
      // Handle TikTok URLs
      // Format: https://www.tiktok.com/@username/video/VIDEO_ID
      const pathParts = urlObj.pathname.split('/video/')
      if (pathParts.length > 1) {
        const videoId = pathParts[1]?.split('?')[0]
        if (videoId) {
          return `https://www.tiktok.com/embed/v2/${videoId}`
        }
      }
      break
    }

    case PLATFORM.INSTAGRAM: {
      // Instagram often blocks iframe embedding on third-party sites (CSP/X-Frame-Options).
      // Return null so we show the "Watch on Instagram" fallback instead of a broken iframe.
      if (videoUrl) {
        return videoUrl
      }

      return url || null
    }

    default:
      return null
  }

  return null
}

const VideoModal = ({ open, onClose, video }: VideoModalProps) => {
  const embedUrl = useMemo(() => {
    if (!video) return null
    return getEmbedUrl(video)
  }, [video])

  if (!video) return null

  return (
    <Modal
      open={open}
      handleCloseModal={(isOpen) => {
        if (!isOpen) onClose()
      }}
      title={video.title}
      titleClassName="line-clamp-2 text-left text-base font-semibold text-white mb-4 mt-2 2xl:text-lg"
      contentClassName="max-h-[90vh] w-[95vw] max-w-4xl overflow-y-auto border-zinc-800 bg-zinc-900"
      isDismissible={true}
    >
      <div className="space-y-4">
        {/* Video Embed */}
        {embedUrl && (
          <div
            className={cn(
              'relative w-full min-w-0 overflow-hidden rounded-lg',
              // TikTok is vertical (9:16); cap height so modal stays usable on mobile
              video.platform === PLATFORM.TIKTOK
                ? 'aspect-[9/16] max-h-[70vh] sm:max-h-[80vh]'
                : 'aspect-video max-h-[70vh] sm:max-h-none'
            )}
          >
            <iframe
              src={embedUrl}
              title={video.title}
              className="absolute inset-0 size-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              loading="lazy"
            />
          </div>
        )}
        {!embedUrl && video.platform === PLATFORM.INSTAGRAM && (
          <InstagramPreview
            thumbnail={video.thumbnail}
            url={video.videoUrl || video.url}
            strings={viralContent}
          />
        )}
        {!embedUrl && video.platform !== PLATFORM.INSTAGRAM && (
          <div className="flex aspect-video items-center justify-center rounded-lg bg-zinc-800">
            <div className="text-center">
              <Typography variant="subtitle" className="mb-2 text-gray-400">
                {viralContent.videoNotAvailable}
              </Typography>
              {video.url && (
                <a
                  href={video.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-400 underline hover:text-blue-300"
                >
                  {viralContent.openInNewTab}
                </a>
              )}
            </div>
          </div>
        )}

        {/* Video Details */}
        {video.description && (
          <div className="rounded-lg bg-zinc-800/50 p-4">
            <Typography
              variant="verySmall"
              className="whitespace-pre-wrap text-gray-300"
            >
              {video.description}
            </Typography>
          </div>
        )}

        {/* Video Stats */}
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {VIDEO_STATS.map((stat) => {
            const statValue = video[stat.key as keyof ViralContentVideo]
            let displayValue: string
            if (typeof statValue === 'number') {
              displayValue = formatNumber(statValue)
            } else if (statValue != null) {
              displayValue = String(statValue)
            } else {
              displayValue = '—'
            }
            return (
              <AnalyticsCard
                key={stat.key}
                title={stat.title}
                value={displayValue}
                className={STAT_CARD_CLASSNAME}
              />
            )
          })}
        </div>

        {/* Hashtags */}
        {video.hashtags && video.hashtags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {video.hashtags.map((tag, index) => (
              <span
                key={index}
                className="rounded-full bg-blue-500/20 px-3 py-1 text-[10px] text-blue-400 2xl:text-xs"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </Modal>
  )
}

export default VideoModal

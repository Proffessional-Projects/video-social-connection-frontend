import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { Bookmark, Download, ExternalLink, Play } from 'lucide-react'

import Typography from '@/components/core/Typography'
import HashtagList from '@/components/project_components/HashtagList'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import strings from '@/locales/en.json'
import { PLATFORM } from '@/module/auth/constant'
import { POSITION } from '@/module/common/constants/common'
import { getPlatformLabel } from '@/module/common/utils/common'
import { useDownloadVideo, useToggleSaveVideo } from '@/module/viral/hooks'

import { PLACEHOLDER_IMAGE } from '../constants'
export type ViralVideoCardProps = {
  duration: string
  platform: PLATFORM
  title: string
  hashtags: string[]
  views: string
  likes: string
  thumbnail?: string
  className?: string
  tagClassName?: string
  videoUrl?: string
  videoId: string
  isSaved?: boolean
  onOpen?: () => void
}

const ViralVideoCard = ({
  duration,
  platform,
  title,
  hashtags,
  views,
  likes,
  thumbnail,
  className,
  tagClassName,
  videoUrl,
  videoId,
  onOpen,
  isSaved = false
}: ViralVideoCardProps) => {
  const [imageError, setImageError] = useState(false)
  const { mutateAsync: toggleSaveVideo, isPending: isSavingVideo } =
    useToggleSaveVideo()
  const { mutateAsync: downloadVideo, isPending: isDownloadingVideo } =
    useDownloadVideo()

  const handleDownload = async () => {
    if (!videoUrl) return
    const direct = platform === PLATFORM.TIKTOK || platform === PLATFORM.YOUTUBE
    try {
      await downloadVideo({ videoUrl, direct })
      toast.success('Downloading video...')
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to download video'
      )
    }
  }

  const handleSave = async () => {
    await toggleSaveVideo({ videoId, isSaved: !isSaved })
  }

  const handleImageError = () => {
    setImageError(true)
  }

  const platformLabel = useMemo(() => getPlatformLabel(platform), [platform])

  return (
    <div
      className={cn(
        // z-0 prevents backdrop-filter/transform stacking contexts
        // from painting above dropdown overlays.
        'group relative z-0 flex flex-col overflow-hidden rounded-lg border border-zinc-800/50 bg-zinc-900/50 backdrop-blur-xl transition-all duration-300 hover:z-10 hover:scale-[1.02] hover:border-blue-500/30 hover:bg-zinc-900/70 hover:shadow-xl hover:shadow-blue-500/20',
        className
      )}
    >
      <button
        type="button"
        onClick={onOpen}
        className="relative h-[280px] w-full overflow-hidden bg-zinc-800 transition-transform hover:scale-[1.01] 2xl:h-[360px]"
      >
        {thumbnail && !imageError ? (
          <img
            src={thumbnail}
            alt={title}
            className="size-full object-cover"
            onError={handleImageError}
            // loading="lazy"
          />
        ) : (
          <img
            src={PLACEHOLDER_IMAGE}
            alt="No thumbnail available"
            className="size-full object-cover"
          />
        )}
        <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-all group-hover:bg-black/50">
          <div className="flex size-12 scale-0 items-center justify-center rounded-full bg-blue-500/80 opacity-0 backdrop-blur-sm transition-all group-hover:scale-100 group-hover:opacity-100 2xl:size-16">
            <Play className="ml-1 size-6 fill-white text-white 2xl:size-8" />
          </div>
        </div>
        <div className="absolute left-3 top-3 rounded bg-black/70 px-2 py-1 text-[10px] font-medium text-white backdrop-blur-sm 2xl:text-sm">
          {duration}
        </div>
        <div className="absolute right-3 top-3 rounded-full bg-blue-500/80 px-3 py-1 text-[10px] font-medium text-white backdrop-blur-sm 2xl:text-sm">
          {platformLabel}
        </div>
      </button>

      <div className="flex flex-1 flex-col px-2 py-4 2xl:px-4">
        <div className="space-y-2 2xl:space-y-3">
          <Typography
            variant="verySmall"
            className="line-clamp-2 font-medium text-white"
          >
            {title}
          </Typography>

          <HashtagList hashtags={hashtags} tagClassName={tagClassName} />
        </div>

        <div className="mt-auto space-y-3 pt-3">
          <div className="flex items-end justify-between">
            <div className="space-y-1">
              <Typography variant="verySmall" className="text-gray-400">
                {views}
              </Typography>
              <Typography variant="verySmall" className="text-gray-500">
                {strings.viralContent.videoCard.viewsLabel}
              </Typography>
            </div>
            <div className="space-y-1 text-right">
              <Typography variant="extraSmall" className="text-gray-400">
                {likes}
              </Typography>
              <Typography variant="verySmall" className="text-gray-500">
                {strings.viralContent.videoCard.likesLabel}
              </Typography>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="gradient"
              className="flex-1"
              icon={<Download className="!size-3.5" />}
              iconPosition={POSITION.LEFT}
              onClick={handleDownload}
              disabled={!videoUrl}
              isLoading={isDownloadingVideo}
            >
              {strings.viralContent.videoCard.download}
            </Button>

            <Button
              type="button"
              variant="outline"
              size="icon"
              className={cn(
                'size-9 border-zinc-700 bg-zinc-800/50 text-gray-300 transition-all hover:bg-zinc-700/50',
                isSaved &&
                  'border-green-500/30 bg-green-500/20 text-green-400 hover:bg-green-500/30'
              )}
              icon={
                <Bookmark className={cn('size-4', isSaved && 'fill-current')} />
              }
              onClick={handleSave}
              disabled={isSavingVideo}
              isLoading={isSavingVideo}
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-9 border-zinc-700 bg-zinc-800/50 text-gray-300 transition-all hover:bg-zinc-700/50 hover:text-blue-400"
              onClick={(e) => {
                e.stopPropagation()
                window.open(videoUrl, '_blank', 'noopener,noreferrer')
              }}
              disabled={!videoUrl}
              icon={<ExternalLink className="size-4" />}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

export default ViralVideoCard

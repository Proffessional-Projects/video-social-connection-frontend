import { Check } from 'lucide-react'

import Typography from '@/components/core/Typography'
import { InputField } from '@/components/fields/InputField'
import { cn } from '@/lib/utils'
import strings from '@/locales/en.json'
import { PLATFORM } from '@/module/auth/constant'

import { PLATFORM_DISPLAY_NAMES } from '../constants'

const { videoUpload } = strings

interface PostDetailsFormProps {
  caption: string
  hashtags: string
  selectedPlatforms: PLATFORM[]
  connectedPlatforms: Record<PLATFORM, boolean>
  onCaptionChange: (caption: string) => void
  onHashtagsChange: (hashtags: string) => void
  onPlatformToggle: (platform: PLATFORM) => void
}

export const PostDetailsForm = ({
  caption,
  hashtags,
  selectedPlatforms,
  connectedPlatforms,
  onCaptionChange,
  onHashtagsChange,
  onPlatformToggle
}: PostDetailsFormProps) => {
  return (
    <div className="rounded-xl border border-zinc-800/50 bg-zinc-900/50 p-4 backdrop-blur-xl">
      <Typography
        variant="extraSmall"
        className="mb-3 font-semibold text-white 2xl:text-sm"
      >
        {videoUpload.postDetails.title}
      </Typography>

      <div className="space-y-3">
        <div>
          <InputField
            name="caption"
            label={videoUpload.postDetails.caption}
            value={caption}
            onChange={(e) => onCaptionChange(e.target.value)}
            placeholder={videoUpload.postDetails.captionPlaceholder}
            multiline
            inputClassName="h-32 focus:border-orange-400 focus:ring-orange-400/20"
          />
          <Typography
            variant="verySmall"
            className="flex justify-end pt-0.5 text-gray-400"
          >
            {caption.length} {videoUpload.postDetails.characters}
          </Typography>
        </div>

        <InputField
          name="hashtags"
          label={videoUpload.postDetails.hashtags}
          value={hashtags}
          onChange={(e) => onHashtagsChange(e.target.value)}
          placeholder={videoUpload.postDetails.hashtagsPlaceholder}
          inputClassName="focus:border-orange-400 focus:ring-orange-400/20"
        />

        <div>
          <Typography
            variant="verySmall"
            className="mb-2 block text-gray-300 2xl:text-xs"
          >
            {videoUpload.postDetails.platforms}
          </Typography>
          <div className="space-y-1.5">
            {Object.values(PLATFORM).map((platform) => {
              const isConnected = connectedPlatforms[platform]
              const isSelected = selectedPlatforms.includes(platform)
              return (
                <button
                  key={platform}
                  onClick={() => isConnected && onPlatformToggle(platform)}
                  disabled={!isConnected}
                  type="button"
                  className={cn(
                    'flex w-full items-center justify-between rounded-lg border-2 px-3 py-2 transition-all',
                    !isConnected &&
                      'cursor-not-allowed border-zinc-700 bg-zinc-800/30 opacity-50',
                    isConnected &&
                      isSelected &&
                      'border-orange-500/50 bg-orange-500/10',
                    isConnected &&
                      !isSelected &&
                      'border-zinc-700 hover:border-orange-400/50'
                  )}
                >
                  <Typography
                    variant="verySmall"
                    className="capitalize text-white 2xl:text-xs"
                  >
                    {PLATFORM_DISPLAY_NAMES[platform]}
                  </Typography>
                  {isSelected && <Check className="size-4 text-orange-400" />}
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

import { Upload } from 'lucide-react'

import Typography from '@/components/core/Typography'
import { Button } from '@/components/ui/button'
import type { PLATFORM } from '@/module/auth/constant'
import { POSITION } from '@/module/common/constants/common'

interface PostActionButtonProps {
  selectedPlatforms: PLATFORM[]
  isPosting: boolean
  postedSuccessfully: boolean
  onPost: () => void
  disabled: boolean
}

export const PostActionButton = ({
  selectedPlatforms,
  isPosting,
  postedSuccessfully,
  onPost,
  disabled
}: PostActionButtonProps) => {
  const getStatusText = (): string => {
    if (selectedPlatforms.length === 0) {
      return 'Select at least one platform to post'
    }
    return `Posting to ${selectedPlatforms.length} platform(s)`
  }

  return (
    <div className="rounded-xl border border-zinc-800/50 bg-zinc-900/50 p-4 backdrop-blur-xl">
      <div className="flex items-center justify-between">
        <div>
          <Typography
            variant="extraSmall"
            className="mb-0.5 font-semibold text-white 2xl:text-sm"
          >
            Ready to post?
          </Typography>
          <Typography variant="verySmall" className="text-gray-400 2xl:text-xs">
            {getStatusText()}
          </Typography>
        </div>
        <Button
          type="button"
          variant="gradient"
          size="sm"
          icon={<Upload className="size-4" />}
          iconPosition={POSITION.RIGHT}
          onClick={onPost}
          disabled={disabled}
          isLoading={isPosting}
          className="text-xs 2xl:text-sm"
        >
          {postedSuccessfully ? 'Posted Successfully!' : 'Post Now'}
        </Button>
      </div>
    </div>
  )
}

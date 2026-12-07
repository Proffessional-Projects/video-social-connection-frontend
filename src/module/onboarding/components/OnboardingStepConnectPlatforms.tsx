import { useCallback, useEffect, useMemo } from 'react'
import { Sparkles } from 'lucide-react'

import { Button } from '@/components/ui/button'
import strings from '@/locales/en.json'
import { PLATFORM } from '@/module/auth/constant'
import { POSITION } from '@/module/common/constants/common'
import { ONBOARDING_PLATFORMS } from '@/module/onboarding/constants'
import { useSocialConnectionStatusQuery } from '@/module/onboarding/hooks'

import OnboardingPlatformCard from './OnboardingPlatformCard'

type OnboardingStepConnectPlatformsProps = {
  onBack: () => void
  onFinish: () => void
  isLoading?: boolean
  onConnectionChange: (platform: PLATFORM, isConnected: boolean) => void
}

const platformToConnected = (
  data:
    | {
        isTiktokConnected: boolean
        isInstagramConnected: boolean
        isYoutubeConnected: boolean
      }
    | undefined,
  platform: PLATFORM
): boolean => {
  if (!data) return false
  if (platform === PLATFORM.TIKTOK) return data.isTiktokConnected
  if (platform === PLATFORM.INSTAGRAM) return data.isInstagramConnected
  return data.isYoutubeConnected
}

const OnboardingStepConnectPlatforms = ({
  onBack,
  onFinish,
  isLoading,
  onConnectionChange
}: OnboardingStepConnectPlatformsProps) => {
  const { data: connectionStatus, refetch: refetchConnectionStatus } =
    useSocialConnectionStatusQuery()

  const connectionHandlers = useMemo(
    () => ({
      [PLATFORM.TIKTOK]: (connected: boolean) =>
        onConnectionChange(PLATFORM.TIKTOK, connected),
      [PLATFORM.INSTAGRAM]: (connected: boolean) =>
        onConnectionChange(PLATFORM.INSTAGRAM, connected),
      [PLATFORM.YOUTUBE]: (connected: boolean) =>
        onConnectionChange(PLATFORM.YOUTUBE, connected)
    }),
    [onConnectionChange]
  )

  const handleRefetch = useCallback(() => {
    refetchConnectionStatus()
  }, [refetchConnectionStatus])

  // Sync query result to parent so hasSocialConnection stays correct after load/refetch
  useEffect(() => {
    if (!connectionStatus) return
    ONBOARDING_PLATFORMS.forEach((platform) => {
      onConnectionChange(
        platform,
        platformToConnected(connectionStatus, platform)
      )
    })
  }, [connectionStatus, onConnectionChange])

  const shouldShowLoading = Boolean(isLoading)

  return (
    <div className="flex flex-1 flex-col">
      <div className="space-y-4">
        {ONBOARDING_PLATFORMS.map((platform) => {
          const platformCopy = strings.onboarding.step2.platforms[platform]
          return (
            <OnboardingPlatformCard
              size="compact"
              key={platform}
              platform={platform}
              label={platformCopy.label}
              subtitle={platformCopy.subtitle}
              isConnected={platformToConnected(connectionStatus, platform)}
              onConnectionChange={connectionHandlers[platform]}
              onRefetchConnectionStatus={handleRefetch}
              autoFetchStatus={false}
            />
          )
        })}
      </div>

      <div className="mt-auto grid grid-cols-2 gap-4 pt-8">
        <Button
          type="button"
          variant="outline"
          className="w-full border border-zinc-700 text-gray-300 hover:border-blue-500/50 hover:bg-zinc-800/50"
          onClick={onBack}
        >
          {strings.onboarding.step2.back}
        </Button>
        <Button
          type="button"
          variant="gradient"
          icon={<Sparkles className="size-4" />}
          iconPosition={POSITION.RIGHT}
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            onFinish()
          }}
          isLoading={shouldShowLoading}
        >
          {strings.onboarding.step2.getStarted}
        </Button>
      </div>
    </div>
  )
}

export default OnboardingStepConnectPlatforms

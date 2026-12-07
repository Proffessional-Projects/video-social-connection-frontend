import { useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { useLocation } from 'react-router-dom'

import Typography from '@/components/core/Typography'
import strings from '@/locales/en.json'
import { PLATFORM } from '@/module/auth/constant'
import { getPlatformLabel } from '@/module/common/utils/common'
import OnboardingPlatformCard from '@/module/onboarding/components/OnboardingPlatformCard'
import { useGetSocialConnectionStatus } from '@/module/onboarding/hooks'
import type { SocialConnectionStatus } from '@/module/onboarding/types'

const { settings } = strings

const ConnectedAccounts = () => {
  const location = useLocation()

  const [connectionStatus, setConnectionStatus] =
    useState<SocialConnectionStatus | null>(null)

  const { mutateAsync: getSocialConnectionStatus, isPending: isLoading } =
    useGetSocialConnectionStatus()

  // Fetch connection status on mount
  useEffect(() => {
    const fetchConnectionStatus = async () => {
      try {
        const status = await getSocialConnectionStatus()
        setConnectionStatus(status)
      } catch (error) {
        console.error('Failed to fetch connection status', error)
        toast.error('Failed to load connected accounts')
      }
    }

    fetchConnectionStatus()
  }, [getSocialConnectionStatus])

  // Convert API response to PLATFORM Set
  const connectedPlatforms = useMemo(() => {
    if (!connectionStatus) return new Set<PLATFORM>()

    const platforms: PLATFORM[] = []
    if (connectionStatus.isTiktokConnected) {
      platforms.push(PLATFORM.TIKTOK)
    }
    if (connectionStatus.isInstagramConnected) {
      platforms.push(PLATFORM.INSTAGRAM)
    }
    if (connectionStatus.isYoutubeConnected) {
      platforms.push(PLATFORM.YOUTUBE)
    }
    return new Set(platforms)
  }, [connectionStatus])

  const handleRefresh = async () => {
    const status = await getSocialConnectionStatus()
    setConnectionStatus(status)
  }

  if (isLoading && !connectionStatus) {
    return (
      <div className="card-hover rounded-xl border border-zinc-800/50 bg-zinc-900/50 p-6 backdrop-blur-xl">
        <Typography variant="subtitle" className="mb-6 text-white">
          {settings.profileSettings.connectedAccounts.title}
        </Typography>
        <div className="space-y-4">
          {[PLATFORM.TIKTOK, PLATFORM.INSTAGRAM, PLATFORM.YOUTUBE].map(
            (platform) => (
              <div
                key={platform}
                className="flex h-[84px] animate-pulse items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900/50 px-5"
              >
                <div className="flex items-center gap-3">
                  <div className="size-10 rounded-xl bg-zinc-800" />
                  <div className="space-y-2">
                    <div className="h-4 w-20 rounded bg-zinc-800" />
                    <div className="h-3 w-32 rounded bg-zinc-800" />
                  </div>
                </div>
              </div>
            )
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="card-hover rounded-xl border border-zinc-800/50 bg-zinc-900/50 p-6 backdrop-blur-xl">
      <div className="mb-6 flex items-center justify-between">
        <Typography variant="subtitle" className="text-white">
          {settings.profileSettings.connectedAccounts.title}
        </Typography>
        <button
          type="button"
          onClick={handleRefresh}
          disabled={isLoading}
          className="text-sm text-blue-400 hover:text-blue-300 disabled:text-gray-500"
        >
          Refresh
        </button>
      </div>

      <div className="space-y-4">
        {[PLATFORM.TIKTOK, PLATFORM.INSTAGRAM, PLATFORM.YOUTUBE].map(
          (platform) => {
            const isConnected = connectedPlatforms.has(platform)
            const label = getPlatformLabel(platform)

            return (
              <OnboardingPlatformCard
                key={platform}
                platform={platform}
                label={label}
                subtitle={
                  isConnected
                    ? settings.profileSettings.connectedAccounts.connected
                    : settings.profileSettings.connectedAccounts.notConnected
                }
                isConnected={isConnected}
                connectLabel={
                  settings.profileSettings.connectedAccounts.connect
                }
                size="compact"
                redirectPath={location.pathname}
              />
            )
          }
        )}
      </div>
    </div>
  )
}
export default ConnectedAccounts

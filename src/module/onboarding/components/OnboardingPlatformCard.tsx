import { useCallback, useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { useSearchParams } from 'react-router-dom'
import { Check } from 'lucide-react'

import Typography from '@/components/core/Typography'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import strings from '@/locales/en.json'
import { PLATFORM } from '@/module/auth/constant'
import { POSITION } from '@/module/common/constants/common'
import {
  ONBOARDING_PLATFORM_ICON_BG_CLASSNAME,
  PlatformIcon
} from '@/module/onboarding/constants'
import {
  useGetSocialConnectionStatus,
  useInitiateOAuth
} from '@/module/onboarding/hooks'

type OnboardingPlatformCardProps = {
  platform: PLATFORM
  label: string
  subtitle?: string
  isConnected?: boolean // Optional: if provided, use it; otherwise fetch internally
  onConnectionChange?: (isConnected: boolean) => void // Callback when connection status changes
  onDisconnect?: () => void
  connectLabel?: string
  connectedLabel?: string
  disconnectLabel?: string
  size?: 'default' | 'compact'
  variant?: 'horizontal' | 'card'
  showStatusBadge?: boolean
  disabled?: boolean
  autoFetchStatus?: boolean // Whether to fetch status on mount (default: true)
  redirectPath?: string // Optional redirect path for OAuth callback
  onRefetchConnectionStatus?: () => void // When provided (e.g. from parent query), called after OAuth success instead of fetching in-card
}

const OnboardingPlatformCard = ({
  platform,
  label,
  subtitle,
  isConnected: externalIsConnected,
  onConnectionChange,
  onDisconnect,
  connectLabel,
  connectedLabel,
  disconnectLabel,
  size = 'default',
  variant = 'horizontal',
  showStatusBadge = false,
  disabled = false,
  autoFetchStatus = true,
  redirectPath,
  onRefetchConnectionStatus
}: OnboardingPlatformCardProps) => {
  const [searchParams, setSearchParams] = useSearchParams()
  const [internalIsConnected, setInternalIsConnected] = useState(false)

  const { mutateAsync: getSocialConnectionStatus, isPending: isLoadingStatus } =
    useGetSocialConnectionStatus()
  const { mutateAsync: initiateOAuth, isPending: isConnecting } =
    useInitiateOAuth()

  const isLoading = isLoadingStatus || isConnecting
  const isCompact = size === 'compact'
  const isCardVariant = variant === 'card'

  // Use external isConnected if provided, otherwise use internal state
  const isConnected =
    externalIsConnected !== undefined
      ? externalIsConnected
      : internalIsConnected

  // Fetch connection status for this platform
  const fetchConnectionStatus = useCallback(async () => {
    try {
      const status = await getSocialConnectionStatus()
      const platformConnected =
        (platform === PLATFORM.TIKTOK && status.isTiktokConnected) ||
        (platform === PLATFORM.INSTAGRAM && status.isInstagramConnected) ||
        (platform === PLATFORM.YOUTUBE && status.isYoutubeConnected)

      if (externalIsConnected === undefined) {
        setInternalIsConnected(platformConnected)
      }
      onConnectionChange?.(platformConnected)
    } catch (error) {
      console.error(`Failed to fetch connection status for ${platform}`, error)
    }
  }, [
    platform,
    getSocialConnectionStatus,
    externalIsConnected,
    onConnectionChange
  ])

  // Fetch status on mount if autoFetchStatus is true
  useEffect(() => {
    if (autoFetchStatus && externalIsConnected === undefined) {
      fetchConnectionStatus()
    }
  }, [autoFetchStatus, externalIsConnected, fetchConnectionStatus])

  // Handle OAuth callback from URL params
  useEffect(() => {
    const urlPlatform = searchParams.get('platform')
    const success = searchParams.get('success')
    const error = searchParams.get('error')

    // Only handle callback if it's for this platform
    if (urlPlatform !== platform.toLowerCase()) {
      return
    }

    if (success === 'true') {
      const platformName = platform.charAt(0).toUpperCase() + platform.slice(1)
      toast.success(`${platformName} connected successfully!`)
      if (onRefetchConnectionStatus) {
        onRefetchConnectionStatus()
      } else {
        fetchConnectionStatus()
      }
      setSearchParams({}, { replace: true })
    } else if (error) {
      let errorMessage = 'Failed to connect platform'
      switch (error) {
        case 'access_denied':
          errorMessage = 'Authorization was denied. Please try again.'
          break
        case 'connection_failed':
          errorMessage = 'Connection failed. Please try again.'
          break
        case 'server_error':
          errorMessage = 'Server error. Please try again later.'
          break
        default:
          errorMessage = `Connection failed: ${error}`
      }
      toast.error(errorMessage)
      setSearchParams({}, { replace: true })
    }
  }, [
    searchParams,
    setSearchParams,
    platform,
    fetchConnectionStatus,
    onRefetchConnectionStatus
  ])

  // Handle connect action
  const handleConnect = async (e?: React.MouseEvent<HTMLButtonElement>) => {
    e?.preventDefault()
    e?.stopPropagation()

    await initiateOAuth({ platform, redirectPath })
  }

  // Get display subtitle
  const displaySubtitle = useMemo(() => {
    if (subtitle !== undefined) return subtitle
    return isConnected ? 'Connected' : 'Not connected'
  }, [subtitle, isConnected])

  // Card variant (vertical layout for grid)
  if (isCardVariant) {
    return (
      <div
        className={cn(
          'rounded-lg border-2 p-4 transition-all',
          isConnected
            ? 'border-blue-500/50 bg-blue-500/10'
            : 'border-zinc-700 bg-zinc-800/30'
        )}
      >
        <div className="mb-3 flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div
              className={cn(
                'flex size-12 items-center justify-center rounded-xl',
                ONBOARDING_PLATFORM_ICON_BG_CLASSNAME[platform]
              )}
              aria-hidden="true"
            >
              <PlatformIcon platform={platform} />
            </div>
            <div>
              <Typography variant="subtitle" className="text-white">
                {label}
              </Typography>
              <Typography variant="extraSmall" className="text-gray-400">
                {displaySubtitle}
              </Typography>
            </div>
          </div>
          {isConnected && (showStatusBadge || !onDisconnect) && (
            <div className="flex size-6 items-center justify-center rounded-full bg-green-500">
              <Check className="size-4 text-white" />
            </div>
          )}
        </div>
        {isConnected && onDisconnect && (
          <Button
            type="button"
            variant="outline"
            className="w-full border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20"
            onClick={onDisconnect}
            disabled={disabled || isLoading}
          >
            {disconnectLabel ?? strings.common.disconnect}
          </Button>
        )}
        {isConnected && !onDisconnect && (
          <div className="flex h-9 items-center justify-center gap-2 rounded-xl border border-green-500/30 bg-green-500/20">
            <Check className="size-4 text-green-400" />
            <Typography variant="extraSmall" className="text-green-400">
              {connectedLabel ?? strings.onboarding.step2.connected}
            </Typography>
          </div>
        )}
        {!isConnected && (
          <Button
            type="button"
            variant="gradient"
            className="w-full"
            onClick={handleConnect}
            disabled={disabled}
            isLoading={isLoading}
          >
            {connectLabel ?? strings.onboarding.step2.connect}
          </Button>
        )}
      </div>
    )
  }

  // Horizontal variant (default layout)
  return (
    <div
      className={cn(
        'flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900/50 transition-all duration-300 ease-in-out hover:scale-[1.02] hover:border-blue-500/30 hover:bg-zinc-900/70 hover:shadow-xl hover:shadow-blue-500/20',
        isCompact ? 'h-[84px] px-5' : 'h-[99px] px-6'
      )}
    >
      <div className={cn('flex items-center', isCompact ? 'gap-3' : 'gap-4')}>
        <div
          className={cn(
            'flex items-center justify-center rounded-xl text-white',
            isCompact ? 'size-10' : 'size-12',
            ONBOARDING_PLATFORM_ICON_BG_CLASSNAME[platform]
          )}
          aria-hidden="true"
        >
          <PlatformIcon platform={platform} />
        </div>

        <div>
          <Typography
            variant={isCompact ? 'extraSmall' : 'subtitle'}
            className="leading-7 text-white"
          >
            {label}
          </Typography>
          <Typography
            variant="extraSmall"
            className={cn(
              'text-gray-400',
              isCompact ? 'text-xs leading-4' : 'leading-5'
            )}
          >
            {displaySubtitle}
          </Typography>
        </div>
      </div>

      {isConnected && onDisconnect && (
        <Button
          type="button"
          variant="outline"
          size={isCompact ? 'sm' : 'default'}
          onClick={onDisconnect}
          className={cn(
            'border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20 hover:text-red-300',
            isCompact ? 'h-9' : undefined
          )}
          disabled={disabled}
        >
          {disconnectLabel ?? strings.common.disconnect}
        </Button>
      )}
      {isConnected && !onDisconnect && (
        <div
          className={cn(
            'flex h-9 items-center justify-center gap-2 rounded-xl border border-green-500/30 bg-green-500/20',
            isCompact ? 'min-w-[120px] px-4' : 'min-w-[140px] px-6'
          )}
        >
          <Check className="size-4 text-green-400" />
          <Typography
            variant="extraSmall"
            className={cn(
              'text-green-400',
              isCompact ? 'text-xs leading-4' : 'leading-5'
            )}
          >
            {connectedLabel ?? strings.onboarding.step2.connected}
          </Typography>
        </div>
      )}
      {!isConnected && (
        <Button
          type="button"
          variant="gradient"
          iconPosition={POSITION.RIGHT}
          onClick={handleConnect}
          size={isCompact ? 'sm' : 'default'}
          disabled={disabled}
          isLoading={isLoading}
        >
          {connectLabel ?? strings.onboarding.step2.connect}
        </Button>
      )}
    </div>
  )
}

export default OnboardingPlatformCard

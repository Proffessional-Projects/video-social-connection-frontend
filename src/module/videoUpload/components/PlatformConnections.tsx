import { useState } from 'react'
import { useLocation } from 'react-router-dom'

import ConfirmationModal from '@/components/core/Modal/ConfirmationModal'
import Typography from '@/components/core/Typography'
import { PLATFORM } from '@/module/auth/constant'
import { MODAL_STATE } from '@/module/common/constants/common'
import OnboardingPlatformCard from '@/module/onboarding/components/OnboardingPlatformCard'

import { PLATFORM_DISPLAY_NAMES } from '../constants'

interface PlatformConnectionsProps {
  connectedPlatforms: Record<PLATFORM, boolean>
  onDisconnect?: (platform: PLATFORM) => void
  isDisconnecting?: boolean
  onConnectionChange?: (platform: PLATFORM, isConnected: boolean) => void
  /** When true for a platform, its disconnect button is disabled (e.g. last connected). */
  isDisconnectDisabledForPlatform?: (platform: PLATFORM) => boolean
}

export const PlatformConnections = ({
  connectedPlatforms,
  onDisconnect,
  isDisconnecting = false,
  onConnectionChange,
  isDisconnectDisabledForPlatform
}: PlatformConnectionsProps) => {
  const location = useLocation()
  const [isDisconnectingModalOpen, setIsDisconnectingModalOpen] =
    useState(false)
  const [platformToDisconnect, setPlatformToDisconnect] =
    useState<PLATFORM | null>(null)

  const handleDisconnectClick = (platform: PLATFORM) => {
    setPlatformToDisconnect(platform)
    setIsDisconnectingModalOpen(true)
  }

  const handleConfirmDisconnect = () => {
    if (platformToDisconnect && onDisconnect) {
      onDisconnect(platformToDisconnect)
    }
    setIsDisconnectingModalOpen(false)
    setPlatformToDisconnect(null)
  }

  const handleCancelDisconnect = () => {
    setIsDisconnectingModalOpen(false)
    setPlatformToDisconnect(null)
  }

  return (
    <>
      <div className="rounded-xl border border-zinc-800/50 bg-zinc-900/50 p-4 backdrop-blur-xl">
        <Typography
          variant="extraSmall"
          className="mb-3 font-semibold text-white 2xl:text-sm"
        >
          Connected Platforms
        </Typography>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {Object.values(PLATFORM).map((platform) => {
            const isConnected = connectedPlatforms[platform]
            return (
              <OnboardingPlatformCard
                key={platform}
                platform={platform}
                label={PLATFORM_DISPLAY_NAMES[platform]}
                isConnected={isConnected}
                onConnectionChange={(connected) =>
                  onConnectionChange?.(platform, connected)
                }
                onDisconnect={
                  onDisconnect
                    ? () => handleDisconnectClick(platform)
                    : undefined
                }
                disabled={isDisconnectDisabledForPlatform?.(platform) ?? false}
                variant="card"
                showStatusBadge={true}
                autoFetchStatus={false}
                redirectPath={location.pathname}
              />
            )
          })}
        </div>
      </div>
      <ConfirmationModal
        isOpen={isDisconnectingModalOpen}
        onClose={handleCancelDisconnect}
        primaryBtnLabel="Disconnect"
        primaryBtnAction={handleConfirmDisconnect}
        secondaryBtnAction={handleCancelDisconnect}
        loading={isDisconnecting}
        label="Are you sure you want to disconnect this platform?"
        description="This action cannot be undone."
        state={MODAL_STATE.WARNING}
      />
    </>
  )
}

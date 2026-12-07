import { createElement } from 'react'

import InstagramIcon from '@/assets/svgs/InstagramIcon'
import TikTokIcon from '@/assets/svgs/TikTokIcon'
import YouTubeIcon from '@/assets/svgs/YouTubeIcon'

import { PLATFORM } from '../auth/constant'

export const ONBOARDING_SELECTED_NICHES_KEY = 'onboarding-selected-niches'

export const ONBOARDING_PLATFORMS: readonly PLATFORM[] = [
  PLATFORM.TIKTOK,
  PLATFORM.INSTAGRAM,
  PLATFORM.YOUTUBE
]

export const ONBOARDING_PLATFORM_ICON_BG_CLASSNAME: Record<PLATFORM, string> = {
  [PLATFORM.TIKTOK]: 'bg-black',
  [PLATFORM.INSTAGRAM]:
    'bg-[linear-gradient(135deg,#9810fa_0%,#f6339a_50%,#ff6900_100%)]',
  [PLATFORM.YOUTUBE]: 'bg-destructive'
}

export const PlatformIcon = ({ platform }: { platform: PLATFORM }) => {
  if (platform === PLATFORM.TIKTOK)
    return createElement(TikTokIcon, {
      size: 8,
      className: 'size-8 text-white'
    })
  if (platform === PLATFORM.INSTAGRAM)
    return createElement(InstagramIcon, { className: 'size-8 text-white' })
  return createElement(YouTubeIcon, { className: 'size-8 text-white' })
}

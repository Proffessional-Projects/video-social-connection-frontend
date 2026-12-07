import { useEffect, useState } from 'react'
import {
  Bouncy as LdrsBouncy,
  DotStream as LdrsDotStream,
  Infinity as LdrsInfinity,
  Ring as LdrsRing,
  Zoomies as LdrsZoomies
} from 'ldrs/react'
import {
  Film,
  Flame,
  Hourglass,
  type LucideIcon,
  Palette,
  Rocket,
  Sparkles,
  Star,
  Target,
  Wand2,
  Zap
} from 'lucide-react'

import { cn } from '@/lib/utils'

import 'ldrs/react/Bouncy.css'
import 'ldrs/react/DotStream.css'
import 'ldrs/react/Infinity.css'
import 'ldrs/react/Ring.css'
import 'ldrs/react/Zoomies.css'

export type LoaderVariant =
  | 'ring'
  | 'bouncy'
  | 'infinity'
  | 'dotStream'
  | 'zoomies'

export type InteractiveLoaderProps = {
  isLoading: boolean
  message?: string
  variant?: LoaderVariant
  size?: 'sm' | 'md' | 'lg'
  showProgressMessages?: boolean
  className?: string
}

const ENGAGING_MESSAGES: { icon: LucideIcon; text: string }[] = [
  { icon: Sparkles, text: "Hang tight! We're doing something amazing..." },
  { icon: Film, text: 'Processing your content with care...' },
  { icon: Zap, text: 'Almost there! Great things take time...' },
  { icon: Rocket, text: 'Loading at the speed of light...' },
  { icon: Target, text: 'Making everything perfect for you...' },
  { icon: Wand2, text: 'Just a few more seconds...' },
  { icon: Palette, text: 'Crafting the best experience...' },
  { icon: Hourglass, text: 'Good things come to those who wait...' },
  { icon: Star, text: 'Your content is worth the wait...' },
  { icon: Flame, text: 'Preparing something special...' }
]

const SIZE_MAP = {
  sm: 40,
  md: 60,
  lg: 80
}

const LOADER_PROPS = {
  color: '#6366f1',
  speed: 1.75
} as const

type LdrsComponent =
  | typeof LdrsRing
  | typeof LdrsBouncy
  | typeof LdrsInfinity
  | typeof LdrsDotStream
  | typeof LdrsZoomies

const VARIANT_COMPONENTS: Record<LoaderVariant, LdrsComponent> = {
  ring: LdrsRing,
  bouncy: LdrsBouncy,
  infinity: LdrsInfinity,
  dotStream: LdrsDotStream,
  zoomies: LdrsZoomies
}

const InteractiveLoader = ({
  isLoading,
  message,
  variant = 'ring',
  size = 'md',
  showProgressMessages = true,
  className
}: InteractiveLoaderProps) => {
  const [messageIndex, setMessageIndex] = useState(0)

  useEffect(() => {
    if (!isLoading || !showProgressMessages) return

    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % ENGAGING_MESSAGES.length)
    }, 4000)

    return () => clearInterval(interval)
  }, [isLoading, showProgressMessages])

  if (!isLoading) return null

  const messageItem = ENGAGING_MESSAGES[messageIndex]
  const displayText = message || messageItem.text
  const DisplayIcon = message ? null : messageItem.icon
  const loaderSize = SIZE_MAP[size]
  const LoaderComponent = VARIANT_COMPONENTS[variant]

  return (
    <div
      className={cn(
        'fixed inset-0 z-50 flex flex-col items-center justify-center bg-background/80 backdrop-blur-sm',
        className
      )}
    >
      <div className="flex flex-col items-center gap-6 rounded-lg bg-card p-8 shadow-lg">
        <div className="flex items-center justify-center">
          <LoaderComponent
            size={loaderSize}
            color={LOADER_PROPS.color}
            speed={LOADER_PROPS.speed}
          />
        </div>

        {showProgressMessages && (
          <div className="max-w-md text-center">
            <p className="flex animate-fade-in items-center justify-center gap-2 text-base font-medium text-foreground md:text-lg">
              {DisplayIcon && (
                <DisplayIcon
                  className="size-5 shrink-0 text-primary"
                  aria-hidden
                />
              )}
              {displayText}
            </p>
          </div>
        )}

        <p className="text-xs text-muted-foreground">
          This may take a moment...
        </p>
      </div>
    </div>
  )
}

export default InteractiveLoader

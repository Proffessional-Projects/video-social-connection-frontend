import type { ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'

import Typography from '@/components/core/Typography'
import { cn } from '@/lib/utils'
import { POSITION } from '@/module/common/constants/common'

import { Button } from '../ui/button'
import { Skeleton } from '../ui/skeleton'

type AnalyticsCardProps = {
  icon?: ReactNode
  title: string
  value?: string | number
  iconClassName?: string
  className?: string
  actionLabel?: string
  onActionClick?: () => void
  isLoading?: boolean
}

const AnalyticsCard = ({
  icon,
  title,
  value,
  iconClassName,
  className,
  actionLabel,
  onActionClick,
  isLoading = false
}: AnalyticsCardProps) => {
  return (
    <div
      className={cn(
        'group relative overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 backdrop-blur-xl transition-all duration-300 hover:border-blue-500/30 hover:bg-zinc-900/70 hover:shadow-xl hover:shadow-blue-500/20',
        className
      )}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
      <div className="relative">
        {icon && (
          <div
            className={cn(
              'flex size-8 items-center justify-center rounded-xl transition-colors group-hover:scale-110 2xl:size-12',
              iconClassName || 'bg-blue-500/10'
            )}
          >
            {icon}
          </div>
        )}

        <div className={cn('space-y-1', icon && 'mt-4')}>
          <Typography
            variant="verySmall"
            className={cn(
              'text-gray-400',
              actionLabel && 'font-semibold text-white'
            )}
          >
            {title}
          </Typography>
          {isLoading && <Skeleton className="h-5 w-10" />}
          {!isLoading && value !== undefined && value !== null && (
            <Typography
              variant={!icon ? 'verySmall' : 'title'}
              className={cn('text-white', icon && 'font-semibold')}
            >
              {value}
            </Typography>
          )}

          {actionLabel && (
            <Button
              type="button"
              variant="link"
              onClick={onActionClick}
              iconPosition={POSITION.RIGHT}
              icon={<ArrowRight className="size-4" />}
              className="mt-2 h-fit p-0 text-sm font-medium text-gray-400 hover:text-blue-400"
            >
              {actionLabel}
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}

export default AnalyticsCard

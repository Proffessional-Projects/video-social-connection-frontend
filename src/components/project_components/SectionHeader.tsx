import type { ReactNode } from 'react'

import Typography from '@/components/core/Typography'
import { cn } from '@/lib/utils'
import { POSITION } from '@/module/common/constants/common'

export type SectionHeaderProps = {
  title: ReactNode
  subtitle?: ReactNode
  className?: string
  titleClassName?: string
  subtitleClassName?: string
  icon?: ReactNode
  iconPosition?: POSITION
}

const SectionHeader = ({
  title,
  subtitle,
  className,
  titleClassName,
  subtitleClassName,
  icon,
  iconPosition = POSITION.LEFT
}: SectionHeaderProps) => {
  return (
    <div className={cn('space-y-1 2xl:space-y-2', className)}>
      <div className="flex items-center gap-2">
        {icon && iconPosition === POSITION.LEFT && icon}
        <Typography
          variant="subtitle"
          className={cn('font-bold text-white', titleClassName)}
        >
          {title}
        </Typography>
        {icon && iconPosition === POSITION.RIGHT && icon}
      </div>
      {subtitle ? (
        <Typography
          variant="verySmall"
          className={cn('text-gray-400', subtitleClassName)}
        >
          {subtitle}
        </Typography>
      ) : null}
    </div>
  )
}

export default SectionHeader

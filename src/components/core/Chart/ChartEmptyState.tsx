import { BarChart3, PieChart, TrendingUp } from 'lucide-react'

import { cn } from '@/lib/utils'
import strings from '@/locales/en.json'
import { CHART_TYPE } from '@/module/common/constants/charts'

import Typography from '../Typography'

interface ChartEmptyStateProps {
  type?: CHART_TYPE
  message?: string
  className?: string
}

export const ChartEmptyState = ({
  type = CHART_TYPE.BAR,
  message,
  className
}: ChartEmptyStateProps) => {
  let Icon = BarChart3
  if (type === CHART_TYPE.PIE) {
    Icon = PieChart
  } else if (type === CHART_TYPE.LINE) {
    Icon = TrendingUp
  }

  return (
    <div
      className={cn(
        'flex h-[250px] w-full flex-col items-center justify-center gap-4',
        className
      )}
    >
      <Icon className="text-primaryGray size-12" />
      <Typography variant="extraSmall">
        {message || strings.common.noDataAvailable}
      </Typography>
    </div>
  )
}

import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import {
  BAR_CONFIGS,
  type BarConfig,
  CHART_TYPE,
  type ChartLoadingProps
} from '@/module/common/constants/charts'

const LoadingBar = ({ height, width }: BarConfig) => (
  <div
    className="bg-lightSilver rounded border"
    style={{ width: `${width}%`, height: `${height}%` }}
  />
)

const PieLoading = () => (
  <div className="flex h-[300px] w-full items-center justify-center">
    <div className="flex flex-col items-center gap-4">
      <div className="border-snowflake size-32 animate-[spin_3s_linear_infinite] rounded-full border-4 border-t-primary" />
    </div>
  </div>
)

const BarLoading = ({ className }: { className?: string }) => (
  <div className={cn('space-y-4 p-4', className)}>
    <div className="flex animate-pulse flex-col space-y-4">
      <div className="flex-1 space-y-4 py-1">
        <div className="bg-dullwhite h-40 rounded">
          <div className="flex h-full flex-row items-end justify-start space-x-2 p-4">
            {BAR_CONFIGS.map((config, index) => (
              <LoadingBar key={index} {...config} />
            ))}
          </div>
        </div>
      </div>
    </div>
  </div>
)

const LineLoading = () => (
  <div className="flex h-64 w-full flex-col items-center justify-center space-y-4">
    <div className="flex items-center gap-2">
      <Skeleton className="size-3 rounded-full" />
      <Skeleton className="h-4 w-16" />
    </div>
    <div className="relative h-[180px] w-full">
      <div className="absolute inset-0 flex flex-col justify-between">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-px w-full" />
        ))}
      </div>
      <div className="absolute inset-0 flex items-center justify-center">
        <Skeleton className="h-1 w-3/4 rounded-full" />
      </div>
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="flex w-3/4 justify-between">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="size-2 rounded-full" />
          ))}
        </div>
      </div>
    </div>
    <div className="flex w-full justify-between px-4">
      {[...Array(6)].map((_, i) => (
        <Skeleton key={i} className="h-3 w-8" />
      ))}
    </div>
  </div>
)

export const ChartLoading = ({
  type = CHART_TYPE.BAR,
  className
}: ChartLoadingProps) => {
  if (type === CHART_TYPE.PIE) return <PieLoading />
  if (type === CHART_TYPE.LINE) return <LineLoading />
  return <BarLoading className={className} />
}

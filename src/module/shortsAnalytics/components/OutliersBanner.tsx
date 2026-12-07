import { AlertCircle } from 'lucide-react'

import Typography from '@/components/core/Typography'

export type OutliersBannerProps = {
  isLoading: boolean
  title: string
  description: string
}

const OutliersBanner = ({
  isLoading,
  title,
  description
}: OutliersBannerProps) => {
  return isLoading ? (
    <div className="animate-pulse rounded-xl border border-blue-500/30 bg-gradient-to-r from-blue-500/10 to-sky-500/10 p-6 backdrop-blur-xl">
      <div className="space-y-2">
        <div className="h-4 w-40 rounded bg-blue-500/20" />
        <div className="h-3 w-full rounded bg-blue-500/20" />
        <div className="h-3 w-2/3 rounded bg-blue-500/20" />
      </div>
    </div>
  ) : (
    <div className="rounded-xl border border-blue-500/30 bg-gradient-to-r from-blue-500/10 to-sky-500/10 p-6 backdrop-blur-xl">
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-1 size-6 shrink-0 text-blue-400" />
        <div className="space-y-2">
          <Typography
            variant="extraSmall"
            className="mb-2 font-semibold text-white"
          >
            {title}
          </Typography>
          <Typography variant="verySmall" className="text-gray-400">
            {description}
          </Typography>
        </div>
      </div>
    </div>
  )
}

export default OutliersBanner

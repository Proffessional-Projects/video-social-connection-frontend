import { FileText, Search, Video, Zap } from 'lucide-react'

import Typography from '@/components/core/Typography'
import { useSubscriptionUsage } from '@/module/billing/subscriptions/hooks'
import type {
  FeatureUsage,
  FeatureUsageWithDaily
} from '@/module/billing/subscriptions/types'

const formatLimit = (limit: number) =>
  limit === -1 ? 'Unlimited' : limit.toString()

const getProgressColor = (percentage: number) => {
  if (percentage >= 90) return 'bg-red-500'
  if (percentage >= 75) return 'bg-yellow-500'
  return 'bg-green-500'
}

type UsageRowProps = {
  label: string
  icon: React.ReactNode
  used: number
  limit: number
  dailyUsed?: number
  dailyLimit?: number
}

const UsageRow = ({
  label,
  icon,
  used,
  limit,
  dailyUsed,
  dailyLimit
}: UsageRowProps) => {
  const isUnlimited = limit === -1
  const percentage =
    !isUnlimited && limit > 0 ? Math.min((used / limit) * 100, 100) : 0

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {icon}
          <Typography variant="extraSmall" className="text-gray-300">
            {label}
          </Typography>
        </div>
        <Typography variant="extraSmall" className="text-gray-400">
          {used} / {formatLimit(limit)}
        </Typography>
      </div>
      {dailyLimit !== undefined && dailyUsed !== undefined && (
        <Typography variant="extraSmall" className="mb-1.5 text-gray-500">
          Today: {dailyUsed} / {formatLimit(dailyLimit)}
        </Typography>
      )}
      {!isUnlimited && (
        <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-800">
          <div
            className={`h-full transition-all duration-300 ${getProgressColor(percentage)}`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      )}
      {isUnlimited && (
        <Typography variant="extraSmall" className="text-green-400">
          Unlimited access
        </Typography>
      )}
    </div>
  )
}

const renderUsageRow = (
  label: string,
  icon: React.ReactNode,
  usage: FeatureUsageWithDaily | FeatureUsage
): React.ReactNode => {
  const hasDaily = 'dailyUsed' in usage && 'dailyLimit' in usage
  return (
    <UsageRow
      label={label}
      icon={icon}
      used={usage.used}
      limit={usage.limit}
      {...(hasDaily
        ? {
            dailyUsed: (usage as FeatureUsageWithDaily).dailyUsed,
            dailyLimit: (usage as FeatureUsageWithDaily).dailyLimit
          }
        : {})}
    />
  )
}

export const UsageStatsCard = () => {
  const { data: usageStats, isLoading } = useSubscriptionUsage()

  if (isLoading) {
    return (
      <div className="rounded-xl border border-zinc-800/50 bg-zinc-900/50 p-6 backdrop-blur-xl">
        <Typography variant="subtitle" className="mb-4 text-white">
          Usage Statistics
        </Typography>
        <div className="flex items-center justify-center py-8">
          <Typography variant="extraSmall" className="text-gray-400">
            Loading usage data...
          </Typography>
        </div>
      </div>
    )
  }

  if (!usageStats) {
    return null
  }

  const resetDateFormatted = usageStats.resetDate
    ? new Date(usageStats.resetDate).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      })
    : null

  return (
    <div className="rounded-xl border border-zinc-800/50 bg-zinc-900/50 p-6 backdrop-blur-xl">
      <div className="mb-4 flex items-center gap-2">
        <Zap className="size-5 text-blue-400" />
        <Typography variant="subtitle" className="text-white">
          Usage Statistics
        </Typography>
      </div>

      <div className="space-y-6">
        {renderUsageRow(
          'Script Analyzer',
          <FileText className="size-4 text-blue-400" />,
          usageStats.scriptAnalyzer
        )}
        {renderUsageRow(
          'Script Rewriter',
          <FileText className="size-4 text-blue-400" />,
          usageStats.scriptRewriter
        )}
        {renderUsageRow(
          'Competitor Finder',
          <Search className="size-4 text-blue-400" />,
          usageStats.competitorFinder
        )}
        {renderUsageRow(
          'Channel Transcripts',
          <Video className="size-4 text-blue-400" />,
          usageStats.channelTranscripts
        )}
        {renderUsageRow(
          'Video Transcripts',
          <Video className="size-4 text-blue-400" />,
          usageStats.videoTranscripts
        )}
      </div>

      {resetDateFormatted && (
        <div className="mt-4 border-t border-zinc-800 pt-4">
          <Typography variant="extraSmall" className="text-gray-400">
            Usage resets:{' '}
            <span className="text-white">{resetDateFormatted}</span>
          </Typography>
        </div>
      )}
    </div>
  )
}

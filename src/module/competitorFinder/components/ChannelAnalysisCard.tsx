import { useState } from 'react'
import { Hash } from 'lucide-react'

import Typography from '@/components/core/Typography'
import HashtagList from '@/components/project_components/HashtagList'
import SectionHeader from '@/components/project_components/SectionHeader'
import { Button } from '@/components/ui/button'
import strings from '@/locales/en.json'

import type { ApiTargetChannel } from '../types'

export type ChannelAnalysisCardProps = {
  isLoading: boolean
  analysis?: ApiTargetChannel
  extractedKeywords?: string[]
}

const ChannelAnalysisCard = ({
  isLoading,
  analysis,
  extractedKeywords
}: ChannelAnalysisCardProps) => {
  const [showDetails, setShowDetails] = useState(false)

  if (isLoading) {
    return (
      <div className="animate-pulse rounded-xl border border-zinc-800/50 bg-zinc-900/50 p-6 backdrop-blur-xl">
        <div className="mb-6 flex items-center justify-between">
          <div className="space-y-2">
            <div className="h-5 w-48 rounded bg-zinc-800" />
            <div className="h-4 w-32 rounded bg-zinc-800" />
          </div>
          <div className="h-9 w-24 rounded-xl bg-zinc-800" />
        </div>
      </div>
    )
  }

  if (!analysis) return null

  return (
    <div className="rounded-xl border border-zinc-800/50 bg-zinc-900/50 p-6 backdrop-blur-xl transition-all duration-300 hover:border-blue-500/30 hover:bg-zinc-900/70 hover:shadow-xl hover:shadow-blue-500/20">
      <div className="mb-2 flex items-center justify-between">
        <SectionHeader
          title={strings.competitorFinder.analysis.title}
          subtitle={analysis.channelName}
          titleClassName="text-lg md:text-xl"
        />

        <div className="space-x-2">
          <Button
            variant="gradient"
            onClick={() => window.open(analysis.channelUrl, '_blank')}
          >
            Channel Link
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => setShowDetails(!showDetails)}
            className="h-9 border-blue-500/30 bg-blue-500/20 px-4 text-sm text-blue-400 transition-all hover:bg-blue-500/30"
          >
            {showDetails
              ? strings.competitorFinder.analysis.hideDetails
              : strings.competitorFinder.analysis.showDetails}
          </Button>
        </div>
      </div>

      {showDetails && (
        <div>
          <div>
            <Typography variant="extraSmall" className="text-gray-400">
              <span className="font-bold">
                {strings.competitorFinder.analysis.subscribers} :
              </span>
              {analysis.subscribers?.toLocaleString() ?? 0}
            </Typography>
            <Typography variant="verySmall" className="text-gray-400">
              <span className="font-bold">Total Videos :</span>
              {analysis.videoCount ?? 0}
            </Typography>
          </div>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Detected Niches */}
            <div className="py-2">
              <Typography
                variant="extraSmall"
                className="mb-2 flex items-center gap-2 font-semibold text-white"
              >
                <Hash className="size-4 text-blue-400" />
                {strings.competitorFinder.analysis.detectedNiches}
              </Typography>
              <HashtagList
                hashtags={analysis.detectedNiches ?? []}
                className="gap-2"
                tagClassName="rounded-full border border-blue-500/30 bg-blue-500/20 px-3 py-1"
                withHashPrefix
              />
            </div>

            {/* Extracted Keywords */}
            <div className="py-2">
              <Typography
                variant="extraSmall"
                className="mb-2 flex items-center gap-2 font-semibold text-white"
              >
                <Hash className="size-4 text-blue-400" />
                {strings.competitorFinder.analysis.extractedKeywords}
              </Typography>
              <HashtagList
                hashtags={extractedKeywords ?? []}
                className="gap-2"
                tagClassName="rounded-full border border-blue-500/30 bg-blue-500/20 px-3 py-1"
                withHashPrefix
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ChannelAnalysisCard

import { ExternalLink } from 'lucide-react'

import Typography from '@/components/core/Typography'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'
import strings from '@/locales/en.json'

import type { ApiCompetitor } from '../types'

export type CompetitorCardProps = {
  competitor: ApiCompetitor
}

const CompetitorCard = ({ competitor }: CompetitorCardProps) => {
  return (
    <div
      className={cn(
        'group flex flex-col gap-4 rounded-xl border p-4 transition-all',
        'border-zinc-700 bg-transparent hover:border-blue-400/50 hover:bg-zinc-800/50'
      )}
    >
      <div className="flex items-start gap-4">
        {/* Thumbnail */}
        {competitor.channelThumbnail ? (
          <img
            src={competitor.channelThumbnail}
            alt={competitor.channelName}
            className="size-16 shrink-0 rounded-lg object-cover"
          />
        ) : (
          <div className="flex size-16 shrink-0 items-center justify-center rounded-lg bg-zinc-800">
            <div className="text-lg font-semibold text-gray-400">
              {competitor.channelName.charAt(0).toUpperCase()}
            </div>
          </div>
        )}

        <div className="min-w-0 flex-1">
          {/* Channel Info */}
          <div className="mb-2 flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <Typography
                variant="extraSmall"
                className="mb-1 font-semibold text-white"
              >
                {competitor.channelName}
              </Typography>
              <Typography variant="verySmall" className="text-gray-400">
                {competitor.subscribers.toLocaleString()}{' '}
                {strings.competitorFinder.competitors.subscribers} |{' '}
              </Typography>
            </div>

            {/* Similarity */}
            <div className="hidden shrink-0 text-right sm:block">
              <div className="mb-1 flex items-center gap-2">
                <Progress
                  value={Math.min(
                    100,
                    Math.max(0, competitor.similarityPercentage ?? 0)
                  )}
                  className="h-2 w-24 bg-zinc-700"
                  indicatorClassName="bg-gradient-to-r from-blue-400 to-blue-500"
                />
                <Typography
                  variant="verySmall"
                  className="font-semibold text-blue-400"
                >
                  {competitor.similarityPercentage}%
                </Typography>
              </div>
              <Typography variant="verySmall" className="text-gray-400">
                {strings.competitorFinder.competitors.similarity}
              </Typography>
            </div>
          </div>

          {/* Scores */}
          <div className="mb-3 flex flex-wrap gap-4">
            <Typography variant="verySmall" className="text-gray-400">
              Subscriber Score: {competitor.subscriberScore}
            </Typography>
            <Typography variant="verySmall" className="text-gray-400">
              Relevance Score: {competitor.relevanceScore}
            </Typography>
            <Typography variant="verySmall" className="text-gray-400">
              Total Score: {competitor.totalScore}
            </Typography>
          </div>

          {/* Reason */}
          {competitor.reason && (
            <div className="mb-3 rounded-lg border border-zinc-700/80 bg-zinc-800/50 p-3">
              <Typography variant="verySmall" className="text-gray-300">
                {competitor.reason}
              </Typography>
            </div>
          )}

          {/* Common Topics */}
          <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2">
              <div>
                <Typography variant="verySmall" className="mb-1 text-gray-400">
                  {strings.competitorFinder.competitors.commonTopics}
                </Typography>
                <div className="flex flex-wrap gap-2">
                  {competitor.commonTopics.map((topic, idx) => (
                    <span
                      key={idx}
                      className="rounded-full border border-blue-500/30 bg-blue-500/20 px-3 py-1 text-xs text-blue-400"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              </div>
              <div className="block shrink-0 text-right sm:hidden">
                <div className="mb-1 flex items-center gap-2">
                  <Progress
                    value={Math.min(
                      100,
                      Math.max(0, competitor.similarityPercentage ?? 0)
                    )}
                    className="h-2 bg-zinc-700"
                    indicatorClassName="bg-gradient-to-r from-blue-400 to-blue-500"
                  />
                  <Typography
                    variant="verySmall"
                    className="flex flex-nowrap font-semibold text-blue-400"
                  >
                    {competitor.similarityPercentage}%{' '}
                    {strings.competitorFinder.competitors.similarity}
                  </Typography>
                </div>
              </div>
            </div>
            {/* Visit Channel */}
            <Button
              type="button"
              size="sm"
              variant="gradient"
              className="ml-auto mt-4 h-9 px-4 text-sm sm:mt-0"
              icon={<ExternalLink className="size-4" />}
              onClick={() =>
                window.open(
                  competitor.channelUrl,
                  '_blank',
                  'noopener,noreferrer'
                )
              }
            >
              {strings.competitorFinder.competitors.visitChannel}
            </Button>
          </div>

          {/* Sample Video */}
          {/* {competitor.sampleVideo && (
            <div className="mb-3 rounded-xl border border-blue-500/30 bg-zinc-800/50 p-3">
              <Typography
                variant="extraSmall"
                className="mb-1 flex items-center gap-2 font-semibold text-white"
              >
                <Play className="size-4 text-blue-400" />
                Sample Video
              </Typography>
              <Typography variant="verySmall" className="mb-1 text-gray-400">
                {competitor.sampleVideo.title}
              </Typography>
              <Typography
                variant="verySmall"
                className="flex gap-4 text-gray-400"
              >
                <span>👁 {competitor.sampleVideo.views || 0} views</span>
                <span>👍 {competitor.sampleVideo.likes || 0} likes</span>
              </Typography>
            </div>
          )} */}
        </div>
      </div>
    </div>
  )
}

export default CompetitorCard

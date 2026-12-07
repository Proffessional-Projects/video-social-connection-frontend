import AsyncListState from '@/components/core/AsyncListState'
import strings from '@/locales/en.json'

import type { ApiCompetitor } from '../types'

import CompetitorCard from './CompetitorCard'

export type CompetitorsListProps = {
  isLoading: boolean
  competitors?: ApiCompetitor[]
}

const CompetitorsList = ({ isLoading, competitors }: CompetitorsListProps) => {
  const loader = (
    <div className="animate-pulse space-y-4">
      {Array.from({ length: 5 }).map((_, index) => (
        <div
          key={index}
          className="flex items-start gap-4 rounded-xl border border-zinc-800/50 bg-zinc-900/50 p-4"
        >
          <div className="size-16 rounded-full bg-zinc-800" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-48 rounded bg-zinc-800" />
            <div className="h-3 w-32 rounded bg-zinc-800" />
            <div className="h-3 w-full rounded bg-zinc-800" />
          </div>
        </div>
      ))}
    </div>
  )

  return (
    <AsyncListState
      isLoading={isLoading}
      items={competitors}
      loader={loader}
      emptyHeading={strings.competitorFinder.competitors.emptyHeading}
      emptyDescription={strings.competitorFinder.competitors.emptyDescription}
    >
      {(items) => (
        <div className="space-y-4">
          {items.map((competitor) => (
            <CompetitorCard
              key={competitor.channelId}
              competitor={competitor}
            />
          ))}
        </div>
      )}
    </AsyncListState>
  )
}

export default CompetitorsList

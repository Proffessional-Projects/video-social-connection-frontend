import { useEffect } from 'react'
import { Users } from 'lucide-react'

import InsightsBanner from '@/components/core/InsightsBanner'
import SearchBar from '@/components/core/SearchBar'
import Typography from '@/components/core/Typography'
import SectionHeader from '@/components/project_components/SectionHeader'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'
import strings from '@/locales/en.json'
import { POSITION } from '@/module/common/constants/common'
import ChannelAnalysisCard from '@/module/competitorFinder/components/ChannelAnalysisCard'
import CompetitorsList from '@/module/competitorFinder/components/CompetitorsList'
import { useCompetitorFinderAsync } from '@/module/competitorFinder/hooks'
import { useCompetitorFinderStore } from '@/module/competitorFinder/store'

const CompetitorFinderPage = () => {
  const channelUrl = useCompetitorFinderStore((s) => s.channelUrl)
  const setChannelUrl = useCompetitorFinderStore((s) => s.setChannelUrl)
  const submittedUrl = useCompetitorFinderStore((s) => s.submittedUrl)
  const setSubmittedUrl = useCompetitorFinderStore((s) => s.setSubmittedUrl)
  const storedData = useCompetitorFinderStore((s) => s.data)
  const setData = useCompetitorFinderStore((s) => s.setData)

  const {
    mutate: findCompetitors,
    data: mutationData,
    isPending,
    reset,
    progress,
    // progressMessage,
    jobStatus
  } = useCompetitorFinderAsync()

  const data = isPending ? null : (mutationData ?? storedData)
  const showProgressBar = progress !== null

  const getProgressPhase = (): number => {
    if (jobStatus === 'pending') return 1
    if (jobStatus === 'processing') return 2
    if (jobStatus === 'completed') return 3
    return 0
  }
  const progressPhase = getProgressPhase()
  const progressBarValue = { 1: 33, 2: 66, 3: 100 }[progressPhase] ?? 0

  // const getProgressLabel = (): string => {
  //   if (progressPhase === 1)
  //     return strings.competitorFinder.form.progressPending
  //   if (progressPhase === 2)
  //     return strings.competitorFinder.form.progressProcessing
  //   return strings.competitorFinder.form.progressComplete
  // }

  const isAnalyzed = Boolean(submittedUrl)

  const handleFind = () => {
    const trimmed = channelUrl.trim()
    if (!trimmed) return
    setData(null)
    reset()
    setSubmittedUrl(trimmed)
    findCompetitors({ channelUrl: trimmed })
  }

  useEffect(() => {
    if (mutationData && !isPending) {
      setData(mutationData)
      const canonicalUrl = mutationData.targetChannel?.channelUrl
      if (canonicalUrl) {
        setChannelUrl(canonicalUrl)
        setSubmittedUrl(canonicalUrl)
      }
    }
  }, [mutationData, isPending, setData, setChannelUrl, setSubmittedUrl])

  return (
    <section className="relative mx-auto w-full space-y-6">
      <SectionHeader
        title={strings.competitorFinder?.header?.title}
        subtitle={strings.competitorFinder?.header?.subtitle}
        icon={<Users className="size-6 text-blue-400" />}
      />

      <div className="rounded-xl border border-zinc-800/50 bg-zinc-900/50 p-4 backdrop-blur-xl">
        <Typography variant="verySmall" className="mb-3 text-gray-300">
          {strings.competitorFinder?.form?.channelUrlLabel}
        </Typography>

        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <SearchBar
            value={channelUrl}
            setSearchQuery={setChannelUrl}
            disabled={isPending}
            placeholder={strings.competitorFinder?.form?.channelUrlPlaceholder}
            className="flex-1 [&>div]:h-9 2xl:[&>div]:h-12"
          />
          <Button
            type="button"
            variant="gradient"
            icon={<Users className="size-4" />}
            iconPosition={POSITION.LEFT}
            isLoading={isPending}
            onClick={handleFind}
            disabled={!channelUrl.trim() || isPending}
          >
            {strings.competitorFinder?.form?.findButton}
          </Button>
        </div>

        {showProgressBar && (
          <div className="mt-4 space-y-4">
            <div className="flex items-center justify-between gap-4">
              {[
                {
                  phase: 1,
                  label: strings.competitorFinder.form.progressPending
                },
                {
                  phase: 2,
                  label: strings.competitorFinder.form.progressProcessing
                },
                {
                  phase: 3,
                  label: strings.competitorFinder.form.progressCompleted
                }
              ].map(({ phase, label }) => {
                const active = progressPhase >= phase
                return (
                  <div
                    key={phase}
                    className="flex flex-1 flex-col items-center gap-1"
                  >
                    <div
                      className={cn(
                        'flex size-8 items-center justify-center rounded-full text-xs font-medium 2xl:size-9',
                        active
                          ? 'bg-blue-500/20 text-blue-400 ring-2 ring-blue-500/50'
                          : 'bg-zinc-800 text-gray-500'
                      )}
                    >
                      {progressPhase > phase ? '✓' : phase}
                    </div>
                    <Typography
                      variant="extraSmall"
                      className={cn(
                        'text-center',
                        active ? 'text-gray-300' : 'text-gray-500'
                      )}
                    >
                      {label}
                    </Typography>
                  </div>
                )
              })}
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-end">
                <Typography variant="extraSmall" className="text-gray-400">
                  {progressBarValue}%
                </Typography>
              </div>
              <Progress
                value={progressBarValue}
                className="h-2"
                indicatorClassName="bg-blue-500"
              />
            </div>
          </div>
        )}
      </div>

      {isAnalyzed && (
        <>
          <ChannelAnalysisCard
            isLoading={isPending}
            analysis={data?.targetChannel}
            extractedKeywords={data?.extractedKeywords}
          />

          <div className="rounded-lg border border-zinc-800/50 bg-zinc-900/50 p-4 backdrop-blur-xl">
            <Typography
              variant="title"
              className="mb-6 font-semibold text-white"
            >
              {strings.competitorFinder?.competitors?.title}
            </Typography>

            <CompetitorsList
              key={submittedUrl ?? 'none'}
              isLoading={isPending}
              competitors={isPending ? undefined : data?.competitors}
            />
          </div>

          <InsightsBanner
            isLoading={isPending}
            insights={data?.insights}
            title={strings.competitorFinder.insights.title}
            emptyHeading={strings.competitorFinder.insights.emptyHeading}
            emptyDescription={
              strings.competitorFinder.insights.emptyDescription
            }
          />
        </>
      )}
    </section>
  )
}

export default CompetitorFinderPage

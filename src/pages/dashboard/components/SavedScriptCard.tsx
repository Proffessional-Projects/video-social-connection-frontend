import { useState } from 'react'
import toast from 'react-hot-toast'
import {
  BookMarked,
  Calendar,
  ChevronDown,
  ChevronUp,
  Copy
} from 'lucide-react'

import Typography from '@/components/core/Typography'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import strings from '@/locales/en.json'
import { POSITION } from '@/module/common/constants/common'
import { ScriptAnalyzerTab } from '@/module/scriptAnalyzer/constants'
import type { SavedScript } from '@/module/scriptAnalyzer/types'

const { scriptAnalyzer } = strings

interface SavedScriptCardProps {
  script: SavedScript
}

const SavedScriptCard = ({ script }: SavedScriptCardProps) => {
  const [showAnalysisDetails, setShowAnalysisDetails] = useState(false)

  const isRewritten = script.type === ScriptAnalyzerTab.REWRITER

  const handleCopy = () => {
    navigator.clipboard.writeText(script.content)
    toast.success(scriptAnalyzer.savedScriptCard.copySuccess)
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  // Color scheme based on script type
  const shadowColor = isRewritten
    ? 'hover:shadow-orange-500/10'
    : 'hover:shadow-blue-500/10'
  const gradientFrom = isRewritten ? 'from-orange-500/0' : 'from-blue-500/0'
  const gradientTo = isRewritten ? 'to-orange-500/0' : 'to-purple-500/0'
  const iconColor = isRewritten ? 'text-orange-400' : 'text-blue-400'
  const badgeBorder = isRewritten
    ? 'border-orange-400/30'
    : 'border-blue-500/30'
  const badgeBg = isRewritten ? 'bg-orange-500/10' : 'bg-blue-500/20'
  const badgeText = isRewritten ? 'text-orange-300' : 'text-blue-300'

  return (
    <div
      className={cn(
        'group relative overflow-hidden rounded-xl border border-zinc-800/50 bg-gradient-to-br from-zinc-900/50 to-zinc-800/25 p-4 backdrop-blur-xl transition-all duration-300 hover:border-zinc-700/50 hover:shadow-lg',
        shadowColor
      )}
    >
      {/* Background gradient effect on hover */}
      <div
        className={cn(
          'absolute inset-0 bg-gradient-to-br opacity-0 transition-opacity duration-300 group-hover:opacity-5',
          gradientFrom,
          gradientTo
        )}
      />

      <div className="relative z-10 space-y-3">
        {/* Header section */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1">
            <div className="mb-1.5 flex items-center gap-1.5">
              <BookMarked className={cn('size-3.5', iconColor)} />
              <span
                className={cn(
                  'inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium 2xl:text-xs',
                  badgeBorder,
                  badgeBg,
                  badgeText
                )}
              >
                {script.type === ScriptAnalyzerTab.ANALYZER
                  ? scriptAnalyzer.savedScriptCard.typeAnalyzed
                  : scriptAnalyzer.savedScriptCard.typeRewritten}
              </span>
            </div>
            <Typography
              variant="extraSmall"
              className="font-semibold text-white 2xl:text-sm"
            >
              {script.title}
            </Typography>
          </div>
          <Button
            onClick={handleCopy}
            size="icon"
            variant="ghost"
            className="size-8 text-zinc-400 hover:bg-blue-500/10 hover:text-blue-400"
          >
            <Copy className="size-3.5" />
          </Button>
        </div>

        {/* Script content preview */}
        <div className="rounded-lg border border-zinc-700/30 bg-zinc-800/30 p-3">
          <Typography
            variant="verySmall"
            className="leading-relaxed text-zinc-300 2xl:text-xs"
          >
            {script.content}
          </Typography>
        </div>

        {/* Metadata section */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5">
          <div className="flex items-center gap-4 text-[10px] text-zinc-400 2xl:text-xs">
            {/* Date */}
            <div className="flex items-center gap-1.5">
              <Calendar className="size-3 text-zinc-500" />
              <span>{formatDate(script.createdAt)}</span>
            </div>

            {/* Reference Channel (for rewritten scripts) */}
            {script.referenceChannel &&
              script.type === ScriptAnalyzerTab.REWRITER && (
                <div className="flex items-center gap-1.5">
                  <Typography variant="verySmall" className="text-zinc-500">
                    {scriptAnalyzer.savedScriptCard.reference}
                  </Typography>
                  <Button
                    variant="link"
                    className="h-auto p-0 text-xs text-blue-400 hover:text-blue-300 2xl:text-sm"
                    onClick={() => {
                      if (script.referenceChannelUrl) {
                        window.open(script.referenceChannelUrl, '_blank')
                      }
                    }}
                  >
                    {script.referenceChannel}
                  </Button>
                </div>
              )}
          </div>
        </div>

        {/* Stats section (for analyzed scripts) */}
        {script.type === ScriptAnalyzerTab.ANALYZER &&
          script.engagement_score !== undefined && (
            <div className="grid grid-cols-2 gap-2 border-t border-zinc-700/30 pt-2">
              <div className="space-y-0.5">
                <Typography variant="verySmall" className="text-zinc-500">
                  {scriptAnalyzer.savedScriptCard.engagementScore}
                </Typography>
                <Typography
                  variant="verySmall"
                  className="font-semibold text-blue-400 2xl:text-xs"
                >
                  {script.engagement_score}/10
                </Typography>
              </div>
              <div className="space-y-0.5">
                <Typography variant="verySmall" className="text-zinc-500">
                  {scriptAnalyzer.savedScriptCard.tone}
                </Typography>
                <Typography
                  variant="verySmall"
                  className="font-semibold capitalize text-purple-400 2xl:text-xs"
                >
                  {script.tone || scriptAnalyzer.savedScriptCard.notAvailable}
                </Typography>
              </div>
            </div>
          )}

        {/* Analysis highlights for analyzed scripts */}
        {script.type === ScriptAnalyzerTab.ANALYZER && showAnalysisDetails && (
          <div className="space-y-3 border-t border-zinc-700/30 pt-3">
            {/* Key Strengths */}
            {script.strengths && script.strengths.length > 0 && (
              <div className="space-y-1.5">
                <Typography
                  variant="verySmall"
                  className="font-semibold uppercase tracking-wider text-zinc-400"
                >
                  {scriptAnalyzer.savedScriptCard.keyStrengths}
                </Typography>
                <div className="flex flex-wrap gap-1.5">
                  {script.strengths.map((strength, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center rounded border border-green-500/30 bg-green-500/20 px-1.5 py-0.5 text-[10px] text-green-300 2xl:text-xs"
                    >
                      {strength}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Retention Issues */}
            {script.retentionIssues && script.retentionIssues.length > 0 && (
              <div className="space-y-1.5">
                <Typography
                  variant="verySmall"
                  className="font-semibold uppercase tracking-wider text-zinc-400"
                >
                  {scriptAnalyzer.savedScriptCard.retentionIssues}
                </Typography>
                <div className="flex flex-wrap gap-1.5">
                  {script.retentionIssues.map((issue, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center rounded border border-orange-500/30 bg-orange-500/20 px-1.5 py-0.5 text-[10px] text-orange-300 2xl:text-xs"
                    >
                      {issue}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Improvement Suggestions */}
            {script.improvementSuggestions &&
              script.improvementSuggestions.length > 0 && (
                <div className="space-y-2">
                  <Typography
                    variant="verySmall"
                    className="font-semibold uppercase tracking-wider text-zinc-400"
                  >
                    {scriptAnalyzer.savedScriptCard.improvementSuggestions}
                  </Typography>
                  <div className="flex flex-wrap gap-2">
                    {script.improvementSuggestions.map((suggestion, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center rounded border border-blue-500/30 bg-blue-500/20 px-2 py-1 text-xs text-blue-300"
                      >
                        {suggestion}
                      </span>
                    ))}
                  </div>
                </div>
              )}
          </div>
        )}
      </div>
      {/* View Analysis Details Button */}
      {script.type === ScriptAnalyzerTab.ANALYZER && (
        <div className="mt-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowAnalysisDetails(!showAnalysisDetails)}
            icon={
              showAnalysisDetails ? (
                <ChevronUp className="size-3.5" />
              ) : (
                <ChevronDown className="size-3.5" />
              )
            }
            iconPosition={POSITION.RIGHT}
            className="w-full border-zinc-700/50 bg-zinc-800/30 text-xs text-zinc-300 hover:bg-zinc-700/50 2xl:text-sm"
          >
            {showAnalysisDetails ? 'Hide' : 'View'} Analysis Details
          </Button>
        </div>
      )}
    </div>
  )
}

export default SavedScriptCard

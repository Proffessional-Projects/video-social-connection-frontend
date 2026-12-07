import { Copy, FileText, RefreshCw, Wand2 } from 'lucide-react'

import InsightsBanner from '@/components/core/InsightsBanner'
import Typography from '@/components/core/Typography'
import { InputField } from '@/components/fields/InputField'
import SectionHeader from '@/components/project_components/SectionHeader'
import { Button } from '@/components/ui/button'
import strings from '@/locales/en.json'
import { POSITION } from '@/module/common/constants/common'
import {
  MAX_FEEDBACK_LENGTH,
  MAX_SCRIPT_LENGTH,
  REWRITER_HOW_IT_WORKS_STEPS,
  REWRITER_PRO_TIPS
} from '@/module/scriptAnalyzer/constants'
import type { ScriptRewriterResponse } from '@/module/scriptAnalyzer/types'

export type ScriptRewriterTabProps = {
  script: string
  onScriptChange: (value: string) => void
  referenceChannel: string
  onReferenceChannelChange: (value: string) => void
  feedback: string
  onFeedbackChange: (value: string) => void
  regenerateFeedback: string
  onRegenerateFeedbackChange: (value: string) => void
  onRewrite: () => void
  onRegenerate: () => void
  onCopy: () => void
  onSave: () => void
  isLoading: boolean
  isSaving?: boolean
  rewriterData?: ScriptRewriterResponse
}

const ScriptRewriterTab = ({
  script,
  onScriptChange,
  referenceChannel,
  onReferenceChannelChange,
  feedback,
  onFeedbackChange,
  regenerateFeedback,
  onRegenerateFeedbackChange,
  onRewrite,
  onRegenerate,
  onCopy,
  onSave,
  isSaving = false,
  isLoading,
  rewriterData
}: ScriptRewriterTabProps) => {
  const handleScriptChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { value } = e.target
    onScriptChange(value.slice(0, MAX_SCRIPT_LENGTH))
  }

  const handleFeedbackChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { value } = e.target
    onFeedbackChange(value.slice(0, MAX_FEEDBACK_LENGTH))
  }

  const handleRegenerateFeedbackChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { value } = e.target
    onRegenerateFeedbackChange(value.slice(0, MAX_FEEDBACK_LENGTH))
  }
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Original Script */}
        <div className="rounded-xl border border-zinc-800/50 bg-zinc-900/50 p-4 backdrop-blur-xl">
          <SectionHeader
            title={strings.scriptAnalyzer.rewriter.originalScript}
            subtitle={`${script.length}/${MAX_SCRIPT_LENGTH} ${strings.scriptAnalyzer.analyzer.characters}`}
            titleClassName="text-base 2xl:text-lg"
            className="mb-4"
          />
          <InputField
            name="rewriterScript"
            multiline
            value={script}
            onChange={handleScriptChange}
            placeholder={
              strings.scriptAnalyzer.rewriter.originalScriptPlaceholder
            }
            inputClassName="mb-4 h-96 min-h-96 2xl:h-96 2xl:min-h-96 focus:border-orange-400 focus:ring-orange-400/20"
          />
          <Typography variant="verySmall" className="text-gray-400">
            {script.length}/{MAX_SCRIPT_LENGTH}{' '}
            {strings.scriptAnalyzer.analyzer.characters}
          </Typography>
        </div>

        {/* Reference Channel */}
        <div className="rounded-xl border border-zinc-800/50 bg-zinc-900/50 p-4 backdrop-blur-xl">
          <Typography
            variant="subtitle"
            className="mb-4 font-semibold text-white"
          >
            {strings.scriptAnalyzer.rewriter.referenceChannel}
          </Typography>
          <InputField
            name="referenceChannel"
            label={strings.scriptAnalyzer.rewriter.referenceChannelLabel}
            value={referenceChannel}
            onChange={(e) => onReferenceChannelChange(e.target.value)}
            placeholder={
              strings.scriptAnalyzer.rewriter.referenceChannelPlaceholder
            }
            inputClassName="mb-4 focus:border-orange-400 focus:ring-orange-400/20"
          />

          <InputField
            name="feedback"
            label={strings.scriptAnalyzer.rewriter.customInstructions}
            value={feedback}
            onChange={handleFeedbackChange}
            placeholder={strings.scriptAnalyzer.rewriter.feedbackPlaceholder}
            multiline
            inputClassName="mb-2 h-16 min-h-16 focus:border-orange-400 focus:ring-orange-400/20"
          />
          <div className="mb-4 flex items-center justify-between">
            <Typography variant="verySmall" className="text-gray-400">
              {strings.scriptAnalyzer.rewriter.feedbackCharacterLimit
                .replace('{{current}}', feedback.length.toString())
                .replace('{{max}}', MAX_FEEDBACK_LENGTH.toString())}
            </Typography>
            {feedback.length >= MAX_FEEDBACK_LENGTH && (
              <Typography variant="verySmall" className="text-red-400">
                {strings.scriptAnalyzer.rewriter.feedbackMaxLength}
              </Typography>
            )}
          </div>

          <InsightsBanner
            insights={REWRITER_HOW_IT_WORKS_STEPS}
            title={strings.scriptAnalyzer.rewriter.howItWorks}
            variant="orange"
            itemRenderType="number"
            titleVariant="subtitle"
            showEmptyState={false}
            className="mb-4 p-3"
            listClassName="space-y-2"
            itemClassName="flex items-start gap-2"
          />

          <Button
            type="button"
            variant="gradient"
            icon={<Wand2 className="size-4" />}
            iconPosition={POSITION.LEFT}
            isLoading={isLoading}
            onClick={onRewrite}
            disabled={!script.trim() || !referenceChannel.trim() || isLoading}
            className="w-full bg-gradient-to-r from-orange-500/80 to-orange-600/80"
          >
            {strings.scriptAnalyzer.rewriter.rewriteButton}
          </Button>
        </div>
      </div>

      {/* Rewritten Output */}
      {rewriterData && (
        <div className="rounded-lg border border-zinc-800/50 bg-zinc-900/50 p-4 backdrop-blur-xl transition-all duration-300 hover:border-orange-500/30 hover:bg-zinc-900/70 hover:shadow-xl hover:shadow-orange-500/20">
          <div className="mb-4 flex items-center justify-between">
            <Typography variant="subtitle" className="font-semibold text-white">
              {strings.scriptAnalyzer.rewriter.rewrittenScript}
            </Typography>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                icon={<Copy className="size-4" />}
                onClick={onCopy}
                className="border-zinc-700 bg-zinc-800/50 text-gray-300 hover:bg-zinc-700/50"
              >
                {strings.scriptAnalyzer.rewriter.copy}
              </Button>
              <Button
                type="button"
                variant="outline"
                icon={<FileText className="size-4" />}
                onClick={onSave}
                isLoading={isSaving}
                className="border-green-500/30 bg-green-500/20 text-green-400 hover:bg-green-500/30"
              >
                {strings.scriptAnalyzer.rewriter.save}
              </Button>
            </div>
          </div>

          <div className="mb-4 rounded-xl border border-zinc-700 bg-zinc-800/50 p-4">
            <pre className="whitespace-pre-wrap text-xs text-gray-300 2xl:text-sm">
              {rewriterData.rewrittenScript}
            </pre>
          </div>

          <Typography variant="verySmall" className="text-gray-400">
            {rewriterData.rewrittenScript.length}{' '}
            {strings.scriptAnalyzer.analyzer.characters}
          </Typography>

          {/* Regenerate Feedback Field */}
          <div className="mt-4">
            <InputField
              name="regenerateFeedback"
              label={strings.scriptAnalyzer.rewriter.feedbackLabel}
              value={regenerateFeedback}
              onChange={handleRegenerateFeedbackChange}
              placeholder={strings.scriptAnalyzer.rewriter.feedbackPlaceholder}
              multiline
              inputClassName="mb-2 h-16 min-h-16 focus:border-orange-400 focus:ring-orange-400/20"
            />
            <div className="mb-4 flex items-center justify-between">
              <Typography variant="verySmall" className="text-gray-400">
                {strings.scriptAnalyzer.rewriter.feedbackCharacterLimit
                  .replace('{{current}}', regenerateFeedback.length.toString())
                  .replace('{{max}}', MAX_FEEDBACK_LENGTH.toString())}
              </Typography>
              {regenerateFeedback.length >= MAX_FEEDBACK_LENGTH && (
                <Typography variant="verySmall" className="text-red-400">
                  {strings.scriptAnalyzer.rewriter.feedbackMaxLength}
                </Typography>
              )}
            </div>
          </div>
          <Button
            type="button"
            variant="gradient"
            icon={<RefreshCw className="size-4" />}
            onClick={onRegenerate}
            isLoading={isLoading}
            disabled={isLoading}
            className="bg-gradient-to-r from-orange-500/80 to-orange-600/80 hover:shadow-orange-500/30"
          >
            {strings.scriptAnalyzer.rewriter.regenerate}
          </Button>

          {/* Style Analysis */}
          <div className="mt-6 rounded-xl border border-orange-500/30 bg-orange-500/10 p-4 backdrop-blur-xl">
            <Typography
              variant="title"
              className="mb-4 font-semibold text-white"
            >
              {strings.scriptAnalyzer.rewriter.styleChangesApplied}
            </Typography>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <InsightsBanner
                  insights={rewriterData.styleChanges.tone}
                  title={strings.scriptAnalyzer.rewriter.toneAdjustments}
                  titleVariant="subtitle"
                  titleClassName="text-gray-300"
                  variant="orange"
                  itemRenderType="dot"
                  showEmptyState={false}
                  className="border-0 bg-transparent p-0 backdrop-blur-none"
                  listClassName="space-y-1"
                  itemClassName="flex gap-2"
                />
              </div>
              <div>
                <InsightsBanner
                  insights={rewriterData.styleChanges.structure}
                  title={strings.scriptAnalyzer.rewriter.structureChanges}
                  titleVariant="subtitle"
                  titleClassName="text-gray-300"
                  variant="orange"
                  itemRenderType="dot"
                  showEmptyState={false}
                  className="border-0 bg-transparent p-0 backdrop-blur-none"
                  listClassName="space-y-1"
                  itemClassName="flex gap-2"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tips */}
      {!rewriterData && (
        <InsightsBanner
          insights={REWRITER_PRO_TIPS}
          title={strings.scriptAnalyzer.rewriter.proTips}
          titleVariant="title"
          variant="orange"
          itemRenderType="custom"
          layout="grid"
          gridCols="2"
          showEmptyState={false}
          itemClassName="flex items-start gap-3"
        />
      )}
    </div>
  )
}

export default ScriptRewriterTab

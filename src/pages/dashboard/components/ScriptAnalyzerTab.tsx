import { CheckCircle2, FileText, Sparkles } from 'lucide-react'

import InsightsBanner from '@/components/core/InsightsBanner'
import Typography from '@/components/core/Typography'
import { InputField } from '@/components/fields/InputField'
import SectionHeader from '@/components/project_components/SectionHeader'
import { Button } from '@/components/ui/button'
import strings from '@/locales/en.json'
import { POSITION } from '@/module/common/constants/common'
import {
  MAX_SCRIPT_LENGTH,
  SCRIPT_WRITING_TIPS
} from '@/module/scriptAnalyzer/constants'
import type { ScriptAnalyzerResponse } from '@/module/scriptAnalyzer/types'

export type ScriptAnalyzerTabProps = {
  script: string
  onScriptChange: (value: string) => void
  onAnalyze: () => void
  onSave: () => void
  isLoading: boolean
  isSaving?: boolean
  analyzerData?: ScriptAnalyzerResponse
}

const ScriptAnalyzerTab = ({
  script,
  onScriptChange,
  onAnalyze,
  onSave,
  isLoading,
  isSaving = false,
  analyzerData
}: ScriptAnalyzerTabProps) => {
  const handleScriptChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { value } = e.target
    onScriptChange(value.slice(0, MAX_SCRIPT_LENGTH))
  }

  const getScoreColor = (score: number) => {
    if (score >= 8) return 'text-green-400'
    if (score >= 6) return 'text-yellow-400'
    return 'text-red-400'
  }

  return (
    <div className="space-y-6">
      {/* Top Section */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Script Input */}
        <div className="rounded-lg border border-zinc-800/50 bg-zinc-900/50 p-4 backdrop-blur-xl">
          <SectionHeader
            title={strings.scriptAnalyzer.analyzer.scriptLabel}
            subtitle={`${script.length}/${MAX_SCRIPT_LENGTH} ${strings.scriptAnalyzer.analyzer.characters}`}
            titleClassName="text-base 2xl:text-lg"
            className="mb-4"
          />

          <InputField
            name="analyzerScript"
            multiline
            value={script}
            onChange={handleScriptChange}
            placeholder={strings.scriptAnalyzer.analyzer.scriptPlaceholder}
            inputClassName="mb-4 h-64 min-h-64 2xl:h-96 2xl:min-h-96"
            labelClassName="hidden"
          />

          <div className="flex gap-3">
            <Button
              type="button"
              variant="gradient"
              icon={<Sparkles className="size-4" />}
              iconPosition={POSITION.LEFT}
              isLoading={isLoading}
              onClick={onAnalyze}
              disabled={!script.trim() || isLoading}
              className="flex-1"
            >
              {strings.scriptAnalyzer.analyzer.analyzeButton}
            </Button>

            {analyzerData && (
              <Button
                type="button"
                variant="outline"
                icon={<FileText className="size-4" />}
                onClick={onSave}
                isLoading={isSaving}
                disabled={isSaving}
                className="border-green-500/30 bg-green-500/20 text-green-400 hover:bg-green-500/30"
              >
                {strings.scriptAnalyzer.analyzer.saveButton}
              </Button>
            )}
          </div>
        </div>

        {/* Tips */}
        <InsightsBanner
          insights={SCRIPT_WRITING_TIPS}
          title={strings.scriptAnalyzer.tips.title}
          titleVariant="subtitle"
          variant="blue"
          itemRenderType="icon"
          icon={
            <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-green-400" />
          }
          showEmptyState={false}
          listClassName="space-y-3"
          itemClassName="flex items-start gap-2"
        />
      </div>

      {/* Analysis Results */}
      {analyzerData && (
        <>
          {/* Analysis Cards (ONLY Hook & Tone) */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {/* Hook Quality */}
            <div className="rounded-xl border border-zinc-800/50 bg-zinc-900/50 p-6 backdrop-blur-xl">
              <div className="mb-3 flex items-center justify-between">
                <Typography variant="extraSmall" className="text-gray-300">
                  Hook Quality
                </Typography>
                <Sparkles className="size-5 text-blue-400" />
              </div>
              <Typography
                variant="title"
                className={`text-3xl ${getScoreColor(
                  analyzerData.hook_analysis?.score ?? 0
                )}`}
              >
                {analyzerData.hook_analysis?.score}/10
              </Typography>
              <Typography variant="extraSmall" className="mt-2 text-gray-400">
                Measures how compelling the opening is
              </Typography>
            </div>

            <div className="rounded-xl border border-zinc-800/50 bg-zinc-900/50 p-6 backdrop-blur-xl">
              <div className="mb-3 flex items-center justify-between">
                <Typography variant="extraSmall" className="text-gray-300">
                  Engagement Score
                </Typography>
                <Sparkles className="size-5 text-blue-400" />
              </div>
              <Typography
                variant="title"
                className={`text-3xl ${getScoreColor(
                  analyzerData.hook_analysis?.score ?? 0
                )}`}
              >
                {analyzerData.engagement_score}/10
              </Typography>
              <Typography variant="extraSmall" className="mt-2 text-gray-400">
                Measures how engaging the script is
              </Typography>
            </div>

            {/* Tone */}
            <div className="rounded-xl border border-zinc-800/50 bg-zinc-900/50 p-6 backdrop-blur-xl">
              <div className="mb-3 flex items-center justify-between">
                <Typography variant="extraSmall" className="text-gray-300">
                  Tone
                </Typography>
                <CheckCircle2 className="size-5 text-green-400" />
              </div>
              <Typography variant="title" className="text-3xl text-green-400">
                {analyzerData.tone}
              </Typography>
              <Typography variant="extraSmall" className="mt-2 text-gray-400">
                Overall emotional style of the script
              </Typography>
            </div>
          </div>

          {/* Structure Breakdown */}
          <div className="rounded-xl border border-zinc-800/50 bg-zinc-900/50 p-6 backdrop-blur-xl">
            <Typography
              variant="title"
              className="mb-4 flex items-center gap-2 font-semibold text-white"
            >
              <FileText className="size-6 text-yellow-400" />
              Structure Breakdown
            </Typography>

            <ul className="space-y-3">
              {Object.entries(analyzerData.structure_breakdown || []).map(
                ([key, value]) => (
                  <li
                    key={key}
                    className="rounded-xl border border-yellow-500/30 bg-yellow-500/10 p-3"
                  >
                    <Typography variant="extraSmall" className="text-gray-300">
                      <strong className="capitalize">{key}:</strong> {value}
                    </Typography>
                  </li>
                )
              )}
            </ul>
          </div>

          {/* Hook Analysis */}
          <div className="rounded-xl border border-zinc-800/50 bg-zinc-900/50 p-6 backdrop-blur-xl">
            <Typography
              variant="title"
              className="mb-4 flex items-center gap-2 font-semibold text-white"
            >
              <Sparkles className="size-6 text-blue-400" />
              Hook Analysis
            </Typography>

            <ul className="space-y-3">
              <li className="rounded-xl border border-blue-500/30 bg-blue-500/10 p-3">
                <Typography variant="extraSmall" className="text-gray-300">
                  {analyzerData.hook_analysis?.analysis}
                </Typography>
              </li>
              <li className="rounded-xl border border-blue-500/30 bg-blue-500/10 p-3">
                <Typography variant="extraSmall" className="text-gray-300">
                  <strong>Improvement:</strong>{' '}
                  {analyzerData.hook_analysis?.improvement}
                </Typography>
              </li>
            </ul>
          </div>

          {/* CTA Analysis */}
          <div className="rounded-xl border border-zinc-800/50 bg-zinc-900/50 p-6 backdrop-blur-xl">
            <Typography
              variant="title"
              className="mb-4 flex items-center gap-2 font-semibold text-white"
            >
              <FileText className="size-6 text-green-400" />
              Call To Action Analysis
            </Typography>

            <Typography variant="extraSmall" className="text-gray-300">
              {analyzerData.cta_analysis}
            </Typography>
          </div>

          {/* Strengths & Retention */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Strengths */}
            <div className="rounded-xl border border-zinc-800/50 bg-zinc-900/50 p-6 backdrop-blur-xl">
              <Typography
                variant="title"
                className="mb-4 flex items-center gap-2 font-semibold text-white"
              >
                <CheckCircle2 className="size-6 text-green-400" />
                Strengths
              </Typography>

              <ul className="space-y-3">
                {analyzerData.strengths?.map((strength, index) => (
                  <li
                    key={index}
                    className="rounded-xl border border-green-500/30 bg-green-500/10 p-3"
                  >
                    <Typography variant="extraSmall" className="text-gray-300">
                      {strength}
                    </Typography>
                  </li>
                ))}
              </ul>
            </div>

            {/* Retention Issues */}
            <div className="rounded-xl border border-zinc-800/50 bg-zinc-900/50 p-6 backdrop-blur-xl">
              <Typography
                variant="title"
                className="mb-4 flex items-center gap-2 font-semibold text-white"
              >
                <FileText className="size-6 text-yellow-400" />
                Retention Issues
              </Typography>

              <ul className="space-y-3">
                {analyzerData.retention_issues?.map((issue, index) => (
                  <li
                    key={index}
                    className="rounded-xl border border-yellow-500/30 bg-yellow-500/10 p-3"
                  >
                    <Typography variant="extraSmall" className="text-gray-300">
                      {issue}
                    </Typography>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Improvement Suggestions */}
          <div className="rounded-xl border border-zinc-800/50 bg-zinc-900/50 p-6 backdrop-blur-xl">
            <Typography
              variant="title"
              className="mb-4 flex items-center gap-2 font-semibold text-white"
            >
              <Sparkles className="size-6 text-blue-400" />
              Improvement Suggestions
            </Typography>

            <ul className="space-y-3">
              {analyzerData.improvement_suggestions?.map(
                (suggestion, index) => (
                  <li
                    key={index}
                    className="rounded-xl border border-blue-500/30 bg-blue-500/10 p-3"
                  >
                    <Typography variant="extraSmall" className="text-gray-300">
                      {suggestion}
                    </Typography>
                  </li>
                )
              )}
            </ul>
          </div>
        </>
      )}
    </div>
  )
}

export default ScriptAnalyzerTab

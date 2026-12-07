import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Library, Sparkles } from 'lucide-react'

import SectionHeader from '@/components/project_components/SectionHeader'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import strings from '@/locales/en.json'
import { useLoader } from '@/module/loader/LoaderContext.tsx'
import {
  SCRIPT_ANALYZER_DEFAULT_SCRIPT,
  SCRIPT_ANALYZER_TABS,
  SCRIPT_REWRITER_DEFAULT_CHANNEL,
  SCRIPT_REWRITER_DEFAULT_SCRIPT,
  ScriptAnalyzerTab
} from '@/module/scriptAnalyzer/constants'
import {
  useSaveRewrittenScript,
  useSaveScript,
  useScriptAnalyzer,
  useScriptRewriter
} from '@/module/scriptAnalyzer/hooks'
import { ROUTES } from '@/routes'

import ScriptAnalyzerTabComponent from './components/ScriptAnalyzerTab'
import ScriptRewriterTabComponent from './components/ScriptRewriterTab'

const ScriptAnalyzerRewriterPage = () => {
  const { showLoader, hideLoader } = useLoader()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const initialTabParam = searchParams.get(
    'initialTab'
  ) as ScriptAnalyzerTab | null
  const [activeTab, setActiveTab] = useState<ScriptAnalyzerTab>(
    initialTabParam === ScriptAnalyzerTab.REWRITER
      ? ScriptAnalyzerTab.REWRITER
      : ScriptAnalyzerTab.ANALYZER
  )
  const [analyzerScript, setAnalyzerScript] = useState(
    SCRIPT_ANALYZER_DEFAULT_SCRIPT
  )
  const [rewriterScript, setRewriterScript] = useState(
    SCRIPT_REWRITER_DEFAULT_SCRIPT
  )
  const [referenceChannelUrl, setReferenceChannelUrl] = useState(
    SCRIPT_REWRITER_DEFAULT_CHANNEL
  )
  const [feedback, setFeedback] = useState('')
  const [regenerateFeedback, setRegenerateFeedback] = useState('')

  const {
    mutate: analyzeScript,
    isPending: isAnalyzing,
    data: analyzerData
  } = useScriptAnalyzer()
  const {
    mutate: rewriteScript,
    isPending: isRewriting,
    data: rewriterData
  } = useScriptRewriter()
  const { mutate: saveAnalyzedScript, isPending: isSavingAnalyzer } =
    useSaveScript()
  const { mutate: saveRewrittenScriptMutate, isPending: isSavingRewriter } =
    useSaveRewrittenScript()

  const handleAnalyze = () => {
    if (!analyzerScript.trim()) return
    analyzeScript({ script: analyzerScript, saveToLibrary: false })
  }

  const handleRewrite = () => {
    if (!rewriterScript.trim() || !referenceChannelUrl.trim()) return
    // This automatically calls: start -> get -> approve-style
    rewriteScript({
      script: rewriterScript,
      referenceChannelUrl: referenceChannelUrl
    })
  }

  const handleRegenerate = () => {
    if (!rewriterScript.trim() || !referenceChannelUrl.trim()) return
    // Same flow as rewrite: start -> get -> approve-style
    // Uses regenerateFeedback as custom_instructions if provided
    rewriteScript({
      script: rewriterScript,
      referenceChannelUrl: referenceChannelUrl,
      custom_instructions: regenerateFeedback.trim() || undefined
    })
  }

  const handleCopyRewritten = () => {
    if (isRewriting || !rewriterData?.rewrittenScript) return
    navigator.clipboard.writeText(rewriterData.rewrittenScript)
    toast.success(strings.scriptAnalyzer.rewriter.copiedToClipboard)
  }

  const handleSaveAnalyzer = () => {
    if (!analyzerData || isSavingAnalyzer) return

    const saveData = {
      title: `Script Analysis - ${new Date().toLocaleDateString()}`,
      content: analyzerScript,
      summary: analyzerData.summary,
      engagementScore: analyzerData.engagement_score,
      audienceTargeting: analyzerData.audience_targeting,
      hookAnalysis: analyzerData.hook_analysis,
      structureBreakdown: analyzerData.structure_breakdown,
      ctaAnalysis: analyzerData.cta_analysis,
      tone: analyzerData.tone,
      strengths: analyzerData.strengths,
      retentionIssues: analyzerData.retention_issues,
      improvementSuggestions: analyzerData.improvement_suggestions
    }

    saveAnalyzedScript(saveData)
  }

  const handleSaveRewriter = () => {
    if (!rewriterData || isSavingRewriter) return

    // Only save if we have a rewritten script
    if (!rewriterData.rewrittenScript) {
      toast.error('No rewritten script available to save')
      return
    }

    const saveData = {
      title: `Rewrite - ${rewriterData.referenceChannel || 'Unknown Channel'}`,
      originalScript: rewriterScript,
      rewrittenScript: rewriterData.rewrittenScript,
      referenceChannel: rewriterData.referenceChannel,
      referenceChannelUrl: rewriterData.referenceChannelUrl,
      styleChanges: rewriterData.styleChanges
    }

    saveRewrittenScriptMutate(saveData)
  }

  useEffect(() => {
    if (initialTabParam === ScriptAnalyzerTab.REWRITER) {
      setActiveTab(ScriptAnalyzerTab.REWRITER)
    }
  }, [initialTabParam])

  // Show/hide loader for script analysis
  useEffect(() => {
    if (isAnalyzing) {
      showLoader({
        message: 'Analyzing your script',
        variant: 'ring'
      })
    } else {
      hideLoader()
    }
  }, [isAnalyzing, showLoader, hideLoader])

  // Show/hide loader for script rewriting (can take time)
  useEffect(() => {
    if (isRewriting) {
      showLoader({
        message:
          'Starting rewrite session, analyzing style, and generating rewritten script...',
        variant: 'bouncy'
      })
    } else {
      hideLoader()
    }
  }, [isRewriting, showLoader, hideLoader])

  return (
    <section className="relative z-10 mx-auto w-full space-y-6">
      <div className="flex items-center justify-between">
        <SectionHeader
          title={strings.scriptAnalyzer.header.title}
          subtitle={strings.scriptAnalyzer.header.subtitle}
          icon={<Sparkles className="size-8 text-blue-400" />}
        />
        <Button
          onClick={() => navigate(ROUTES.SCRIPT_ANALYZER_SAVED_SCRIPTS)}
          variant="outline"
          className="flex items-center gap-2"
          icon={<Library className="size-4" />}
        >
          View Saved Scripts
        </Button>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={(value) => setActiveTab(value as ScriptAnalyzerTab)}
      >
        <TabsList className="h-9 rounded-lg border border-zinc-800/50 bg-zinc-900/50 p-1">
          {SCRIPT_ANALYZER_TABS.map((tab) => (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              className={tab.className}
            >
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {/* Analyzer Tab */}
        <TabsContent value={ScriptAnalyzerTab.ANALYZER}>
          <ScriptAnalyzerTabComponent
            script={analyzerScript}
            onScriptChange={setAnalyzerScript}
            onAnalyze={handleAnalyze}
            onSave={handleSaveAnalyzer}
            isLoading={isAnalyzing}
            isSaving={isSavingAnalyzer}
            analyzerData={analyzerData}
          />
        </TabsContent>

        {/* Rewriter Tab */}
        <TabsContent value={ScriptAnalyzerTab.REWRITER}>
          <ScriptRewriterTabComponent
            script={rewriterScript}
            onScriptChange={setRewriterScript}
            referenceChannel={referenceChannelUrl}
            onReferenceChannelChange={setReferenceChannelUrl}
            feedback={feedback}
            onFeedbackChange={setFeedback}
            regenerateFeedback={regenerateFeedback}
            onRegenerateFeedbackChange={setRegenerateFeedback}
            onRewrite={handleRewrite}
            onRegenerate={handleRegenerate}
            onCopy={handleCopyRewritten}
            onSave={handleSaveRewriter}
            isLoading={isRewriting}
            isSaving={isSavingRewriter}
            rewriterData={rewriterData}
          />
        </TabsContent>
      </Tabs>
    </section>
  )
}

export default ScriptAnalyzerRewriterPage

import { type LucideIcon } from 'lucide-react'

import strings from '@/locales/en.json'

import type { SavedScript, ScriptRewriterResponse } from './types'

export enum ScriptAnalyzerTab {
  ANALYZER = 'analyzed',
  REWRITER = 'rewritten'
}

export const SCRIPT_SAVED_TABS = [
  {
    value: 'all',
    label: strings.scriptSaved.tabs.all,
    className:
      'rounded-lg border border-transparent bg-transparent px-3 text-xs text-gray-400 transition-all 2xl:text-sm data-[state=active]:border-zinc-500/30 data-[state=active]:bg-zinc-700/50 data-[state=active]:text-white'
  },
  {
    value: ScriptAnalyzerTab.ANALYZER,
    label: strings.scriptSaved.tabs.analyzer,
    className:
      'rounded-lg border border-transparent bg-transparent px-3 text-xs text-gray-400 transition-all 2xl:text-sm data-[state=active]:border-blue-500/30 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500/80 data-[state=active]:to-blue-600/80 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/20'
  },
  {
    value: ScriptAnalyzerTab.REWRITER,
    label: strings.scriptSaved.tabs.rewriter,
    className:
      'rounded-lg border border-transparent bg-transparent px-3 text-xs text-gray-400 transition-all 2xl:text-sm data-[state=active]:border-orange-500/30 data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500/80 data-[state=active]:to-orange-600/80 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-orange-500/20'
  }
]

export const SCRIPT_ANALYZER_DEFAULT_SCRIPT = ''

export const SCRIPT_REWRITER_DEFAULT_SCRIPT = ''
export const SCRIPT_REWRITER_DEFAULT_CHANNEL = ''

export const MAX_SCRIPT_LENGTH = 1500

export const MAX_FEEDBACK_LENGTH = 150

export const SCRIPT_ANALYZER_TABS = [
  {
    value: ScriptAnalyzerTab.ANALYZER,
    label: strings.scriptAnalyzer.analyzer.tab,
    className:
      'rounded-lg border border-transparent bg-transparent px-4 text-sm text-gray-400 transition-all data-[state=active]:border-blue-500/30 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500/80 data-[state=active]:to-blue-600/80 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/20'
  },
  {
    value: ScriptAnalyzerTab.REWRITER,
    label: strings.scriptAnalyzer.rewriter.tab,
    className:
      'rounded-lg border border-transparent bg-transparent px-4 text-sm text-gray-400 transition-all data-[state=active]:border-orange-500/30 data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500/80 data-[state=active]:to-orange-600/80 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-orange-500/20'
  }
]

export const SCRIPT_WRITING_TIPS = [
  strings.scriptAnalyzer.tips.tip1,
  strings.scriptAnalyzer.tips.tip2,
  strings.scriptAnalyzer.tips.tip3,
  strings.scriptAnalyzer.tips.tip4,
  strings.scriptAnalyzer.tips.tip5
]

export type ScoreCardConfig = {
  label: string
  scoreKey: keyof SavedScript
  valueKey: keyof SavedScript
  icon: LucideIcon
  isBoolean?: boolean
}

export const REWRITER_HOW_IT_WORKS_STEPS = [
  strings.scriptAnalyzer.rewriter.howItWorksStep1,
  strings.scriptAnalyzer.rewriter.howItWorksStep2,
  strings.scriptAnalyzer.rewriter.howItWorksStep3,
  strings.scriptAnalyzer.rewriter.howItWorksStep4
]

export const REWRITER_PRO_TIPS = [
  {
    title: strings.scriptAnalyzer.rewriter.proTip1Title,
    description: strings.scriptAnalyzer.rewriter.proTip1Description
  },
  {
    title: strings.scriptAnalyzer.rewriter.proTip2Title,
    description: strings.scriptAnalyzer.rewriter.proTip2Description
  },
  {
    title: strings.scriptAnalyzer.rewriter.proTip3Title,
    description: strings.scriptAnalyzer.rewriter.proTip3Description
  },
  {
    title: strings.scriptAnalyzer.rewriter.proTip4Title,
    description: strings.scriptAnalyzer.rewriter.proTip4Description
  }
]

export const MOCK_REWRITTEN_SCRIPT = `Hey what's up guys! So you know how everyone's always talking about morning routines? Well, I was literally the WORST at waking up - like I'm talking hitting snooze 10 times, waking up groggy, the whole deal.

But then I stumbled across this game-changing hack that takes literally 5 minutes, and now? I wake up feeling AMAZING. No joke.

So in this video I'm gonna break down my exact morning routine that completely transformed how I start my day. And the best part? You can start doing this tomorrow.

First things first - and this is gonna sound crazy but trust me - I set my alarm 20 minutes earlier. I know, I know, you're thinking "that's the opposite of what I want!" But here's the thing...

[Rest of script continues in the same energetic, conversational style with lots of emphasis and personal touches]

So yeah, that's my morning routine! If you try this out, let me know in the comments how it goes. And if you want more productivity tips like this, smash that subscribe button. See you in the next one!`

export const MOCK_SCRIPT_REWRITER_RESPONSE: ScriptRewriterResponse = {
  rewrittenScript: MOCK_REWRITTEN_SCRIPT,
  styleChanges: {
    tone: [
      'More casual and conversational',
      'Added personal anecdotes',
      'Energetic and enthusiastic delivery'
    ],
    structure: [
      'Pattern interrupts added',
      'Stronger hook opening',
      'Clear CTA at the end'
    ]
  },
  referenceChannel: '',
  referenceChannelUrl: ''
}

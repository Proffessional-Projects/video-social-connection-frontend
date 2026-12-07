import { Info, Sparkles } from 'lucide-react'

import Typography from '@/components/core/Typography'
import { Button } from '@/components/ui/button'
import strings from '@/locales/en.json'
import { POSITION } from '@/module/common/constants/common'

import NicheSelectionGrid from './NicheSelectionGrid'

type OnboardingStepChooseNichesProps = {
  niches: readonly string[]
  selectedNiches: Set<string>
  isLoading?: boolean
  onToggleNiche: (niche: string) => void
  onContinue: () => void
}

const OnboardingStepChooseNiches = ({
  niches,
  selectedNiches,
  isLoading = false,
  onToggleNiche,
  onContinue
}: OnboardingStepChooseNichesProps) => {
  return (
    <div className="flex flex-1 flex-col">
      <div className="mb-8">
        <NicheSelectionGrid
          niches={niches}
          selectedNiches={selectedNiches}
          isLoading={isLoading}
          onToggleNiche={onToggleNiche}
        />
      </div>

      <Button
        type="button"
        variant="gradient"
        className="mt-auto w-full"
        icon={<Sparkles className="size-4" />}
        iconPosition={POSITION.RIGHT}
        onClick={onContinue}
        disabled={isLoading}
      >
        {strings.onboarding.step1.continue}
      </Button>
      <div className="flex items-center gap-2 pt-2">
        <Info className="size-4" />
        <Typography variant="extraSmall" className="text-gray-500">
          This step is optional. You can always add more niches later.
        </Typography>
      </div>
    </div>
  )
}

export default OnboardingStepChooseNiches

import { useCallback, useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'

import Stepper from '@/components/ui/stepper'
import strings from '@/locales/en.json'
import AuthLayout from '@/module/auth/components/AuthLayout'
import { useAuthStore } from '@/module/auth/store'
import { ONBOARDING_NICHES } from '@/module/common/constants/common'
import {
  getLocalStorageItem,
  removeLocalStorageItem,
  setLocalStorageItem
} from '@/module/common/utils/common'
import OnboardingStepChooseNiches from '@/module/onboarding/components/OnboardingStepChooseNiches'
import OnboardingStepConnectPlatforms from '@/module/onboarding/components/OnboardingStepConnectPlatforms'
import { ONBOARDING_SELECTED_NICHES_KEY } from '@/module/onboarding/constants'
import {
  useAvailableNichesQuery,
  useSaveNiches,
  useSocialConnectionStatusQuery
} from '@/module/onboarding/hooks'
import { ROUTES } from '@/routes'

const { onboarding } = strings

const getStoredNiches = (): Set<string> => {
  const stored = getLocalStorageItem<string[]>(ONBOARDING_SELECTED_NICHES_KEY)
  return new Set(Array.isArray(stored) ? stored : [])
}

const OnboardingPage = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()

  const step = location.pathname === ROUTES.ONBOARDING_PLATFORMS ? 2 : 1
  const [selectedNiches, setSelectedNiches] = useState<Set<string>>(() =>
    getStoredNiches()
  )

  const { data: apiNiches = [], isLoading: isLoadingNiches } =
    useAvailableNichesQuery()
  const nichesList = useMemo(
    () =>
      apiNiches.length > 0 ? apiNiches : [...ONBOARDING_NICHES].map(String),
    [apiNiches]
  )

  const { refetch: refetchSocialConnections } = useSocialConnectionStatusQuery()
  const { mutateAsync: saveNiches, isPending: isSaving } = useSaveNiches()
  const user = useAuthStore((s) => s.user)

  // If already onboarded, redirect to dashboard
  useEffect(() => {
    if (user?.isOnboarded) {
      navigate(ROUTES.DASHBOARD, { replace: true })
    }
  }, [user?.isOnboarded, navigate])

  // OAuth callback: when landing on /onboarding/platforms with ?success= or ?error=
  useEffect(() => {
    if (location.pathname !== ROUTES.ONBOARDING_PLATFORMS) return
    const success = searchParams.get('success')
    const errorParam = searchParams.get('error')
    const platform = searchParams.get('platform')
    if (success === 'true' && platform) {
      refetchSocialConnections()
      setSearchParams({}, { replace: true })
    } else if (errorParam) {
      toast.error('Connection failed. Please try again.')
      setSearchParams({}, { replace: true })
    }
  }, [
    location.pathname,
    searchParams,
    setSearchParams,
    refetchSocialConnections
  ])

  // Determine step from URL - redirect to niche if on old route
  useEffect(() => {
    if (location.pathname === ROUTES.ONBOARDING) {
      navigate(ROUTES.ONBOARDING_NICHE, { replace: true })
    }
  }, [location.pathname, navigate])

  // Keep localStorage in sync with selection/removal on step 1
  useEffect(() => {
    const arr = Array.from(selectedNiches)
    if (arr.length === 0) {
      removeLocalStorageItem(ONBOARDING_SELECTED_NICHES_KEY)
    } else {
      setLocalStorageItem(ONBOARDING_SELECTED_NICHES_KEY, arr)
    }
  }, [selectedNiches])

  const niches = Array.from(selectedNiches)

  const handleConnectionChange = useCallback(() => {}, [])

  const title = step === 1 ? onboarding.step1.title : onboarding.step2.title

  const subtitle =
    step === 1 ? onboarding.step1.subtitle : onboarding.step2.subtitle

  const handleToggleNiche = (niche: string) => {
    setSelectedNiches((prev) => {
      const next = new Set(prev)
      if (next.has(niche)) next.delete(niche)
      else next.add(niche)
      return next
    })
  }

  const handleFinish = async () => {
    await saveNiches({ niches })
    removeLocalStorageItem(ONBOARDING_SELECTED_NICHES_KEY)
    navigate(ROUTES.DASHBOARD, { replace: true })
  }

  return (
    <AuthLayout
      title={title}
      subtitle={subtitle}
      headerBetween={
        <Stepper
          steps={2}
          activeStep={step}
          className="mx-auto my-4 w-36"
          stepClassName="size-8"
          connectorClassName="flex-1"
          completedStepClassName="bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/30"
          activeStepClassName="bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/30"
          inactiveStepClassName="bg-zinc-800 text-gray-500"
          activeConnectorClassName="bg-gradient-to-r from-blue-500 to-blue-600"
          inactiveConnectorClassName="bg-zinc-800"
        />
      }
      cardClassName={`max-w-2xl rounded-[16px] p-8 shadow-[0px_25px_50px_-12px_rgba(0,0,0,0.25)] ${
        step === 1 ? 'h-[649px]' : 'h-[716px]'
      }`}
    >
      <div className="flex h-full flex-col">
        {step === 1 ? (
          <OnboardingStepChooseNiches
            niches={nichesList}
            selectedNiches={selectedNiches}
            isLoading={isSaving || isLoadingNiches}
            onToggleNiche={handleToggleNiche}
            onContinue={() => navigate(ROUTES.ONBOARDING_PLATFORMS)}
          />
        ) : (
          <OnboardingStepConnectPlatforms
            onBack={() => navigate(ROUTES.ONBOARDING_NICHE)}
            isLoading={isSaving}
            onFinish={handleFinish}
            onConnectionChange={handleConnectionChange}
          />
        )}
      </div>
    </AuthLayout>
  )
}

export default OnboardingPage

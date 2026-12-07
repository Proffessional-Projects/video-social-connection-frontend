import { Navigate, Route, Routes } from 'react-router-dom'

import DashboardLayout from '@/components/layout/DashboardLayout'
import { useAuthStore } from '@/module/auth/store'
import BillingPage from '@/pages/BillingPage'
import AdvancedSearchPage from '@/pages/dashboard/AdvancedSearchPage'
import CompetitorFinderPage from '@/pages/dashboard/CompetitorFinderPage'
import DashboardOverviewPage from '@/pages/dashboard/DashboardOverviewPage'
import ManualPostingPage from '@/pages/dashboard/ManualPostingPage'
import SavedVideosPage from '@/pages/dashboard/SavedVideosPage'
import ScriptAnalyzerRewriterPage from '@/pages/dashboard/ScriptAnalyzerRewriterPage'
import ShortsAnalyticsPage from '@/pages/dashboard/ShortsAnalyticsPage'
import TranscriptPage from '@/pages/dashboard/TranscriptPage'
import ViralContentPage from '@/pages/dashboard/ViralContentPage'
import SettingsPage from '@/pages/SettingsPage'
import { ROUTES } from '@/routes'

import ForgotPasswordPage from './pages/auth/ForgotPasswordPage'
import ResetPasswordPage from './pages/auth/ResetPasswordPage'
import SignInPage from './pages/auth/SignInPage'
import SignUpPage from './pages/auth/SignUpPage'
import VerifyOtpPage from './pages/auth/VerifyOtpPage'
import ScriptSaved from './pages/dashboard/ScriptSaved'
import OnboardingPage from './pages/onboarding/OnboardingPage'

const App = () => {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated())

  return (
    <Routes>
      {/* Auth */}
      <Route path={ROUTES.SIGN_IN} element={<SignInPage />} />
      <Route path={ROUTES.SIGN_UP} element={<SignUpPage />} />
      <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPasswordPage />} />
      <Route path={ROUTES.VERIFY_OTP} element={<VerifyOtpPage />} />
      <Route path={ROUTES.RESET_PASSWORD} element={<ResetPasswordPage />} />

      {/* Onboarding (Protected) */}
      <Route
        path={ROUTES.ONBOARDING}
        element={
          isAuthenticated ? (
            <OnboardingPage />
          ) : (
            <Navigate to={ROUTES.SIGN_IN} replace />
          )
        }
      />
      <Route
        path={ROUTES.ONBOARDING_NICHE}
        element={
          isAuthenticated ? (
            <OnboardingPage />
          ) : (
            <Navigate to={ROUTES.SIGN_IN} replace />
          )
        }
      />
      <Route
        path={ROUTES.ONBOARDING_PLATFORMS}
        element={
          isAuthenticated ? (
            <OnboardingPage />
          ) : (
            <Navigate to={ROUTES.SIGN_IN} replace />
          )
        }
      />

      {/* App (Protected) */}
      <Route
        element={
          isAuthenticated ? (
            <DashboardLayout />
          ) : (
            <Navigate to={ROUTES.SIGN_IN} replace />
          )
        }
      >
        <Route path={ROUTES.DASHBOARD} element={<DashboardOverviewPage />} />
        <Route path={ROUTES.VIRAL_CONTENT} element={<ViralContentPage />} />
        <Route
          path={ROUTES.SHORTS_ANALYTICS}
          element={<ShortsAnalyticsPage />}
        />
        <Route path={ROUTES.ADVANCED_SEARCH} element={<AdvancedSearchPage />} />
        <Route
          path={ROUTES.COMPETITOR_FINDER}
          element={<CompetitorFinderPage />}
        />
        <Route
          path={ROUTES.SCRIPT_ANALYZER_REWRITER}
          element={<ScriptAnalyzerRewriterPage />}
        />
        <Route
          path={ROUTES.SCRIPT_ANALYZER_SAVED_SCRIPTS}
          element={<ScriptSaved />}
        />
        <Route path={ROUTES.TRANSCRIPT} element={<TranscriptPage />} />
        <Route path={ROUTES.SAVED_VIDEOS} element={<SavedVideosPage />} />{' '}
        <Route path={ROUTES.MANUAL_POSTING} element={<ManualPostingPage />} />
        <Route path={ROUTES.BILLING} element={<BillingPage />} />
        <Route path={ROUTES.PROFILE} element={<SettingsPage />} />
      </Route>

      <Route path="*" element={<Navigate to={ROUTES.SIGN_IN} replace />} />
    </Routes>
  )
}

export default App

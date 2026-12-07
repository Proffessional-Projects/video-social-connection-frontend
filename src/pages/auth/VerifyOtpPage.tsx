import { useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'

import Typography from '@/components/core/Typography'
import AuthLayout from '@/module/auth/components/AuthLayout'
import OtpVerification from '@/module/auth/components/OtpVerification'
import { OtpVerificationType } from '@/module/auth/constant'
import { ROUTES } from '@/routes'

const VerifyOtpPage = () => {
  const navigate = useNavigate()
  const [params] = useSearchParams()

  const email = params.get('email')
  const typeParam = params.get('type')

  const type = useMemo(() => {
    if (typeParam === 'forgot_password')
      return OtpVerificationType.FORGOT_PASSWORD
    return OtpVerificationType.SIGNUP
  }, [typeParam])

  return (
    <AuthLayout
      title="Verify your email"
      subtitle="Enter the code we sent you."
    >
      {!email ? (
        <div className="space-y-4">
          <Typography className="text-center">
            Missing email for verification.
          </Typography>
        </div>
      ) : (
        <OtpVerification
          type={type}
          email={email}
          onBackToSignIn={() => navigate(ROUTES.SIGN_IN)}
          onSignupVerified={(isOnboarded) => {
            if (isOnboarded) {
              navigate(ROUTES.DASHBOARD, { replace: true })
            } else {
              navigate(ROUTES.ONBOARDING_NICHE, { replace: true })
            }
          }}
          onForgotPasswordVerified={() => navigate(ROUTES.RESET_PASSWORD)}
        />
      )}
    </AuthLayout>
  )
}

export default VerifyOtpPage

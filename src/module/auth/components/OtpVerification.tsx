import { useEffect, useMemo, useState } from 'react'
import { Sparkles } from 'lucide-react'

import Typography from '@/components/core/Typography'
import { Button } from '@/components/ui/button'
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot
} from '@/components/ui/input-otp'
import strings from '@/locales/en.json'
import {
  OTP_TIMER_SECONDS,
  OTP_VERIFICATION_LENGTH,
  OtpVerificationType
} from '@/module/auth/constant'
import {
  useResendForgotPasswordOtp,
  useResendSignupOtp,
  useVerifyForgotPasswordOtp,
  useVerifyOtp
} from '@/module/auth/hooks'
import { useAuthStore } from '@/module/auth/store'
import { POSITION } from '@/module/common/constants/common'
import { isOnboardingComplete } from '@/module/onboarding/utils'

type OtpVerificationProps = {
  type: OtpVerificationType
  email: string | null
  onBackToSignIn: () => void
  onSignupVerified: (isOnboarded: boolean) => void
  onForgotPasswordVerified: () => void
}

const OtpVerification = ({
  type,
  email,
  onBackToSignIn,
  onSignupVerified,
  onForgotPasswordVerified
}: OtpVerificationProps) => {
  const [otp, setOtp] = useState('')
  const [secondsLeft, setSecondsLeft] = useState(OTP_TIMER_SECONDS)
  const { setAuthStorage } = useAuthStore()

  const { mutateAsync: verifySignupOtp, isPending: isVerifySignupOtpPending } =
    useVerifyOtp()
  const { mutateAsync: verifyForgotOtp, isPending: isVerifyForgotOtpPending } =
    useVerifyForgotPasswordOtp()
  const { mutateAsync: resendSignupOtp, isPending: isResendSignupOtpPending } =
    useResendSignupOtp()
  const {
    mutateAsync: resendForgotPasswordOtp,
    isPending: isResendForgotPasswordOtpPending
  } = useResendForgotPasswordOtp()

  const canSubmit = otp.length === OTP_VERIFICATION_LENGTH && Boolean(email)
  const isSubmitting = isVerifySignupOtpPending || isVerifyForgotOtpPending
  const isResendOtpPending =
    isResendSignupOtpPending || isResendForgotPasswordOtpPending

  useEffect(() => {
    setSecondsLeft(OTP_TIMER_SECONDS)
    const timer = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [email, type])

  const subtitle = useMemo(() => {
    if (!email) return 'Missing email.'
    return `${strings.auth.otpDescription} ${email}`
  }, [email])

  const handleVerify = async () => {
    if (!email) return
    if (type === OtpVerificationType.FORGOT_PASSWORD) {
      await verifyForgotOtp({ email, otp })
      onForgotPasswordVerified()
      return
    }
    // Verify OTP and auto-login
    const signInResponse = await verifySignupOtp({ email, otp })
    // Store auth data
    setAuthStorage(signInResponse)
    // Check onboarding status
    const onboarded = isOnboardingComplete(signInResponse.user)
    onSignupVerified(onboarded)
  }

  const handleResend = async () => {
    if (!email) return
    if (type === OtpVerificationType.FORGOT_PASSWORD) {
      await resendForgotPasswordOtp({ email })
    } else {
      await resendSignupOtp({ email })
    }
    setSecondsLeft(OTP_TIMER_SECONDS)
  }

  return (
    <div className="space-y-6">
      <Typography variant="extraSmall" className="text-center text-gray-400">
        {subtitle}
      </Typography>

      <div className="flex justify-center">
        <InputOTP
          maxLength={OTP_VERIFICATION_LENGTH}
          value={otp}
          onChange={setOtp}
          containerClassName="justify-center"
        >
          <InputOTPGroup>
            {Array.from({ length: OTP_VERIFICATION_LENGTH }, (_, i) => (
              <InputOTPSlot key={i} index={i} />
            ))}
          </InputOTPGroup>
        </InputOTP>
      </div>

      <div className="space-y-3">
        <Button
          type="button"
          variant="gradient"
          className="w-full"
          disabled={!canSubmit}
          icon={<Sparkles className="size-4" />}
          iconPosition={POSITION.RIGHT}
          isLoading={isSubmitting}
          onClick={handleVerify}
        >
          {strings.auth.verifyOtp}
        </Button>

        <div className="flex items-center justify-between">
          <Button
            type="button"
            variant="link"
            className="h-fit p-0"
            onClick={onBackToSignIn}
          >
            {strings.auth.backToSignIn}
          </Button>

          <Button
            type="button"
            variant="link"
            className="h-fit p-0"
            disabled={secondsLeft > 0 || !email || isResendOtpPending}
            isLoading={isResendOtpPending}
            onClick={handleResend}
          >
            {secondsLeft > 0
              ? `${strings.auth.otpWillExpireIn} ${secondsLeft}s`
              : strings.auth.resendOtp}
          </Button>
        </div>
      </div>
    </div>
  )
}

export default OtpVerification

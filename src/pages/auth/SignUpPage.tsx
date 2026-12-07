import { useState } from 'react'
import { type SubmitHandler, useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { Sparkles } from 'lucide-react'

import GoogleIcon from '@/assets/svgs/GoogleIcon'
import Typography from '@/components/core/Typography'
import { FormFieldRenderer } from '@/components/fields/FormFieldRenderer'
import { Button } from '@/components/ui/button'
import strings from '@/locales/en.json'
import AuthLayout from '@/module/auth/components/AuthLayout'
import { SIGNUP_DEFAULT_VALUES, SIGNUP_FIELDS } from '@/module/auth/constant'
import { useGoogleAuth, useSignup } from '@/module/auth/hooks'
import { signupSchema } from '@/module/auth/schema'
import type { SignupDto, SignupRequest } from '@/module/auth/types'
import { handleGoogleSignIn } from '@/module/auth/utils/googleAuth'
import { POSITION } from '@/module/common/constants/common'
import { isOnboardingComplete } from '@/module/onboarding/utils'
import { ROUTES } from '@/routes'
import { zodResolver } from '@hookform/resolvers/zod'

const SignUpPage = () => {
  const navigate = useNavigate()
  const { mutateAsync: signupMutation, isPending } = useSignup()
  const { mutateAsync: googleAuthMutation, isPending: isGoogleAuthPending } =
    useGoogleAuth()
  const [isGoogleLoading, setIsGoogleLoading] = useState(false)

  const form = useForm<SignupRequest>({
    defaultValues: SIGNUP_DEFAULT_VALUES,
    resolver: zodResolver(signupSchema),
    mode: 'all',
    shouldFocusError: true
  })

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = form

  const onSubmit: SubmitHandler<SignupRequest> = async (values) => {
    // Transform form data to API format (SignupDto)
    const signupData: SignupDto = {
      user_name: values.user_name,
      email: values.email,
      password: values.password
    }
    await signupMutation(signupData)
    navigate(
      `${ROUTES.VERIFY_OTP}?type=signup&email=${encodeURIComponent(
        values.email
      )}`
    )
  }

  const handleGoogleSignInClick = async () => {
    try {
      setIsGoogleLoading(true)
      const token = await handleGoogleSignIn()
      const result = await googleAuthMutation({ token })

      if (result) {
        // Check if user has completed onboarding
        if (!isOnboardingComplete(result.user)) {
          navigate(ROUTES.ONBOARDING_NICHE)
          return
        }

        navigate(ROUTES.DASHBOARD)
      }
    } catch (error) {
      const res = (
        error as {
          response?: { status: number; data?: { data?: { email?: string } } }
        }
      )?.response
      if (res?.status === 403 && res.data?.data?.email) {
        navigate(
          `${ROUTES.VERIFY_OTP}?type=signup&email=${encodeURIComponent(
            res.data.data.email
          )}`
        )
        return
      }
      console.error('Google sign-in error:', error)
    } finally {
      setIsGoogleLoading(false)
    }
  }

  return (
    <AuthLayout
      title={strings.auth.createAccount}
      subtitle={strings.auth.createAccountSubtitle}
    >
      <div className="space-y-5">
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          {SIGNUP_FIELDS.map((config) => (
            <FormFieldRenderer
              key={config.name}
              config={config}
              control={control}
              errors={errors}
              form={form}
            />
          ))}

          <Button
            type="submit"
            variant="gradient"
            className="w-full"
            icon={<Sparkles className="size-4" />}
            iconPosition={POSITION.RIGHT}
            isLoading={isSubmitting || isPending}
          >
            {strings.auth.createAccount}
          </Button>
        </form>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-zinc-800" />
          </div>
          <div className="relative flex justify-center">
            <Typography
              variant="verySmall"
              className="bg-zinc-900 px-4 text-gray-500"
            >
              {strings.auth.orContinueWith}
            </Typography>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={handleGoogleSignInClick}
          disabled={isGoogleLoading || isGoogleAuthPending}
          isLoading={isGoogleLoading || isGoogleAuthPending}
        >
          <span className="flex items-center gap-2">
            <GoogleIcon />
            {strings.auth.google}
          </span>
        </Button>

        <Typography
          variant="extraSmall"
          className="mt-6 text-center text-gray-400"
        >
          {strings.auth.alreadyHaveAccount}{' '}
          <Button
            type="button"
            variant="link"
            className="h-fit p-0"
            onClick={() => navigate(ROUTES.SIGN_IN)}
          >
            {strings.auth.signIn}
          </Button>
        </Typography>
      </div>
    </AuthLayout>
  )
}

export default SignUpPage

import { useState } from 'react'
import { Controller, type SubmitHandler, useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { Sparkles } from 'lucide-react'
import { z } from 'zod'

import GoogleIcon from '@/assets/svgs/GoogleIcon'
import Typography from '@/components/core/Typography'
import { FormFieldRenderer } from '@/components/fields/FormFieldRenderer'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import strings from '@/locales/en.json'
import AuthLayout from '@/module/auth/components/AuthLayout'
import { SIGN_IN_FIELDS, SIGNIN_DEFAULT_VALUES } from '@/module/auth/constant'
import { useGoogleAuth, useLogin } from '@/module/auth/hooks'
import { loginSchema } from '@/module/auth/schema'
import type { SignInRequest } from '@/module/auth/types'
import { handleGoogleSignIn } from '@/module/auth/utils/googleAuth'
import { POSITION } from '@/module/common/constants/common'
import { isOnboardingComplete } from '@/module/onboarding/utils'
import { ROUTES } from '@/routes'
import { zodResolver } from '@hookform/resolvers/zod'

const SignInPage = () => {
  const navigate = useNavigate()
  const { mutateAsync: loginMutation, isPending } = useLogin()
  const { mutateAsync: googleAuthMutation, isPending: isGoogleAuthPending } =
    useGoogleAuth()
  const [isGoogleLoading, setIsGoogleLoading] = useState(false)

  type SignInFormValues = SignInRequest & {
    rememberMe?: boolean
  }

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<SignInFormValues>({
    defaultValues: {
      ...SIGNIN_DEFAULT_VALUES,
      rememberMe: false
    },
    resolver: zodResolver(
      loginSchema.extend({
        rememberMe: z.boolean().default(false)
      })
    ),
    mode: 'onChange',
    shouldFocusError: true
  })

  const onSubmit: SubmitHandler<SignInFormValues> = async (values) => {
    try {
      const result = await loginMutation({
        emailOrUsername: values.emailOrUsername,
        password: values.password,
        rememberMe: values.rememberMe
      })

      if (!result) return

      // Check if user has completed onboarding
      if (!isOnboardingComplete(result.user)) {
        navigate(ROUTES.ONBOARDING_NICHE)
        return
      }

      navigate(ROUTES.DASHBOARD)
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
      }
    }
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
      title={strings.auth.modalTitles.signIn}
      subtitle={strings.auth.signInSubtitle}
    >
      <div className="space-y-5">
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          {SIGN_IN_FIELDS.map((config) => (
            <FormFieldRenderer
              key={config.name}
              config={config}
              control={control}
              errors={errors}
            />
          ))}

          <div className="flex items-center justify-between gap-3">
            <Controller
              name="rememberMe"
              control={control}
              render={({ field }) => (
                <label
                  htmlFor="rememberMe"
                  className="flex cursor-pointer items-center gap-2 text-sm"
                >
                  <Checkbox
                    id="rememberMe"
                    checked={Boolean(field.value)}
                    onCheckedChange={(checked) =>
                      field.onChange(checked === true)
                    }
                  />
                  <Typography variant="extraSmall" className="text-gray-400">
                    {strings.auth.rememberMe}
                  </Typography>
                </label>
              )}
            />

            <Button
              type="button"
              variant="link"
              className="h-fit p-0"
              onClick={() => navigate(ROUTES.FORGOT_PASSWORD)}
            >
              {strings.auth.forgotPassword}
            </Button>
          </div>

          <Button
            type="submit"
            variant="gradient"
            className="w-full"
            icon={<Sparkles className="size-4" />}
            iconPosition={POSITION.RIGHT}
            disabled={isSubmitting || isPending}
            isLoading={isSubmitting || isPending}
          >
            {strings.auth.signIn}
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
          {strings.auth.dontHaveAccount}{' '}
          <Button
            type="button"
            variant="link"
            className="h-fit p-0"
            onClick={() => navigate(ROUTES.SIGN_UP)}
          >
            {strings.auth.signUp}
          </Button>
        </Typography>
      </div>
    </AuthLayout>
  )
}

export default SignInPage

import { useEffect } from 'react'
import { type SubmitHandler, useForm } from 'react-hook-form'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Sparkles } from 'lucide-react'

import Typography from '@/components/core/Typography'
import { FormFieldRenderer } from '@/components/fields/FormFieldRenderer'
import { Button } from '@/components/ui/button'
import strings from '@/locales/en.json'
import AuthLayout from '@/module/auth/components/AuthLayout'
import {
  RESET_PASSWORD_FIELDS,
  RESET_PASSWORD_STORAGE_KEY
} from '@/module/auth/constant'
import { useResetPassword } from '@/module/auth/hooks'
import { resetPasswordSchema } from '@/module/auth/schema'
import type { ResetPasswordFormValues } from '@/module/auth/types'
import { POSITION } from '@/module/common/constants/common'
import {
  getLocalStorageItem,
  removeLocalStorageItem
} from '@/module/common/utils/common'
import { ROUTES } from '@/routes'
import { zodResolver } from '@hookform/resolvers/zod'

const ResetPasswordPage = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { mutateAsync: resetPasswordMutation, isPending } = useResetPassword()

  // Get email from URL params or stored data
  const emailFromUrl = searchParams.get('email')
  const stored = getLocalStorageItem<{
    email: string
    token: string
  }>(RESET_PASSWORD_STORAGE_KEY)
  const email = emailFromUrl || stored?.email || ''

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting }
  } = useForm<ResetPasswordFormValues & { email?: string }>({
    defaultValues: { password: '', confirmPassword: '', email },
    resolver: zodResolver(resetPasswordSchema),
    mode: 'all',
    shouldFocusError: true
  })

  // Pre-fill email from URL if available
  useEffect(() => {
    if (emailFromUrl) {
      setValue('email', emailFromUrl)
      // Update stored data with email from URL
      if (stored) {
        const updated = { ...stored, email: emailFromUrl }
        localStorage.setItem(
          RESET_PASSWORD_STORAGE_KEY,
          JSON.stringify(updated)
        )
      }
    }
  }, [emailFromUrl, setValue, stored])

  const onSubmit: SubmitHandler<ResetPasswordFormValues> = async (values) => {
    const response = await resetPasswordMutation(values)
    if (response) {
      removeLocalStorageItem(RESET_PASSWORD_STORAGE_KEY)
      navigate(ROUTES.SIGN_IN)
    }
  }

  return (
    <AuthLayout
      title={strings.auth.modalTitles.resetPassword}
      subtitle={strings.auth.resetPasswordSubtitle}
    >
      <div className="space-y-5">
        {email && (
          <div className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/50 p-4">
            <Typography variant="verySmall" className="text-gray-400">
              Reset password for:
            </Typography>
            <Typography variant="verySmall" className="font-medium text-white">
              {email}
            </Typography>
          </div>
        )}
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          {RESET_PASSWORD_FIELDS.map((config) => (
            <FormFieldRenderer
              key={config.name}
              config={config}
              control={control}
              errors={errors}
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
            {strings.auth.resetPassword}
          </Button>
        </form>

        <Button
          type="button"
          variant="link"
          className="mx-auto block h-fit p-0"
          onClick={() => navigate(ROUTES.SIGN_IN)}
        >
          {strings.auth.backToSignIn}
        </Button>
      </div>
    </AuthLayout>
  )
}

export default ResetPasswordPage

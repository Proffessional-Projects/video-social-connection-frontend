import { type SubmitHandler, useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { Sparkles } from 'lucide-react'

import { FormFieldRenderer } from '@/components/fields/FormFieldRenderer'
import { Button } from '@/components/ui/button'
import strings from '@/locales/en.json'
import AuthLayout from '@/module/auth/components/AuthLayout'
import { FORGOT_PASSWORD_FIELDS } from '@/module/auth/constant'
import { useForgotPassword } from '@/module/auth/hooks'
import type { ForgotPasswordRequest } from '@/module/auth/types'
import { POSITION } from '@/module/common/constants/common'
import { ROUTES } from '@/routes'

const ForgotPasswordPage = () => {
  const navigate = useNavigate()
  const { mutateAsync: forgotPasswordMutation, isPending } = useForgotPassword()

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<ForgotPasswordRequest>({
    defaultValues: { email: '' },
    mode: 'onSubmit',
    shouldFocusError: true
  })

  const onSubmit: SubmitHandler<ForgotPasswordRequest> = async (values) => {
    const response = await forgotPasswordMutation(values)
    if (response) {
      navigate(
        `${ROUTES.VERIFY_OTP}?type=forgot_password&email=${encodeURIComponent(
          values.email
        )}`
      )
    }
  }

  return (
    <AuthLayout title="Forgot password?" subtitle="We'll help you reset it.">
      <div className="space-y-5">
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          {FORGOT_PASSWORD_FIELDS.map((config) => (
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
            {strings.auth.sendResetLink}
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

export default ForgotPasswordPage

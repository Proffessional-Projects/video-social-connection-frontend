import React from 'react'
import { type SubmitHandler, useForm } from 'react-hook-form'

import Typography from '@/components/core/Typography'
import FormFieldRenderer from '@/components/fields/FormFieldRenderer'
import { Button } from '@/components/ui/button'
import strings from '@/locales/en.json'
import { zodResolver } from '@hookform/resolvers/zod'

import {
  CHANGE_PASSWORD_DEFAULT_VALUES,
  CHANGE_PASSWORD_FIELDS_CONFIG
} from '../constants'
import { useChangePassword } from '../hooks'
import { type ChangePasswordFormData, changePasswordSchema } from '../schema'

const { settings } = strings

export const ChangePasswordForm: React.FC = () => {
  const { mutateAsync: changePasswordMutation, isPending: isChangingPassword } =
    useChangePassword()

  const form = useForm<ChangePasswordFormData>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: CHANGE_PASSWORD_DEFAULT_VALUES,
    mode: 'onChange'
  })

  const {
    control,
    handleSubmit,
    formState: { errors, isDirty },
    reset
  } = form

  const handleFormSubmit: SubmitHandler<ChangePasswordFormData> = async (
    values
  ) => {
    try {
      await changePasswordMutation({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword
      })
      // Reset form on success
      reset(CHANGE_PASSWORD_DEFAULT_VALUES)
    } catch (error) {
      // Error handling is done by the hook/axios interceptor
      console.error('Failed to change password:', error)
    }
  }

  return (
    <form
      onSubmit={handleSubmit(handleFormSubmit)}
      className="card-hover rounded-xl border border-zinc-800/50 bg-zinc-900/50 p-6 backdrop-blur-xl"
    >
      <Typography variant="subtitle" className="mb-6 text-white">
        {settings.profileSettings.changePassword.title}
      </Typography>

      <div className="space-y-4">
        {CHANGE_PASSWORD_FIELDS_CONFIG.map((config) => (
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
          isLoading={isChangingPassword}
          disabled={!isDirty || isChangingPassword}
        >
          {settings.changePassword.updatePasswordButton}
        </Button>
      </div>
    </form>
  )
}

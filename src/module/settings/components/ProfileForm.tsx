import React, { useEffect } from 'react'
import { type SubmitHandler, useForm } from 'react-hook-form'
import { Save } from 'lucide-react'

import Typography from '@/components/core/Typography'
import FormFieldRenderer from '@/components/fields/FormFieldRenderer'
import { Button } from '@/components/ui/button'
import strings from '@/locales/en.json'
import { useAuthStore } from '@/module/auth/store'
import { zodResolver } from '@hookform/resolvers/zod'

import {
  PROFILE_FIELDS_CONFIG,
  PROFILE_FORM_DEFAULT_VALUES
} from '../constants'
import { useUpdateUser } from '../hooks'
import { type UpdateProfileFormData, updateProfileSchema } from '../schema'
import { buildUpdatePayload, hasChanges } from '../utils'

const { settings } = strings

export const ProfileForm: React.FC = () => {
  const { user } = useAuthStore()
  const { mutateAsync: updateUser, isPending: isUpdating } = useUpdateUser()

  const form = useForm<UpdateProfileFormData>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: PROFILE_FORM_DEFAULT_VALUES(user ?? null),
    mode: 'onChange'
  })

  const {
    control,
    handleSubmit,
    formState: { errors, isDirty }
  } = form

  const handleFormSubmit: SubmitHandler<UpdateProfileFormData> = async (
    values
  ) => {
    const updatePayload = await buildUpdatePayload({
      values,
      user,
      existingVerificationImages: []
    })

    if (hasChanges(updatePayload)) {
      await updateUser(updatePayload)
    }
  }

  // Update form when user changes
  useEffect(() => {
    if (user) {
      form.reset(PROFILE_FORM_DEFAULT_VALUES(user))
    }
  }, [user, form])

  return (
    <form
      onSubmit={handleSubmit(handleFormSubmit)}
      className="card-hover rounded-xl border border-zinc-800/50 bg-zinc-900/50 p-6 backdrop-blur-xl"
    >
      <Typography variant="subtitle" className="mb-6 text-white">
        {settings.profileSettings.profileInfo.title}
      </Typography>

      <div className="grid gap-4 md:grid-cols-2">
        {PROFILE_FIELDS_CONFIG.map((config) => (
          <FormFieldRenderer
            key={config.name}
            config={config}
            control={control}
            errors={errors}
            form={form}
          />
        ))}
      </div>

      <Button
        type="submit"
        className="mt-6"
        variant="gradient"
        isLoading={isUpdating}
        icon={<Save className="size-4" />}
        disabled={!isDirty || isUpdating}
      >
        {settings.profile.saveChanges}
      </Button>
    </form>
  )
}

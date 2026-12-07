import { z } from 'zod'

import strings from '@/locales/en.json'
import { basePasswordSchema } from '@/module/auth/schema'

import { USERNAME_REGEX } from '../common/utils/common'

const { validation } = strings

export const updateProfileSchema = z.object({
  name: z
    .string()
    .refine((val) => !val || val.length >= 2, {
      message: validation.auth.nameRequired
    })
    .optional(),
  user_name: z
    .string({ required_error: validation.auth.usernameRequired })
    .min(3, validation.auth.usernameMinLength)
    .max(20, validation.auth.usernameMaxLength)
    .regex(USERNAME_REGEX, validation.auth.usernameInvalid),
  email: z
    .string()
    .refine((val) => !val || z.string().email().safeParse(val).success, {
      message: validation.auth.emailInvalid
    })
    .optional(),
  phone: z.string().optional()
})

export const changePasswordSchema = z
  .object({
    currentPassword: basePasswordSchema,
    newPassword: basePasswordSchema,
    confirmNewPassword: basePasswordSchema
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    message: validation.auth.passwordsMustMatch,
    path: ['confirmNewPassword']
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: validation.auth.newPasswordMustBeDifferent,
    path: ['newPassword']
  })

export const deleteAccountSchema = z.object({
  password: z.string().min(1, validation.auth.passwordRequired)
})

export type DeleteAccountFormData = z.infer<typeof deleteAccountSchema>
export type UpdateProfileFormData = z.infer<typeof updateProfileSchema>
export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>

import { z } from 'zod'

import strings from '@/locales/en.json'

import { USERNAME_REGEX } from '../common/utils/common'

const { validation } = strings

export const basePasswordSchema = z
  .string()
  .nonempty(validation.auth.passwordRequired)
  .min(8, validation.auth.passwordMinLength)
  .regex(/[a-z]/, validation.auth.passwordLowercase)
  .regex(/[A-Z]/, validation.auth.passwordUppercase)
  .regex(/[0-9]/, validation.auth.passwordNumber)
  .regex(/[^a-zA-Z0-9]/, validation.auth.passwordSpecialChar)

export const loginSchema = z.object({
  emailOrUsername: z
    .string({ required_error: validation.auth.emailRequired })
    .min(1, validation.auth.emailRequired),
  password: basePasswordSchema
})

export const signupSchema = z
  .object({
    user_name: z
      .string({ required_error: validation.auth.usernameRequired })
      .min(3, validation.auth.usernameMinLength)
      .max(20, validation.auth.usernameMaxLength)
      .regex(USERNAME_REGEX, validation.auth.usernameInvalid),
    email: z
      .string()
      .min(1, validation.auth.emailRequired)
      .email(validation.auth.emailInvalid),
    password: basePasswordSchema,
    confirmPassword: basePasswordSchema
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: validation.auth.passwordsMustMatch,
    path: ['confirmPassword']
  })

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .min(1, validation.auth.emailRequired)
    .email(validation.auth.emailInvalid)
})

export const resetPasswordSchema = z
  .object({
    password: basePasswordSchema,
    confirmPassword: basePasswordSchema
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: validation.auth.passwordsMustMatch,
    path: ['confirmPassword']
  })

export const verifyEmailSchema = z.object({
  otp: z.string().min(1, validation.auth.otpRequired)
})

export const signupOtpSchema = z.object({
  otp: z
    .string({ required_error: validation.auth.otpRequired })
    .min(6, validation.auth.otpLength)
    .max(6, validation.auth.otpLength)
    .regex(/^\d+$/, validation.auth.otpNumbersOnly)
})

export type LoginFormData = z.infer<typeof loginSchema>
export type SignupFormData = z.infer<typeof signupSchema>
export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>
export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>
export type VerifyEmailFormData = z.infer<typeof verifyEmailSchema>
export type SignupOtpFormData = z.infer<typeof signupOtpSchema>

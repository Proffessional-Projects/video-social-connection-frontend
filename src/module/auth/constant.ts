import { Lock, Mail, User } from 'lucide-react'

import strings from '@/locales/en.json'
import { FIELDS } from '@/module/common/constants/common'

import {
  defineFormFields,
  type FormFieldConfig
} from '../common/form/fieldConfig'

import type {
  ForgotPasswordRequest,
  ResetPasswordFormValues,
  SignInRequest,
  SignupRequest
} from './types'

const { auth, common } = strings

export const AUTH_STORAGE_KEY = 'auth-storage'
export const RESET_PASSWORD_STORAGE_KEY = 'reset-password-storage'

export const OTP_VERIFICATION_LENGTH = 6
export const OTP_TIMER_SECONDS = 60

export enum PLATFORM {
  TIKTOK = 'tiktok',
  INSTAGRAM = 'instagram',
  YOUTUBE = 'youtube'
}

// Enums matching API documentation
export enum USER_STATUS {
  PENDING = 'PENDING',
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  UNAPPROVED = 'UNAPPROVED'
}

export enum AUTH_PROVIDER {
  CUSTOM = 'CUSTOM',
  GOOGLE = 'GOOGLE'
}

export enum AUTH_TABS {
  SIGNIN = 'signin',
  SIGNUP = 'signup',
  FORGOT_PASSWORD = 'forgot-password',
  OTP_VERIFICATION = 'otp-verification',
  RESET_PASSWORD = 'reset-password'
}

export enum OtpVerificationType {
  SIGNUP = 'signup',
  FORGOT_PASSWORD = 'forgot-password'
}

export const AUTH_MODAL_TITLES = {
  [AUTH_TABS.SIGNIN]: auth.modalTitles.signIn,
  [AUTH_TABS.SIGNUP]: auth.modalTitles.signUp,
  [AUTH_TABS.FORGOT_PASSWORD]: auth.forgotPassword,
  [AUTH_TABS.OTP_VERIFICATION]: auth.modalTitles.otpVerification,
  [AUTH_TABS.RESET_PASSWORD]: auth.modalTitles.resetPassword
}

export const SIGNIN_DEFAULT_VALUES = {
  emailOrUsername: '',
  password: ''
}

export const RESET_PASSWORD_DEFAULT_VALUES = {
  password: '',
  confirmPassword: ''
}

export const SIGNUP_DEFAULT_VALUES = {
  user_name: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: ''
}

export const SIGN_IN_FIELDS = defineFormFields<SignInRequest>()([
  {
    name: 'emailOrUsername',
    kind: FIELDS.INPUT,
    label: strings.common.fields.emailOrUsername,
    placeholder: strings.auth.placeholders.emailOrUsername,
    icon: Mail,
    isRequired: true
  },
  {
    name: 'password',
    kind: FIELDS.INPUT,
    label: strings.common.fields.password,
    placeholder: strings.auth.placeholders.password,
    icon: Lock,
    inputType: 'password',
    isRequired: true
  }
] as const satisfies readonly FormFieldConfig<SignInRequest>[])

export const SIGNUP_FIELDS = [
  {
    name: 'user_name',
    label: common.fields.userName,
    kind: FIELDS.INPUT,
    placeholder: auth.placeholders.userName,
    icon: User,
    isRequired: true
  },
  {
    name: 'email',
    label: common.fields.email,
    kind: FIELDS.EMAIL,
    placeholder: auth.placeholders.email,
    icon: Mail,
    isRequired: true
  },
  {
    name: 'password',
    label: common.fields.password,
    kind: FIELDS.INPUT,
    placeholder: auth.placeholders.password,
    icon: Lock,
    inputType: 'password',
    isRequired: true
  },
  {
    name: 'confirmPassword',
    kind: FIELDS.INPUT,
    label: common.fields.confirmPassword,
    placeholder: auth.placeholders.password,
    icon: Lock,
    inputType: 'password',
    isRequired: true
  }
] as const satisfies readonly FormFieldConfig<SignupRequest>[]

export const FORGOT_PASSWORD_FIELDS = defineFormFields<ForgotPasswordRequest>()(
  [
    {
      name: 'email',
      kind: FIELDS.EMAIL,
      label: strings.common.fields.email,
      placeholder: strings.auth.placeholders.email,
      icon: Mail,
      isRequired: true
    }
  ] as const satisfies readonly FormFieldConfig<ForgotPasswordRequest>[]
)

export const RESET_PASSWORD_FIELDS =
  defineFormFields<ResetPasswordFormValues>()([
    {
      name: 'password',
      kind: FIELDS.INPUT,
      label: strings.common.fields.password,
      placeholder: strings.auth.placeholders.password,
      icon: Lock,
      inputType: 'password',
      isRequired: true
    },
    {
      name: 'confirmPassword',
      kind: FIELDS.INPUT,
      label: common.fields.confirmPassword,
      placeholder: auth.placeholders.password,
      icon: Lock,
      inputType: 'password',
      isRequired: true
    }
  ] as const satisfies readonly FormFieldConfig<ResetPasswordFormValues>[])

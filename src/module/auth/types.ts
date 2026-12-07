import type {
  AUTH_PROVIDER,
  PLATFORM,
  USER_STATUS
} from '@/module/auth/constant'
import type { USER_ROLE } from '@/module/common/constants/common'
import type { HttpResponse } from '@/module/common/types'

// User object matching API documentation
export interface User {
  _id: string
  name: string
  email: string
  user_name: string
  phone: string
  role: USER_ROLE
  emailVerified: boolean
  status: USER_STATUS | string
  avatar?: string
  provider: AUTH_PROVIDER | string
  stripeCustomerId?: string
  paypalCustomerId?: string
  paypalSubscriptionId?: string
  contentNiches?: string[]
  createdAt: string | Date
  updatedAt: string | Date
  niches?: string[]
  connectedPlatforms?: PLATFORM[]
  isOnboarded?: boolean
  currentPlanTier?: string
}

// Request DTOs matching API documentation
export interface SignupDto {
  name?: string
  user_name: string
  email: string
  password: string
}

export interface SignInDto {
  emailOrUsername: string
  password: string
}

export interface OtpDto {
  email: string
  otp: string
}

export interface UserEmailDto {
  email: string
}

export interface VerifyResetPasswordDto {
  email: string
  password: string
  token: string
}

export interface GoogleDto {
  token: string
}

// Legacy request types (for backward compatibility)
export type SignInRequest = SignInDto
export interface SignupRequest {
  name?: string
  user_name: string
  email: string
  password: string
  confirmPassword: string
}
export type VerifyOtpRequest = OtpDto
export type ForgotPasswordRequest = UserEmailDto
export type ResetPasswordRequest = VerifyResetPasswordDto
export type VerifyForgotPasswordOtpRequest = OtpDto
export type ResendOtpRequest = UserEmailDto

// Response types matching API documentation
export interface AuthResponse {
  token: string
  refreshToken: string
  expiresIn?: number
  refreshExpiresIn?: number
  user: User
}

/** Raw Google callback response - backend may return accessToken (new) or token (legacy) */
export interface GoogleAuthApiResponse {
  accessToken?: string
  token?: string
  refreshToken?: string
  expiresIn?: number
  refreshExpiresIn?: number
  user: User
}

export interface OtpVerificationResponse {
  resetToken?: string
}

export interface SignInResponse {
  token: string // Maps to accessToken from API
  refreshToken: string
  user: User
}

export type SignInApiResponse = HttpResponse<AuthResponse>
export type ResetTokenApiResponse = HttpResponse<{ resetToken: string }>

// Additional types for UI forms
export interface ResetPasswordFormValues {
  password: string
  confirmPassword: string
}

export interface PinLocation {
  latitude: number
  longitude: number
  address?: string
}

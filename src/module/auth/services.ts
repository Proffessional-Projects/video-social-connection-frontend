import axiosInstance from '@/api/axiosInstance'
import { ENDPOINTS } from '@/api/endpoints'
import { USER_ROLE } from '@/module/common/constants/common'
import type { HttpResponse } from '@/module/common/types'

import { AUTH_PROVIDER, USER_STATUS } from './constant'
import type {
  AuthResponse,
  ForgotPasswordRequest,
  GoogleAuthApiResponse,
  GoogleDto,
  OtpDto,
  ResendOtpRequest,
  ResetPasswordRequest,
  ResetTokenApiResponse,
  SignInDto,
  SignInRequest,
  SignInResponse,
  SignupDto,
  SignupRequest,
  User,
  UserEmailDto,
  VerifyForgotPasswordOtpRequest,
  VerifyResetPasswordDto
} from './types'

const USE_MOCK_AUTH =
  String(import.meta.env.VITE_USE_MOCK_AUTH ?? '').toLowerCase() === 'true'

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const MOCK_LOGIN = {
  emailOrUsername: 'laiba.raheel+1@geeksofkolachi.com',
  password: 'Test123!'
}

const mockUser = (email: string): User => ({
  _id: 'mock-user-id',
  name: 'Mock User',
  user_name: 'mock-user-name',
  email,
  phone: '+10000000000',
  role: USER_ROLE.CUSTOMER,
  emailVerified: true,
  status: USER_STATUS.ACTIVE,
  provider: AUTH_PROVIDER.CUSTOM,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  contentNiches: []
})

const normalizeAuthResponse = (data: AuthResponse): SignInResponse => {
  const { token, refreshToken = '', user } = data

  return {
    token,
    refreshToken,
    user
  }
}

/** Normalize Google callback response (handles accessToken and legacy token) */
const normalizeGoogleAuthResponse = (
  data: GoogleAuthApiResponse
): SignInResponse => {
  const token = data.accessToken ?? data.token
  if (!token) {
    throw new Error('Invalid auth response: missing access token')
  }

  return {
    token,
    refreshToken: data.refreshToken ?? '',
    user: data.user
  }
}

/**
 * Signup - Creates a new user account
 */
export const signUp = async (
  data: SignupRequest | SignupDto
): Promise<boolean> => {
  if (USE_MOCK_AUTH) {
    await sleep(450)
    return true
  }

  // Convert to SignupDto format (include optional name field)
  const payload: SignupDto = {
    ...(data.name && { name: data.name }),
    user_name: data.user_name,
    email: data.email,
    password: data.password
  }

  const response = await axiosInstance.post<HttpResponse<boolean>>(
    ENDPOINTS.SIGN_UP,
    payload
  )

  return response.data.data ?? true
}

/**
 * Verify signup OTP - Returns token and user data for auto-login
 */
export const verifySignupOtp = async (
  data: OtpDto
): Promise<SignInResponse> => {
  if (USE_MOCK_AUTH) {
    await sleep(450)
    if (data.otp !== '000000') {
      throw new Error('Invalid OTP')
    }
    return {
      token: 'mock-access-token',
      refreshToken: 'mock-refresh-token',
      user: mockUser(data.email)
    }
  }

  const response = await axiosInstance.post<
    HttpResponse<{ token: string; user: User }>
  >(ENDPOINTS.VERIFY_SIGNUP_OTP, data)

  if (!response.data?.data) {
    throw new Error('Invalid response from server')
  }

  return {
    token: response.data.data.token,
    refreshToken: '', // API doesn't return refreshToken in OTP verification
    user: response.data.data.user
  }
}

/**
 * Login - Authenticates user and returns tokens
 */
export const signIn = async (
  data: SignInRequest | SignInDto
): Promise<SignInResponse | null> => {
  if (USE_MOCK_AUTH) {
    await sleep(450)
    if (
      data.emailOrUsername !== MOCK_LOGIN.emailOrUsername ||
      data.password !== MOCK_LOGIN.password
    ) {
      throw new Error('Invalid email or password')
    }
    const mockToken = 'mock-access-token'
    const email = data.emailOrUsername.includes('@')
      ? data.emailOrUsername
      : 'mock@example.com'
    return {
      token: mockToken,
      refreshToken: 'mock-refresh-token',
      user: mockUser(email)
    }
  }

  const response = await axiosInstance.post<HttpResponse<AuthResponse>>(
    ENDPOINTS.SIGN_IN,
    data
  )

  if (!response.data?.data) return null

  return normalizeAuthResponse(response.data.data)
}

/**
 * Forgot password - Sends OTP to user's email
 */
export const forgotPassword = async (
  data: ForgotPasswordRequest | UserEmailDto
): Promise<HttpResponse<null | boolean>> => {
  if (USE_MOCK_AUTH) {
    await sleep(450)
    return {
      data: true,
      status: 200,
      message: 'OTP sent successfully'
    }
  }

  const response = await axiosInstance.post<HttpResponse<null>>(
    ENDPOINTS.FORGOT_PASSWORD,
    data
  )

  return response.data
}

/**
 * Verify forgot password OTP - Returns reset token
 */
export const verifyForgotPasswordOtp = async (
  data: VerifyForgotPasswordOtpRequest | OtpDto
): Promise<ResetTokenApiResponse> => {
  if (USE_MOCK_AUTH) {
    await sleep(450)
    if (data.otp !== '000000') {
      throw new Error('Invalid OTP')
    }
    return {
      data: { resetToken: 'mock-reset-token' },
      status: 200,
      message: 'OTP verified successfully'
    }
  }

  const response = await axiosInstance.post<
    HttpResponse<{ resetToken: string }>
  >(ENDPOINTS.VERIFY_FORGOT_PASSWORD_OTP, data)

  return {
    data: response.data.data,
    status: response.data.status,
    message: response.data.message
  }
}

/**
 * Verify reset password - Resets password using reset token
 */
export const resetPassword = async (
  data: ResetPasswordRequest | VerifyResetPasswordDto
): Promise<boolean> => {
  if (USE_MOCK_AUTH) {
    await sleep(450)
    return true
  }

  const response = await axiosInstance.post<HttpResponse<null>>(
    ENDPOINTS.VERIFY_RESET_PASSWORD,
    data
  )

  return response.data.status === 200
}

/**
 * Google auth callback - Authenticates with Google
 */
export const googleAuthCallback = async (
  data: GoogleDto
): Promise<SignInResponse> => {
  if (USE_MOCK_AUTH) {
    await sleep(450)
    return {
      token: 'mock-google-token',
      refreshToken: 'mock-refresh-token',
      user: {
        ...mockUser('google@example.com'),
        provider: AUTH_PROVIDER.GOOGLE
      }
    }
  }

  const response = await axiosInstance.post<
    HttpResponse<GoogleAuthApiResponse>
  >(ENDPOINTS.GOOGLE_AUTH_CALLBACK, data)

  return normalizeGoogleAuthResponse(response.data.data)
}

/**
 * Resend OTP - Resends OTP to user's email
 */
export const resendOtp = async (
  data: ResendOtpRequest | UserEmailDto
): Promise<boolean> => {
  if (USE_MOCK_AUTH) {
    await sleep(450)
    return true
  }

  const response = await axiosInstance.post<HttpResponse<boolean>>(
    ENDPOINTS.RESEND_OTP,
    data
  )

  return response.data.data ?? true
}

/**
 * Resend signup OTP - Resends signup OTP to user's email
 */
export const resendSignupOtp = async (
  data: ResendOtpRequest | UserEmailDto
): Promise<HttpResponse<boolean>> => {
  if (USE_MOCK_AUTH) {
    await sleep(450)
    return {
      data: true,
      status: 200,
      message: 'OTP sent successfully'
    }
  }

  const response = await axiosInstance.post<HttpResponse<boolean>>(
    ENDPOINTS.RESEND_SIGNUP_OTP,
    data
  )

  return response.data
}

/**
 * Resend forgot password OTP - Resends forgot password OTP to user's email
 */
export const resendForgotPasswordOtp = async (
  data: ResendOtpRequest | UserEmailDto
): Promise<HttpResponse<boolean>> => {
  if (USE_MOCK_AUTH) {
    await sleep(450)
    return {
      data: true,
      status: 200,
      message: 'OTP sent successfully'
    }
  }

  const response = await axiosInstance.post<HttpResponse<boolean>>(
    ENDPOINTS.RESEND_FORGOT_PASSWORD_OTP,
    data
  )

  return response.data
}

/**
 * Get authenticated user - Returns current user (includes isOnboarded, contentNiches)
 */
export const getAuthenticatedUser = async (): Promise<User | null> => {
  if (USE_MOCK_AUTH) {
    await sleep(200)
    return mockUser('mock@example.com')
  }

  const response = await axiosInstance.get<HttpResponse<User>>(
    ENDPOINTS.GET_AUTHENTICATED_USER
  )

  return response.data?.data ?? null
}

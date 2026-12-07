import toast from 'react-hot-toast'

import { REACT_QUERY_KEYS } from '@/api/queryKeys'
import { RESET_PASSWORD_STORAGE_KEY } from '@/module/auth/constant'
import {
  forgotPassword,
  getAuthenticatedUser,
  googleAuthCallback,
  resendForgotPasswordOtp,
  resendOtp,
  resendSignupOtp,
  resetPassword,
  signIn,
  signUp,
  verifyForgotPasswordOtp,
  verifySignupOtp
} from '@/module/auth/services'
import {
  getLocalStorageItem,
  setLocalStorageItem
} from '@/module/common/utils/common'
import { useMutation, useQuery } from '@tanstack/react-query'

import type { HttpResponse } from '../common/types'

import { useAuthStore } from './store'
import type {
  ForgotPasswordRequest,
  GoogleDto,
  ResendOtpRequest,
  ResetPasswordFormValues,
  ResetPasswordRequest,
  ResetTokenApiResponse,
  SignInRequest,
  SignInResponse,
  SignupDto,
  SignupRequest,
  User,
  VerifyForgotPasswordOtpRequest,
  VerifyOtpRequest
} from './types'

export const useLogin = () => {
  const { setAuthStorage } = useAuthStore()

  const USE_MOCK_AUTH =
    String(import.meta.env.VITE_USE_MOCK_AUTH ?? '').toLowerCase() === 'true'

  return useMutation<
    SignInResponse | null,
    Error,
    SignInRequest & { rememberMe?: boolean }
  >({
    mutationFn: ({ ...payload }) => signIn(payload),
    onSuccess: (data, variables) => {
      if (data) {
        setAuthStorage(data, variables.rememberMe)
      }
    },
    onError: (error) => {
      // Real API errors are already toasted by axios interceptor; mock errors aren't.
      if (USE_MOCK_AUTH) toast.error(error.message)
    }
  })
}

export const useSignup = () => {
  return useMutation<boolean, Error, SignupRequest | SignupDto>({
    mutationFn: signUp
  })
}

export const useVerifyOtp = () => {
  return useMutation<SignInResponse, Error, VerifyOtpRequest>({
    mutationFn: verifySignupOtp
  })
}

export const useForgotPassword = () => {
  return useMutation<
    HttpResponse<null | boolean>,
    Error,
    ForgotPasswordRequest
  >({
    mutationFn: forgotPassword
  })
}

export const useResendOtp = () => {
  return useMutation<boolean, Error, ResendOtpRequest>({
    mutationFn: resendOtp
  })
}

export const useResendSignupOtp = () => {
  return useMutation<HttpResponse<boolean>, Error, ResendOtpRequest>({
    mutationFn: resendSignupOtp
  })
}

export const useResendForgotPasswordOtp = () => {
  return useMutation<HttpResponse<boolean>, Error, ResendOtpRequest>({
    mutationFn: resendForgotPasswordOtp
  })
}

export const useVerifyForgotPasswordOtp = () => {
  return useMutation<
    ResetTokenApiResponse,
    Error,
    VerifyForgotPasswordOtpRequest
  >({
    mutationFn: verifyForgotPasswordOtp,
    onSuccess: (data, variables) => {
      const token = data.data.resetToken
      if (token) {
        setLocalStorageItem(RESET_PASSWORD_STORAGE_KEY, {
          email: variables.email,
          token
        })
      }
    }
  })
}

export const useResetPassword = () => {
  const { clearAuth } = useAuthStore()

  return useMutation<boolean, Error, ResetPasswordFormValues>({
    mutationFn: async ({ password }) => {
      const stored = getLocalStorageItem<{
        email: string
        token: string
      }>(RESET_PASSWORD_STORAGE_KEY)

      if (!stored?.email || !stored?.token) {
        throw new Error(
          'Reset token is missing. Please restart the reset flow.'
        )
      }

      const payload: ResetPasswordRequest = {
        email: stored.email,
        password,
        token: stored.token
      }

      const response = await resetPassword(payload)

      // Clear auth storage to invalidate all sessions
      if (response) {
        clearAuth()
      }

      return response
    }
  })
}

/**
 * Google Authentication - Authenticate with Google OAuth
 */
export const useGoogleAuth = () => {
  const { setAuthStorage } = useAuthStore()

  return useMutation<SignInResponse, Error, GoogleDto>({
    mutationFn: googleAuthCallback,
    onSuccess: (data) => {
      setAuthStorage(data)
    }
  })
}

export const useGetAuthenticatedUser = (enabled = true) => {
  return useQuery<User | null, Error>({
    queryKey: [REACT_QUERY_KEYS.AUTHENTICATED_USER],
    queryFn: getAuthenticatedUser,
    enabled
  })
}

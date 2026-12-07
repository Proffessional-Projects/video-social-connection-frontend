import axiosInstance from '@/api/axiosInstance'
import { ENDPOINTS } from '@/api/endpoints'
import { useAuthStore } from '@/module/auth/store'
import type { User } from '@/module/auth/types'

import type {
  ChangeOrDeletePasswordApiResponse,
  ChangePasswordRequest,
  DeleteAccountRequest,
  GetUserApiResponse,
  UpdateUserApiResponse,
  UpdateUserDto
} from './types'

const USE_MOCK_SETTINGS =
  String(import.meta.env.VITE_USE_MOCK_AUTH ?? '').toLowerCase() === 'true'

let mockUser: User | null = null

const getMockUser = (): User | null => {
  if (mockUser) return mockUser

  const storeUser = useAuthStore.getState().authStorage?.user ?? null
  mockUser = storeUser
  return mockUser
}

export const updateUser = async (data: UpdateUserDto): Promise<User | null> => {
  if (USE_MOCK_SETTINGS) {
    const current = getMockUser()
    if (!current) return null

    mockUser = {
      ...current,
      ...data,
      updatedAt: new Date().toISOString()
    }

    return mockUser
  }

  const response = await axiosInstance.patch<UpdateUserApiResponse>(
    ENDPOINTS.USER_PROFILE,
    data
  )

  return response.data?.data ?? null
}

export const getUser = async (): Promise<User | null> => {
  if (USE_MOCK_SETTINGS) {
    return getMockUser()
  }

  const response = await axiosInstance.get<GetUserApiResponse>(
    ENDPOINTS.GET_AUTHENTICATED_USER
  )

  return response.data?.data ?? null
}

export const changePassword = async (
  data: ChangePasswordRequest
): Promise<null> => {
  if (USE_MOCK_SETTINGS) {
    // In mock mode we just accept the request.
    return null
  }

  const response = await axiosInstance.post<ChangeOrDeletePasswordApiResponse>(
    ENDPOINTS.CHANGE_PASSWORD,
    data
  )

  return response.data?.data ?? null
}

export const deleteAccount = async (
  data: DeleteAccountRequest
): Promise<null> => {
  if (USE_MOCK_SETTINGS) {
    // In mock mode we just accept the request.
    return null
  }

  const response =
    await axiosInstance.delete<ChangeOrDeletePasswordApiResponse>(
      ENDPOINTS.USER,
      { data }
    )

  return response.data?.data ?? null
}

export const sendDeleteAccountOtp = async (): Promise<void> => {
  await axiosInstance.post(ENDPOINTS.DELETE_ACCOUNT_SEND_OTP)
}

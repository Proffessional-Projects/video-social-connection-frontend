import { useEffect } from 'react'

import { useAuthStore } from '@/module/auth/store'
import type { User } from '@/module/auth/types'
import {
  useMutation,
  useQuery,
  type UseQueryResult
} from '@tanstack/react-query'

import {
  changePassword,
  deleteAccount,
  getUser,
  sendDeleteAccountOtp,
  updateUser
} from './services'
import type {
  ChangePasswordRequest,
  DeleteAccountRequest,
  UpdateUserDto
} from './types'

export const useSettingsUser = (): UseQueryResult<User | null, Error> => {
  const { authStorage, setAuthStorage } = useAuthStore()
  const queryKey = ['settings', 'user']

  const userQuery = useQuery<User | null, Error, User | null, typeof queryKey>({
    queryKey,
    queryFn: () => getUser(),
    enabled: Boolean(authStorage)
  })

  useEffect(() => {
    const { data } = userQuery
    if (!data || !authStorage) return

    const current = authStorage.user
    if (current?._id === data._id && current?.updatedAt === data.updatedAt) {
      return
    }

    setAuthStorage({
      ...authStorage,
      user: data
    })
  }, [authStorage, setAuthStorage, userQuery])

  return userQuery
}

export const useUpdateUser = () => {
  const { authStorage, setAuthStorage } = useAuthStore()

  return useMutation<User | null, Error, UpdateUserDto>({
    mutationFn: updateUser,
    onSuccess: async (data) => {
      if (data && authStorage) {
        // Refetch the latest user data to ensure we have the most up-to-date information
        const refreshedUser = await getUser()

        if (refreshedUser) {
          setAuthStorage({
            ...authStorage,
            user: refreshedUser
          })
        } else {
          // Fallback to the data returned from update if refetch fails
          setAuthStorage({
            ...authStorage,
            user: data
          })
        }
      }
    }
  })
}

export const useChangePassword = () => {
  return useMutation<null, Error, ChangePasswordRequest>({
    mutationFn: changePassword
  })
}

export const useDeleteAccount = () => {
  const { logout } = useAuthStore()

  return useMutation<null, Error, DeleteAccountRequest>({
    mutationFn: deleteAccount,
    onSuccess: () => {
      // Clear all user data and logout after successful deletion
      logout()
    }
  })
}

export const useSendDeleteAccountOtp = () => {
  return useMutation<void, Error, void>({
    mutationFn: () => sendDeleteAccountOtp()
  })
}

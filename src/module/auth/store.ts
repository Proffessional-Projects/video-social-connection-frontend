import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import { AUTH_STORAGE_KEY } from '@/module/auth/constant'
import { ROUTES } from '@/routes'

import type { SignInResponse, User } from './types'

interface AuthState {
  user: User | null
  token: string | null
  authStorage: SignInResponse | null
  rememberMe: boolean
  setAuthStorage: (auth: SignInResponse, rememberMe?: boolean) => void
  getUser: () => User | null
  getToken: () => string | null
  clearAuth: () => void
  logout: () => void
  isAuthenticated: () => boolean
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      authStorage: null,
      user: null,
      token: null,
      rememberMe: false,
      setAuthStorage: (auth, rememberMe) => {
        const resolvedRememberMe =
          typeof rememberMe === 'boolean' ? rememberMe : get().rememberMe

        set({
          authStorage: auth,
          user: auth.user,
          token: auth.token,
          rememberMe: resolvedRememberMe
        })
      },
      getUser: () => get().user,
      getToken: () => get().token,
      clearAuth: () => {
        set({ authStorage: null, user: null, token: null })
      },
      logout: () => {
        get().clearAuth()
        window.location.assign(`${window.location.origin}${ROUTES.SIGN_IN}`)
      },
      isAuthenticated: () => get().token !== null
    }),
    {
      name: AUTH_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage)
    }
  )
)

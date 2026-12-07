import { useCallback, useState } from 'react'

import { APP_PASSWORD_STORAGE_KEY } from '@/constants/app'

const getAppPassword = (): string =>
  (import.meta.env.VITE_APP_PASSWORD as string) ?? ''

const getIsUnlocked = (): boolean => {
  const password = getAppPassword()
  if (!password) return true
  return sessionStorage.getItem(APP_PASSWORD_STORAGE_KEY) === 'true'
}

export const useAppPassword = () => {
  const [isUnlocked, setIsUnlocked] = useState(getIsUnlocked)

  const unlock = useCallback((password: string): boolean => {
    const expected = getAppPassword()
    if (!expected || password !== expected) return false
    sessionStorage.setItem(APP_PASSWORD_STORAGE_KEY, 'true')
    setIsUnlocked(true)
    return true
  }, [])

  const isPasswordRequired = getAppPassword().length > 0

  return { isUnlocked, isPasswordRequired, unlock }
}

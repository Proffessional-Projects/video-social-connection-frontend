import { useCallback, useEffect, useRef, useState } from 'react'

export type LoaderOptions = {
  message?: string
  variant?: 'ring' | 'bouncy' | 'infinity' | 'dotStream' | 'zoomies'
  minDisplayTime?: number
}

export type UseInteractiveLoaderReturn = {
  isLoading: boolean
  showLoader: (options?: LoaderOptions) => void
  hideLoader: () => void
  loaderOptions: LoaderOptions
}

const DEFAULT_LOADER_OPTIONS: LoaderOptions = {}

/**
 * Hook to manage interactive loader state
 * @param defaultOptions - Default options for the loader
 * @returns Object with loader state and control functions
 */
export const useInteractiveLoader = (
  defaultOptions: LoaderOptions = DEFAULT_LOADER_OPTIONS
): UseInteractiveLoaderReturn => {
  const [isLoading, setIsLoading] = useState(false)
  const [loaderOptions, setLoaderOptions] =
    useState<LoaderOptions>(defaultOptions)

  // Refs keep callbacks stable (prevents infinite effect loops in pages that depend on showLoader/hideLoader)
  const defaultOptionsRef = useRef(defaultOptions)
  const loaderOptionsRef = useRef(loaderOptions)
  const showStartTimeRef = useRef<number | null>(null)
  const hideTimeoutRef = useRef<number | null>(null)

  useEffect(() => {
    defaultOptionsRef.current = defaultOptions
  }, [defaultOptions])

  useEffect(() => {
    loaderOptionsRef.current = loaderOptions
  }, [loaderOptions])

  const showLoader = useCallback((options?: LoaderOptions) => {
    // Cancel any pending hide to avoid flicker
    if (hideTimeoutRef.current != null) {
      window.clearTimeout(hideTimeoutRef.current)
      hideTimeoutRef.current = null
    }

    setLoaderOptions({ ...defaultOptionsRef.current, ...options })
    setIsLoading(true)
    showStartTimeRef.current = Date.now()
  }, [])

  const hideLoader = useCallback(() => {
    const minDisplayTime = loaderOptionsRef.current.minDisplayTime ?? 500
    const showStartTime = showStartTimeRef.current

    // If we're already hiding, do nothing.
    if (hideTimeoutRef.current != null) return

    if (showStartTime != null) {
      const elapsedTime = Date.now() - showStartTime
      const remainingTime = Math.max(0, minDisplayTime - elapsedTime)

      hideTimeoutRef.current = window.setTimeout(() => {
        setIsLoading(false)
        showStartTimeRef.current = null
        hideTimeoutRef.current = null
      }, remainingTime)
      return
    }

    setIsLoading(false)
  }, [])

  return {
    isLoading,
    showLoader,
    hideLoader,
    loaderOptions
  }
}

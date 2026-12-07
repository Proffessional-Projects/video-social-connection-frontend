import { createContext, type ReactNode, useContext } from 'react'

import InteractiveLoader from './components/InteractiveLoader'
import { useInteractiveLoader } from './hooks'

export type LoaderVariant =
  | 'ring'
  | 'bouncy'
  | 'infinity'
  | 'dotStream'
  | 'zoomies'

export type LoaderContextType = {
  isLoading: boolean
  showLoader: (options?: {
    message?: string
    variant?: LoaderVariant
    minDisplayTime?: number
  }) => void
  hideLoader: () => void
}

const LoaderContext = createContext<LoaderContextType | undefined>(undefined)

type LoaderProviderProps = {
  children: ReactNode
}

/**
 * Global Loader Provider. Wrap your app with this to access the loader anywhere.
 *
 * In main.tsx:
 * ```tsx
 * import { LoaderProvider } from '@/module/loader'
 * <LoaderProvider><App /></LoaderProvider>
 * ```
 *
 * In any component:
 * ```tsx
 * import { useLoader } from '@/module/loader'
 * const { showLoader, hideLoader } = useLoader()
 * showLoader({ message: 'Processing...' })
 * ```
 */
export const LoaderProvider = ({ children }: LoaderProviderProps) => {
  const { isLoading, showLoader, hideLoader, loaderOptions } =
    useInteractiveLoader()

  return (
    <LoaderContext.Provider value={{ isLoading, showLoader, hideLoader }}>
      {children}
      <InteractiveLoader
        isLoading={isLoading}
        message={loaderOptions.message}
        variant={loaderOptions.variant}
      />
    </LoaderContext.Provider>
  )
}

/**
 * Hook to access the global loader. Must be used within LoaderProvider.
 */
export const useLoader = (): LoaderContextType => {
  const context = useContext(LoaderContext)
  if (!context) {
    throw new Error('useLoader must be used within LoaderProvider')
  }
  return context
}

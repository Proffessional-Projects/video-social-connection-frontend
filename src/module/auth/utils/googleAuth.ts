/**
 * Google Authentication Utility
 *
 * Handles Google Sign-In using Google Identity Services (GIS)
 * Gets access token and sends it to backend for authentication
 */

declare global {
  interface Window {
    google?: {
      accounts: {
        oauth2: {
          initTokenClient: (config: {
            client_id: string
            scope: string
            callback: (response: {
              access_token?: string
              error?: string
            }) => void
          }) => {
            requestAccessToken: () => void
          }
        }
      }
    }
  }
}

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || ''

/**
 * Initialize Google Sign-In
 * Loads Google Identity Services script if not already loaded
 */
export const initializeGoogleAuth = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    // Check if already loaded
    if (window.google?.accounts?.oauth2) {
      resolve()
      return
    }

    // Check if script is already in DOM
    const existingScript = document.querySelector(
      'script[src*="accounts.google.com/gsi/client"]'
    )
    if (existingScript) {
      // Wait for it to load
      existingScript.addEventListener('load', () => resolve())
      existingScript.addEventListener('error', reject)
      return
    }

    // Load Google Identity Services script
    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.defer = true
    script.onload = () => resolve()
    script.onerror = reject
    document.head.appendChild(script)
  })
}

/**
 * Get Google access token for authentication
 * Uses Google Identity Services Token Model
 */
export const getGoogleAccessToken = (): Promise<string> => {
  return new Promise((resolve, reject) => {
    if (!GOOGLE_CLIENT_ID) {
      reject(new Error('Google Client ID is not configured'))
      return
    }

    if (!window.google?.accounts?.oauth2) {
      reject(new Error('Google Identity Services not loaded'))
      return
    }

    const tokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: GOOGLE_CLIENT_ID,
      scope: 'openid profile email', // Required scopes for authentication
      callback: (response) => {
        if (response.error) {
          reject(new Error(response.error))
          return
        }
        if (response.access_token) {
          resolve(response.access_token)
        } else {
          reject(new Error('No access token received'))
        }
      }
    })

    // Request access token (must be triggered by user interaction)
    tokenClient.requestAccessToken()
  })
}

/**
 * Handle Google Sign-In button click
 * Initializes Google Auth if needed, then gets token
 */
export const handleGoogleSignIn = async (): Promise<string> => {
  try {
    // Initialize Google Auth if not already loaded
    await initializeGoogleAuth()

    // Get access token
    const token = await getGoogleAccessToken()

    return token
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : 'Failed to sign in with Google'
    )
  }
}

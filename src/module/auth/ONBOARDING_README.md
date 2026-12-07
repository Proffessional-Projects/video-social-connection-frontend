# Onboarding Module - Complete API Documentation

## Table of Contents

- [Overview](#overview)
- [Request Types](#request-types)
- [Response Types](#response-types)
- [Endpoints](#endpoints)
- [Onboarding Flow](#onboarding-flow)
- [Integration Examples](#integration-examples)
- [Error Handling](#error-handling)

---

## Overview

The Onboarding module helps users complete their profile setup by:

1. Selecting content niches (interests/categories)
2. Connecting social media accounts (TikTok, Instagram, YouTube)
3. Tracking onboarding completion status

**Important:** Users must have at least one social media connection before they can save their content niches.

---

## Request Types

### SaveNichesDto

```typescript
interface SaveNichesDto {
  niches: string[] // Required, array of strings, minimum 1 item
}
```

**Validation Rules:**

- Must be an array
- Must contain at least 1 niche
- Each niche must be a string
- All niches must be from the available niches list

---

## Response Types

### Standard Response Structure

All endpoints return a standardized response format:

```typescript
interface HttpResponse<T> {
  data: T // Response data (can be null, object, or array)
  status: number // HTTP status code
  message: string // Success or error message
}
```

### Available Niches Response

```typescript
interface AvailableNichesResponse {
  data: string[] // Array of available niche names
  status: 200
  message: string
}
```

### Save Niches Response

```typescript
interface SaveNichesResponse {
  data: {
    contentNiches: string[] // Array of saved niche names
  }
  status: 200
  message: string
}
```

### Social Connection Status Response

```typescript
interface SocialConnectionStatusResponse {
  data: {
    isYoutubeConnected: boolean // YouTube connection status
    isInstagramConnected: boolean // Instagram connection status
    isTiktokConnected: boolean // TikTok connection status
  }
  status: 200
  message: string
}
```

---

## Available Content Niches

The following niches are available for selection:

1. `Gaming`
2. `Beauty & Fashion`
3. `Fitness & Health`
4. `Food & Cooking`
5. `Tech & Gadgets`
6. `Travel`
7. `Comedy`
8. `Education`
9. `Music`
10. `Art & Design`
11. `Business`
12. `Lifestyle`

---

## Endpoints

### 1. Get Available Niches

```http
GET /onboarding/niches
Authorization: Bearer <accessToken>
```

**Description:** Retrieves the list of all available content niches that users can select from.

**Response:**

```json
{
  "data": [
    "Gaming",
    "Beauty & Fashion",
    "Fitness & Health",
    "Food & Cooking",
    "Tech & Gadgets",
    "Travel",
    "Comedy",
    "Education",
    "Music",
    "Art & Design",
    "Business",
    "Lifestyle"
  ],
  "status": 200,
  "message": "Content niches fetched successfully."
}
```

---

### 2. Save Content Niches

```http
POST /onboarding/complete
Authorization: Bearer <accessToken>
Content-Type: application/json
```

**Description:** Saves the selected content niches for the authenticated user. **Requires at least one social media connection.**

**Request Body:**

```json
{
  "niches": ["Gaming", "Tech & Gadgets", "Education"]
}
```

**Success Response:**

```json
{
  "data": {
    "contentNiches": ["Gaming", "Tech & Gadgets", "Education"]
  },
  "status": 200,
  "message": "Content niches saved successfully."
}
```

**Error Responses:**

**400 Bad Request - Invalid Niche:**

```json
{
  "data": {
    "invalidNiches": ["Invalid Niche Name"]
  },
  "status": 400,
  "message": "Invalid content niche selected."
}
```

**403 Forbidden - No Social Connections:**

```json
{
  "data": null,
  "status": 403,
  "message": "No social media connections found."
}
```

**404 Not Found - User Not Found:**

```json
{
  "data": null,
  "status": 404,
  "message": "User not found"
}
```

---

### 3. Get Social Connection Status

```http
GET /onboarding/social-connections
Authorization: Bearer <accessToken>
```

**Description:** Retrieves the social media connection status for the authenticated user. Shows which platforms (TikTok, Instagram, YouTube) are connected.

**Response:**

```json
{
  "data": {
    "isYoutubeConnected": true,
    "isInstagramConnected": false,
    "isTiktokConnected": true
  },
  "status": 200,
  "message": "Social media connection status fetched successfully."
}
```

**Error Response:**

**404 Not Found - User Not Found:**

```json
{
  "data": null,
  "status": 404,
  "message": "User not found"
}
```

---

## Onboarding Flow

### Complete Onboarding Process

```
1. User logs in
   → POST /auth/login
   → Receive accessToken

2. Check social connection status
   → GET /onboarding/social-connections
   → Check which platforms are connected

3. Connect social media accounts (if needed)
   → GET /oauth/:platform/authorize
   → User authorizes on platform
   → GET /oauth/:platform/callback (handled by backend)
   → Redirects to frontend with success/error

4. Get available niches
   → GET /onboarding/niches
   → Display niches to user

5. Save selected niches
   → POST /onboarding/complete
   → Onboarding complete!
```

### Social Media Connection Flow

The onboarding process requires social media connections. Here's how to connect platforms:

#### Step 1: Initiate OAuth Flow

```http
GET /oauth/:platform/authorize
Authorization: Bearer <accessToken>
```

**Platform Options:**

- `tiktok` - TikTok platform
- `instagram` - Instagram platform
- `youtube` - YouTube platform

**Response:**

```json
{
  "data": {
    "authUrl": "https://www.tiktok.com/v2/auth/authorize/?client_key=...",
    "state": "base64-encoded-state-string"
  },
  "status": 200,
  "message": "Authorization URL generated successfully."
}
```

#### Step 2: Redirect User to Authorization URL

Redirect the user to the `authUrl` from the response. The user will authorize your app on the platform.

#### Step 3: Handle Callback

The platform will redirect to:

```
GET /oauth/:platform/callback?code=AUTHORIZATION_CODE&state=STATE_STRING
```

**Note:** This endpoint is handled by the backend and will redirect to your frontend:

- Success: `${FRONTEND_URL}/onboarding?platform={platform}&success=true`
- Error: `${FRONTEND_URL}/onboarding?error={error_code}`

#### Step 4: Verify Connection

After successful callback, check connection status:

```http
GET /onboarding/social-connections
Authorization: Bearer <accessToken>
```

---

## Integration Examples

### TypeScript/JavaScript Example

```typescript
// API Client Configuration
const API_BASE_URL = 'https://api.example.com'

interface ApiResponse<T> {
  data: T
  status: number
  message: string
}

// Get Available Niches
async function getAvailableNiches(
  accessToken: string
): Promise<ApiResponse<string[]>> {
  const response = await fetch(`${API_BASE_URL}/onboarding/niches`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    }
  })

  return response.json()
}

// Get Social Connection Status
async function getSocialConnectionStatus(accessToken: string): Promise<
  ApiResponse<{
    isYoutubeConnected: boolean
    isInstagramConnected: boolean
    isTiktokConnected: boolean
  }>
> {
  const response = await fetch(
    `${API_BASE_URL}/onboarding/social-connections`,
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      }
    }
  )

  return response.json()
}

// Save Content Niches
async function saveNiches(
  accessToken: string,
  niches: string[]
): Promise<ApiResponse<{ contentNiches: string[] }>> {
  const response = await fetch(`${API_BASE_URL}/onboarding/complete`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ niches })
  })

  return response.json()
}

// Initiate Social Media OAuth
async function initiateOAuth(
  accessToken: string,
  platform: 'tiktok' | 'instagram' | 'youtube'
): Promise<ApiResponse<{ authUrl: string; state: string }>> {
  const response = await fetch(`${API_BASE_URL}/oauth/${platform}/authorize`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    }
  })

  return response.json()
}
```

### React Hook Example

```typescript
import { useState, useEffect } from 'react'

interface OnboardingState {
  availableNiches: string[]
  selectedNiches: string[]
  socialConnections: {
    isYoutubeConnected: boolean
    isInstagramConnected: boolean
    isTiktokConnected: boolean
  }
  isLoading: boolean
  error: string | null
}

export function useOnboarding(accessToken: string) {
  const [state, setState] = useState<OnboardingState>({
    availableNiches: [],
    selectedNiches: [],
    socialConnections: {
      isYoutubeConnected: false,
      isInstagramConnected: false,
      isTiktokConnected: false
    },
    isLoading: true,
    error: null
  })

  useEffect(() => {
    if (!accessToken) return

    // Load initial data
    const loadData = async () => {
      try {
        const [nichesResult, connectionsResult] = await Promise.all([
          getAvailableNiches(accessToken),
          getSocialConnectionStatus(accessToken)
        ])

        if (nichesResult.status === 200) {
          setState((prev) => ({
            ...prev,
            availableNiches: nichesResult.data
          }))
        }

        if (connectionsResult.status === 200) {
          setState((prev) => ({
            ...prev,
            socialConnections: connectionsResult.data
          }))
        }
      } catch (error) {
        setState((prev) => ({
          ...prev,
          error: 'Failed to load onboarding data'
        }))
      } finally {
        setState((prev) => ({ ...prev, isLoading: false }))
      }
    }

    loadData()
  }, [accessToken])

  const selectNiche = (niche: string) => {
    setState((prev) => ({
      ...prev,
      selectedNiches: prev.selectedNiches.includes(niche)
        ? prev.selectedNiches.filter((n) => n !== niche)
        : [...prev.selectedNiches, niche]
    }))
  }

  const saveNiches = async () => {
    if (state.selectedNiches.length === 0) {
      setState((prev) => ({
        ...prev,
        error: 'Please select at least one niche'
      }))
      return
    }

    try {
      setState((prev) => ({ ...prev, isLoading: true, error: null }))
      const result = await saveNiches(accessToken, state.selectedNiches)

      if (result.status === 200) {
        // Success - onboarding complete
        return { success: true, data: result.data }
      } else {
        setState((prev) => ({
          ...prev,
          error: result.message
        }))
        return { success: false, error: result.message }
      }
    } catch (error) {
      setState((prev) => ({
        ...prev,
        error: 'Failed to save niches'
      }))
      return { success: false, error: 'Failed to save niches' }
    } finally {
      setState((prev) => ({ ...prev, isLoading: false }))
    }
  }

  const connectSocialPlatform = async (
    platform: 'tiktok' | 'instagram' | 'youtube'
  ) => {
    try {
      const result = await initiateOAuth(accessToken, platform)
      if (result.status === 200) {
        // Redirect user to authorization URL
        window.location.href = result.data.authUrl
      }
    } catch (error) {
      setState((prev) => ({
        ...prev,
        error: `Failed to initiate ${platform} connection`
      }))
    }
  }

  const hasSocialConnection = () => {
    return (
      state.socialConnections.isYoutubeConnected ||
      state.socialConnections.isInstagramConnected ||
      state.socialConnections.isTiktokConnected
    )
  }

  return {
    ...state,
    selectNiche,
    saveNiches,
    connectSocialPlatform,
    hasSocialConnection
  }
}
```

### React Component Example

```typescript
import React from 'react';
import { useOnboarding } from './hooks/useOnboarding';

interface OnboardingPageProps {
  accessToken: string;
}

export const OnboardingPage: React.FC<OnboardingPageProps> = ({ accessToken }) => {
  const {
    availableNiches,
    selectedNiches,
    socialConnections,
    isLoading,
    error,
    selectNiche,
    saveNiches,
    connectSocialPlatform,
    hasSocialConnection,
  } = useOnboarding(accessToken);

  const handleSave = async () => {
    if (!hasSocialConnection()) {
      alert('Please connect at least one social media account first');
      return;
    }

    const result = await saveNiches();
    if (result.success) {
      alert('Onboarding completed successfully!');
      // Redirect to dashboard or next page
    }
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="onboarding-container">
      <h1>Complete Your Profile</h1>

      {/* Social Connections Section */}
      <section className="social-connections">
        <h2>Connect Social Media</h2>
        <p>Connect at least one platform to continue</p>

        <div className="platform-buttons">
          <button
            onClick={() => connectSocialPlatform('youtube')}
            disabled={socialConnections.isYoutubeConnected}
            className={socialConnections.isYoutubeConnected ? 'connected' : ''}
          >
            {socialConnections.isYoutubeConnected ? '✓ YouTube Connected' : 'Connect YouTube'}
          </button>

          <button
            onClick={() => connectSocialPlatform('instagram')}
            disabled={socialConnections.isInstagramConnected}
            className={socialConnections.isInstagramConnected ? 'connected' : ''}
          >
            {socialConnections.isInstagramConnected ? '✓ Instagram Connected' : 'Connect Instagram'}
          </button>

          <button
            onClick={() => connectSocialPlatform('tiktok')}
            disabled={socialConnections.isTiktokConnected}
            className={socialConnections.isTiktokConnected ? 'connected' : ''}
          >
            {socialConnections.isTiktokConnected ? '✓ TikTok Connected' : 'Connect TikTok'}
          </button>
        </div>
      </section>

      {/* Content Niches Section */}
      <section className="content-niches">
        <h2>Select Your Content Niches</h2>
        <p>Choose the topics you're interested in (select at least one)</p>

        <div className="niches-grid">
          {availableNiches.map((niche) => (
            <button
              key={niche}
              onClick={() => selectNiche(niche)}
              className={selectedNiches.includes(niche) ? 'selected' : ''}
            >
              {niche}
            </button>
          ))}
        </div>

        <div className="selected-count">
          Selected: {selectedNiches.length} niche(s)
        </div>
      </section>

      {/* Error Display */}
      {error && <div className="error">{error}</div>}

      {/* Save Button */}
      <button
        onClick={handleSave}
        disabled={!hasSocialConnection() || selectedNiches.length === 0}
        className="save-button"
      >
        Complete Onboarding
      </button>
    </div>
  );
};
```

### Complete Onboarding Flow Example

```typescript
async function completeOnboardingFlow(accessToken: string) {
  try {
    // Step 1: Check social connections
    const connectionsResult = await getSocialConnectionStatus(accessToken)

    if (connectionsResult.status !== 200) {
      throw new Error('Failed to check social connections')
    }

    const { isYoutubeConnected, isInstagramConnected, isTiktokConnected } =
      connectionsResult.data

    // Step 2: Ensure at least one connection exists
    if (!isYoutubeConnected && !isInstagramConnected && !isTiktokConnected) {
      console.log(
        'No social connections found. User needs to connect a platform first.'
      )
      // Guide user to connect a platform
      return { step: 'connect-social', connections: connectionsResult.data }
    }

    // Step 3: Get available niches
    const nichesResult = await getAvailableNiches(accessToken)

    if (nichesResult.status !== 200) {
      throw new Error('Failed to fetch available niches')
    }

    // Step 4: User selects niches (in UI)
    // For this example, we'll use predefined selections
    const selectedNiches = ['Gaming', 'Tech & Gadgets']

    // Step 5: Save niches
    const saveResult = await saveNiches(accessToken, selectedNiches)

    if (saveResult.status === 200) {
      console.log('Onboarding completed successfully!')
      return {
        success: true,
        savedNiches: saveResult.data.contentNiches
      }
    } else {
      throw new Error(saveResult.message)
    }
  } catch (error) {
    console.error('Onboarding flow error:', error)
    return {
      success: false,
      error: error.message
    }
  }
}
```

### Handling OAuth Callback (Frontend)

```typescript
// In your frontend callback handler (e.g., /onboarding page)
useEffect(() => {
  const urlParams = new URLSearchParams(window.location.search)
  const platform = urlParams.get('platform')
  const success = urlParams.get('success')
  const error = urlParams.get('error')

  if (success === 'true' && platform) {
    // OAuth connection successful
    console.log(`${platform} connected successfully`)
    // Refresh social connections status
    refreshSocialConnections()
    // Clear URL parameters
    window.history.replaceState({}, document.title, '/onboarding')
  } else if (error) {
    // OAuth connection failed
    console.error('OAuth error:', error)
    showError(`Failed to connect ${platform}: ${error}`)
    // Clear URL parameters
    window.history.replaceState({}, document.title, '/onboarding')
  }
}, [])
```

---

## Error Handling

### Common Error Responses

#### 400 Bad Request - Invalid Niche

```json
{
  "data": {
    "invalidNiches": ["Invalid Niche", "Another Invalid"]
  },
  "status": 400,
  "message": "Invalid content niche selected."
}
```

**Solution:** Ensure all niches in the request are from the available niches list.

#### 403 Forbidden - No Social Connections

```json
{
  "data": null,
  "status": 403,
  "message": "No social media connections found."
}
```

**Solution:** User must connect at least one social media platform before saving niches.

#### 404 Not Found - User Not Found

```json
{
  "data": null,
  "status": 404,
  "message": "User not found"
}
```

**Solution:** Ensure the access token is valid and the user exists.

#### 500 Internal Server Error

```json
{
  "data": null,
  "status": 500,
  "message": "Failed to save onboarding data."
}
```

**Solution:** Retry the request or contact support if the issue persists.

### Error Messages Reference

- `INVALID_NICHE`: "Invalid content niche selected."
- `FETCH_FAILED`: "Failed to fetch onboarding data."
- `SAVE_FAILED`: "Failed to save onboarding data."
- `STATUS_FETCH_FAILED`: "Failed to fetch onboarding status."
- `NO_SOCIAL_CONNECTIONS`: "No social media connections found."

---

## Validation Rules

### Save Niches Validation

1. **Array Required**: `niches` must be an array
2. **Minimum Length**: Array must contain at least 1 niche
3. **String Items**: Each niche must be a string
4. **Valid Niches**: All niches must be from the available niches list:
   - Gaming
   - Beauty & Fashion
   - Fitness & Health
   - Food & Cooking
   - Tech & Gadgets
   - Travel
   - Comedy
   - Education
   - Music
   - Art & Design
   - Business
   - Lifestyle

5. **Social Connection Required**: User must have at least one active social media connection

### Example Valid Request

```json
{
  "niches": ["Gaming", "Tech & Gadgets", "Education"]
}
```

### Example Invalid Requests

**Empty Array:**

```json
{
  "niches": []
}
```

Error: Array must contain at least 1 item

**Invalid Niche:**

```json
{
  "niches": ["Invalid Niche Name"]
}
```

Error: Invalid content niche selected.

**Non-String Item:**

```json
{
  "niches": [123]
}
```

Error: Each item must be a string

---

## Best Practices

1. **Check Social Connections First**: Always check social connection status before allowing users to save niches
2. **Validate on Frontend**: Validate niche selections on the frontend before sending to the API
3. **Handle OAuth Redirects**: Properly handle OAuth callback redirects in your frontend
4. **Show Loading States**: Display loading indicators during API calls
5. **Error Messages**: Show user-friendly error messages based on the API response
6. **Refresh Status**: After connecting a social platform, refresh the connection status
7. **Token Management**: Ensure access tokens are valid and handle token refresh if needed

---

## Integration Checklist

- [ ] Implement authentication flow (see Auth Module README)
- [ ] Get access token from login
- [ ] Check social connection status
- [ ] Implement OAuth flow for social platforms (if needed)
- [ ] Handle OAuth callbacks
- [ ] Fetch available niches
- [ ] Implement niche selection UI
- [ ] Validate niche selections
- [ ] Save niches with proper error handling
- [ ] Handle all error cases
- [ ] Update UI based on onboarding completion status

---

## Notes

- All endpoints require authentication (Bearer token)
- Social connections are required before saving niches
- Niches are case-sensitive - use exact names from the available list
- OAuth callbacks are handled server-side and redirect to the frontend
- Social connection status is checked in real-time from the database
- User's `contentNiches` field is updated when niches are saved successfully

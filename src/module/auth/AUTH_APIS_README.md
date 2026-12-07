# API Integration Guide - Frontend

Complete API documentation for Authentication, Onboarding, and Social OAuth integration.

## Table of Contents

- [Base URL](#base-url)
- [Authentication APIs](#authentication-apis)
- [Onboarding APIs](#onboarding-apis)
- [Social OAuth APIs](#social-oauth-apis)
- [Response Format](#response-format)
- [Error Handling](#error-handling)
- [Integration Examples](#integration-examples)

---

## Base URL

```
Development: http://localhost:8080
Production: https://your-api-domain.com
```

All endpoints are prefixed with the base URL.

---

## Authentication APIs

### 1. Signup

**Endpoint:** `POST /auth/signup`

**Description:** Register a new user account. An OTP will be sent to the provided email.

**Request Headers:**

```
Content-Type: application/json
```

**Request Body:**

```typescript
{
  name?: string // User's full name (optional)
  email: string // Valid email address
  user_name: string // Username (unique)
  phone: string // Phone number
  password: string // Password
}
```

**Example Request:**

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "user_name": "johndoe",
  "phone": "+1234567890",
  "password": "password123"
}
```

**Success Response (201):**

```json
{
  "data": true,
  "status": 201,
  "message": "Your account has been successfully created. Please check your email address for the otp."
}
```

**Error Responses:**

- **400 Bad Request:** User with same email already exists
- **400 Bad Request:** Validation errors (missing fields, invalid email format)
- **429 Too Many Requests:** Rate limit exceeded (5 signups per minute per IP)

**Rate Limiting:**

- 5 signup requests per minute per IP

---

### 2. Verify Signup OTP

**Endpoint:** `POST /auth/verify-signup-otp`

**Description:** Verify the OTP sent to user's email during signup. This activates the account.

**Request Body:**

```typescript
{
  email: string // User's email
  otp: string // 6-digit OTP from email
}
```

**Example Request:**

```json
{
  "email": "john@example.com",
  "otp": "123456"
}
```

**Success Response (200):**

```json
{
  "data": true,
  "status": 200,
  "message": "OTP verified successfully"
}
```

**Error Responses:**

- **403 Forbidden:** Invalid OTP (shows remaining attempts, e.g., "Invalid OTP. 2 attempt(s) remaining.")
- **403 Forbidden:** OTP expired
- **403 Forbidden:** Maximum OTP verification attempts exceeded. Please request a new OTP.
- **429 Too Many Requests:** Rate limit exceeded (5 attempts per minute, 10 per 5 minutes)

**Rate Limiting:**

- 5 OTP verification attempts per minute
- 10 OTP verification attempts per 5 minutes

---

### 3. Login

**Endpoint:** `POST /auth/login`

**Description:** Authenticate user and receive access tokens.

**Request Body:**

```typescript
{
  emailOrUsername: string // Email or username
  password: string // User's password
}
```

**Example Request:**

```json
{
  "emailOrUsername": "john@example.com",
  "password": "password123"
}
```

**Success Response (200):**

```json
{
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0...",
    "expiresIn": 604800,
    "refreshExpiresIn": 5184000,
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com",
      "user_name": "johndoe",
      "phone": "+1234567890",
      "role": "OWNER",
      "emailVerified": true,
      "status": "ACTIVE",
      "provider": "CUSTOM",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  },
  "status": 200,
  "message": "Your account has been logged in successfully."
}
```

**Token Expiration:**

- **Access Token**: 7 days (604800 seconds)
- **Refresh Token**: 60 days (5184000 seconds)

**Rate Limiting:**

- 5 login attempts per minute
- 10 login attempts per 5 minutes

**Error Responses:**

- **401 Unauthorized:** Incorrect email/username or password
- **401 Unauthorized:** Account not approved or inactive

---

### 4. Get Authenticated User

**Endpoint:** `GET /auth/get-authenticated-user`

**Description:** Get current authenticated user's information.

**Request Headers:**

```
Authorization: Bearer <accessToken>
```

**Success Response (200):**

```json
{
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "user_name": "johndoe",
    "phone": "+1234567890",
    "role": "OWNER",
    "emailVerified": true,
    "status": "ACTIVE",
    "avatar": "https://example.com/avatar.jpg",
    "provider": "CUSTOM",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  },
  "status": 200,
  "message": "User retrieved successfully"
}
```

**Error Responses:**

- **401 Unauthorized:** Invalid or expired token

---

### 5. Forgot Password

**Endpoint:** `POST /auth/forgot-password`

**Description:** Request password reset. An OTP will be sent to the user's email.

**Request Body:**

```typescript
{
  email: string // User's email address
}
```

**Example Request:**

```json
{
  "email": "john@example.com"
}
```

**Success Response (200):**

```json
{
  "data": null,
  "status": 200,
  "message": "The password reset email has been sent successfully."
}
```

**Error Responses:**

- **404 Not Found:** User not found

---

### 6. Verify Forgot Password OTP

**Endpoint:** `POST /auth/verify-forgot-password-otp`

**Description:** Verify the OTP sent for password reset. Returns a reset token.

**Request Body:**

```typescript
{
  email: string // User's email
  otp: string // 6-digit OTP from email
}
```

**Example Request:**

```json
{
  "email": "john@example.com",
  "otp": "123456"
}
```

**Success Response (200):**

```json
{
  "data": {
    "resetToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "status": 200,
  "message": "OTP verified successfully"
}
```

**Error Responses:**

- **403 Forbidden:** Invalid OTP (shows remaining attempts, e.g., "Invalid OTP. 2 attempt(s) remaining.")
- **403 Forbidden:** OTP expired
- **403 Forbidden:** Maximum OTP verification attempts exceeded. Please request a new OTP.
- **429 Too Many Requests:** Rate limit exceeded (5 attempts per minute, 10 per 5 minutes)

**Rate Limiting:**

- 5 OTP verification attempts per minute
- 10 OTP verification attempts per 5 minutes

---

### 7. Reset Password

**Endpoint:** `POST /auth/verify-reset-password`

**Description:** Reset password using the reset token from OTP verification.

**Request Body:**

```typescript
{
  email: string // User's email
  password: string // New password
  token: string // Reset token from verify-forgot-password-otp
}
```

**Example Request:**

```json
{
  "email": "john@example.com",
  "password": "newpassword123",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Success Response (200):**

```json
{
  "data": null,
  "status": 200,
  "message": "The password has been successfully reset."
}
```

**Error Responses:**

- **403 Forbidden:** Invalid or expired reset token
- **400 Bad Request:** Token does not match the provided email
- **400 Bad Request:** Validation errors (password requirements, etc.)
- **429 Too Many Requests:** Rate limit exceeded (5 requests per minute)

**Important Notes:**

- Reset token is obtained from `verify-forgot-password-otp` endpoint
- Resetting password automatically revokes all refresh tokens (logs out all devices)
- User must re-authenticate on all devices after password reset

---

### 8. Change Password

**Endpoint:** `POST /auth/change-password`

**Description:** Change password for authenticated user.

**Request Headers:**

```
Authorization: Bearer <accessToken>
Content-Type: application/json
```

**Request Body:**

```typescript
{
  currentPassword: string // Current password
  newPassword: string // New password (min 8 characters)
}
```

**Example Request:**

```json
{
  "currentPassword": "oldpassword",
  "newPassword": "newpassword123"
}
```

**Success Response (200):**

```json
{
  "data": null,
  "status": 200,
  "message": "Your password has been successfully changed."
}
```

**Error Responses:**

- **400 Bad Request:** Incorrect current password
- **400 Bad Request:** New password too short (min 8 characters)
- **401 Unauthorized:** Invalid or expired token

**Important Notes:**

- Changing password automatically revokes all refresh tokens (logs out all devices)
- User must re-authenticate on all devices after password change

---

### 9. Refresh Token

**Endpoint:** `POST /auth/refresh-token`

**Description:** Get a new access token using refresh token.

**Request Body:**

```typescript
{
  refreshToken: string // Refresh token from login
}
```

**Example Request:**

```json
{
  "refreshToken": "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0..."
}
```

**Success Response (200):**

```json
{
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresIn": 604800,
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com",
      "user_name": "johndoe",
      "role": "OWNER",
      "emailVerified": true,
      "status": "ACTIVE"
    }
  },
  "status": 200,
  "message": "Access token refreshed successfully"
}
```

**Token Expiration:**

- New access token expires in 7 days (604800 seconds)

**Error Responses:**

- **401 Unauthorized:** Invalid or expired refresh token
- **401 Unauthorized:** Refresh token has been revoked
- **401 Unauthorized:** Refresh token has expired
- **404 Not Found:** User not found

**Important Notes:**

- Refresh tokens expire after 60 days
- Revoked refresh tokens cannot be used
- New access token expires in 7 days

---

### 10. Logout

**Endpoint:** `POST /auth/logout`

**Description:** Logout and revoke refresh token.

**Request Headers:**

```
Authorization: Bearer <accessToken>
Content-Type: application/json
```

**Request Body:**

```typescript
{
  refreshToken: string // Refresh token to revoke
}
```

**Success Response (200):**

```json
{
  "data": null,
  "status": 200,
  "message": "Refresh token revoked successfully"
}
```

**Error Responses:**

- **401 Unauthorized:** Invalid or expired access token

**Important Notes:**

- Only revokes the specific refresh token provided
- User remains logged in on other devices
- Use `logout-all-devices` to revoke all sessions

---

### 11. Logout All Devices

**Endpoint:** `POST /auth/logout-all-devices`

**Description:** Logout from all devices and revoke all refresh tokens.

**Request Headers:**

```
Authorization: Bearer <accessToken>
```

**Success Response (200):**

```json
{
  "data": null,
  "status": 200,
  "message": "All refresh tokens revoked successfully"
}
```

---

### 12. Get Active Sessions

**Endpoint:** `GET /auth/active-sessions`

**Description:** Get all active sessions (refresh tokens) for the authenticated user. Shows device information and IP addresses for each active session.

**Request Headers:**

```
Authorization: Bearer <accessToken>
```

**Success Response (200):**

```json
{
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "deviceInfo": "Chrome on Windows",
      "ipAddress": "192.168.1.1",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "expiresAt": "2024-03-15T10:30:00.000Z"
    },
    {
      "_id": "507f1f77bcf86cd799439012",
      "deviceInfo": "Safari on iOS",
      "ipAddress": "192.168.1.2",
      "createdAt": "2024-01-14T08:20:00.000Z",
      "expiresAt": "2024-03-14T08:20:00.000Z"
    }
  ],
  "status": 200,
  "message": "Active sessions retrieved successfully"
}
```

**Error Responses:**

- **401 Unauthorized:** Invalid or expired token

**Note:** Only shows non-revoked and non-expired refresh tokens. Sessions are sorted by creation date (most recent first).

---

### 13. Google Authentication

**Endpoint:** `POST /auth/google/callback`

**Description:** Authenticate user using Google OAuth. If user exists, logs them in. If not, creates a new account automatically.

**Request Headers:**

```
Content-Type: application/json
```

**Request Body:**

```typescript
{
  token: string // Google OAuth access token
}
```

**Example Request:**

```json
{
  "token": "ya29.a0AfH6SMC..."
}
```

**Success Response (200 - Existing User):**

```json
{
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0...",
    "expiresIn": 604800,
    "refreshExpiresIn": 5184000,
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com",
      "provider": "GOOGLE",
      "emailVerified": true,
      "status": "ACTIVE",
      "role": "OWNER"
    }
  },
  "status": 200,
  "message": "Your account has been logged in successfully."
}
```

**Success Response (201 - New User):**

```json
{
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0...",
    "expiresIn": 604800,
    "refreshExpiresIn": 5184000,
    "user": {
      "_id": "507f1f77bcf86cd799439012",
      "name": "Jane Smith",
      "email": "jane@example.com",
      "provider": "GOOGLE",
      "emailVerified": true,
      "status": "ACTIVE",
      "role": "OWNER"
    }
  },
  "status": 201,
  "message": "Your account has been successfully created."
}
```

**Error Responses:**

- **400 Bad Request:** Invalid Google token
- **400 Bad Request:** Email not verified in Google account
- **500 Internal Server Error:** Server error during authentication

**Important Notes:**

- Google account email must be verified
- New users are automatically created with `ACTIVE` status
- Email verification is automatically set to `true` for Google accounts
- User is automatically logged in after successful authentication

---

### 14. Apple Authentication

**Endpoint:** `POST /auth/apple/callback`

**Description:** Authenticate user using Apple Sign In. If user exists, logs them in. If not, creates a new account automatically.

**Request Headers:**

```
Content-Type: application/json
```

**Request Body:**

```typescript
{
  idToken: string // Apple ID token (JWT)
}
```

**Example Request:**

```json
{
  "idToken": "eyJraWQiOiJlWGF1Y1h..."
}
```

**Success Response (200 - Existing User):**

```json
{
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0...",
    "expiresIn": 604800,
    "refreshExpiresIn": 5184000,
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com",
      "provider": "APPLE",
      "emailVerified": true,
      "status": "ACTIVE"
    }
  },
  "status": 200,
  "message": "Your account has been logged in successfully."
}
```

**Success Response (201 - New User):**

```json
{
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0...",
    "expiresIn": 604800,
    "refreshExpiresIn": 5184000,
    "user": {
      "_id": "507f1f77bcf86cd799439012",
      "name": "Jane Smith",
      "email": "jane@example.com",
      "provider": "APPLE",
      "emailVerified": true,
      "status": "ACTIVE"
    }
  },
  "status": 201,
  "message": "Your account has been successfully created with Apple."
}
```

**Error Responses:**

- **400 Bad Request:** Invalid Apple token
- **400 Bad Request:** Email not verified in Apple account
- **400 Bad Request:** Invalid issuer or audience
- **500 Internal Server Error:** Server error during authentication

**Important Notes:**

- Apple ID token must be valid and signed by Apple
- Token must match configured Apple Bundle ID
- Email must be verified in Apple account
- New users are automatically created with `ACTIVE` status
- Email verification is automatically set to `true` for Apple accounts
- User is automatically logged in after successful authentication

---

## Onboarding APIs

All onboarding endpoints require authentication.

### 1. Get Available Niches

**Endpoint:** `GET /onboarding/niches`

**Description:** Get list of all available content niches.

**Request Headers:**

```
Authorization: Bearer <accessToken>
```

**Success Response (200):**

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

### 2. Get Social Connection Status

**Endpoint:** `GET /onboarding/social-connections`

**Description:** Get status of social media platform connections.

**Request Headers:**

```
Authorization: Bearer <accessToken>
```

**Success Response (200):**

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

**Error Responses:**

- **404 Not Found:** User not found

---

### 3. Save Content Niches

**Endpoint:** `POST /onboarding/complete`

**Description:** Save selected content niches. **Requires at least one social media connection.**

**Request Headers:**

```
Authorization: Bearer <accessToken>
Content-Type: application/json
```

**Request Body:**

```typescript
{
  niches: string[];  // Array of niche names (min 1 item)
}
```

**Example Request:**

```json
{
  "niches": ["Gaming", "Tech & Gadgets", "Education"]
}
```

**Success Response (200):**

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

- **400 Bad Request:** Invalid niche selected
- **403 Forbidden:** No social media connections found
- **404 Not Found:** User not found

**Available Niches:**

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

---

## Social OAuth APIs

### 1. Initiate OAuth Flow

**Endpoint:** `GET /oauth/:platform/authorize`

**Description:** Get authorization URL for connecting a social media platform.

**Request Headers:**

```
Authorization: Bearer <accessToken>
```

**Path Parameters:**

- `platform`: `tiktok` | `instagram` | `youtube`

**Example Request:**

```
GET /oauth/youtube/authorize
```

**Success Response (200):**

```json
{
  "data": {
    "authUrl": "https://www.youtube.com/oauth/authorize?client_id=...",
    "state": "base64-encoded-state-string"
  },
  "status": 200,
  "message": "Authorization URL generated successfully."
}
```

**Error Responses:**

- **400 Bad Request:** Invalid platform
- **500 Internal Server Error:** OAuth configuration error

**Frontend Flow:**

1. Call this endpoint to get `authUrl`
2. Redirect user to `authUrl`: `window.location.href = result.data.authUrl`
3. User authorizes on platform
4. Platform redirects to backend callback
5. Backend redirects to frontend: `/onboarding/platform?platform={platform}&success=true`

---

### 2. OAuth Callback (Backend Handled)

**Endpoint:** `GET /oauth/:platform/callback`

**Description:** This endpoint is automatically called by the OAuth provider. The backend handles the callback and redirects to your frontend.

**Frontend Redirect URLs:**

- **Success:** `${FRONTEND_URL}/onboarding/platform?platform={platform}&success=true`
- **Error:** `${FRONTEND_URL}/onboarding/platform?error={error_code}`

**Frontend Callback Handler:**

```typescript
// Handle OAuth callback on /onboarding/platform page
useEffect(() => {
  const urlParams = new URLSearchParams(window.location.search)
  const platform = urlParams.get('platform')
  const success = urlParams.get('success')
  const error = urlParams.get('error')

  if (success === 'true' && platform) {
    // Connection successful
    console.log(`${platform} connected successfully!`)
    // Refresh connections list
    refreshConnections()
    // Clear URL parameters
    window.history.replaceState({}, document.title, '/onboarding/platform')
  } else if (error) {
    // Connection failed
    console.error('OAuth error:', error)
    showError(`Failed to connect: ${error}`)
    window.history.replaceState({}, document.title, '/onboarding/platform')
  }
}, [])
```

---

### 3. Get Connected Platforms

**Endpoint:** `GET /oauth/connections`

**Description:** Get all connected social media platforms for the authenticated user.

**Request Headers:**

```
Authorization: Bearer <accessToken>
```

**Success Response (200):**

```json
{
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "platform": "youtube",
      "platformUserId": "UCxxxxxxxxxxxxx",
      "platformUsername": "My YouTube Channel",
      "profileUrl": "https://www.youtube.com/channel/UCxxxxxxxxxxxxx",
      "isActive": true,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    },
    {
      "_id": "507f1f77bcf86cd799439012",
      "platform": "tiktok",
      "platformUserId": "tiktok_user_123",
      "platformUsername": "@myusername",
      "profileUrl": "https://www.tiktok.com/@myusername",
      "isActive": true,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "status": 200,
  "message": "Connected platforms fetched successfully."
}
```

---

### 4. Disconnect Platform

**Endpoint:** `DELETE /oauth/connections/:connectionId`

**Description:** Disconnect a social media platform.

**Request Headers:**

```
Authorization: Bearer <accessToken>
```

**Path Parameters:**

- `connectionId`: Connection ID from get connections response

**Example Request:**

```
DELETE /oauth/connections/507f1f77bcf86cd799439011
```

**Success Response (200):**

```json
{
  "data": null,
  "status": 200,
  "message": "Platform disconnected successfully."
}
```

**Error Responses:**

- **404 Not Found:** Connection not found

---

### 5. Refresh OAuth Token

**Endpoint:** `POST /oauth/connections/:connectionId/refresh`

**Description:** Manually refresh OAuth token for a platform.

**Request Headers:**

```
Authorization: Bearer <accessToken>
```

**Path Parameters:**

- `connectionId`: Connection ID

**Success Response (200):**

```json
{
  "data": {
    "refreshed": true
  },
  "status": 200,
  "message": "Token refreshed successfully."
}
```

---

## Response Format

All API responses follow this structure:

```typescript
interface ApiResponse<T> {
  data: T // Response data (can be null, object, or array)
  status: number // HTTP status code
  message: string // Success or error message
}
```

---

## Error Handling

### Common HTTP Status Codes

- **200 OK:** Request successful
- **201 Created:** Resource created successfully
- **400 Bad Request:** Invalid request data or validation error
- **401 Unauthorized:** Authentication required or invalid token
- **403 Forbidden:** Access denied (invalid OTP, expired token, etc.)
- **404 Not Found:** Resource not found
- **429 Too Many Requests:** Rate limit exceeded
- **500 Internal Server Error:** Server error

### Error Response Format

```json
{
  "data": null,
  "status": 400,
  "message": "Error message describing what went wrong"
}
```

### Common Error Messages

**Authentication:**

- `"Incorrect email or password."`
- `"User with same email already exist."`
- `"Your token is not validate."`
- `"Incorrect current password."`
- `"Refresh token has been revoked"`
- `"Refresh token has expired"`

**OTP:**

- `"Invalid OTP. 2 attempt(s) remaining."` (shows remaining attempts)
- `"OTP has expired."`
- `"Maximum OTP verification attempts exceeded. Please request a new OTP."`
- `"Please wait 60 seconds before requesting a new OTP"`

**Social Authentication:**

- `"Invalid Google token."`
- `"Invalid Apple token."`
- `"User not found."` (when email is missing or unverified)

**Onboarding:**

- `"Invalid content niche selected."`
- `"No social media connections found."`
- `"Failed to fetch onboarding data."`

**OAuth:**

- `"Invalid platform."`
- `"Failed to connect platform."`
- `"Connection not found."`

---

## Integration Examples

### TypeScript/JavaScript API Client

```typescript
const API_BASE_URL = 'http://localhost:8080'

interface ApiResponse<T> {
  data: T
  status: number
  message: string
}

// Helper function for authenticated requests
async function authenticatedRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const accessToken = localStorage.getItem('accessToken')

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
      ...options.headers
    }
  })

  // Handle token expiration
  if (response.status === 401) {
    const refreshToken = localStorage.getItem('refreshToken')
    if (refreshToken) {
      const refreshResult = await refreshAccessToken(refreshToken)
      if (refreshResult.status === 200) {
        // Retry original request
        return authenticatedRequest(endpoint, options)
      }
    }
    // Redirect to login
    window.location.href = '/login'
    throw new Error('Session expired')
  }

  return response.json()
}

// Signup
async function signup(data: {
  name: string
  email: string
  user_name: string
  phone: string
  password: string
}) {
  const response = await fetch(`${API_BASE_URL}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  return response.json()
}

// Verify Signup OTP
async function verifySignupOtp(email: string, otp: string) {
  const response = await fetch(`${API_BASE_URL}/auth/verify-signup-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, otp })
  })
  return response.json()
}

// Login
async function login(emailOrUsername: string, password: string) {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ emailOrUsername, password })
  })

  const result = await response.json()

  if (result.status === 200) {
    localStorage.setItem('accessToken', result.data.accessToken)
    localStorage.setItem('refreshToken', result.data.refreshToken)
  }

  return result
}

// Refresh Token
async function refreshAccessToken(refreshToken: string) {
  const response = await fetch(`${API_BASE_URL}/auth/refresh-token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken })
  })

  const result = await response.json()

  if (result.status === 200) {
    localStorage.setItem('accessToken', result.data.accessToken)
  }

  return result
}

// Forgot Password
async function forgotPassword(email: string) {
  const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email })
  })
  return response.json()
}

// Verify Forgot Password OTP
async function verifyForgotPasswordOtp(email: string, otp: string) {
  const response = await fetch(
    `${API_BASE_URL}/auth/verify-forgot-password-otp`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, otp })
    }
  )
  return response.json()
}

// Reset Password
async function resetPassword(email: string, password: string, token: string) {
  const response = await fetch(`${API_BASE_URL}/auth/verify-reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, token })
  })
  return response.json()
}

// Change Password
async function changePassword(currentPassword: string, newPassword: string) {
  return authenticatedRequest<null>('/auth/change-password', {
    method: 'POST',
    body: JSON.stringify({ currentPassword, newPassword })
  })
}

// Get Authenticated User
async function getAuthenticatedUser() {
  return authenticatedRequest('/auth/get-authenticated-user')
}

// Get Active Sessions
async function getActiveSessions() {
  return authenticatedRequest('/auth/active-sessions')
}

// Google Authentication
async function googleAuth(googleToken: string) {
  const response = await fetch(`${API_BASE_URL}/auth/google/callback`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token: googleToken })
  })

  const result = await response.json()

  if (result.status === 200 || result.status === 201) {
    localStorage.setItem('accessToken', result.data.accessToken)
    localStorage.setItem('refreshToken', result.data.refreshToken)
  }

  return result
}

// Apple Authentication
async function appleAuth(appleIdToken: string) {
  const response = await fetch(`${API_BASE_URL}/auth/apple/callback`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken: appleIdToken })
  })

  const result = await response.json()

  if (result.status === 200 || result.status === 201) {
    localStorage.setItem('accessToken', result.data.accessToken)
    localStorage.setItem('refreshToken', result.data.refreshToken)
  }

  return result
}

// Get Available Niches
async function getAvailableNiches() {
  return authenticatedRequest<string[]>('/onboarding/niches')
}

// Get Social Connection Status
async function getSocialConnectionStatus() {
  return authenticatedRequest<{
    isYoutubeConnected: boolean
    isInstagramConnected: boolean
    isTiktokConnected: boolean
  }>('/onboarding/social-connections')
}

// Save Content Niches
async function saveNiches(niches: string[]) {
  return authenticatedRequest<{ contentNiches: string[] }>(
    '/onboarding/complete',
    {
      method: 'POST',
      body: JSON.stringify({ niches })
    }
  )
}

// Initiate OAuth Flow
async function initiateOAuth(platform: 'tiktok' | 'instagram' | 'youtube') {
  const result = await authenticatedRequest<{ authUrl: string; state: string }>(
    `/oauth/${platform}/authorize`
  )

  if (result.status === 200) {
    // Redirect user to authorization URL
    window.location.href = result.data.authUrl
  }

  return result
}

// Get Connected Platforms
async function getConnectedPlatforms() {
  return authenticatedRequest('/oauth/connections')
}

// Disconnect Platform
async function disconnectPlatform(connectionId: string) {
  return authenticatedRequest<null>(`/oauth/connections/${connectionId}`, {
    method: 'DELETE'
  })
}

// Get Active Sessions
async function getActiveSessions() {
  return authenticatedRequest('/auth/active-sessions')
}

// Google Authentication
async function googleAuth(googleToken: string) {
  const response = await fetch(`${API_BASE_URL}/auth/google/callback`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token: googleToken })
  })

  const result = await response.json()

  if (result.status === 200 || result.status === 201) {
    localStorage.setItem('accessToken', result.data.accessToken)
    localStorage.setItem('refreshToken', result.data.refreshToken)
  }

  return result
}

// Apple Authentication
async function appleAuth(appleIdToken: string) {
  const response = await fetch(`${API_BASE_URL}/auth/apple/callback`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken: appleIdToken })
  })

  const result = await response.json()

  if (result.status === 200 || result.status === 201) {
    localStorage.setItem('accessToken', result.data.accessToken)
    localStorage.setItem('refreshToken', result.data.refreshToken)
  }

  return result
}
```

### Complete Authentication Flow Example

```typescript
// 1. Signup
const signupResult = await signup({
  name: 'John Doe',
  email: 'john@example.com',
  user_name: 'johndoe',
  phone: '+1234567890',
  password: 'password123'
})

if (signupResult.status === 201) {
  // 2. Verify OTP (check email)
  const otp = prompt('Enter OTP from email:')
  const verifyResult = await verifySignupOtp('john@example.com', otp)

  if (verifyResult.status === 200) {
    // 3. Login
    const loginResult = await login('john@example.com', 'password123')

    if (loginResult.status === 200) {
      console.log('User logged in:', loginResult.data.user)
      // Tokens are automatically stored in localStorage
    }
  }
}
```

### Complete Onboarding Flow Example

```typescript
// 1. Check social connections
const connectionsStatus = await getSocialConnectionStatus()

if (
  !connectionsStatus.data.isYoutubeConnected &&
  !connectionsStatus.data.isInstagramConnected &&
  !connectionsStatus.data.isTiktokConnected
) {
  // 2. Connect a platform
  await initiateOAuth('youtube')
  // User will be redirected to YouTube, then back to /onboarding/platform
}

// 3. Get available niches
const nichesResult = await getAvailableNiches()

// 4. User selects niches (in UI)
const selectedNiches = ['Gaming', 'Tech & Gadgets']

// 5. Save niches
const saveResult = await saveNiches(selectedNiches)

if (saveResult.status === 200) {
  console.log('Onboarding complete!')
}
```

### Social Authentication Flow Example

```typescript
// Google Authentication
async function handleGoogleSignIn() {
  // 1. Get Google OAuth token from Google Sign-In SDK
  const googleToken = await getGoogleToken() // Your Google Sign-In implementation

  // 2. Send token to backend
  const result = await googleAuth(googleToken)

  if (result.status === 200 || result.status === 201) {
    // 3. User is logged in, tokens are stored
    console.log('Logged in:', result.data.user)
    // Redirect to dashboard or home
    window.location.href = '/dashboard'
  } else {
    console.error('Google auth failed:', result.message)
  }
}

// Apple Authentication
async function handleAppleSignIn() {
  // 1. Get Apple ID token from Apple Sign-In SDK
  const appleIdToken = await getAppleIdToken() // Your Apple Sign-In implementation

  // 2. Send token to backend
  const result = await appleAuth(appleIdToken)

  if (result.status === 200 || result.status === 201) {
    // 3. User is logged in, tokens are stored
    console.log('Logged in:', result.data.user)
    // Redirect to dashboard or home
    window.location.href = '/dashboard'
  } else {
    console.error('Apple auth failed:', result.message)
  }
}

// View Active Sessions
async function viewActiveSessions() {
  const result = await getActiveSessions()

  if (result.status === 200) {
    console.log('Active sessions:', result.data)
    // Display sessions in UI with device info and IP addresses
    result.data.forEach((session) => {
      console.log(`Device: ${session.deviceInfo}, IP: ${session.ipAddress}`)
    })
  }
}
```

---

## Notes

1. **Token Storage:** Store `accessToken` and `refreshToken` securely (localStorage, sessionStorage, or httpOnly cookies)

2. **Token Expiry:**
   - Access tokens expire in 7 days (604800 seconds)
   - Refresh tokens expire in 60 days (5184000 seconds)
   - Use refresh token to get new access token before expiration

3. **OTP Expiry:** OTPs expire after a set time (usually 10 minutes). Users have limited attempts.

4. **Email Verification:** Users must verify email via OTP after signup before they can use all features.

5. **Social Connections:** At least one social media connection is required before saving content niches.

6. **OAuth Redirect:** The OAuth callback is handled by the backend. Frontend should listen for redirects on `/onboarding/platform` route.

7. **Error Handling:** Always check the `status` field in responses and handle errors appropriately.

8. **Rate Limiting:**
   - Signup: 5 requests per minute per IP
   - Login: 5 attempts per minute, 10 attempts per 5 minutes
   - Forgot Password: 3 requests per minute
   - OTP Verification: 5 attempts per minute, 10 attempts per 5 minutes
   - Reset Password: 5 requests per minute

9. **Social Authentication:**
   - Google and Apple authentication automatically create accounts if user doesn't exist
   - Email verification is automatically set to `true` for social auth accounts
   - Users are automatically logged in after successful social authentication
   - Access and refresh tokens are returned in the same format as regular login

10. **Active Sessions:**
    - Users can view all active sessions (devices) where they're logged in
    - Sessions show device info and IP address
    - Use "Logout All Devices" to revoke all sessions for security

---

## Quick Reference

### Authentication Endpoints

- `POST /auth/signup` - Register new user
- `POST /auth/verify-signup-otp` - Verify signup OTP
- `POST /auth/login` - Login user
- `GET /auth/get-authenticated-user` - Get current user
- `POST /auth/forgot-password` - Request password reset
- `POST /auth/verify-forgot-password-otp` - Verify reset OTP
- `POST /auth/verify-reset-password` - Reset password
- `POST /auth/change-password` - Change password
- `POST /auth/refresh-token` - Refresh access token
- `POST /auth/logout` - Logout
- `POST /auth/logout-all-devices` - Logout all devices
- `GET /auth/active-sessions` - Get active sessions
- `POST /auth/google/callback` - Google OAuth authentication
- `POST /auth/apple/callback` - Apple Sign In authentication

### Onboarding Endpoints

- `GET /onboarding/niches` - Get available niches
- `GET /onboarding/social-connections` - Get connection status
- `POST /onboarding/complete` - Save content niches

### Social OAuth Endpoints

- `GET /oauth/:platform/authorize` - Initiate OAuth
- `GET /oauth/connections` - Get connected platforms
- `DELETE /oauth/connections/:connectionId` - Disconnect platform
- `POST /oauth/connections/:connectionId/refresh` - Refresh token

---

For more detailed information, refer to the individual module README files.

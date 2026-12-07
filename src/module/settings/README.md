# Social OAuth Module - API Documentation

Complete API documentation for Social OAuth integration, enabling users to connect their TikTok, Instagram, and YouTube accounts for content management and posting.

## Table of Contents

- [Module Overview](#module-overview)
- [Base Configuration](#base-configuration)
- [Authentication & Authorization](#authentication--authorization)
- [API Endpoints Overview](#api-endpoints-overview)
- [Detailed Endpoint Documentation](#detailed-endpoint-documentation)
- [Data Models / DTOs](#data-models--dtos)
- [Validation Rules](#validation-rules)
- [OAuth Flow Explanation](#oauth-flow-explanation)
- [Frontend Integration Notes](#frontend-integration-notes)
- [Error Handling Guide for FE](#error-handling-guide-for-fe)
- [Example FE Integration](#example-fe-integration)
- [Environment Variables & Config](#environment-variables--config)
- [Changelog / Versioning](#changelog--versioning)

---

## Module Overview

The **Social OAuth Module** provides OAuth 2.0 integration for connecting user accounts with TikTok, Instagram, and YouTube. It handles the complete OAuth flow including authorization URL generation, callback handling, token management, and connection management.

### Business Purpose

- **Platform Connection**: Connect user's social media accounts (TikTok, Instagram, YouTube)
- **Content Management**: Enable posting and content management across platforms
- **Token Management**: Securely store and refresh OAuth tokens
- **Connection Status**: Track and manage connected platforms
- **Security**: Implement PKCE (Proof Key for Code Exchange) for enhanced security

### Real-World Use Cases

1. **Onboarding**: Users connect their social media accounts during onboarding
2. **Content Posting**: Enable cross-platform content publishing
3. **Analytics**: Access platform analytics and insights
4. **Account Management**: Manage multiple social media accounts
5. **Platform Switching**: Connect/disconnect platforms as needed

### Who Should Use This Module

- **Frontend Developers**: Building OAuth connection flows, platform management UIs
- **Mobile Developers**: Implementing OAuth flows in mobile apps
- **Admin Panels**: Managing user platform connections

---

## Base Configuration

### Base API URL

```
Development: http://localhost:8080
Production: https://your-api-domain.com
```

All endpoints are prefixed with the base URL.

### API Versioning

Currently, the API does not use versioning. All endpoints are under `/oauth`.

### Required Headers

**For Authenticated Endpoints:**

```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**For Callback Endpoint:**

- No authentication required (handled by OAuth provider)

### Authentication Method

**JWT Bearer Token Authentication** (for most endpoints)

- Token must be included in the `Authorization` header as `Bearer <token>`
- Token is obtained from `/auth/login` or `/auth/signup` endpoints
- Token expiration: 7 days (604800 seconds)
- Token format: Standard JWT with `sub` (user ID) and `email` claims

**OAuth Callback:**

- No authentication required
- Security handled via state parameter and PKCE

---

## Authentication & Authorization

### How Authentication Works

1. User authenticates via `/auth/login` or `/auth/signup`
2. Backend returns a JWT token
3. Frontend stores the token (localStorage, sessionStorage, or secure cookie)
4. Frontend includes token in `Authorization: Bearer <token>` header for OAuth initiation
5. Backend validates token and extracts user ID from `sub` claim
6. OAuth callback is handled server-side (no token required)

### Required Roles/Permissions

**Most endpoints require authentication** (JWT token). No specific roles are required, but:

- Users must have an active account (not blocked/suspended)
- Users can only manage their own platform connections
- OAuth callback endpoint does not require authentication (handled by OAuth provider)

### Token Format and Expiration

```typescript
interface JwtPayload {
  sub: string // User ID (MongoDB ObjectId)
  email: string // User email
  exp: number // Expiration timestamp (Unix epoch)
  iat: number // Issued at timestamp
}
```

**Token Expiration Behavior:**

- Tokens expire after 7 days
- Expired tokens return `401 Unauthorized`
- Frontend should implement token refresh logic or redirect to login

---

## API Endpoints Overview

| Endpoint                                   | HTTP Method | Description                      | Auth Required |
| ------------------------------------------ | ----------- | -------------------------------- | ------------- |
| `/oauth/:platform/authorize`               | `GET`       | Generate OAuth authorization URL | Yes           |
| `/oauth/:platform/callback`                | `GET`       | Handle OAuth callback (redirect) | No            |
| `/oauth/connections`                       | `GET`       | Get user's connected platforms   | Yes           |
| `/oauth/connections/:connectionId`         | `DELETE`    | Disconnect a platform            | Yes           |
| `/oauth/connections/:connectionId/refresh` | `POST`      | Manually refresh OAuth token     | Yes           |

---

## Detailed Endpoint Documentation

### 1. Initiate OAuth Flow

**URL:** `/oauth/:platform/authorize`  
**Method:** `GET`  
**Description:** Generates an OAuth authorization URL for the specified platform. Returns the URL and state parameter for CSRF protection. Frontend should redirect the user to this URL to begin the OAuth flow.

**Authorization Required:** Yes

#### Request

**Headers:**

```http
Authorization: Bearer <JWT_TOKEN>
```

**Path Parameters:**

| Parameter  | Type     | Required | Description                                        |
| ---------- | -------- | -------- | -------------------------------------------------- |
| `platform` | `string` | Yes      | Platform name: `tiktok`, `instagram`, or `youtube` |

**Query Parameters:** None

**Request Body:** None

**Example Request:**

```http
GET /oauth/youtube/authorize
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### Response

**Success Response Structure:**

```typescript
{
  data: {
    authUrl: string // OAuth authorization URL
    state: string // State parameter for CSRF protection
  }
  status: 200
  message: string
}
```

**HTTP Status Codes:**

- `200 OK`: Authorization URL generated successfully
- `400 Bad Request`: Invalid platform
- `401 Unauthorized`: Invalid or expired token
- `500 Internal Server Error`: Server error

**Response Body Schema:**

```typescript
interface AuthorizationUrlResponse {
  authUrl: string // Full OAuth authorization URL
  state: string // Cryptographically secure state parameter
}
```

**Example Success Response:**

```json
{
  "data": {
    "authUrl": "https://www.youtube.com/oauth/authorize?client_id=...&redirect_uri=...&response_type=code&scope=...&state=abc123...",
    "state": "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6"
  },
  "status": 200,
  "message": "Authorization URL generated successfully."
}
```

**Error Responses:**

| Status Code | Error Message                 | Description                                          |
| ----------- | ----------------------------- | ---------------------------------------------------- |
| `400`       | `Invalid platform specified.` | Platform must be `tiktok`, `instagram`, or `youtube` |
| `401`       | `Unauthorized`                | Invalid or expired JWT token                         |
| `500`       | `Internal server error`       | Server error during URL generation                   |

**Important Notes:**

- State parameter expires after 10 minutes
- State is stored in database for validation during callback
- Frontend should redirect user to `authUrl` immediately
- State should be stored temporarily (if needed) but is not required by frontend

---

### 2. OAuth Callback (Backend Handled)

**URL:** `/oauth/:platform/callback`  
**Method:** `GET`  
**Description:** Handles the OAuth callback from the platform provider. This endpoint is automatically called by the OAuth provider after user authorization. The backend processes the callback and redirects to the frontend with success or error status.

**Authorization Required:** No (handled by OAuth provider)

#### Request

**Headers:** None required

**Path Parameters:**

| Parameter  | Type     | Required | Description                                        |
| ---------- | -------- | -------- | -------------------------------------------------- |
| `platform` | `string` | Yes      | Platform name: `tiktok`, `instagram`, or `youtube` |

**Query Parameters:**

| Parameter | Type     | Required | Description                                                     |
| --------- | -------- | -------- | --------------------------------------------------------------- |
| `code`    | `string` | Yes\*    | Authorization code from OAuth provider (\*required if no error) |
| `state`   | `string` | Yes\*    | State parameter for CSRF protection (\*required if no error)    |
| `error`   | `string` | No       | Error code from OAuth provider (if user denied)                 |

**Example Request (Success):**

```http
GET /oauth/youtube/callback?code=4/0AeaYSHB...&state=a1b2c3d4...
```

**Example Request (Error):**

```http
GET /oauth/youtube/callback?error=access_denied
```

#### Response

**Response Type:** HTTP Redirect (302)

**Success Redirect:**

```
${FRONTEND_URL}/onboarding/platforms?platform={platform}&success=true
```

**Error Redirects:**

```
${FRONTEND_URL}/onboarding/platforms?error={error_code}
```

**Common Error Codes:**

- `access_denied` - User denied authorization
- `invalid_state` - State parameter missing or invalid
- `connection_failed` - Failed to connect platform
- `server_error` - Server error during callback processing

**HTTP Status Codes:**

- `302 Found`: Redirect to frontend (success or error)
- `500 Internal Server Error`: Server error (redirects with error)

**Important Notes:**

- This endpoint does not return JSON - it redirects to frontend
- Frontend should handle redirects on `/onboarding/platforms` route
- State parameter is validated against stored state in database
- Authorization code is exchanged for tokens server-side
- Tokens are encrypted and stored securely

---

### 3. Get Connected Platforms

**URL:** `/oauth/connections`  
**Method:** `GET`  
**Description:** Retrieves all active platform connections for the authenticated user. Returns connection details including platform, username, profile URL, and connection status.

**Authorization Required:** Yes

#### Request

**Headers:**

```http
Authorization: Bearer <JWT_TOKEN>
```

**Query Parameters:** None

**Path Parameters:** None

**Request Body:** None

**Example Request:**

```http
GET /oauth/connections
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### Response

**Success Response Structure:**

```typescript
{
  data: Array<{
    _id: string // Connection ID (MongoDB ObjectId)
    platform: string // Platform: 'tiktok', 'instagram', or 'youtube'
    platformUserId: string // Platform user ID
    platformUsername: string // Platform username
    profileUrl: string // Profile URL
    scopes: string[] // Granted OAuth scopes
    isActive: boolean // Connection status
    tokenExpiry: Date // Token expiration date
    lastRefreshed: Date // Last token refresh date
    createdAt: Date // Connection creation date
    updatedAt: Date // Last update date
  }>
  status: 200
  message: string
}
```

**HTTP Status Codes:**

- `200 OK`: Connections retrieved successfully
- `401 Unauthorized`: Invalid or expired token
- `500 Internal Server Error`: Server error

**Example Success Response:**

```json
{
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "platform": "youtube",
      "platformUserId": "UCxxxxxxxxxxxxx",
      "platformUsername": "My YouTube Channel",
      "profileUrl": "https://www.youtube.com/channel/UCxxxxxxxxxxxxx",
      "scopes": ["https://www.googleapis.com/auth/youtube.upload"],
      "isActive": true,
      "tokenExpiry": "2024-02-15T10:30:00.000Z",
      "lastRefreshed": "2024-01-15T10:30:00.000Z",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    },
    {
      "_id": "507f1f77bcf86cd799439012",
      "platform": "tiktok",
      "platformUserId": "tiktok_user_123",
      "platformUsername": "@myusername",
      "profileUrl": "https://www.tiktok.com/@myusername",
      "scopes": ["user.info.basic", "video.upload"],
      "isActive": true,
      "tokenExpiry": "2024-02-15T10:30:00.000Z",
      "lastRefreshed": "2024-01-15T10:30:00.000Z",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  ],
  "status": 200,
  "message": "Connected platforms fetched successfully."
}
```

**Empty Response (No Connections):**

```json
{
  "data": [],
  "status": 200,
  "message": "Connected platforms fetched successfully."
}
```

**Error Responses:**

| Status Code | Error Message           | Description                  |
| ----------- | ----------------------- | ---------------------------- |
| `401`       | `Unauthorized`          | Invalid or expired JWT token |
| `500`       | `Internal server error` | Server error during fetch    |

**Important Notes:**

- Only returns active connections (`isActive: true`)
- Access tokens and refresh tokens are NOT returned (security)
- Tokens are encrypted in database
- Empty array returned if user has no connections

---

### 4. Disconnect Platform

**URL:** `/oauth/connections/:connectionId`  
**Method:** `DELETE`  
**Description:** Disconnects a platform connection for the authenticated user. Marks the connection as inactive and removes it from the user's connected platforms list.

**Authorization Required:** Yes

#### Request

**Headers:**

```http
Authorization: Bearer <JWT_TOKEN>
```

**Path Parameters:**

| Parameter      | Type     | Required | Description                                                    |
| -------------- | -------- | -------- | -------------------------------------------------------------- |
| `connectionId` | `string` | Yes      | Connection ID (MongoDB ObjectId) from get connections response |

**Query Parameters:** None

**Request Body:** None

**Example Request:**

```http
DELETE /oauth/connections/507f1f77bcf86cd799439011
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### Response

**Success Response Structure:**

```typescript
{
  data: null
  status: 200
  message: string
}
```

**HTTP Status Codes:**

- `200 OK`: Platform disconnected successfully
- `401 Unauthorized`: Invalid or expired token
- `404 Not Found`: Connection not found
- `500 Internal Server Error`: Server error

**Example Success Response:**

```json
{
  "data": null,
  "status": 200,
  "message": "Platform disconnected successfully."
}
```

**Error Responses:**

| Status Code | Error Message           | Description                                             |
| ----------- | ----------------------- | ------------------------------------------------------- |
| `404`       | `Connection not found.` | Connection ID does not exist or belongs to another user |
| `401`       | `Unauthorized`          | Invalid or expired JWT token                            |
| `500`       | `Internal server error` | Server error during disconnection                       |

**Important Notes:**

- Connection is marked as inactive (soft delete)
- Platform is removed from user's `connectedPlatforms` array
- Connection data is retained but marked inactive
- User can reconnect the same platform later

---

### 5. Refresh OAuth Token

**URL:** `/oauth/connections/:connectionId/refresh`  
**Method:** `POST`  
**Description:** Manually refreshes the OAuth access token for a platform connection. This is useful when tokens expire or need to be refreshed proactively. Tokens are automatically refreshed when used, but this endpoint allows manual refresh.

**Authorization Required:** Yes

#### Request

**Headers:**

```http
Authorization: Bearer <JWT_TOKEN>
```

**Path Parameters:**

| Parameter      | Type     | Required | Description                                                    |
| -------------- | -------- | -------- | -------------------------------------------------------------- |
| `connectionId` | `string` | Yes      | Connection ID (MongoDB ObjectId) from get connections response |

**Query Parameters:** None

**Request Body:** None

**Example Request:**

```http
POST /oauth/connections/507f1f77bcf86cd799439011/refresh
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### Response

**Success Response Structure:**

```typescript
{
  data: {
    refreshed: boolean // Always true on success
  }
  status: 200
  message: string
}
```

**HTTP Status Codes:**

- `200 OK`: Token refreshed successfully
- `400 Bad Request`: Refresh token not available or invalid
- `401 Unauthorized`: Invalid or expired JWT token
- `404 Not Found`: Connection not found
- `500 Internal Server Error`: Server error

**Example Success Response:**

```json
{
  "data": {
    "refreshed": true
  },
  "status": 200,
  "message": "Token refreshed successfully."
}
```

**Error Responses:**

| Status Code | Error Message              | Description                                             |
| ----------- | -------------------------- | ------------------------------------------------------- |
| `400`       | `Failed to refresh token.` | Refresh token not available or invalid                  |
| `404`       | `Connection not found.`    | Connection ID does not exist or belongs to another user |
| `401`       | `Unauthorized`             | Invalid or expired JWT token                            |
| `500`       | `Internal server error`    | Server error during refresh                             |

**Important Notes:**

- Tokens are automatically refreshed when used (if expired)
- Manual refresh is optional but can be used proactively
- Refresh token must be available for the connection
- New tokens are encrypted and stored automatically
- `lastRefreshed` timestamp is updated

---

## Data Models / DTOs

### Request DTOs

**No request DTOs** - Most endpoints use path/query parameters or no input.

### Response Models

#### AuthorizationUrlResponse

```typescript
interface AuthorizationUrlResponse {
  authUrl: string // Full OAuth authorization URL
  state: string // Cryptographically secure state parameter
}
```

#### SocialConnection

```typescript
interface SocialConnection {
  _id: string // Connection ID (MongoDB ObjectId)
  platform: 'tiktok' | 'instagram' | 'youtube'
  platformUserId: string // Platform user ID
  platformUsername: string // Platform username
  profileUrl: string // Profile URL
  scopes: string[] // Granted OAuth scopes
  isActive: boolean // Connection status
  tokenExpiry: Date // Token expiration date
  lastRefreshed: Date // Last token refresh date
  createdAt: string // ISO 8601 date string
  updatedAt: string // ISO 8601 date string
}
```

#### RefreshTokenResponse

```typescript
interface RefreshTokenResponse {
  refreshed: boolean // Always true on success
}
```

### Enums

**SocialPlatform:**

```typescript
type SocialPlatform = 'tiktok' | 'instagram' | 'youtube'
```

**OAuth Error Codes:**

```typescript
type OAuthErrorCode =
  | 'access_denied' // User denied authorization
  | 'invalid_state' // State parameter invalid
  | 'connection_failed' // Connection failed
  | 'server_error' // Server error
```

---

## Validation Rules

### Initiate OAuth Flow

| Parameter  | Required | Type   | Constraints                                 | Notes          |
| ---------- | -------- | ------ | ------------------------------------------- | -------------- |
| `platform` | Yes      | String | Must be `tiktok`, `instagram`, or `youtube` | Path parameter |

**Backend Validations:**

- Platform must be one of the supported platforms
- User must be authenticated (JWT token)
- State is generated server-side (cryptographically secure)

### OAuth Callback

| Parameter | Required | Type   | Constraints             | Notes                  |
| --------- | -------- | ------ | ----------------------- | ---------------------- |
| `code`    | Yes\*    | String | -                       | Required if no error   |
| `state`   | Yes\*    | String | Must match stored state | Required if no error   |
| `error`   | No       | String | -                       | Present if user denied |

**Backend Validations:**

- State must exist in database and not be expired (10 minutes)
- Authorization code must be valid
- State is deleted after successful callback (prevents replay attacks)

### Get Connections

- No validation required (no input parameters)
- User ID is extracted from JWT token automatically

### Disconnect Platform

| Parameter      | Required | Type   | Constraints                    | Notes          |
| -------------- | -------- | ------ | ------------------------------ | -------------- |
| `connectionId` | Yes      | String | Must be valid MongoDB ObjectId | Path parameter |

**Backend Validations:**

- Connection must exist and belong to authenticated user
- Connection is marked inactive (soft delete)

### Refresh Token

| Parameter      | Required | Type   | Constraints                    | Notes          |
| -------------- | -------- | ------ | ------------------------------ | -------------- |
| `connectionId` | Yes      | String | Must be valid MongoDB ObjectId | Path parameter |

**Backend Validations:**

- Connection must exist and belong to authenticated user
- Refresh token must be available for the connection
- Platform-specific refresh logic is applied

### Backend-Side Validations FE Should Be Aware Of

1. **State Expiration**: State parameters expire after 10 minutes. If user takes too long, they'll need to restart the flow.

2. **Platform Validation**: Only `tiktok`, `instagram`, and `youtube` are supported. Invalid platforms return `400 Bad Request`.

3. **Connection Ownership**: Users can only manage their own connections. Attempting to access another user's connection returns `404 Not Found`.

4. **Token Encryption**: All tokens are encrypted in the database. Frontend never receives raw tokens.

5. **Automatic Token Refresh**: Tokens are automatically refreshed when used (if expired). Manual refresh is optional.

---

## OAuth Flow Explanation

### Complete OAuth Flow

1. **User Initiates Connection**:

   ```javascript
   // Frontend calls GET /oauth/:platform/authorize
   const response = await getAuthorizationUrl('youtube')
   // Response: { authUrl: "...", state: "..." }
   ```

2. **Redirect to OAuth Provider**:

   ```javascript
   // Frontend redirects user to authUrl
   window.location.href = response.data.authUrl
   // User is redirected to YouTube authorization page
   ```

3. **User Authorizes**:
   - User logs in to platform (if not already)
   - User grants permissions
   - Platform redirects to backend callback

4. **Backend Handles Callback**:
   - Backend validates state parameter
   - Backend exchanges authorization code for tokens
   - Backend stores encrypted tokens
   - Backend redirects to frontend

5. **Frontend Receives Redirect**:

   ```javascript
   // Frontend handles redirect on /onboarding/platforms
   // URL: /onboarding/platforms?platform=youtube&success=true
   // or: /onboarding/platforms?error=access_denied
   ```

6. **Frontend Updates UI**:
   ```javascript
   // Refresh connections list
   const connections = await getConnections()
   // Update UI to show connected platform
   ```

### Security Features

1. **PKCE (Proof Key for Code Exchange)**: Used for TikTok and YouTube for enhanced security
2. **State Parameter**: CSRF protection with cryptographically secure random state
3. **Token Encryption**: All tokens encrypted at rest
4. **State Expiration**: State expires after 10 minutes
5. **Replay Prevention**: State is deleted after successful callback

---

## Frontend Integration Notes

### Recommended FE Data Flow

1. **Initiate OAuth Flow**:

   ```javascript
   // 1. User clicks "Connect YouTube" button
   // 2. Call GET /oauth/youtube/authorize
   // 3. Get authUrl and state
   // 4. Redirect user to authUrl
   // 5. User authorizes on platform
   // 6. Platform redirects to backend callback
   // 7. Backend redirects to frontend
   // 8. Frontend handles redirect and updates UI
   ```

2. **Handle OAuth Callback**:

   ```javascript
   // 1. Listen for redirect on /onboarding/platforms route
   // 2. Check URL parameters (success/error)
   // 3. If success: Refresh connections list, show success message
   // 4. If error: Show error message, allow retry
   ```

3. **Manage Connections**:
   ```javascript
   // 1. Load connections on page mount
   // 2. Display connected platforms
   // 3. Allow disconnect for each platform
   // 4. Refresh list after disconnect
   ```

### State Management Considerations

**Recommended State Structure:**

```typescript
interface OAuthState {
  connections: {
    loading: boolean
    data: SocialConnection[]
    error: string | null
  }
  connecting: {
    platform: string | null
    loading: boolean
    error: string | null
  }
}
```

**State Updates:**

- Update connections state after fetching
- Set connecting state during OAuth flow
- Clear connecting state after callback
- Update connections after disconnect/refresh

### Edge Cases FE Must Handle

1. **OAuth Callback Redirects**:
   - Handle success redirect: `?platform={platform}&success=true`
   - Handle error redirects: `?error={error_code}`
   - Parse URL parameters on route load
   - Clear URL parameters after handling

2. **State Expiration**:
   - If user takes > 10 minutes, state expires
   - Show message: "Authorization expired. Please try again."
   - Allow user to restart OAuth flow

3. **User Denies Authorization**:
   - Handle `access_denied` error
   - Show user-friendly message
   - Allow user to retry

4. **Network Failures**:
   - Handle network errors during authorization URL fetch
   - Show retry option
   - Don't redirect if URL fetch fails

5. **Multiple Connections**:
   - User can connect same platform multiple times (replaces existing)
   - Show only active connections
   - Handle connection replacement gracefully

6. **Token Refresh Failures**:
   - Handle refresh token failures
   - Show message: "Connection expired. Please reconnect."
   - Allow user to reconnect platform

### Retry Logic, Debouncing, or Caching Suggestions

**Retry Logic:**

- Implement exponential backoff for 500 errors (server errors)
- Do NOT retry 400/404 errors (client errors)
- Maximum 3 retries for network failures
- Show retry button for user-initiated retries

**Caching:**

- Cache connections list for 30-60 seconds
- Invalidate cache after connect/disconnect
- Use React Query, SWR, or similar for automatic caching

**Debouncing:**

- Not applicable for OAuth flows (user-initiated actions)

### Best Practices for Consuming This Module

1. **OAuth Flow UX**:
   - Show loading state during authorization URL fetch
   - Redirect immediately after receiving authUrl
   - Show "Connecting..." message during OAuth flow
   - Handle callback redirects gracefully

2. **Connection Management**:
   - Display platform icons/badges
   - Show connection status (active/inactive)
   - Display last refreshed timestamp
   - Allow easy disconnect

3. **Error Handling**:
   - Show specific error messages for each error type
   - Provide clear recovery actions
   - Allow retry for failed operations

4. **Security**:
   - Never store state parameter in localStorage (not needed)
   - Clear URL parameters after handling callback
   - Don't expose tokens (they're not returned anyway)

5. **User Experience**:
   - Show connection status clearly
   - Provide visual feedback for all actions
   - Handle edge cases gracefully
   - Guide users through OAuth flow

---

## Error Handling Guide for FE

### Global Error Response Format

**Business Logic Errors:**

```typescript
interface BusinessErrorResponse {
  data: null | any // Usually null, may contain error details
  status: number // HTTP status code
  message: string // Human-readable error message
}
```

### How FE Should Map Errors to UI

**Error Status Code Mapping:**

| Status Code | UI Action                         | User Message                            |
| ----------- | --------------------------------- | --------------------------------------- |
| `400`       | Show inline error                 | Display error message from response     |
| `401`       | Redirect to login / Refresh token | "Session expired. Please log in again." |
| `404`       | Show not found message            | "Connection not found."                 |
| `500`       | Show retry button                 | "Server error. Please try again."       |

**Error Message Mapping:**

| Backend Error Message         | Frontend Display                                       | Action                                |
| ----------------------------- | ------------------------------------------------------ | ------------------------------------- |
| `Invalid platform specified.` | "Invalid platform. Please select a valid platform."    | Highlight platform selection          |
| `Connection not found.`       | "Connection not found or has been removed."            | Remove from list, refresh connections |
| `Failed to refresh token.`    | "Token refresh failed. Please reconnect the platform." | Show reconnect button                 |
| `Failed to connect platform.` | "Failed to connect platform. Please try again."        | Show retry button                     |

**OAuth Callback Error Codes:**

| Error Code          | Frontend Display                                | Action            |
| ------------------- | ----------------------------------------------- | ----------------- |
| `access_denied`     | "Authorization was denied. Please try again."   | Show retry button |
| `invalid_state`     | "Authorization expired. Please try again."      | Show retry button |
| `connection_failed` | "Failed to connect platform. Please try again." | Show retry button |
| `server_error`      | "Server error. Please try again later."         | Show retry button |

### Common Mistakes & How to Avoid Them

1. **Not Handling Callback Redirects**:

   ```javascript
   // ❌ Wrong: Don't handle callback
   // User gets redirected but nothing happens

   // ✅ Correct: Handle callback on route
   useEffect(() => {
     const params = new URLSearchParams(window.location.search)
     const success = params.get('success')
     const error = params.get('error')
     const platform = params.get('platform')

     if (success === 'true' && platform) {
       showSuccess(`${platform} connected successfully!`)
       refreshConnections()
       // Clear URL parameters
       window.history.replaceState({}, '', '/onboarding/platforms')
     } else if (error) {
       showError(`Connection failed: ${error}`)
       window.history.replaceState({}, '', '/onboarding/platforms')
     }
   }, [])
   ```

2. **Not Clearing URL Parameters**:

   ```javascript
   // ❌ Wrong: Leave error in URL
   // URL: /onboarding/platforms?error=access_denied

   // ✅ Correct: Clear URL after handling
   window.history.replaceState({}, '', '/onboarding/platforms')
   ```

3. **Not Refreshing Connections After Connect**:

   ```javascript
   // ❌ Wrong: Don't refresh after callback
   // UI shows old connection state

   // ✅ Correct: Refresh after successful connection
   if (success === 'true') {
     await refreshConnections()
     updateUI()
   }
   ```

4. **Not Handling State Expiration**:

   ```javascript
   // ❌ Wrong: No handling for expired state

   // ✅ Correct: Handle invalid_state error
   if (error === 'invalid_state') {
     showError('Authorization expired. Please try connecting again.')
     // Allow user to restart flow
   }
   ```

5. **Storing State Parameter**:

   ```javascript
   // ❌ Wrong: Store state in localStorage
   localStorage.setItem('oauth_state', state)

   // ✅ Correct: Don't store state (not needed)
   // State is validated server-side
   ```

---

## Example FE Integration

### Sample API Call (Fetch)

```javascript
// Get Authorization URL
async function getAuthorizationUrl(token, platform) {
  const response = await fetch(
    `http://localhost:8080/oauth/${platform}/authorize`,
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    }
  )

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message || 'Failed to get authorization URL')
  }

  return await response.json()
}

// Get Connections
async function getConnections(token) {
  const response = await fetch('http://localhost:8080/oauth/connections', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message || 'Failed to get connections')
  }

  return await response.json()
}

// Disconnect Platform
async function disconnectPlatform(token, connectionId) {
  const response = await fetch(
    `http://localhost:8080/oauth/connections/${connectionId}`,
    {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    }
  )

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message || 'Failed to disconnect platform')
  }

  return await response.json()
}

// Refresh Token
async function refreshToken(token, connectionId) {
  const response = await fetch(
    `http://localhost:8080/oauth/connections/${connectionId}/refresh`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    }
  )

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message || 'Failed to refresh token')
  }

  return await response.json()
}
```

### Sample API Call (Axios)

```javascript
import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:8080',
  headers: {
    'Content-Type': 'application/json'
  }
})

// Add token interceptor
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Get Authorization URL
async function getAuthorizationUrl(platform) {
  const response = await api.get(`/oauth/${platform}/authorize`)
  return response.data
}

// Get Connections
async function getConnections() {
  const response = await api.get('/oauth/connections')
  return response.data
}

// Disconnect Platform
async function disconnectPlatform(connectionId) {
  const response = await api.delete(`/oauth/connections/${connectionId}`)
  return response.data
}

// Refresh Token
async function refreshToken(connectionId) {
  const response = await api.post(`/oauth/connections/${connectionId}/refresh`)
  return response.data
}
```

### Example Request Handling (React)

```typescript
import React, { useState, useEffect } from 'react';
import { getAuthorizationUrl, getConnections, disconnectPlatform } from './api';

function SocialOAuthComponent() {
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadConnections();
    handleOAuthCallback();
  }, []);

  const handleOAuthCallback = () => {
    const params = new URLSearchParams(window.location.search);
    const success = params.get('success');
    const error = params.get('error');
    const platform = params.get('platform');

    if (success === 'true' && platform) {
      showSuccess(`${platform} connected successfully!`);
      loadConnections();
      // Clear URL parameters
      window.history.replaceState({}, '', '/onboarding/platforms');
    } else if (error) {
      handleOAuthError(error);
      window.history.replaceState({}, '', '/onboarding/platforms');
    }
  };

  const handleOAuthError = (errorCode: string) => {
    const errorMessages: Record<string, string> = {
      access_denied: 'Authorization was denied. Please try again.',
      invalid_state: 'Authorization expired. Please try connecting again.',
      connection_failed: 'Failed to connect platform. Please try again.',
      server_error: 'Server error. Please try again later.',
    };

    setError(errorMessages[errorCode] || 'Connection failed. Please try again.');
  };

  const loadConnections = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await getConnections();
      setConnections(response.data);
    } catch (err: any) {
      setError(err.message || 'Failed to load connections');
    } finally {
      setLoading(false);
    }
  };

  const connectPlatform = async (platform: string) => {
    setLoading(true);
    setError(null);

    try {
      const response = await getAuthorizationUrl(platform);

      // Redirect user to OAuth provider
      window.location.href = response.data.authUrl;
    } catch (err: any) {
      setError(err.message || 'Failed to initiate connection');
      setLoading(false);
    }
  };

  const handleDisconnect = async (connectionId: string) => {
    if (!confirm('Are you sure you want to disconnect this platform?')) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await disconnectPlatform(connectionId);
      showSuccess('Platform disconnected successfully');
      loadConnections();
    } catch (err: any) {
      setError(err.message || 'Failed to disconnect platform');
    } finally {
      setLoading(false);
    }
  };

  const getPlatformIcon = (platform: string) => {
    const icons: Record<string, string> = {
      youtube: '📺',
      instagram: '📷',
      tiktok: '🎵',
    };
    return icons[platform] || '🔗';
  };

  return (
    <div className="social-oauth">
      <h2>Connected Platforms</h2>

      {error && <div className="error">{error}</div>}

      {loading && !connections.length ? (
        <div>Loading connections...</div>
      ) : (
        <>
          <div className="connections-list">
            {connections.map((connection) => (
              <div key={connection._id} className="connection-card">
                <div className="platform-info">
                  <span className="platform-icon">
                    {getPlatformIcon(connection.platform)}
                  </span>
                  <div>
                    <h3>{connection.platformUsername}</h3>
                    <p>{connection.platform}</p>
                    <a
                      href={connection.profileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      View Profile
                    </a>
                  </div>
                </div>
                <button
                  onClick={() => handleDisconnect(connection._id)}
                  className="disconnect-btn"
                >
                  Disconnect
                </button>
              </div>
            ))}
          </div>

          <div className="connect-platforms">
            <h3>Connect Platform</h3>
            <div className="platform-buttons">
              <button
                onClick={() => connectPlatform('youtube')}
                disabled={loading}
              >
                Connect YouTube
              </button>
              <button
                onClick={() => connectPlatform('instagram')}
                disabled={loading}
              >
                Connect Instagram
              </button>
              <button
                onClick={() => connectPlatform('tiktok')}
                disabled={loading}
              >
                Connect TikTok
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default SocialOAuthComponent;
```

### Example Success & Error Handling

```typescript
// Success handling
function handleConnectSuccess(platform: string) {
  showNotification(`${platform} connected successfully!`, 'success')
  refreshConnections()
  clearURLParameters()
}

// Error handling
function handleOAuthError(error: any) {
  if (error.response) {
    const { status, data } = error.response

    switch (status) {
      case 400:
        if (data.message?.includes('Invalid platform')) {
          showError('Invalid platform. Please select a valid platform.')
        } else {
          showError(data.message || 'Invalid request')
        }
        break
      case 401:
        showError('Session expired. Please log in again.')
        redirectToLogin()
        break
      case 404:
        showError('Connection not found.')
        refreshConnections()
        break
      case 500:
        showError('Server error. Please try again later.')
        showRetryButton()
        break
      default:
        showError(data.message || 'Failed to connect platform')
    }
  } else if (error.request) {
    showError('Network error. Please check your connection.')
    showRetryButton()
  } else {
    showError('Failed to connect platform. Please try again.')
  }
}
```

---

## Environment Variables & Config

### Required Environment Variables

| Variable               | Description                      | Example                            |
| ---------------------- | -------------------------------- | ---------------------------------- |
| `JWT_SECRET`           | Secret key for JWT token signing | `your-secret-key`                  |
| `MONGODB_URI`          | MongoDB connection string        | `mongodb://localhost:27017/vidsso` |
| `FRONTEND_URL`         | Frontend URL for OAuth redirects | `https://yoursite.com`             |
| `OAUTH_ENCRYPTION_KEY` | Key for encrypting OAuth tokens  | `your-encryption-key`              |

### Platform-Specific Environment Variables

**TikTok:**

- `TIKTOK_CLIENT_KEY` - TikTok OAuth client key
- `TIKTOK_CLIENT_SECRET` - TikTok OAuth client secret
- `TIKTOK_REDIRECT_URI` - TikTok OAuth redirect URI

**Instagram:**

- `INSTAGRAM_CLIENT_ID` - Instagram OAuth client ID
- `INSTAGRAM_CLIENT_SECRET` - Instagram OAuth client secret
- `INSTAGRAM_REDIRECT_URI` - Instagram OAuth redirect URI

**YouTube:**

- `YOUTUBE_CLIENT_ID` - YouTube OAuth client ID
- `YOUTUBE_CLIENT_SECRET` - YouTube OAuth client secret
- `YOUTUBE_REDIRECT_URI` - YouTube OAuth redirect URI

### Optional Configs

Currently, no optional configurations are available.

### Feature Flags

Currently, no feature flags are used for this module. All features are enabled by default.

### Configuration Notes

- **Token Encryption**: All OAuth tokens are encrypted using `OAUTH_ENCRYPTION_KEY`
- **State Expiration**: State parameters expire after 10 minutes
- **Redirect URLs**: Must match exactly with platform OAuth app settings
- **PKCE**: Used for TikTok and YouTube for enhanced security

---

## Changelog / Versioning

### Version History

**Current Version:** `1.0.0` (Initial Release)

#### v1.0.0 (Initial Release)

- OAuth authorization URL generation
- OAuth callback handling
- Platform connection management
- Token refresh functionality
- PKCE support for TikTok and YouTube
- Token encryption at rest
- State-based CSRF protection

### Breaking Changes

**None** - This is the initial release.

### Future Enhancements (Planned)

- Webhook support for token expiration notifications
- Batch token refresh
- Connection health monitoring
- Platform-specific scope management
- OAuth token usage analytics
- Multi-account support per platform
- Token expiration warnings

---

## Additional Resources

### Related Modules

- **Auth Module**: User authentication and JWT token management
- **Video Upload Module**: Uses OAuth connections for posting content
- **Onboarding Module**: Uses OAuth for initial platform connection

### External Resources

**OAuth 2.0:**

- [OAuth 2.0 Specification](https://oauth.net/2/)
- [PKCE Specification](https://oauth.net/2/pkce/)

**Platform Documentation:**

- [TikTok OAuth](https://developers.tiktok.com/doc/oauth-kit-web)
- [Instagram OAuth](https://developers.facebook.com/docs/instagram-basic-display-api/overview)
- [YouTube OAuth](https://developers.google.com/youtube/v3/guides/auth)

### Support

For issues or questions:

1. Check this README first
2. Review error messages in responses
3. Verify OAuth app credentials are correct
4. Check redirect URIs match platform settings
5. Verify environment variables are set correctly
6. Check backend logs for detailed error information

---

**Last Updated:** 2024-01-15  
**Module Version:** 1.0.0  
**API Version:** 1.0

# User Management APIs - API Documentation

Complete API documentation for user profile management, account deletion, and password changes.

## Table of Contents

- [Module Overview](#module-overview)
- [Base Configuration](#base-configuration)
- [Authentication & Authorization](#authentication--authorization)
- [API Endpoints Overview](#api-endpoints-overview)
- [Detailed Endpoint Documentation](#detailed-endpoint-documentation)
- [Data Models / DTOs](#data-models--dtos)
- [Validation Rules](#validation-rules)
- [Frontend Integration Notes](#frontend-integration-notes)
- [Error Handling Guide for FE](#error-handling-guide-for-fe)
- [Example FE Integration](#example-fe-integration)
- [Environment Variables & Config](#environment-variables--config)
- [Changelog / Versioning](#changelog--versioning)

---

## Module Overview

The **User Management APIs** provide endpoints for users to manage their own profile information, delete their accounts, and change their passwords. These are self-service endpoints that allow users to maintain control over their account settings.

### Business Purpose

- **Profile Management**: Update display name and username
- **Account Security**: Change password and delete account
- **User Control**: Self-service account management without admin intervention
- **Data Privacy**: Allow users to delete their accounts and associated data

### Real-World Use Cases

1. **Profile Updates**: Users updating their display name or username
2. **Account Security**: Users changing passwords for security reasons
3. **Account Deletion**: Users removing their accounts and data
4. **Username Changes**: Users updating their unique username
5. **Privacy Management**: Users exercising their right to data deletion

### Who Should Use This Module

- **Frontend Developers**: Building profile settings pages, account management UIs
- **Mobile Developers**: Implementing profile and account management screens
- **Admin Panels**: Understanding user self-service capabilities

---

## Base Configuration

### Base API URL

```
Development: http://localhost:8080
Production: https://your-api-domain.com
```

All endpoints are prefixed with the base URL.

### API Versioning

Currently, the API does not use versioning. Endpoints are under:

- `/users/*` for user profile management
- `/auth/*` for authentication-related operations

### Required Headers

```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

### Authentication Method

**JWT Bearer Token Authentication**

- Token must be included in the `Authorization` header as `Bearer <token>`
- Token is obtained from `/auth/login` or `/auth/signup` endpoints
- Token expiration: 7 days (604800 seconds)
- Token format: Standard JWT with `sub` (user ID) and `email` claims

---

## Authentication & Authorization

### How Authentication Works

1. User authenticates via `/auth/login` or `/auth/signup`
2. Backend returns a JWT token
3. Frontend stores the token (localStorage, sessionStorage, or secure cookie)
4. Frontend includes token in `Authorization: Bearer <token>` header for all requests
5. Backend validates token and extracts user ID from `sub` claim
6. All endpoints automatically operate on the authenticated user's account

### Required Roles/Permissions

**All endpoints require authentication** (JWT token). No specific roles are required, but:

- Users must have an active account (not blocked/suspended)
- Users can only modify their own profile/account
- Password confirmation is required for sensitive operations (delete account, change password)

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

| Endpoint                | HTTP Method | Description                                | Auth Required |
| ----------------------- | ----------- | ------------------------------------------ | ------------- |
| `/users/profile`        | `PATCH`     | Update user profile (name and/or username) | Yes           |
| `/users/me`             | `DELETE`    | Delete user account (self-service)         | Yes           |
| `/auth/change-password` | `POST`      | Change user password                       | Yes           |

---

## Detailed Endpoint Documentation

### 1. Update Profile

**URL:** `/users/profile`  
**Method:** `PATCH`  
**Description:** Update the authenticated user's profile information. Can update display name and/or username. Both fields are optional - you can update one or both. Username must be at least 3 characters and must be unique across all users.

**Authorization Required:** Yes

#### Request

**Headers:**

```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**Query Parameters:** None

**Path Parameters:** None

**Request Body Schema:**

```typescript
{
  name?: string;        // Display name (optional)
  user_name?: string;  // Username (optional, min 3 characters, must be unique)
}
```

**Field Descriptions:**

| Field       | Type     | Required | Description         | Constraints                          |
| ----------- | -------- | -------- | ------------------- | ------------------------------------ |
| `name`      | `string` | No       | User's display name | -                                    |
| `user_name` | `string` | No       | Unique username     | Minimum 3 characters, must be unique |

**Example Request (Update Both Fields):**

```json
{
  "name": "John Doe",
  "user_name": "johndoe"
}
```

**Example Request (Update Name Only):**

```json
{
  "name": "John Smith"
}
```

**Example Request (Update Username Only):**

```json
{
  "user_name": "johnsmith"
}
```

#### Response

**Success Response Structure:**

```typescript
{
  data: {
    _id: string;                    // User ID (MongoDB ObjectId)
    name: string;                   // Updated display name
    user_name: string;              // Updated username
    email: string;                  // User email
    phone?: string;                 // User phone
    role: string;                   // User role
    emailVerified: boolean;         // Email verification status
    status: string;                 // User status (ACTIVE, etc.)
    avatar?: string;               // Avatar URL
    provider: string;               // Auth provider (CUSTOM, GOOGLE, APPLE)
    createdAt: Date;                // Account creation date
    updatedAt: Date;                // Last update date
  };
  status: 200;
  message: string;
}
```

**HTTP Status Codes:**

- `200 OK`: Profile updated successfully
- `400 Bad Request`: Username already taken or validation error
- `401 Unauthorized`: Invalid or expired token
- `404 Not Found`: User not found
- `500 Internal Server Error`: Server error

**Example Success Response:**

```json
{
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "user_name": "johndoe",
    "email": "john@example.com",
    "phone": "+1234567890",
    "role": "OWNER",
    "emailVerified": true,
    "status": "ACTIVE",
    "avatar": "https://example.com/avatar.jpg",
    "provider": "CUSTOM",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  },
  "status": 200,
  "message": "Profile updated successfully"
}
```

**Error Responses:**

| Status Code | Error Message                                            | Description                              |
| ----------- | -------------------------------------------------------- | ---------------------------------------- |
| `400`       | `Username is already taken`                              | Username already exists for another user |
| `400`       | `user_name must be longer than or equal to 3 characters` | Username too short                       |
| `401`       | `Unauthorized`                                           | Invalid or expired JWT token             |
| `404`       | `User not found`                                         | User account not found                   |
| `500`       | `Internal server error`                                  | Server error during update               |

**Important Notes:**

- Both `name` and `user_name` are optional - you can update one or both
- Username is case-insensitive (stored in lowercase)
- Username must be unique across all users
- Only the fields provided in the request will be updated
- Password is never returned in the response

---

### 2. Delete Account (Self-Service)

**URL:** `/users/me`  
**Method:** `DELETE`  
**Description:** Delete the authenticated user's account. This is a self-service endpoint that requires password confirmation for security. This action is **irreversible** and will permanently delete the user account and associated data.

**Authorization Required:** Yes

#### Request

**Headers:**

```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**Query Parameters:** None

**Path Parameters:** None

**Request Body Schema:**

```typescript
{
  password: string // Current password to confirm account deletion
}
```

**Field Descriptions:**

| Field      | Type     | Required | Description                       |
| ---------- | -------- | -------- | --------------------------------- |
| `password` | `string` | Yes      | Current password for confirmation |

**Example Request:**

```json
{
  "password": "currentPassword123"
}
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

- `200 OK`: Account deleted successfully
- `401 Unauthorized`: Invalid password or expired token
- `404 Not Found`: User not found
- `500 Internal Server Error`: Server error

**Example Success Response:**

```json
{
  "data": null,
  "status": 200,
  "message": "Account deleted successfully"
}
```

**Error Responses:**

| Status Code | Error Message           | Description                              |
| ----------- | ----------------------- | ---------------------------------------- |
| `401`       | `Invalid password`      | Password does not match current password |
| `401`       | `Unauthorized`          | Invalid or expired JWT token             |
| `404`       | `User not found`        | User account not found                   |
| `500`       | `Internal server error` | Server error during deletion             |

**Important Notes:**

- **This action is irreversible** - account and data cannot be recovered
- Password confirmation is required for security
- All user data, saved videos, scripts, and other associated data will be deleted
- User should be logged out immediately after successful deletion
- Consider showing a confirmation dialog before allowing deletion

---

### 3. Change Password

**URL:** `/auth/change-password`  
**Method:** `POST`  
**Description:** Change the authenticated user's password. Requires current password for verification and a new password that meets minimum requirements. After password change, all refresh tokens are revoked, forcing re-authentication on all devices.

**Authorization Required:** Yes

#### Request

**Headers:**

```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**Query Parameters:** None

**Path Parameters:** None

**Request Body Schema:**

```typescript
{
  currentPassword: string // Current password for verification
  newPassword: string // New password (min 8 characters)
}
```

**Field Descriptions:**

| Field             | Type     | Required | Description                       | Constraints          |
| ----------------- | -------- | -------- | --------------------------------- | -------------------- |
| `currentPassword` | `string` | Yes      | Current password for verification | -                    |
| `newPassword`     | `string` | Yes      | New password                      | Minimum 8 characters |

**Example Request:**

```json
{
  "currentPassword": "oldPassword123",
  "newPassword": "newSecurePassword456"
}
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

- `200 OK`: Password changed successfully
- `400 Bad Request`: Validation error (new password too short)
- `400 Bad Request`: Incorrect current password
- `401 Unauthorized`: Invalid or expired token
- `500 Internal Server Error`: Server error

**Example Success Response:**

```json
{
  "data": null,
  "status": 200,
  "message": "Your password has been successfully changed."
}
```

**Error Responses:**

| Status Code | Error Message                                              | Description                         |
| ----------- | ---------------------------------------------------------- | ----------------------------------- |
| `400`       | `Incorrect current password.`                              | Current password does not match     |
| `400`       | `newPassword must be longer than or equal to 8 characters` | New password too short              |
| `401`       | `Unauthorized`                                             | Invalid or expired JWT token        |
| `500`       | `Internal server error`                                    | Server error during password change |

**Important Notes:**

- New password must be at least 8 characters long
- Current password must be correct for verification
- **All refresh tokens are revoked after password change** - user must re-authenticate on all devices
- User should be notified that they'll be logged out on other devices
- Consider showing a success message and redirecting to login

---

## Data Models / DTOs

### Request DTOs

#### UpdateProfileDto

```typescript
interface UpdateProfileDto {
  name?: string // Display name (optional)
  user_name?: string // Username (optional, min 3 chars, unique)
}
```

#### DeleteAccountDto

```typescript
interface DeleteAccountDto {
  password: string // Current password for confirmation
}
```

#### ChangePasswordDto

```typescript
interface ChangePasswordDto {
  currentPassword: string // Current password for verification
  newPassword: string // New password (min 8 characters)
}
```

### Response Models

#### User Profile Response

```typescript
interface UserProfile {
  _id: string // MongoDB ObjectId
  name: string // Display name
  user_name: string // Username
  email: string // Email address
  phone?: string // Phone number
  role: string // User role (OWNER, ADMIN, MEMBER)
  emailVerified: boolean // Email verification status
  status: string // User status (ACTIVE, etc.)
  avatar?: string // Avatar URL
  provider: string // Auth provider (CUSTOM, GOOGLE, APPLE)
  createdAt: string // ISO 8601 date string
  updatedAt: string // ISO 8601 date string
}
```

### Enums

**User Roles:**

```typescript
type UserRole = 'OWNER' | 'ADMIN' | 'MEMBER'
```

**User Status:**

```typescript
type UserStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED'
```

**Auth Provider:**

```typescript
type AuthProvider = 'CUSTOM' | 'GOOGLE' | 'APPLE'
```

---

## Validation Rules

### Update Profile

| Field       | Required | Type   | Constraints                      | Notes                      |
| ----------- | -------- | ------ | -------------------------------- | -------------------------- |
| `name`      | No       | String | -                                | Optional, can be omitted   |
| `user_name` | No       | String | Min 3 characters, must be unique | Optional, case-insensitive |

**Backend Validations:**

- At least one field (`name` or `user_name`) should be provided (though both are optional, at least one is expected)
- Username uniqueness is checked against all users (excluding current user)
- Username is converted to lowercase before storage

### Delete Account

| Field      | Required | Type   | Constraints                 | Notes                 |
| ---------- | -------- | ------ | --------------------------- | --------------------- |
| `password` | Yes      | String | Must match current password | Required for security |

**Backend Validations:**

- Password must match the user's current password
- Password is verified using secure hash comparison

### Change Password

| Field             | Required | Type   | Constraints                 | Notes                                    |
| ----------------- | -------- | ------ | --------------------------- | ---------------------------------------- |
| `currentPassword` | Yes      | String | Must match current password | Required for verification                |
| `newPassword`     | Yes      | String | Minimum 8 characters        | Required, must be different from current |

**Backend Validations:**

- Current password must match user's stored password
- New password must be at least 8 characters long
- New password is hashed before storage

### Backend-Side Validations FE Should Be Aware Of

1. **Username Uniqueness**: Username is checked against all users. If taken, returns `400 Bad Request` with "Username is already taken".

2. **Username Case Insensitivity**: Usernames are stored in lowercase. "JohnDoe" and "johndoe" are considered the same.

3. **Password Verification**: For delete account and change password, current password must match exactly.

4. **Token Revocation**: Changing password revokes all refresh tokens, forcing re-authentication on all devices.

5. **Account Deletion**: Account deletion is permanent and irreversible. All associated data is deleted.

---

## Frontend Integration Notes

### Recommended FE Data Flow

1. **Update Profile Flow**:

   ```javascript
   // 1. User enters new name/username in form
   // 2. Validate username length (min 3 chars) on frontend
   // 3. Optionally check username availability before submit
   // 4. Submit update request
   // 5. Update user state with new profile data
   // 6. Show success message
   ```

2. **Delete Account Flow**:

   ```javascript
   // 1. User clicks "Delete Account" button
   // 2. Show confirmation dialog with warning
   // 3. User enters password for confirmation
   // 4. Submit delete request
   // 5. On success: Clear local storage, redirect to login
   // 6. Show confirmation message
   ```

3. **Change Password Flow**:
   ```javascript
   // 1. User enters current and new password
   // 2. Validate new password (min 8 chars) on frontend
   // 3. Submit change password request
   // 4. On success: Show message about logout on other devices
   // 5. Optionally redirect to login or refresh token
   ```

### State Management Considerations

**Recommended State Structure:**

```typescript
interface UserState {
  profile: {
    loading: boolean
    data: UserProfile | null
    error: string | null
  }
  updateProfile: {
    loading: boolean
    error: string | null
  }
  deleteAccount: {
    loading: boolean
    error: string | null
    showConfirmDialog: boolean
  }
  changePassword: {
    loading: boolean
    error: string | null
  }
}
```

**State Updates:**

- Update profile state after successful profile update
- Clear user state after account deletion
- Update user state after password change (if needed)
- Handle loading and error states for each operation

### Edge Cases FE Must Handle

1. **Username Already Taken**:
   - Check username availability before submit (optional)
   - Handle `400 Bad Request` with "Username is already taken"
   - Show user-friendly error message
   - Suggest alternative usernames

2. **Password Mismatch**:
   - Handle `400 Bad Request` for incorrect current password
   - Show clear error message
   - Highlight password input field
   - Allow user to retry

3. **Token Expiration During Operation**:
   - Handle `401 Unauthorized` errors
   - Redirect to login or refresh token
   - Show appropriate message

4. **Network Failures**:
   - Implement retry logic for network errors
   - Show user-friendly error messages
   - Allow user to retry failed operations

5. **Account Deletion Confirmation**:
   - Show strong warning before deletion
   - Require explicit confirmation (checkbox, type "DELETE", etc.)
   - Show consequences of deletion
   - Prevent accidental deletion

6. **Password Change Security**:
   - Warn user about logout on other devices
   - Show password strength indicator
   - Validate password match (if confirm password field)
   - Prevent using current password as new password

### Retry Logic, Debouncing, or Caching Suggestions

**Retry Logic:**

- Implement exponential backoff for 500 errors (server errors)
- Do NOT retry 400 errors (client errors - validation, etc.)
- Maximum 3 retries for network failures
- Show retry button for user-initiated retries

**Debouncing:**

- Debounce username availability check (if implemented)
- Debounce form validation

**Caching:**

- Update user profile in cache after successful update
- Clear user cache after account deletion
- Invalidate user cache after password change (if needed)

### Best Practices for Consuming This Module

1. **Profile Updates**:
   - Validate username length on frontend before submit
   - Show loading state during update
   - Update user context/state after successful update
   - Show success notification

2. **Account Deletion**:
   - Require strong confirmation (password + checkbox)
   - Show clear warning about data loss
   - Clear all local storage/cache after deletion
   - Redirect to login/home page

3. **Password Changes**:
   - Show password strength indicator
   - Validate password match (if confirm field)
   - Warn about logout on other devices
   - Show success message with next steps

4. **Error Handling**:
   - Show specific error messages for each error type
   - Highlight fields with validation errors
   - Provide clear recovery actions

5. **User Experience**:
   - Use optimistic updates where appropriate
   - Show loading states for all operations
   - Provide clear feedback for all actions
   - Handle edge cases gracefully

---

## Error Handling Guide for FE

### Global Error Response Format

**Validation Errors** (from class-validator):

```typescript
interface ValidationErrorResponse {
  msg: string // Validation error message
  status: number // HTTP status code (usually 400)
  success: false // Always false for errors
  data: null // Always null for validation errors
}
```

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
| `404`       | Show not found message            | "User account not found."               |
| `500`       | Show retry button                 | "Server error. Please try again."       |

**Error Message Mapping:**

| Backend Error Message                                      | Frontend Display                                         | Action                                         |
| ---------------------------------------------------------- | -------------------------------------------------------- | ---------------------------------------------- |
| `Username is already taken`                                | "This username is already taken. Please choose another." | Highlight username field, suggest alternatives |
| `user_name must be longer than or equal to 3 characters`   | "Username must be at least 3 characters long."           | Highlight username field                       |
| `Invalid password`                                         | "Incorrect password. Please try again."                  | Highlight password field, allow retry          |
| `Incorrect current password.`                              | "Current password is incorrect."                         | Highlight current password field               |
| `newPassword must be longer than or equal to 8 characters` | "New password must be at least 8 characters long."       | Highlight new password field                   |
| `User not found`                                           | "User account not found. Please contact support."        | Show support link                              |

### Common Mistakes & How to Avoid Them

1. **Not Validating Username Length**:

   ```javascript
   // ❌ Wrong: No frontend validation
   const updateProfile = async (data) => {
     await updateUserProfile(data)
   }

   // ✅ Correct: Validate before submit
   const updateProfile = async (data) => {
     if (data.user_name && data.user_name.length < 3) {
       showError('Username must be at least 3 characters')
       return
     }
     await updateUserProfile(data)
   }
   ```

2. **Not Handling Username Uniqueness**:

   ```javascript
   // ❌ Wrong: No error handling
   const updateProfile = async (data) => {
     await updateUserProfile(data)
   }

   // ✅ Correct: Handle username taken error
   const updateProfile = async (data) => {
     try {
       await updateUserProfile(data)
     } catch (error) {
       if (error.message.includes('already taken')) {
         showError('Username is already taken. Please choose another.')
         highlightUsernameField()
       }
     }
   }
   ```

3. **Not Confirming Account Deletion**:

   ```javascript
   // ❌ Wrong: Delete without confirmation
   const deleteAccount = async (password) => {
     await deleteUserAccount({ password })
   }

   // ✅ Correct: Require strong confirmation
   const deleteAccount = async (password) => {
     const confirmed = await showConfirmDialog({
       title: 'Delete Account',
       message:
         'This action cannot be undone. All your data will be permanently deleted.',
       requirePassword: true,
       requireCheckbox: true
     })

     if (confirmed) {
       await deleteUserAccount({ password })
     }
   }
   ```

4. **Not Warning About Password Change Consequences**:

   ```javascript
   // ❌ Wrong: No warning about logout
   const changePassword = async (data) => {
     await changeUserPassword(data)
     showSuccess('Password changed')
   }

   // ✅ Correct: Warn about logout on other devices
   const changePassword = async (data) => {
     const confirmed = await showConfirmDialog({
       title: 'Change Password',
       message:
         'Changing your password will log you out on all other devices. Continue?'
     })

     if (confirmed) {
       await changeUserPassword(data)
       showSuccess(
         'Password changed. You may need to log in again on other devices.'
       )
     }
   }
   ```

5. **Not Clearing State After Account Deletion**:

   ```javascript
   // ❌ Wrong: Don't clear state
   const deleteAccount = async (password) => {
     await deleteUserAccount({ password })
     // User data still in state
   }

   // ✅ Correct: Clear all state and redirect
   const deleteAccount = async (password) => {
     await deleteUserAccount({ password })
     clearUserState()
     clearLocalStorage()
     clearCache()
     redirectToLogin()
   }
   ```

---

## Example FE Integration

### Sample API Call (Fetch)

```javascript
// Update Profile
async function updateProfile(token, profileData) {
  const response = await fetch('http://localhost:8080/users/profile', {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(profileData)
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message || 'Failed to update profile')
  }

  return await response.json()
}

// Delete Account
async function deleteAccount(token, password) {
  const response = await fetch('http://localhost:8080/users/me', {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ password })
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message || 'Failed to delete account')
  }

  return await response.json()
}

// Change Password
async function changePassword(token, passwordData) {
  const response = await fetch('http://localhost:8080/auth/change-password', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(passwordData)
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message || 'Failed to change password')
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

// Update Profile
async function updateProfile(profileData) {
  const response = await api.patch('/users/profile', profileData)
  return response.data
}

// Delete Account
async function deleteAccount(password) {
  const response = await api.delete('/users/me', {
    data: { password }
  })
  return response.data
}

// Change Password
async function changePassword(passwordData) {
  const response = await api.post('/auth/change-password', passwordData)
  return response.data
}
```

### Example Request Handling (React)

```typescript
import React, { useState } from 'react';
import { updateProfile, deleteAccount, changePassword } from './api';

// Update Profile Component
function UpdateProfileComponent() {
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    // Frontend validation
    if (username && username.length < 3) {
      setError('Username must be at least 3 characters long');
      setLoading(false);
      return;
    }

    try {
      const profileData: any = {};
      if (name) profileData.name = name;
      if (username) profileData.user_name = username;

      const response = await updateProfile(profileData);

      // Update user context/state
      updateUserContext(response.data);

      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      if (err.message.includes('already taken')) {
        setError('Username is already taken. Please choose another.');
      } else {
        setError(err.message || 'Failed to update profile');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label>Display Name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter your name"
        />
      </div>

      <div>
        <label>Username</label>
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Enter username (min 3 chars)"
          minLength={3}
        />
        {username && username.length < 3 && (
          <span className="error">Username must be at least 3 characters</span>
        )}
      </div>

      {error && <div className="error">{error}</div>}
      {success && <div className="success">Profile updated successfully!</div>}

      <button type="submit" disabled={loading}>
        {loading ? 'Updating...' : 'Update Profile'}
      </button>
    </form>
  );
}

// Delete Account Component
function DeleteAccountComponent() {
  const [password, setPassword] = useState('');
  const [confirmText, setConfirmText] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async () => {
    if (confirmText !== 'DELETE') {
      setError('Please type DELETE to confirm');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await deleteAccount(password);

      // Clear all user data
      localStorage.clear();
      sessionStorage.clear();

      // Redirect to login
      window.location.href = '/login';
    } catch (err: any) {
      if (err.message.includes('Invalid password')) {
        setError('Incorrect password. Please try again.');
      } else {
        setError(err.message || 'Failed to delete account');
      }
      setLoading(false);
    }
  };

  return (
    <div className="delete-account">
      <h2>Delete Account</h2>
      <p className="warning">
        This action cannot be undone. All your data will be permanently deleted.
      </p>

      {!showConfirm ? (
        <button onClick={() => setShowConfirm(true)} className="danger">
          Delete My Account
        </button>
      ) : (
        <div>
          <div>
            <label>Enter your password to confirm</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Current password"
            />
          </div>

          <div>
            <label>Type DELETE to confirm</label>
            <input
              type="text"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="Type DELETE"
            />
          </div>

          {error && <div className="error">{error}</div>}

          <div className="actions">
            <button onClick={() => setShowConfirm(false)}>Cancel</button>
            <button
              onClick={handleDelete}
              disabled={loading || confirmText !== 'DELETE' || !password}
              className="danger"
            >
              {loading ? 'Deleting...' : 'Confirm Deletion'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// Change Password Component
function ChangePasswordComponent() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    // Frontend validation
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters long');
      setLoading(false);
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('New passwords do not match');
      setLoading(false);
      return;
    }

    if (newPassword === currentPassword) {
      setError('New password must be different from current password');
      setLoading(false);
      return;
    }

    try {
      await changePassword({
        currentPassword,
        newPassword,
      });

      setSuccess(true);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');

      // Show warning about logout
      alert('Password changed successfully. You will be logged out on all other devices.');
    } catch (err: any) {
      if (err.message.includes('Incorrect current password')) {
        setError('Current password is incorrect');
      } else {
        setError(err.message || 'Failed to change password');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label>Current Password</label>
        <input
          type="password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          required
        />
      </div>

      <div>
        <label>New Password</label>
        <input
          type="password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          minLength={8}
          required
        />
        {newPassword && newPassword.length < 8 && (
          <span className="error">Password must be at least 8 characters</span>
        )}
      </div>

      <div>
        <label>Confirm New Password</label>
        <input
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
        />
        {confirmPassword && newPassword !== confirmPassword && (
          <span className="error">Passwords do not match</span>
        )}
      </div>

      {error && <div className="error">{error}</div>}
      {success && (
        <div className="success">
          Password changed successfully! You will be logged out on all other devices.
        </div>
      )}

      <button type="submit" disabled={loading}>
        {loading ? 'Changing...' : 'Change Password'}
      </button>
    </form>
  );
}
```

### Example Success & Error Handling

```typescript
// Success handling
function handleUpdateProfileSuccess(response: UpdateProfileResponse) {
  // Update user context/state
  updateUserContext(response.data)

  // Show success notification
  showNotification('Profile updated successfully', 'success')

  // Clear form (if needed)
  resetForm()
}

// Error handling
function handleUpdateProfileError(error: any) {
  if (error.response) {
    const { status, data } = error.response

    switch (status) {
      case 400:
        if (data.message?.includes('already taken')) {
          showError('Username is already taken. Please choose another.')
          highlightUsernameField()
        } else if (data.msg?.includes('must be longer')) {
          showError('Username must be at least 3 characters long.')
          highlightUsernameField()
        } else {
          showError(data.message || data.msg || 'Invalid input')
        }
        break
      case 401:
        showError('Session expired. Please log in again.')
        redirectToLogin()
        break
      case 404:
        showError('User account not found.')
        break
      case 500:
        showError('Server error. Please try again later.')
        showRetryButton()
        break
      default:
        showError(data.message || 'Failed to update profile')
    }
  } else if (error.request) {
    showError('Network error. Please check your connection.')
    showRetryButton()
  } else {
    showError('Failed to update profile. Please try again.')
  }
}
```

---

## Environment Variables & Config

### Required Environment Variables

| Variable      | Description                      | Example                            |
| ------------- | -------------------------------- | ---------------------------------- |
| `JWT_SECRET`  | Secret key for JWT token signing | `your-secret-key`                  |
| `MONGODB_URI` | MongoDB connection string        | `mongodb://localhost:27017/vidsso` |

### Optional Configs

Currently, no optional configurations are available for these endpoints.

### Feature Flags

Currently, no feature flags are used for these endpoints. All features are enabled by default.

### Configuration Notes

- **Password Hashing**: Passwords are hashed using bcrypt before storage
- **Username Storage**: Usernames are stored in lowercase for case-insensitive matching
- **Token Revocation**: Password changes revoke all refresh tokens automatically

---

## Changelog / Versioning

### Version History

**Current Version:** `1.0.0` (Initial Release)

#### v1.0.0 (Initial Release)

- Update profile endpoint (name and username)
- Delete account endpoint (self-service with password confirmation)
- Change password endpoint (with token revocation)

### Breaking Changes

**None** - This is the initial release.

### Future Enhancements (Planned)

- Username availability check endpoint
- Profile picture upload
- Two-factor authentication for account deletion
- Password strength requirements configuration
- Account deletion grace period (soft delete)
- Export user data before deletion
- Email notification on password change
- Session management (view active sessions)

---

## Additional Resources

### Related Modules

- **Auth Module**: Authentication and login endpoints
- **User Module**: User management and profile endpoints

### Support

For issues or questions:

1. Check this README first
2. Review error messages in responses
3. Verify authentication token is valid
4. Check backend logs for detailed error information
5. Ensure password requirements are met

---

**Last Updated:** 2024-01-15  
**Module Version:** 1.0.0  
**API Version:** 1.0

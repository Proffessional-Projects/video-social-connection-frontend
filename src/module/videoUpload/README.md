# Manual Postings / Video Upload Module - API Documentation

Complete API documentation for manual video upload and posting to multiple social media platforms (TikTok, Instagram, YouTube).

## Table of Contents

- [Module Overview](#module-overview)
- [Base Configuration](#base-configuration)
- [Authentication & Authorization](#authentication--authorization)
- [API Endpoints Overview](#api-endpoints-overview)
- [Detailed Endpoint Documentation](#detailed-endpoint-documentation)
- [Data Models / DTOs](#data-models--dtos)
- [Validation Rules](#validation-rules)
- [Pagination, Filtering & Sorting](#pagination-filtering--sorting)
- [Frontend Integration Notes](#frontend-integration-notes)
- [Error Handling Guide for FE](#error-handling-guide-for-fe)
- [Example FE Integration](#example-fe-integration)
- [Environment Variables & Config](#environment-variables--config)
- [Changelog / Versioning](#changelog--versioning)

---

## Module Overview

The **Manual Postings / Video Upload** module enables users to upload videos and publish them simultaneously to multiple social media platforms (TikTok, Instagram, YouTube) through a single API call. The module handles video storage, platform-specific upload requirements, and tracks posting status across all platforms.

### Business Purpose

- **Multi-platform Publishing**: Upload once, publish to multiple platforms simultaneously
- **Content Management**: Track and manage uploaded posts across all connected platforms
- **Platform Status Tracking**: Monitor upload success/failure for each platform individually
- **Post History**: Maintain a record of all uploaded posts with metadata

### Real-World Use Cases

1. **Content Creators**: Upload videos to TikTok, Instagram, and YouTube in one action
2. **Social Media Managers**: Manage cross-platform content distribution
3. **Marketing Teams**: Schedule and track multi-platform video campaigns
4. **Content Libraries**: Build a repository of uploaded content with platform status

### Who Should Use This Module

- **Frontend Developers**: Building video upload UIs and post management dashboards
- **Mobile Developers**: Implementing video upload features in mobile apps
- **Admin Panels**: Managing and monitoring user uploads across platforms

---

## Base Configuration

### Base API URL

```
Development: http://localhost:8080
Production: https://your-api-domain.com
```

All endpoints are prefixed with the base URL.

### API Versioning

Currently, the API does not use versioning. All endpoints are under `/video-upload`.

### Required Headers

```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: multipart/form-data  (for upload endpoint)
Content-Type: application/json     (for other endpoints)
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

### Required Roles/Permissions

**All endpoints require authentication** (JWT token). No specific roles are required, but:

- Users must have an active account (not blocked/suspended)
- Users must have connected at least one platform via Social OAuth before uploading
- Each user can only access their own posts (user ID is extracted from JWT)
- **Manual Posting Feature**: The `/video-upload/upload` endpoint requires the Manual Posting feature to be enabled on the user's subscription plan. Users on plans without this feature will receive a `403 Forbidden` error.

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

| Endpoint                      | HTTP Method | Description                                   | Auth Required |
| ----------------------------- | ----------- | --------------------------------------------- | ------------- |
| `/video-upload/platforms`     | `GET`       | Get connected/disconnected platforms for user | Yes           |
| `/video-upload/upload`        | `POST`      | Upload video to selected platforms            | Yes           |
| `/video-upload/recent-posts`  | `GET`       | Get paginated list of user's uploaded posts   | Yes           |
| `/video-upload/posts/:postId` | `DELETE`    | Delete a post reference                       | Yes           |

---

## Detailed Endpoint Documentation

### 1. Get Connected Platforms

**URL:** `/video-upload/platforms`  
**Method:** `GET`  
**Description:** Retrieves the connection status of all supported platforms (TikTok, Instagram, YouTube) for the authenticated user. Shows which platforms are connected and their associated usernames.

**Authorization Required:** Yes

#### Request

**Headers:**

```http
Authorization: Bearer <JWT_TOKEN>
```

**Query Parameters:** None

**Path Parameters:** None

**Request Body:** None

#### Response

**Success Response Structure:**

```typescript
{
  data: PlatformStatus[];
  status: 200;
  message: string;
}
```

**HTTP Status Codes:**

- `200 OK`: Successfully retrieved platform statuses
- `401 Unauthorized`: Invalid or expired token
- `500 Internal Server Error`: Server error

**Response Body Schema:**

```typescript
interface PlatformStatus {
  platform: 'tiktok' | 'instagram' | 'youtube'
  connected: boolean
  username: string | null // Platform username if connected, null otherwise
}
```

**Example Success Response:**

```json
{
  "data": [
    {
      "platform": "tiktok",
      "connected": true,
      "username": "creator123"
    },
    {
      "platform": "instagram",
      "connected": true,
      "username": "creator_insta"
    },
    {
      "platform": "youtube",
      "connected": false,
      "username": null
    }
  ],
  "status": 200,
  "message": "Connected platforms fetched successfully."
}
```

**Error Responses:**

| Status Code | Error Message           | Description                          |
| ----------- | ----------------------- | ------------------------------------ |
| `401`       | `Unauthorized`          | Invalid or expired JWT token         |
| `500`       | `Internal server error` | Failed to fetch platform connections |

---

### 2. Upload Video to Platforms

**URL:** `/video-upload/upload`  
**Method:** `POST`  
**Description:** Uploads a video file to AWS S3, then publishes it to one or more selected social media platforms (TikTok, Instagram, YouTube). The video is first uploaded to S3, then distributed to each selected platform. Each platform's upload status is tracked individually.

**Authorization Required:** Yes

**Feature Access:** This endpoint requires the **Manual Posting** feature to be enabled on the user's subscription plan. Users on free or basic plans may not have access to this feature.

#### Request

**Headers:**

```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: multipart/form-data
```

**Query Parameters:** None

**Path Parameters:** None

**Request Body Schema (Form Data):**

| Field       | Type       | Required | Description                                                                                                        |
| ----------- | ---------- | -------- | ------------------------------------------------------------------------------------------------------------------ |
| `video`     | `File`     | Yes      | Video file (MP4, MOV, AVI, etc.)                                                                                   |
| `caption`   | `string`   | Yes      | Video caption/description text                                                                                     |
| `hashtags`  | `string`   | Yes      | Hashtags for the video (space or comma separated)                                                                  |
| `platforms` | `string[]` | Yes      | Array of platform IDs to upload to. Valid values: `['tiktok']`, `['instagram']`, `['youtube']`, or any combination |

**Field Descriptions:**

- **video**: The video file to upload. Supported formats: MP4, MOV, AVI, MKV, WebM. Maximum file size depends on platform limits (typically 500MB-2GB).
- **caption**: Text description for the video. Will be used as the post caption on all platforms.
- **hashtags**: Hashtags string (e.g., `"#viral #trending #content"` or `"viral, trending, content"`). Will be appended to captions on platforms that support hashtags.
- **platforms**: Array of platform identifiers. Must include at least one platform. Only platforms that are connected (via Social OAuth) will successfully upload.

**Example Request (FormData):**

```javascript
const formData = new FormData()
formData.append('video', videoFile)
formData.append('caption', 'Check out this amazing content!')
formData.append('hashtags', '#viral #trending #content')
formData.append('platforms', JSON.stringify(['tiktok', 'instagram']))
```

**Example Request (cURL):**

```bash
curl -X POST "http://localhost:8080/video-upload/upload" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "video=@/path/to/video.mp4" \
  -F "caption=Check out this amazing content!" \
  -F "hashtags=#viral #trending #content" \
  -F "platforms=[\"tiktok\",\"instagram\"]"
```

#### Response

**Success Response Structure:**

```typescript
{
  data: {
    postId: string // MongoDB ObjectId of the saved post record
    videoUrl: string // S3 URL of the uploaded video
    platforms: PlatformUploadResult
  }
  status: 201
  message: string
}
```

**HTTP Status Codes:**

- `201 Created`: Video uploaded successfully (may have partial platform failures)
- `400 Bad Request`: Validation error or no platforms selected
- `401 Unauthorized`: Invalid or expired token
- `500 Internal Server Error`: Server error during upload

**Response Body Schema:**

```typescript
interface PlatformUploadResult {
  [platform: string]: {
    postId?: string // Platform-specific post ID (if successful)
    url?: string // URL to the published post (if successful)
    status: 'success' | 'failed'
    error?: string // Error message (if failed)
  }
}
```

**Example Success Response:**

```json
{
  "data": {
    "postId": "507f1f77bcf86cd799439011",
    "videoUrl": "https://s3.amazonaws.com/bucket/videos/1234567890_video.mp4",
    "platforms": {
      "tiktok": {
        "postId": "tiktok_post_123",
        "url": "https://www.tiktok.com/@creator123/video/1234567890",
        "status": "success"
      },
      "instagram": {
        "postId": "instagram_post_456",
        "url": "https://www.instagram.com/p/ABC123/",
        "status": "success"
      },
      "youtube": {
        "status": "failed",
        "error": "Platform not connected"
      }
    }
  },
  "status": 201,
  "message": "Video uploaded successfully."
}
```

**Error Responses:**

**Validation Error Format:**

```json
{
  "msg": "platforms must contain at least 1 elements",
  "status": 400,
  "success": false,
  "data": null
}
```

| Status Code | Error Message                                          | Description                                            | When It Occurs                                                        |
| ----------- | ------------------------------------------------------ | ------------------------------------------------------ | --------------------------------------------------------------------- |
| `400`       | `platforms must contain at least 1 elements`           | Validation error - platforms array is empty or missing | When `platforms` field is: `[]`, `null`, `undefined`, or not provided |
| `400`       | `No platforms selected for upload.`                    | Business logic error - no platforms in array           | When platforms array is empty (checked in service layer)              |
| `400`       | `Failed to upload video.`                              | S3 upload failed                                       | When video file cannot be uploaded to S3                              |
| `401`       | `Unauthorized`                                         | Invalid or expired JWT token                           | When token is missing, invalid, or expired                            |
| `403`       | `Manual Posting is not available on your current plan` | Feature access denied                                  | When user's subscription plan doesn't include Manual Posting feature  |
| `500`       | `Internal server error`                                | Server error during processing                         | Unexpected server error                                               |

**Feature Access Error Response (403):**

```json
{
  "data": {
    "feature": "manualPosting",
    "upgradeRequired": true
  },
  "status": 403,
  "message": "Manual Posting is not available on your current plan"
}
```

**Common Causes of "platforms must contain at least 1 elements" Error:**

1. **Empty Array:**

   ```javascript
   // ❌ Wrong
   formData.append('platforms', JSON.stringify([]))
   ```

2. **Missing Field:**

   ```javascript
   // ❌ Wrong - platforms field not included
   formData.append('video', videoFile)
   formData.append('caption', caption)
   // platforms field is missing
   ```

3. **Null or Undefined:**

   ```javascript
   // ❌ Wrong
   formData.append('platforms', JSON.stringify(null))
   // or
   formData.append('platforms', JSON.stringify(undefined))
   ```

4. **Not an Array:**
   ```javascript
   // ❌ Wrong
   formData.append('platforms', 'tiktok') // Should be array
   ```

**✅ Correct Usage:**

```javascript
// ✅ Correct - Array with at least one platform
formData.append('platforms', JSON.stringify(['tiktok']))
formData.append('platforms', JSON.stringify(['tiktok', 'instagram']))
formData.append('platforms', JSON.stringify(['tiktok', 'instagram', 'youtube']))
```

**Important Notes:**

- **Feature Access**: This endpoint requires the Manual Posting feature on your subscription plan. Users without access will receive a `403 Forbidden` error with upgrade information.
- The upload may succeed even if some platforms fail. Check the `platforms` object in the response to see individual platform statuses.
- If a platform is not connected, it will return `status: 'failed'` with an appropriate error message.
- The video is always uploaded to S3 first, then distributed to platforms. If S3 upload fails, the entire operation fails.

**When You Get "platforms must contain at least 1 elements" Error:**

This validation error occurs when the `platforms` field in your request is invalid. Here are the specific scenarios:

1. **Empty Array** - You're sending an empty array:

   ```javascript
   formData.append('platforms', JSON.stringify([])) // ❌ Error
   ```

2. **Missing Field** - The `platforms` field is not included in the request:

   ```javascript
   // ❌ Missing platforms field
   formData.append('video', videoFile)
   formData.append('caption', caption)
   formData.append('hashtags', hashtags)
   // platforms field is missing!
   ```

3. **Null or Undefined** - You're sending null or undefined:

   ```javascript
   formData.append('platforms', JSON.stringify(null)) // ❌ Error
   formData.append('platforms', JSON.stringify(undefined)) // ❌ Error
   ```

4. **Not an Array** - You're sending a string instead of an array:
   ```javascript
   formData.append('platforms', 'tiktok') // ❌ Error - should be array
   ```

**✅ Correct Format:**

```javascript
// ✅ Must be an array with at least one platform
formData.append('platforms', JSON.stringify(['tiktok']))
formData.append('platforms', JSON.stringify(['tiktok', 'instagram']))
formData.append('platforms', JSON.stringify(['tiktok', 'instagram', 'youtube']))
```

**Quick Fix Checklist:**

- [ ] `platforms` field is included in FormData
- [ ] `platforms` is a JSON stringified array: `JSON.stringify([...])`
- [ ] Array contains at least one platform: `['tiktok']` or more
- [ ] Platform values are valid: `'tiktok'`, `'instagram'`, or `'youtube'`

---

### 3. Get Recent Posts

**URL:** `/video-upload/recent-posts`  
**Method:** `GET`  
**Description:** Retrieves a paginated list of all posts uploaded by the authenticated user, sorted by most recent first. Includes post metadata, video URLs, captions, hashtags, and platform upload statuses.

**Authorization Required:** Yes

#### Request

**Headers:**

```http
Authorization: Bearer <JWT_TOKEN>
```

**Query Parameters:**

| Parameter | Type     | Required | Default | Description                                    |
| --------- | -------- | -------- | ------- | ---------------------------------------------- |
| `page`    | `number` | No       | `1`     | Page number (1-indexed)                        |
| `limit`   | `number` | No       | `10`    | Number of items per page (max recommended: 50) |

**Path Parameters:** None

**Request Body:** None

**Example Request:**

```http
GET /video-upload/recent-posts?page=1&limit=10
Authorization: Bearer <JWT_TOKEN>
```

#### Response

**Success Response Structure:**

```typescript
{
  data: {
    data: UploadedPost[];
    pagination: PaginationInfo;
  };
  status: 200;
  message: string;
}
```

**HTTP Status Codes:**

- `200 OK`: Successfully retrieved posts
- `401 Unauthorized`: Invalid or expired token
- `500 Internal Server Error`: Server error

**Response Body Schema:**

```typescript
interface UploadedPost {
  _id: string // MongoDB ObjectId
  userId: string // User ID (MongoDB ObjectId)
  videoS3Url: string // S3 URL of the video
  videoS3Key: string // S3 key/path of the video
  caption: string // Video caption
  hashtags: string // Hashtags string
  platforms: PlatformUploadResult // Upload status for each platform
  createdAt: string // ISO 8601 timestamp
  updatedAt: string // ISO 8601 timestamp
}

interface PaginationInfo {
  currentPage: number // Current page number
  totalPages: number // Total number of pages
  totalItems: number // Total number of posts
  itemsPerPage: number // Items per page
  hasNextPage: boolean // Whether there's a next page
  hasPrevPage: boolean // Whether there's a previous page
  nextPage: number | null // Next page number or null
  prevPage: number | null // Previous page number or null
}
```

**Example Success Response:**

```json
{
  "data": {
    "data": [
      {
        "_id": "507f1f77bcf86cd799439011",
        "userId": "507f1f77bcf86cd799439012",
        "videoS3Url": "https://s3.amazonaws.com/bucket/videos/1234567890_video.mp4",
        "videoS3Key": "videos/1234567890_video.mp4",
        "caption": "Check out this amazing content!",
        "hashtags": "#viral #trending #content",
        "platforms": {
          "tiktok": {
            "postId": "tiktok_post_123",
            "url": "https://www.tiktok.com/@creator123/video/1234567890",
            "status": "success"
          },
          "instagram": {
            "postId": "instagram_post_456",
            "url": "https://www.instagram.com/p/ABC123/",
            "status": "success"
          }
        },
        "createdAt": "2024-01-15T10:30:00.000Z",
        "updatedAt": "2024-01-15T10:30:00.000Z"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 5,
      "totalItems": 47,
      "itemsPerPage": 10,
      "hasNextPage": true,
      "hasPrevPage": false,
      "nextPage": 2,
      "prevPage": null
    }
  },
  "status": 200,
  "message": "Recent posts fetched successfully."
}
```

**Error Responses:**

| Status Code | Error Message           | Description                  |
| ----------- | ----------------------- | ---------------------------- |
| `401`       | `Unauthorized`          | Invalid or expired JWT token |
| `500`       | `Internal server error` | Server error during fetch    |

---

### 4. Delete Post Reference

**URL:** `/video-upload/posts/:postId`  
**Method:** `DELETE`  
**Description:** Deletes a post reference from the database. **Note:** This only deletes the database record, not the actual video from S3 or posts from social media platforms. The video and platform posts remain accessible.

**Authorization Required:** Yes

#### Request

**Headers:**

```http
Authorization: Bearer <JWT_TOKEN>
```

**Query Parameters:** None

**Path Parameters:**

| Parameter | Type     | Required | Description                            |
| --------- | -------- | -------- | -------------------------------------- |
| `postId`  | `string` | Yes      | MongoDB ObjectId of the post to delete |

**Request Body:** None

**Example Request:**

```http
DELETE /video-upload/posts/507f1f77bcf86cd799439011
Authorization: Bearer <JWT_TOKEN>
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

- `200 OK`: Post reference deleted successfully
- `401 Unauthorized`: Invalid or expired token
- `404 Not Found`: Post not found or doesn't belong to user
- `500 Internal Server Error`: Server error

**Example Success Response:**

```json
{
  "data": null,
  "status": 200,
  "message": "Post reference deleted successfully."
}
```

**Error Responses:**

| Status Code | Error Message           | Description                                  |
| ----------- | ----------------------- | -------------------------------------------- |
| `401`       | `Unauthorized`          | Invalid or expired JWT token                 |
| `404`       | `Post not found.`       | Post doesn't exist or doesn't belong to user |
| `500`       | `Internal server error` | Server error during deletion                 |

---

## Data Models / DTOs

### Request DTOs

#### UploadVideoDto

```typescript
interface UploadVideoDto {
  caption: string // Required: Video caption/description
  hashtags: string // Required: Hashtags string
  platforms: string[] // Required: Array of platform IDs (min 1 item)
}
```

**Field Constraints:**

- `caption`: String, required, no length limit (but platform-specific limits apply)
- `hashtags`: String, required, no length limit
- `platforms`: Array of strings, required, minimum 1 item, valid values: `'tiktok'`, `'instagram'`, `'youtube'`

### Response DTOs

#### PlatformStatus

```typescript
interface PlatformStatus {
  platform: 'tiktok' | 'instagram' | 'youtube'
  connected: boolean
  username: string | null
}
```

#### PlatformUploadResult

```typescript
interface PlatformUploadResult {
  [platform: string]: {
    postId?: string
    url?: string
    status: 'success' | 'failed'
    error?: string
  }
}
```

#### UploadedPost

```typescript
interface UploadedPost {
  _id: string // MongoDB ObjectId
  userId: string // User ID (MongoDB ObjectId)
  videoS3Url: string // S3 URL
  videoS3Key: string // S3 key/path
  caption: string // Caption text
  hashtags: string // Hashtags string
  platforms: PlatformUploadResult // Platform upload results
  createdAt: string // ISO 8601 timestamp
  updatedAt: string // ISO 8601 timestamp
}
```

#### PaginationInfo

```typescript
interface PaginationInfo {
  currentPage: number
  totalPages: number
  totalItems: number
  itemsPerPage: number
  hasNextPage: boolean
  hasPrevPage: boolean
  nextPage: number | null
  prevPage: number | null
}
```

### Enums

**Platform Types:**

```typescript
type Platform = 'tiktok' | 'instagram' | 'youtube'
```

**Upload Status:**

```typescript
type UploadStatus = 'success' | 'failed'
```

---

## Validation Rules

### Upload Video Endpoint

| Field       | Required | Type   | Constraints                                                  | Notes                                              |
| ----------- | -------- | ------ | ------------------------------------------------------------ | -------------------------------------------------- |
| `video`     | Yes      | File   | -                                                            | Video file (MP4, MOV, AVI, etc.)                   |
| `caption`   | Yes      | String | -                                                            | No backend length limit, but platforms have limits |
| `hashtags`  | Yes      | String | -                                                            | Space or comma separated                           |
| `platforms` | Yes      | Array  | Min 1 item, each must be 'tiktok', 'instagram', or 'youtube' | At least one platform required                     |

### Get Recent Posts Endpoint

| Parameter | Required | Type   | Constraints                       | Default |
| --------- | -------- | ------ | --------------------------------- | ------- |
| `page`    | No       | Number | Must be >= 1                      | `1`     |
| `limit`   | No       | Number | Must be >= 1, recommended max: 50 | `10`    |

### Delete Post Endpoint

| Parameter | Required | Type   | Constraints                    |
| --------- | -------- | ------ | ------------------------------ |
| `postId`  | Yes      | String | Must be valid MongoDB ObjectId |

### Backend-Side Validations

**Frontend should be aware of:**

1. **Feature Access Check**: Backend validates that the user has access to the Manual Posting feature based on their subscription plan. If not available, returns `403 Forbidden` with upgrade information.

2. **Platform Connection Check**: Backend validates that selected platforms are connected before upload. If not connected, the platform will return `status: 'failed'` with error message.

3. **File Size Limits**:
   - TikTok: ~287MB max
   - Instagram: ~100MB max
   - YouTube: ~128GB max (but practical limit is much lower)
   - Backend doesn't enforce these limits; platforms will reject oversized files

4. **Video Format**: Backend accepts any video format, but platforms may reject unsupported formats:
   - TikTok: MP4, MOV
   - Instagram: MP4, MOV
   - YouTube: Most formats (MP4, MOV, AVI, etc.)

5. **Caption Length Limits** (platform-specific, not enforced by backend):
   - TikTok: 2200 characters
   - Instagram: 2200 characters
   - YouTube: 5000 characters

6. **Hashtag Format**: Backend accepts any string format. Frontend should format hashtags appropriately for each platform.

---

## Pagination, Filtering & Sorting

### Pagination

**Parameters:**

- `page`: Page number (1-indexed, default: 1)
- `limit`: Items per page (default: 10, recommended max: 50)

**Pagination Response:**
The response includes a `pagination` object with:

- `currentPage`: Current page number
- `totalPages`: Total number of pages
- `totalItems`: Total number of posts
- `itemsPerPage`: Items per page
- `hasNextPage`: Boolean indicating if there's a next page
- `hasPrevPage`: Boolean indicating if there's a previous page
- `nextPage`: Next page number or `null`
- `prevPage`: Previous page number or `null`

**Example Usage:**

```javascript
// First page, 10 items
GET /video-upload/recent-posts?page=1&limit=10

// Second page, 20 items
GET /video-upload/recent-posts?page=2&limit=20
```

### Filtering

**Currently not supported.** All posts for the authenticated user are returned. Filtering by platform, date range, or status may be added in future versions.

### Sorting

**Default:** Posts are sorted by `createdAt` in descending order (most recent first). This is not configurable via API parameters.

---

## Frontend Integration Notes

### Recommended FE Data Flow

1. **Check Platform Connections** (Before Upload UI):

   ```javascript
   // On component mount or upload page load
   const platforms = await fetchPlatforms()
   // Show UI indicating which platforms are connected
   // Disable unchecked platforms in upload form
   ```

2. **Video Upload Flow**:

   ```javascript
   // 1. User selects video file
   // 2. User enters caption and hashtags
   // 3. User selects platforms (only show connected ones)
   // 4. Show upload progress indicator
   // 5. Submit FormData to /video-upload/upload
   // 6. Handle response - check individual platform statuses
   // 7. Show success/partial success/failure messages
   // 8. Optionally refresh recent posts list
   ```

3. **Post Management Flow**:
   ```javascript
   // 1. Load recent posts on page load (paginated)
   // 2. Display posts with platform status indicators
   // 3. Implement infinite scroll or pagination controls
   // 4. Allow deletion of post references
   ```

### State Management Considerations

**Recommended State Structure:**

```typescript
interface VideoUploadState {
  platforms: {
    loading: boolean
    data: PlatformStatus[]
    error: string | null
  }
  upload: {
    uploading: boolean
    progress: number // 0-100 (if using progress events)
    result: UploadResult | null
    error: string | null
  }
  posts: {
    loading: boolean
    data: UploadedPost[]
    pagination: PaginationInfo | null
    error: string | null
  }
}
```

**State Updates:**

- Update `platforms` state after fetching connected platforms
- Update `upload.uploading` during upload process
- Update `posts` after successful upload or when loading posts list
- Clear upload state after successful upload or on error

### Edge Cases FE Must Handle

1. **Feature Access Denied**:
   - User may not have Manual Posting feature on their subscription plan
   - Backend will return `403 Forbidden` with feature and upgrade information
   - Frontend should show upgrade prompt or redirect to subscription page
   - Check `data.feature` and `data.upgradeRequired` in error response

2. **Partial Platform Failures**:
   - Upload may succeed for some platforms but fail for others
   - Always check `platforms` object in response to show individual statuses
   - Display success indicators for successful platforms and error messages for failed ones

3. **Platform Not Connected**:
   - User may select a platform that becomes disconnected between page load and upload
   - Backend will return `status: 'failed'` with error message
   - Frontend should show clear error: "Platform not connected. Please reconnect in settings."

4. **Large File Uploads**:
   - Uploads can take 30+ seconds for large files
   - Show progress indicator and disable form during upload
   - Consider implementing upload progress tracking (if backend supports it)

5. **Network Failures**:
   - Implement retry logic for network errors (not 4xx errors)
   - Show user-friendly error messages
   - Allow user to retry upload

6. **Token Expiration**:
   - Check token expiration before upload
   - Refresh token or redirect to login if expired
   - Handle 401 errors gracefully

7. **Empty Posts List**:
   - Show empty state UI when user has no posts
   - Provide clear call-to-action to upload first video

### Retry Logic, Debouncing, or Caching Suggestions

**Retry Logic:**

- Implement exponential backoff for 500 errors (server errors)
- Do NOT retry 400 errors (client errors)
- Maximum 3 retries for network failures
- Show retry button to user after max retries

**Debouncing:**

- Debounce platform status checks (don't check on every keystroke)
- Debounce pagination requests if user rapidly changes pages

**Caching:**

- Cache platform connection status (refresh every 5 minutes or on upload page focus)
- Cache recent posts list (invalidate after upload or delete)
- Use React Query, SWR, or similar for automatic caching and refetching

### Best Practices for Consuming This Module

1. **Platform Connection Check**:
   - Always check platform connections before showing upload form
   - Disable or hide platforms that aren't connected
   - Show "Connect Platform" button for disconnected platforms

2. **Upload UX**:
   - Show file size and duration before upload
   - Validate file size client-side (warn if too large)
   - Show upload progress (if possible)
   - Disable form during upload to prevent duplicate submissions

3. **Error Handling**:
   - Parse error messages from response
   - Show platform-specific error messages
   - Provide actionable error messages (e.g., "Please reconnect TikTok")

4. **Post List Display**:
   - Show platform status badges (success/failed) for each post
   - Link to platform posts if URL is available
   - Show upload date and time
   - Implement infinite scroll or pagination controls

5. **Performance**:
   - Lazy load video thumbnails/previews
   - Virtualize long post lists
   - Optimize image/video loading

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

**Example Validation Error Response:**

```json
{
  "msg": "platforms must contain at least 1 elements",
  "status": 400,
  "success": false,
  "data": null
}
```

**Business Logic Errors** (from service layer):

```typescript
interface BusinessErrorResponse {
  data: null | any // Usually null, may contain error details
  status: number // HTTP status code
  message: string // Human-readable error message
}
```

**Example Business Error Response:**

```json
{
  "data": null,
  "status": 400,
  "message": "No platforms selected for upload."
}
```

### How FE Should Map Errors to UI

**Error Status Code Mapping:**

| Status Code | UI Action                                      | User Message                                                            |
| ----------- | ---------------------------------------------- | ----------------------------------------------------------------------- |
| `400`       | Show inline error                              | Display error message from response                                     |
| `401`       | Redirect to login / Refresh token              | "Session expired. Please log in again."                                 |
| `403`       | Show upgrade prompt / Redirect to subscription | "Manual Posting is not available on your current plan. Please upgrade." |
| `404`       | Show not found message                         | "Post not found."                                                       |
| `500`       | Show retry button                              | "Server error. Please try again."                                       |

**Error Message Mapping:**

| Backend Error Message                                  | Frontend Display                                              | Action                                               |
| ------------------------------------------------------ | ------------------------------------------------------------- | ---------------------------------------------------- |
| `platforms must contain at least 1 elements`           | "Please select at least one platform."                        | Highlight platform selection, show validation error  |
| `No platforms selected for upload.`                    | "Please select at least one platform."                        | Highlight platform selection                         |
| `Failed to upload video.`                              | "Video upload failed. Please try again."                      | Show retry button                                    |
| `Platform not connected.`                              | "Platform not connected. Please connect in settings."         | Link to settings                                     |
| `Manual Posting is not available on your current plan` | "This feature requires an upgrade. Please upgrade your plan." | Show upgrade modal/button, link to subscription page |
| `Post not found.`                                      | "Post not found or has been deleted."                         | Remove from list                                     |
| `Unauthorized`                                         | "Session expired. Please log in."                             | Redirect to login                                    |

**Note:** Validation errors use `msg` field, while business logic errors use `message` field. Always check both when handling errors.

### Common Mistakes & How to Avoid Them

1. **Not Checking Individual Platform Statuses**:

   ```javascript
   // ❌ Wrong: Only checking overall response status
   if (response.status === 201) {
     showSuccess()
   }

   // ✅ Correct: Check each platform's status
   if (response.status === 201) {
     const { platforms } = response.data
     Object.keys(platforms).forEach((platform) => {
       if (platforms[platform].status === 'failed') {
         showPlatformError(platform, platforms[platform].error)
       } else {
         showPlatformSuccess(platform)
       }
     })
   }
   ```

2. **Not Handling Partial Failures**:

   ```javascript
   // ❌ Wrong: Treating partial failure as complete failure
   if (response.data.platforms.some((p) => p.status === 'failed')) {
     showError()
   }

   // ✅ Correct: Show mixed success/error states
   showMixedResults(response.data.platforms)
   ```

3. **Not Validating Platform Connection Before Upload**:

   ```javascript
   // ❌ Wrong: Assuming platforms are connected
   uploadVideo(['tiktok', 'instagram'])

   // ✅ Correct: Check connections first
   const platforms = await getPlatforms()
   const connected = platforms.filter((p) => p.connected).map((p) => p.platform)
   uploadVideo(connected)
   ```

4. **Not Handling Large File Uploads**:

   ```javascript
   // ❌ Wrong: No progress indication
   await uploadVideo(formData)

   // ✅ Correct: Show progress and handle timeouts
   setUploading(true)
   try {
     const result = await uploadVideo(formData, {
       onUploadProgress: (progress) => setProgress(progress),
       timeout: 300000 // 5 minutes
     })
   } finally {
     setUploading(false)
   }
   ```

5. **Not Refreshing Platform Status**:

   ```javascript
   // ❌ Wrong: Only check once on mount
   useEffect(() => {
     getPlatforms()
   }, [])

   // ✅ Correct: Refresh periodically or on focus
   useEffect(() => {
     getPlatforms()
     const interval = setInterval(getPlatforms, 5 * 60 * 1000) // 5 minutes
     window.addEventListener('focus', getPlatforms)
     return () => {
       clearInterval(interval)
       window.removeEventListener('focus', getPlatforms)
     }
   }, [])
   ```

---

## Example FE Integration

### Sample API Call (Fetch)

```javascript
// Get connected platforms
async function getConnectedPlatforms(token) {
  const response = await fetch('http://localhost:8080/video-upload/platforms', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  })

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`)
  }

  const data = await response.json()
  return data
}

// Upload video
async function uploadVideo(token, videoFile, caption, hashtags, platforms) {
  const formData = new FormData()
  formData.append('video', videoFile)
  formData.append('caption', caption)
  formData.append('hashtags', hashtags)
  formData.append('platforms', JSON.stringify(platforms))

  const response = await fetch('http://localhost:8080/video-upload/upload', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`
      // Don't set Content-Type for FormData - browser will set it with boundary
    },
    body: formData
  })

  if (!response.ok) {
    const error = await response.json()
    // Handle validation errors (msg field) and business errors (message field)
    const errorMessage = error.msg || error.message || 'Upload failed'
    const errorWithDetails = new Error(errorMessage)
    errorWithDetails.response = error // Attach full error response
    throw errorWithDetails
  }

  return await response.json()
}

// Get recent posts
async function getRecentPosts(token, page = 1, limit = 10) {
  const response = await fetch(
    `http://localhost:8080/video-upload/recent-posts?page=${page}&limit=${limit}`,
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    }
  )

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`)
  }

  return await response.json()
}

// Delete post
async function deletePost(token, postId) {
  const response = await fetch(
    `http://localhost:8080/video-upload/posts/${postId}`,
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
    const errorMessage = error.msg || error.message || 'Delete failed'
    const errorWithDetails = new Error(errorMessage)
    errorWithDetails.response = error
    throw errorWithDetails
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

// Get connected platforms
async function getConnectedPlatforms() {
  const response = await api.get('/video-upload/platforms')
  return response.data
}

// Upload video with progress tracking
async function uploadVideo(
  videoFile,
  caption,
  hashtags,
  platforms,
  onProgress
) {
  const formData = new FormData()
  formData.append('video', videoFile)
  formData.append('caption', caption)
  formData.append('hashtags', hashtags)
  formData.append('platforms', JSON.stringify(platforms))

  const response = await api.post('/video-upload/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    },
    onUploadProgress: (progressEvent) => {
      if (onProgress) {
        const percentCompleted = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total
        )
        onProgress(percentCompleted)
      }
    },
    timeout: 300000 // 5 minutes
  })

  return response.data
}

// Get recent posts
async function getRecentPosts(page = 1, limit = 10) {
  const response = await api.get('/video-upload/recent-posts', {
    params: { page, limit }
  })
  return response.data
}

// Delete post
async function deletePost(postId) {
  const response = await api.delete(`/video-upload/posts/${postId}`)
  return response.data
}
```

### Example Request Handling (React)

```typescript
import React, { useState, useEffect } from 'react';
import { uploadVideo, getConnectedPlatforms, getRecentPosts } from './api';

function VideoUploadComponent() {
  const [platforms, setPlatforms] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [posts, setPosts] = useState([]);
  const [pagination, setPagination] = useState(null);

  // Load platforms on mount
  useEffect(() => {
    loadPlatforms();
    loadPosts();
  }, []);

  const loadPlatforms = async () => {
    try {
      const response = await getConnectedPlatforms();
      setPlatforms(response.data);
    } catch (error) {
      console.error('Failed to load platforms:', error);
    }
  };

  const loadPosts = async (page = 1) => {
    try {
      const response = await getRecentPosts(page, 10);
      setPosts(response.data.data);
      setPagination(response.data.pagination);
    } catch (error) {
      console.error('Failed to load posts:', error);
    }
  };

  const handleUpload = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const videoFile = formData.get('video') as File;
    const caption = formData.get('caption') as string;
    const hashtags = formData.get('hashtags') as string;
    const selectedPlatforms = ['tiktok', 'instagram']; // From form

    // Client-side validation
    if (!videoFile || !caption || !hashtags) {
      alert('Please fill all fields');
      return;
    }

    // Validate platforms array
    if (!selectedPlatforms || selectedPlatforms.length === 0) {
      alert('Please select at least one platform');
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      const response = await uploadVideo(
        videoFile,
        caption,
        hashtags,
        selectedPlatforms,
        (progress) => setUploadProgress(progress)
      );

      // Check individual platform statuses
      const platformResults = response.data.platforms;
      Object.keys(platformResults).forEach((platform) => {
        const result = platformResults[platform];
        if (result.status === 'success') {
          console.log(`${platform}: Uploaded successfully!`, result.url);
        } else {
          console.error(`${platform}: Failed`, result.error);
        }
      });

      alert('Upload completed!');
      loadPosts(); // Refresh posts list
    } catch (error: any) {
      alert(`Upload failed: ${error.message}`);
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  return (
    <div>
      <h2>Upload Video</h2>
      <form onSubmit={handleUpload}>
        <input type="file" name="video" accept="video/*" required />
        <input type="text" name="caption" placeholder="Caption" required />
        <input type="text" name="hashtags" placeholder="#hashtags" required />
        <button type="submit" disabled={uploading}>
          {uploading ? `Uploading... ${uploadProgress}%` : 'Upload'}
        </button>
      </form>

      <h2>Recent Posts</h2>
      {posts.map((post) => (
        <div key={post._id}>
          <p>{post.caption}</p>
          <div>
            {Object.keys(post.platforms).map((platform) => (
              <span key={platform}>
                {platform}: {post.platforms[platform].status}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
```

### Example Success & Error Handling

```typescript
// Success handling with platform status check
function handleUploadSuccess(response: UploadResponse) {
  const { platforms } = response.data
  const results = {
    success: [] as string[],
    failed: [] as { platform: string; error: string }[]
  }

  Object.keys(platforms).forEach((platform) => {
    const result = platforms[platform]
    if (result.status === 'success') {
      results.success.push(platform)
      // Optionally show success notification with link
      showNotification(`${platform} uploaded successfully!`, 'success', {
        url: result.url
      })
    } else {
      results.failed.push({
        platform,
        error: result.error || 'Unknown error'
      })
      // Show error notification
      showNotification(`${platform} upload failed: ${result.error}`, 'error')
    }
  })

  // Show summary
  if (results.failed.length === 0) {
    showNotification('All platforms uploaded successfully!', 'success')
  } else if (results.success.length > 0) {
    showNotification(
      `Partial success: ${results.success.length} succeeded, ${results.failed.length} failed`,
      'warning'
    )
  } else {
    showNotification('All platform uploads failed', 'error')
  }
}

// Error handling
function handleUploadError(error: any) {
  if (error.response) {
    // Server responded with error
    const { status, data } = error.response

    switch (status) {
      case 400:
        // Bad request - validation error or business logic error
        // Check both 'msg' (validation) and 'message' (business logic) fields
        const errorMsg = data.msg || data.message || 'Invalid request'

        // Handle specific validation errors
        if (errorMsg.includes('platforms must contain at least 1 elements')) {
          showError('Please select at least one platform to upload to.')
          highlightPlatformSelection() // Your UI function
        } else {
          showError(errorMsg)
        }
        break
      case 401:
        // Unauthorized - token expired
        showError('Session expired. Please log in again.')
        redirectToLogin()
        break
      case 403:
        // Forbidden - feature not available on current plan
        const featureData = data.data || {}
        if (featureData.feature === 'manualPosting') {
          showUpgradeModal({
            feature: 'Manual Posting',
            message:
              data.message ||
              'Manual Posting is not available on your current plan.',
            upgradeRequired: featureData.upgradeRequired || false
          })
        } else {
          showError(data.message || 'Access denied.')
        }
        break
      case 500:
        // Server error
        showError('Server error. Please try again later.')
        break
      default:
        showError(data.msg || data.message || 'An error occurred')
    }
  } else if (error.request) {
    // Request made but no response
    showError('Network error. Please check your connection.')
  } else {
    // Error setting up request
    showError('Failed to upload. Please try again.')
  }
}
```

---

## Environment Variables & Config

### Required Environment Variables

The backend requires the following environment variables for this module to function:

| Variable                | Description                      | Example                                    |
| ----------------------- | -------------------------------- | ------------------------------------------ |
| `AWS_ACCESS_KEY_ID`     | AWS access key for S3 uploads    | `AKIAIOSFODNN7EXAMPLE`                     |
| `AWS_SECRET_ACCESS_KEY` | AWS secret key for S3 uploads    | `wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY` |
| `AWS_REGION`            | AWS region for S3 bucket         | `us-east-1`                                |
| `AWS_BUCKET_NAME`       | S3 bucket name for video storage | `my-video-bucket`                          |
| `JWT_SECRET`            | Secret key for JWT token signing | `your-secret-key`                          |
| `MONGODB_URI`           | MongoDB connection string        | `mongodb://localhost:27017/vidsso`         |

### Platform-Specific Environment Variables

**TikTok:**

- `TIKTOK_CLIENT_ID`
- `TIKTOK_CLIENT_SECRET`
- `TIKTOK_REDIRECT_URI`

**Instagram:**

- `INSTAGRAM_CLIENT_ID`
- `INSTAGRAM_CLIENT_SECRET`
- `INSTAGRAM_REDIRECT_URI`

**YouTube:**

- `YOUTUBE_CLIENT_ID`
- `YOUTUBE_CLIENT_SECRET`
- `YOUTUBE_REDIRECT_URI`
- `YOUTUBE_API_KEY`

**OAuth Encryption:**

- `OAUTH_ENCRYPTION_KEY` - Key for encrypting/decrypting OAuth tokens

### Optional Configs

| Variable         | Description                      | Default |
| ---------------- | -------------------------------- | ------- |
| `AWS_EXPIRES_IN` | S3 URL expiration time (seconds) | `3600`  |
| `PORT`           | Server port                      | `8080`  |

### Feature Flags

Currently, no feature flags are used for this module. All features are enabled by default if the required environment variables are set.

---

## Changelog / Versioning

### Version History

**Current Version:** `1.0.0` (Initial Release)

#### v1.0.0 (Initial Release)

- Initial implementation of video upload module
- Support for TikTok, Instagram, and YouTube platforms
- Multi-platform simultaneous upload
- Post history tracking
- Platform connection status checking
- Paginated post listing
- Post reference deletion

### Breaking Changes

**None** - This is the initial release.

### Future Enhancements (Planned)

- Video thumbnail generation
- Upload progress tracking via WebSocket
- Scheduled uploads
- Video editing capabilities (trim, filters)
- Batch upload support
- Platform-specific upload options (privacy settings, etc.)
- Post analytics integration
- Video format conversion/optimization

---

## Additional Resources

### Related Modules

- **Social OAuth Module**: Required for platform connections
- **Media Module**: Handles S3 file uploads
- **User Module**: User authentication and management

### Support

For issues or questions:

1. Check this README first
2. Review error messages in responses
3. Verify platform connections via `/video-upload/platforms`
4. Check backend logs for detailed error information

---

**Last Updated:** 2024-01-15  
**Module Version:** 1.0.0  
**API Version:** 1.0

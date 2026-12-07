# Dashboard Module - API Documentation

Complete API documentation for the Dashboard module, providing KPI metrics and recent activity data for user dashboards.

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

The **Dashboard Module** provides key performance indicators (KPIs) and recent activity data to power user dashboards. It aggregates data from multiple modules including saved videos, saved scripts, channel analytics, and video uploads to give users a comprehensive overview of their activity and usage.

### Business Purpose

- **Dashboard KPIs**: Display key metrics at a glance (saved videos, scripts, analyses, uploads)
- **Recent Activity**: Show recently saved videos and scripts for quick access
- **User Engagement**: Track user activity across different features
- **Quick Access**: Provide shortcuts to recently used content

### Real-World Use Cases

1. **User Dashboard**: Display overview metrics and recent activity when users log in
2. **Analytics Dashboard**: Show usage statistics and engagement metrics
3. **Content Management**: Quick access to recently saved videos and scripts
4. **Activity Tracking**: Monitor user engagement across platform features
5. **Performance Monitoring**: Track content creation and analysis activity

### Who Should Use This Module

- **Frontend Developers**: Building dashboard UIs, KPI displays, and activity feeds
- **Mobile Developers**: Implementing dashboard screens in mobile apps
- **Admin Panels**: Monitoring user activity and engagement metrics

---

## Base Configuration

### Base API URL

```
Development: http://localhost:8080
Production: https://your-api-domain.com
```

All endpoints are prefixed with the base URL.

### API Versioning

Currently, the API does not use versioning. All endpoints are under `/dashboard`.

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
6. All dashboard endpoints automatically filter data by authenticated user ID

### Required Roles/Permissions

**All endpoints require authentication** (JWT token). No specific roles are required, but:

- Users must have an active account (not blocked/suspended)
- Data is automatically scoped to the authenticated user
- Users can only access their own dashboard data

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

| Endpoint                    | HTTP Method | Description                          | Auth Required |
| --------------------------- | ----------- | ------------------------------------ | ------------- |
| `/dashboard/kpis`           | `GET`       | Get dashboard KPI metrics            | Yes           |
| `/dashboard/recent-videos`  | `GET`       | Get recently saved videos (last 10)  | Yes           |
| `/dashboard/recent-scripts` | `GET`       | Get recently saved scripts (last 10) | Yes           |

---

## Detailed Endpoint Documentation

### 1. Get Dashboard KPIs

**URL:** `/dashboard/kpis`  
**Method:** `GET`  
**Description:** Retrieves key performance indicators (KPIs) for the authenticated user's dashboard. Returns counts of saved videos, saved scripts, channel analyses, and posts uploaded this month.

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
GET /dashboard/kpis
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### Response

**Success Response Structure:**

```typescript
{
  data: {
    savedVideos: number // Total count of saved videos
    savedScripts: number // Total count of saved scripts
    channelsAnalyzed: number // Total count of channel analyses
    postsThisMonth: number // Count of posts uploaded this month
  }
  status: 200
  message: string
}
```

**HTTP Status Codes:**

- `200 OK`: KPIs retrieved successfully
- `401 Unauthorized`: Invalid or expired token
- `500 Internal Server Error`: Server error

**Response Body Schema:**

```typescript
interface DashboardKPIs {
  savedVideos: number // Total saved videos count
  savedScripts: number // Total saved scripts count
  channelsAnalyzed: number // Total channel analyses count
  postsThisMonth: number // Posts uploaded in current month
}
```

**Example Success Response:**

```json
{
  "data": {
    "savedVideos": 45,
    "savedScripts": 23,
    "channelsAnalyzed": 12,
    "postsThisMonth": 8
  },
  "status": 200,
  "message": "Dashboard KPIs fetched successfully."
}
```

**Error Responses:**

| Status Code | Error Message                     | Description                         |
| ----------- | --------------------------------- | ----------------------------------- |
| `401`       | `Unauthorized`                    | Invalid or expired JWT token        |
| `500`       | `Failed to fetch dashboard data.` | Server error during KPI calculation |

**Important Notes:**

- `postsThisMonth` counts posts uploaded from the 1st of the current month to now
- All counts are calculated in real-time (not cached)
- Counts are scoped to the authenticated user only

---

### 2. Get Recent Videos

**URL:** `/dashboard/recent-videos`  
**Method:** `GET`  
**Description:** Retrieves the 10 most recently saved videos for the authenticated user. Videos are sorted by creation date (newest first).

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
GET /dashboard/recent-videos
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### Response

**Success Response Structure:**

```typescript
{
  data: Array<{
    id: string // Saved video ID (MongoDB ObjectId)
    title: string // Video title
    platform: string // Platform: 'tiktok', 'instagram', or 'youtube'
    thumbnail: string // Thumbnail URL
    views: number // View count
    likes: number // Like count
    duration: number // Duration in seconds
    authorName: string // Author name
    savedAt: Date // When video was saved (ISO date string)
  }>
  status: 200
  message: string
}
```

**HTTP Status Codes:**

- `200 OK`: Recent videos retrieved successfully
- `401 Unauthorized`: Invalid or expired token
- `500 Internal Server Error`: Server error

**Response Body Schema:**

```typescript
interface RecentVideo {
  id: string // MongoDB ObjectId
  title: string // Video title
  platform: 'tiktok' | 'instagram' | 'youtube'
  thumbnail: string // Thumbnail image URL
  views: number // Total views
  likes: number // Total likes
  duration: number // Duration in seconds
  authorName: string // Video author name
  savedAt: string // ISO 8601 date string (when saved)
}
```

**Example Success Response:**

```json
{
  "data": [
    {
      "id": "507f1f77bcf86cd799439011",
      "title": "Amazing Tech Review",
      "platform": "youtube",
      "thumbnail": "https://example.com/thumbnail.jpg",
      "views": 5000000,
      "likes": 250000,
      "duration": 180,
      "authorName": "Tech Reviewer",
      "savedAt": "2024-01-15T10:30:00.000Z"
    },
    {
      "id": "507f1f77bcf86cd799439012",
      "title": "Viral Dance Trend",
      "platform": "tiktok",
      "thumbnail": "https://example.com/thumbnail2.jpg",
      "views": 2000000,
      "likes": 150000,
      "duration": 15,
      "authorName": "Dance Creator",
      "savedAt": "2024-01-14T08:20:00.000Z"
    }
  ],
  "status": 200,
  "message": "Recent videos fetched successfully."
}
```

**Empty Response (No Videos Saved):**

```json
{
  "data": [],
  "status": 200,
  "message": "Recent videos fetched successfully."
}
```

**Error Responses:**

| Status Code | Error Message                     | Description                  |
| ----------- | --------------------------------- | ---------------------------- |
| `401`       | `Unauthorized`                    | Invalid or expired JWT token |
| `500`       | `Failed to fetch dashboard data.` | Server error during fetch    |

**Important Notes:**

- Returns maximum 10 videos (most recent first)
- Videos are sorted by `createdAt` timestamp (newest first)
- Only returns videos saved by the authenticated user
- Empty array is returned if user has no saved videos

---

### 3. Get Recent Scripts

**URL:** `/dashboard/recent-scripts`  
**Method:** `GET`  
**Description:** Retrieves the 10 most recently saved scripts for the authenticated user. Scripts can be either analyzed or rewritten scripts. Scripts are sorted by creation date (newest first).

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
GET /dashboard/recent-scripts
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### Response

**Success Response Structure:**

```typescript
{
  data: Array<{
    id: string // Saved script ID (MongoDB ObjectId)
    title: string // Script title
    type: string // Script type: 'analyzed' or 'rewritten'
    hookQuality: number // Hook quality score (0-100, if analyzed)
    pacing: number // Pacing score (0-100, if analyzed)
    savedAt: Date // When script was saved (ISO date string)
  }>
  status: 200
  message: string
}
```

**HTTP Status Codes:**

- `200 OK`: Recent scripts retrieved successfully
- `401 Unauthorized`: Invalid or expired token
- `500 Internal Server Error`: Server error

**Response Body Schema:**

```typescript
interface RecentScript {
  id: string // MongoDB ObjectId
  title: string // Script title
  type: 'analyzed' | 'rewritten' // Script type
  hookQuality?: number // Hook quality score (0-100, only for analyzed scripts)
  pacing?: number // Pacing score (0-100, only for analyzed scripts)
  savedAt: string // ISO 8601 date string (when saved)
}
```

**Example Success Response:**

```json
{
  "data": [
    {
      "id": "507f1f77bcf86cd799439013",
      "title": "My Video Script Analysis",
      "type": "analyzed",
      "hookQuality": 85,
      "pacing": 78,
      "savedAt": "2024-01-15T11:00:00.000Z"
    },
    {
      "id": "507f1f77bcf86cd799439014",
      "title": "Rewritten Script - Tech Review",
      "type": "rewritten",
      "savedAt": "2024-01-14T09:15:00.000Z"
    }
  ],
  "status": 200,
  "message": "Recent scripts fetched successfully."
}
```

**Empty Response (No Scripts Saved):**

```json
{
  "data": [],
  "status": 200,
  "message": "Recent scripts fetched successfully."
}
```

**Error Responses:**

| Status Code | Error Message                     | Description                  |
| ----------- | --------------------------------- | ---------------------------- |
| `401`       | `Unauthorized`                    | Invalid or expired JWT token |
| `500`       | `Failed to fetch dashboard data.` | Server error during fetch    |

**Important Notes:**

- Returns maximum 10 scripts (most recent first)
- Scripts are sorted by `createdAt` timestamp (newest first)
- Only returns scripts saved by the authenticated user
- `hookQuality` and `pacing` are only present for `analyzed` type scripts
- Empty array is returned if user has no saved scripts

---

## Data Models / DTOs

### Request DTOs

**No request DTOs** - All endpoints are GET requests with no request body or query parameters.

### Response Models

#### DashboardKPIs

```typescript
interface DashboardKPIs {
  savedVideos: number // Total count of saved videos
  savedScripts: number // Total count of saved scripts
  channelsAnalyzed: number // Total count of channel analyses
  postsThisMonth: number // Count of posts uploaded this month
}
```

#### RecentVideo

```typescript
interface RecentVideo {
  id: string // MongoDB ObjectId
  title: string // Video title
  platform: 'tiktok' | 'instagram' | 'youtube'
  thumbnail: string // Thumbnail image URL
  views: number // Total views
  likes: number // Total likes
  duration: number // Duration in seconds
  authorName: string // Video author name
  savedAt: string // ISO 8601 date string
}
```

#### RecentScript

```typescript
interface RecentScript {
  id: string // MongoDB ObjectId
  title: string // Script title
  type: 'analyzed' | 'rewritten' // Script type
  hookQuality?: number // Hook quality score (0-100, only for analyzed)
  pacing?: number // Pacing score (0-100, only for analyzed)
  savedAt: string // ISO 8601 date string
}
```

### Enums

**Platform:**

```typescript
type Platform = 'tiktok' | 'instagram' | 'youtube'
```

**Script Type:**

```typescript
type ScriptType = 'analyzed' | 'rewritten'
```

---

## Validation Rules

### Get Dashboard KPIs

- No validation required (no input parameters)
- User ID is extracted from JWT token automatically

### Get Recent Videos

- No validation required (no input parameters)
- User ID is extracted from JWT token automatically
- Returns maximum 10 videos (hardcoded limit)

### Get Recent Scripts

- No validation required (no input parameters)
- User ID is extracted from JWT token automatically
- Returns maximum 10 scripts (hardcoded limit)

### Backend-Side Validations FE Should Be Aware Of

1. **User Scoping**: All data is automatically scoped to the authenticated user. Users cannot access other users' data.

2. **Date Calculations**: `postsThisMonth` is calculated from the 1st of the current month at 00:00:00 UTC to the current time.

3. **Limit Enforcement**: Recent videos and scripts endpoints return a maximum of 10 items. If you need more, consider implementing pagination on the frontend or requesting additional endpoints.

4. **Data Availability**: Some fields may be `null` or `undefined` if not available in the source data (e.g., `thumbnail`, `authorName`).

5. **Script Type Fields**: `hookQuality` and `pacing` are only present for `analyzed` type scripts. Check `type` before accessing these fields.

---

## Pagination, Filtering & Sorting

### Pagination

**Current Status:** Not supported

- Recent videos endpoint returns a fixed limit of 10 items
- Recent scripts endpoint returns a fixed limit of 10 items
- No pagination parameters are accepted

**Future Considerations:**

- If pagination is needed, consider implementing it on the frontend by storing all saved items
- Alternatively, request additional endpoints with pagination support

### Filtering

**Current Status:** Not supported

- No filtering options are available
- All endpoints return all data for the authenticated user

**Future Considerations:**

- Filter by platform for recent videos
- Filter by script type for recent scripts
- Filter by date range

### Sorting

**Current Status:** Fixed sorting

- Recent videos: Sorted by `createdAt` descending (newest first)
- Recent scripts: Sorted by `createdAt` descending (newest first)
- No sorting options are available

**Future Considerations:**

- Sort by views, likes, or other metrics
- Sort by title alphabetically
- Custom sorting options

---

## Frontend Integration Notes

### Recommended FE Data Flow

1. **Dashboard Load Flow**:

   ```javascript
   // 1. Load KPIs on dashboard mount
   const kpis = await getDashboardKPIs()

   // 2. Load recent videos
   const recentVideos = await getRecentVideos()

   // 3. Load recent scripts
   const recentScripts = await getRecentScripts()

   // 4. Display all data in dashboard UI
   ```

2. **Real-time Updates**:

   ```javascript
   // Refresh dashboard data after user actions:
   // - After saving a video → refresh recent videos
   // - After saving a script → refresh recent scripts
   // - After uploading a post → refresh KPIs
   ```

3. **Caching Strategy**:
   ```javascript
   // Cache dashboard data for 30-60 seconds
   // Refresh on user action (save, upload, analyze)
   // Refresh on dashboard focus/visibility
   ```

### State Management Considerations

**Recommended State Structure:**

```typescript
interface DashboardState {
  kpis: {
    loading: boolean
    data: DashboardKPIs | null
    error: string | null
    lastFetched: Date | null
  }
  recentVideos: {
    loading: boolean
    data: RecentVideo[]
    error: string | null
    lastFetched: Date | null
  }
  recentScripts: {
    loading: boolean
    data: RecentScript[]
    error: string | null
    lastFetched: Date | null
  }
}
```

**State Updates:**

- Update KPI state after fetching KPIs
- Update recent videos state after fetching videos
- Update recent scripts state after fetching scripts
- Clear state on logout
- Refresh state after relevant user actions

### Edge Cases FE Must Handle

1. **Empty Data**:
   - Handle empty arrays for recent videos/scripts
   - Show empty state UI with helpful messages
   - Display "0" for KPI counts when user has no data

2. **Missing Fields**:
   - Some video fields may be `null` or `undefined` (thumbnail, authorName)
   - Provide fallback values or placeholder images
   - Check for field existence before rendering

3. **Script Type Fields**:
   - `hookQuality` and `pacing` only exist for `analyzed` scripts
   - Check `type === 'analyzed'` before displaying scores
   - Hide score displays for `rewritten` scripts

4. **Network Failures**:
   - Implement retry logic for failed requests
   - Show user-friendly error messages
   - Allow manual refresh of dashboard data

5. **Token Expiration**:
   - Handle 401 errors gracefully
   - Redirect to login or refresh token
   - Clear dashboard state on authentication failure

6. **Loading States**:
   - Show loading indicators for each section
   - Use skeleton loaders for better UX
   - Handle partial loading (some sections load, others fail)

### Retry Logic, Debouncing, or Caching Suggestions

**Retry Logic:**

- Implement exponential backoff for 500 errors (server errors)
- Do NOT retry 401 errors (authentication issues)
- Maximum 3 retries for network failures
- Show retry button for user-initiated retries

**Caching:**

- Cache dashboard data for 30-60 seconds
- Invalidate cache after user actions (save video, save script, upload post)
- Use React Query, SWR, or similar for automatic caching
- Cache KPI data separately from recent items (different refresh rates)

**Refresh Strategy:**

- Refresh KPIs every 5 minutes (if dashboard is active)
- Refresh recent videos/scripts on user action
- Refresh all data on dashboard focus/visibility
- Provide manual refresh button

### Best Practices for Consuming This Module

1. **Parallel Loading**:
   - Load all three endpoints in parallel for faster dashboard load
   - Use `Promise.all()` to fetch all data simultaneously
   - Show loading states for each section independently

2. **Error Handling**:
   - Handle errors gracefully without breaking entire dashboard
   - Show partial data if some endpoints succeed
   - Provide retry options for failed requests

3. **Performance**:
   - Use React Query or SWR for automatic caching and refetching
   - Implement virtual scrolling if displaying many items
   - Lazy load images and thumbnails

4. **User Experience**:
   - Show skeleton loaders during initial load
   - Display data as it arrives (progressive loading)
   - Provide refresh button for manual updates
   - Show last updated timestamp

5. **Data Display**:
   - Format large numbers (e.g., 5M views, 250K likes)
   - Format dates relative to now (e.g., "2 hours ago")
   - Show platform icons/badges
   - Display script type badges (Analyzed/Rewritten)

---

## Error Handling Guide for FE

### Global Error Response Format

**Business Logic Errors:**

```typescript
interface BusinessErrorResponse {
  data: null | any
  status: number
  message: string
}
```

### How FE Should Map Errors to UI

**Error Status Code Mapping:**

| Status Code | UI Action                         | User Message                                  |
| ----------- | --------------------------------- | --------------------------------------------- |
| `401`       | Redirect to login / Refresh token | "Session expired. Please log in again."       |
| `500`       | Show retry button                 | "Unable to load dashboard. Please try again." |

**Error Message Mapping:**

| Backend Error Message             | Frontend Display                                   | Action            |
| --------------------------------- | -------------------------------------------------- | ----------------- |
| `Failed to fetch dashboard data.` | "Unable to load dashboard data. Please try again." | Show retry button |
| `User not found.`                 | "User account not found. Please contact support."  | Show support link |
| `Unauthorized`                    | "Session expired. Please log in again."            | Redirect to login |

### Common Mistakes & How to Avoid Them

1. **Not Handling Empty Data**:

   ```javascript
   // ❌ Wrong: Assume data always exists
   const videoCount = kpis.data.savedVideos
   displayCount(videoCount)

   // ✅ Correct: Handle null/undefined
   const videoCount = kpis.data?.savedVideos ?? 0
   displayCount(videoCount)
   ```

2. **Not Checking Script Type**:

   ```javascript
   // ❌ Wrong: Access hookQuality without checking type
   const score = script.hookQuality

   // ✅ Correct: Check type first
   if (script.type === 'analyzed') {
     const score = script.hookQuality
     displayScore(score)
   }
   ```

3. **Not Handling Missing Fields**:

   ```javascript
   // ❌ Wrong: Assume thumbnail always exists
   <img src={video.thumbnail} alt={video.title} />

   // ✅ Correct: Provide fallback
   <img
     src={video.thumbnail || '/placeholder-video.jpg'}
     alt={video.title}
   />
   ```

4. **Not Handling Loading States**:

   ```javascript
   // ❌ Wrong: No loading state
   const videos = await getRecentVideos()
   displayVideos(videos)

   // ✅ Correct: Show loading state
   setLoading(true)
   try {
     const videos = await getRecentVideos()
     displayVideos(videos)
   } finally {
     setLoading(false)
   }
   ```

5. **Not Refreshing After Actions**:

   ```javascript
   // ❌ Wrong: Don't refresh after saving video
   await saveVideo(videoId)
   // Dashboard still shows old data

   // ✅ Correct: Refresh dashboard after action
   await saveVideo(videoId)
   await refreshDashboard() // Refresh KPIs and recent videos
   ```

---

## Example FE Integration

### Sample API Call (Fetch)

```javascript
// Get Dashboard KPIs
async function getDashboardKPIs(token) {
  const response = await fetch('http://localhost:8080/dashboard/kpis', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message || 'Failed to fetch KPIs')
  }

  return await response.json()
}

// Get Recent Videos
async function getRecentVideos(token) {
  const response = await fetch(
    'http://localhost:8080/dashboard/recent-videos',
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
    throw new Error(error.message || 'Failed to fetch recent videos')
  }

  return await response.json()
}

// Get Recent Scripts
async function getRecentScripts(token) {
  const response = await fetch(
    'http://localhost:8080/dashboard/recent-scripts',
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
    throw new Error(error.message || 'Failed to fetch recent scripts')
  }

  return await response.json()
}

// Load all dashboard data in parallel
async function loadDashboard(token) {
  try {
    const [kpis, videos, scripts] = await Promise.all([
      getDashboardKPIs(token),
      getRecentVideos(token),
      getRecentScripts(token)
    ])

    return {
      kpis: kpis.data,
      videos: videos.data,
      scripts: scripts.data
    }
  } catch (error) {
    console.error('Failed to load dashboard:', error)
    throw error
  }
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

// Get Dashboard KPIs
async function getDashboardKPIs() {
  const response = await api.get('/dashboard/kpis')
  return response.data
}

// Get Recent Videos
async function getRecentVideos() {
  const response = await api.get('/dashboard/recent-videos')
  return response.data
}

// Get Recent Scripts
async function getRecentScripts() {
  const response = await api.get('/dashboard/recent-scripts')
  return response.data
}

// Load all dashboard data
async function loadDashboard() {
  const [kpis, videos, scripts] = await Promise.all([
    getDashboardKPIs(),
    getRecentVideos(),
    getRecentScripts()
  ])

  return {
    kpis: kpis.data,
    videos: videos.data,
    scripts: scripts.data
  }
}
```

### Example Request Handling (React)

```typescript
import React, { useState, useEffect } from 'react';
import { getDashboardKPIs, getRecentVideos, getRecentScripts } from './api';

interface DashboardData {
  kpis: {
    savedVideos: number;
    savedScripts: number;
    channelsAnalyzed: number;
    postsThisMonth: number;
  } | null;
  videos: RecentVideo[];
  scripts: RecentScript[];
}

function DashboardComponent() {
  const [data, setData] = useState<DashboardData>({
    kpis: null,
    videos: [],
    scripts: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token');
      }

      // Load all data in parallel
      const [kpisResponse, videosResponse, scriptsResponse] = await Promise.all([
        getDashboardKPIs(token),
        getRecentVideos(token),
        getRecentScripts(token),
      ]);

      setData({
        kpis: kpisResponse.data,
        videos: videosResponse.data,
        scripts: scriptsResponse.data,
      });
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard');
      console.error('Dashboard load error:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatNumber = (num: number): string => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${diffHours} hours ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} days ago`;
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="skeleton-loader">Loading dashboard...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-error">
        <p>{error}</p>
        <button onClick={loadDashboard}>Retry</button>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>

      {/* KPIs Section */}
      {data.kpis && (
        <div className="kpis">
          <div className="kpi-card">
            <h3>Saved Videos</h3>
            <p className="kpi-value">{data.kpis.savedVideos}</p>
          </div>
          <div className="kpi-card">
            <h3>Saved Scripts</h3>
            <p className="kpi-value">{data.kpis.savedScripts}</p>
          </div>
          <div className="kpi-card">
            <h3>Channels Analyzed</h3>
            <p className="kpi-value">{data.kpis.channelsAnalyzed}</p>
          </div>
          <div className="kpi-card">
            <h3>Posts This Month</h3>
            <p className="kpi-value">{data.kpis.postsThisMonth}</p>
          </div>
        </div>
      )}

      {/* Recent Videos Section */}
      <div className="recent-videos">
        <h2>Recent Videos</h2>
        {data.videos.length === 0 ? (
          <p>No videos saved yet.</p>
        ) : (
          <div className="video-list">
            {data.videos.map((video) => (
              <div key={video.id} className="video-card">
                <img
                  src={video.thumbnail || '/placeholder-video.jpg'}
                  alt={video.title}
                />
                <div className="video-info">
                  <h4>{video.title}</h4>
                  <p>{video.platform} • {formatNumber(video.views)} views</p>
                  <p>{video.authorName} • {formatDate(video.savedAt)}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Scripts Section */}
      <div className="recent-scripts">
        <h2>Recent Scripts</h2>
        {data.scripts.length === 0 ? (
          <p>No scripts saved yet.</p>
        ) : (
          <div className="script-list">
            {data.scripts.map((script) => (
              <div key={script.id} className="script-card">
                <h4>{script.title}</h4>
                <span className={`script-type ${script.type}`}>
                  {script.type === 'analyzed' ? 'Analyzed' : 'Rewritten'}
                </span>
                {script.type === 'analyzed' && script.hookQuality && (
                  <div className="script-scores">
                    <span>Hook: {script.hookQuality}/100</span>
                    <span>Pacing: {script.pacing}/100</span>
                  </div>
                )}
                <p className="script-date">{formatDate(script.savedAt)}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Refresh Button */}
      <button onClick={loadDashboard} className="refresh-button">
        Refresh Dashboard
      </button>
    </div>
  );
}

export default DashboardComponent;
```

### Example Success & Error Handling

```typescript
// Success handling
function handleDashboardSuccess(response: DashboardResponse) {
  // Update state with fetched data
  setKPIs(response.data.kpis)
  setRecentVideos(response.data.videos)
  setRecentScripts(response.data.scripts)

  // Update last fetched timestamp
  setLastFetched(new Date())

  // Show success notification (optional)
  showNotification('Dashboard updated', 'success')
}

// Error handling
function handleDashboardError(error: any) {
  if (error.response) {
    const { status, data } = error.response

    switch (status) {
      case 401:
        showError('Session expired. Please log in again.')
        redirectToLogin()
        break
      case 500:
        showError('Server error. Please try again later.')
        showRetryButton()
        break
      default:
        showError(data.message || 'Failed to load dashboard')
    }
  } else if (error.request) {
    showError('Network error. Please check your connection.')
    showRetryButton()
  } else {
    showError('Failed to load dashboard. Please try again.')
    showRetryButton()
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

Currently, no optional configurations are available for the Dashboard module.

### Feature Flags

Currently, no feature flags are used for this module. All features are enabled by default.

### Configuration Notes

- **KPI Calculation**: KPIs are calculated in real-time (not cached)
- **Recent Items Limit**: Fixed at 10 items per endpoint (not configurable)
- **Date Range**: `postsThisMonth` uses current month (1st to now)

---

## Changelog / Versioning

### Version History

**Current Version:** `1.0.0` (Initial Release)

#### v1.0.0 (Initial Release)

- Dashboard KPIs endpoint
- Recent videos endpoint (10 most recent)
- Recent scripts endpoint (10 most recent)
- Real-time KPI calculations
- User-scoped data access

### Breaking Changes

**None** - This is the initial release.

### Future Enhancements (Planned)

- Pagination support for recent videos/scripts
- Filtering options (by platform, script type, date range)
- Customizable KPI metrics
- Caching for improved performance
- Real-time updates via WebSocket
- Export dashboard data
- Custom date ranges for `postsThisMonth`
- Additional KPI metrics (engagement rate, growth metrics)

---

## Additional Resources

### Related Modules

- **Viral Content Module**: Source of saved videos data
- **Script Analyzer Module**: Source of analyzed scripts data
- **Script Rewriter Module**: Source of rewritten scripts data
- **Channel Analytics Module**: Source of channel analyses data
- **Video Upload Module**: Source of posts data

### Support

For issues or questions:

1. Check this README first
2. Review error messages in responses
3. Verify authentication token is valid
4. Check backend logs for detailed error information
5. Ensure user has saved videos/scripts to see data

---

**Last Updated:** 2024-01-15  
**Module Version:** 1.0.0  
**API Version:** 1.0

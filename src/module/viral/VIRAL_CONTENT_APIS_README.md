# Viral Content Module - API Documentation

Complete API documentation for viral content discovery, search, and management across TikTok, Instagram, and YouTube platforms.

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

The **Viral Content Module** enables users to discover, search, save, and download viral content from TikTok, Instagram, and YouTube. The module provides multiple search methods including niche-based filtering, custom keyword search, and AI-powered semantic search using vector embeddings.

### Business Purpose

- **Viral Content Discovery**: Browse trending content filtered by user's content niches
- **Custom Search**: Search for specific topics, keywords, or trends across platforms
- **Semantic Search**: AI-powered search using natural language queries
- **Content Management**: Save and organize favorite videos
- **Video Download**: Download videos from any platform (100% free, uses yt-dlp)

### Real-World Use Cases

1. **Content Creators**: Discover trending content in their niche for inspiration
2. **Social Media Managers**: Find viral content to analyze and learn from
3. **Marketing Teams**: Track trending topics and hashtags across platforms
4. **Researchers**: Analyze viral content patterns and engagement metrics

### Who Should Use This Module

- **Frontend Developers**: Building content discovery UIs, search interfaces, and video galleries
- **Mobile Developers**: Implementing content browsing and search features
- **Admin Panels**: Managing content database and monitoring search usage

---

## Base Configuration

### Base API URL

```
Development: http://localhost:8080
Production: https://your-api-domain.com
```

All endpoints are prefixed with the base URL.

### API Versioning

Currently, the API does not use versioning. All endpoints are under `/viral-content`.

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

### Required Roles/Permissions

**All endpoints require authentication** (JWT token). No specific roles are required, but:

- Users must have an active account (not blocked/suspended)
- Custom search has rate limits based on subscription tier
- Some endpoints may require specific subscription features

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

| Endpoint                               | HTTP Method | Description                             | Auth Required |
| -------------------------------------- | ----------- | --------------------------------------- | ------------- |
| `/viral-content/by-niches`             | `GET`       | Get viral content filtered by niches    | Yes           |
| `/viral-content/search`                | `POST`      | Custom keyword search (on-demand)       | Yes           |
| `/viral-content/search/rate-limit`     | `GET`       | Get custom search rate limit status     | Yes           |
| `/viral-content/semantic-search`       | `POST`      | AI-powered semantic search              | Yes           |
| `/viral-content/save/:videoId`         | `PATCH`     | Toggle save status of a video           | Yes           |
| `/viral-content/saved/:videoId`        | `DELETE`    | Remove a saved video                    | Yes           |
| `/viral-content/download-video`        | `GET`       | Download video from URL                 | Yes           |
| `/viral-content/fetch-and-save`        | `POST`      | Fetch and save viral content (admin)    | Yes           |
| `/viral-content/import-social-content` | `POST`      | Import content from JSON files (admin)  | Yes           |
| `/viral-content/generate-embeddings`   | `POST`      | Generate embeddings for content (admin) | Yes           |

---

## Detailed Endpoint Documentation

### 1. Get Viral Content by Niches

**URL:** `/viral-content/by-niches`  
**Method:** `GET`  
**Description:** Retrieves viral content filtered by user's content niches or provided niches. Supports advanced filtering by platform, search query, duration, views, region, virality score, and more.

**Authorization Required:** Yes

#### Request

**Headers:**

```http
Authorization: Bearer <JWT_TOKEN>
```

**Query Parameters:**

| Parameter           | Type       | Required | Description                                                                                                        |
| ------------------- | ---------- | -------- | ------------------------------------------------------------------------------------------------------------------ |
| `page`              | `number`   | No       | Page number (default: 1, min: 1)                                                                                   |
| `limit`             | `number`   | No       | Items per page (default: 20, max: 100)                                                                             |
| `timeframe`         | `string`   | No       | Content timeframe: `'daily'` or `'weekly'`                                                                         |
| `platform`          | `string`   | No       | Platform filter: `'all'`, `'tiktok'`, `'instagram'`, `'youtube'`                                                   |
| `search`            | `string`   | No       | Search by title, description, or hashtags                                                                          |
| `region`            | `string`   | No       | Region filter (e.g., `'US'`, `'UK'`, `'RSA'`)                                                                      |
| `duration`          | `string`   | No       | Duration filter: `'1-10'`, `'10-20'`, `'20-30'`, `'30+'`                                                           |
| `minViews`          | `string`   | No       | Minimum views: `'1M+'`, `'2M+'`, `'5M+'`, `'10M+'`                                                                 |
| `niches`            | `string[]` | No       | Comma-separated niches (uses user profile if not provided)                                                         |
| `minViralityScore`  | `number`   | No       | Minimum virality score (0-1)                                                                                       |
| `viralityTier`      | `string`   | No       | Virality tier: `'mega_viral'`, `'viral'`, `'trending'`, `'growing'`                                                |
| `minEngagementRate` | `number`   | No       | Minimum engagement rate (0-1)                                                                                      |
| `maxAgeHours`       | `number`   | No       | Maximum age in hours                                                                                               |
| `sortBy`            | `string`   | No       | Sort field: `'viralityScore'`, `'viewVelocity'`, `'engagementRate'`, `'views'`, `'publishedAt'`, `'combinedScore'` |
| `excludeSpam`       | `boolean`  | No       | Exclude spam content (default: `true`)                                                                             |

**Example Request:**

```http
GET /viral-content/by-niches?platform=tiktok&search=tech&duration=10-20&minViews=1M+&page=1&limit=20
Authorization: Bearer <JWT_TOKEN>
```

#### Response

**Success Response Structure:**

```typescript
{
  data: {
    videos: ViralContentVideo[];
    pagination: PaginationInfo;
    niches: string[];
  };
  status: 200;
  message: string;
}
```

**HTTP Status Codes:**

- `200 OK`: Content retrieved successfully
- `401 Unauthorized`: Invalid or expired token
- `500 Internal Server Error`: Server error

**Response Body Schema:**

```typescript
interface ViralContentVideo {
  _id: string // MongoDB ObjectId
  videoId: string // Unique video ID from platform
  platform: 'tiktok' | 'instagram' | 'youtube'
  niches: string[] // Content niches
  title: string // Video title
  description?: string // Video description
  thumbnail?: string // Thumbnail URL
  videoUrl: string // Video URL
  url?: string // Main content URL
  contentType: 'video' | 'short' | 'reel' | 'photo' | 'slideshow'
  width?: number // Video width
  height?: number // Video height

  // Engagement metrics
  views: number // View count
  likes: number // Like count
  shares: number // Share count
  comments: number // Comment count
  hashtags: string[] // Hashtags array
  mentions: string[] // Mentions array

  // Author information
  authorName?: string // Author name
  authorUrl?: string // Author profile URL
  authorAvatar?: string // Author avatar URL
  authorUsername?: string // Author username
  authorId?: string // Author ID
  authorVerified?: boolean // Author verification status
  authorFollowersCount?: number // Author followers count

  // Content metadata
  duration?: number // Duration in seconds
  publishedAt?: Date // Publication date
  location?: string // Location string
  region?: string // Region code (UK, US, RSA, etc.)
  category: string // Content category
  language?: string // ISO language code

  // Virality metrics
  viralityScore?: number // Calculated virality score (0-1)
  viewVelocity?: number // Views per hour
  engagementRate?: number // Engagement rate (0-1)
  viralityTier?: string // 'mega_viral', 'viral', 'trending', 'growing'

  // Music/Audio
  musicArtist?: string
  musicTitle?: string
  musicId?: string

  // Flags
  isSponsored?: boolean
  isAd?: boolean

  // Timestamps
  fetchedAt: Date // When content was fetched
  createdAt: Date // When record was created
  updatedAt: Date // When record was updated
}
```

**Example Success Response:**

```json
{
  "data": {
    "videos": [
      {
        "_id": "507f1f77bcf86cd799439011",
        "videoId": "tiktok_video_123",
        "platform": "tiktok",
        "niches": ["Tech & Gadgets", "Gaming"],
        "title": "Amazing Tech Review",
        "description": "Check out this new gadget!",
        "thumbnail": "https://example.com/thumbnail.jpg",
        "videoUrl": "https://example.com/video.mp4",
        "contentType": "video",
        "views": 5000000,
        "likes": 250000,
        "shares": 50000,
        "comments": 10000,
        "hashtags": ["#tech", "#gadgets", "#review"],
        "authorName": "Tech Reviewer",
        "authorUsername": "@techreviewer",
        "authorFollowersCount": 1000000,
        "duration": 15,
        "publishedAt": "2024-01-15T10:30:00.000Z",
        "region": "US",
        "viralityScore": 0.85,
        "viewVelocity": 50000,
        "engagementRate": 0.06,
        "viralityTier": "viral",
        "fetchedAt": "2024-01-15T11:00:00.000Z",
        "createdAt": "2024-01-15T11:00:00.000Z",
        "updatedAt": "2024-01-15T11:00:00.000Z"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 50,
      "totalItems": 1000,
      "itemsPerPage": 20,
      "hasNextPage": true,
      "hasPrevPage": false,
      "nextPage": 2,
      "prevPage": null
    },
    "niches": ["Tech & Gadgets", "Gaming"]
  },
  "status": 200,
  "message": "Viral content fetched successfully."
}
```

**Error Responses:**

| Status Code | Error Message                    | Description                  |
| ----------- | -------------------------------- | ---------------------------- |
| `401`       | `Unauthorized`                   | Invalid or expired JWT token |
| `500`       | `Failed to fetch viral content.` | Server error during fetch    |

---

### 2. Custom Viral Content Search

**URL:** `/viral-content/search`  
**Method:** `POST`  
**Description:** Search for viral content using any keyword or topic (e.g., "Family Guy", "Taylor Swift"). Results are cached for faster subsequent searches. Rate limited based on subscription tier.

**Authorization Required:** Yes

#### Request

**Headers:**

```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**Request Body Schema:**

```typescript
{
  query: string;                    // Search keyword/topic (2-100 characters)
  platforms?: string[];             // Platforms to search (default: all)
  forceRefresh?: boolean;           // Force fresh fetch, ignoring cache (default: false)
  page?: number;                     // Page number (default: 1, min: 1)
  limit?: number;                    // Items per page (default: 20, max: 100)
}
```

**Field Descriptions:**

| Field          | Type       | Required | Description                                                                           |
| -------------- | ---------- | -------- | ------------------------------------------------------------------------------------- |
| `query`        | `string`   | Yes      | Search keyword or topic (2-100 characters)                                            |
| `platforms`    | `string[]` | No       | Platforms to search: `['tiktok']`, `['instagram']`, `['youtube']`, or any combination |
| `forceRefresh` | `boolean`  | No       | Force fresh fetch, ignoring cache (uses rate limit)                                   |
| `page`         | `number`   | No       | Page number (default: 1)                                                              |
| `limit`        | `number`   | No       | Items per page (default: 20, max: 100)                                                |

**Example Request:**

```json
{
  "query": "Family Guy",
  "platforms": ["tiktok", "youtube"],
  "page": 1,
  "limit": 20
}
```

#### Response

**Success Response Structure:**

```typescript
{
  data: {
    videos: ViralContentVideo[];
    fromCache: boolean;             // Whether results came from cache
    fetchedAt: Date;                // When results were fetched/cached
    query: string;                  // Normalized search query
    platforms: string[];            // Platforms that were searched
    pagination?: PaginationInfo;    // Pagination info (if paginated)
    rateLimit?: {                   // Rate limit info
      dailyLimit: number;
      used: number;
      remaining: number;
    };
  };
  status: 200;
  message: string;
}
```

**HTTP Status Codes:**

- `200 OK`: Search completed successfully
- `400 Bad Request`: Validation error (query too short/long)
- `401 Unauthorized`: Invalid or expired token
  | `403 Forbidden` | `Daily custom search limit reached.` | Rate limit exceeded |
  | `500` | `Internal server error` | Server error during search |

**Example Success Response:**

```json
{
  "data": {
    "videos": [
      {
        "_id": "507f1f77bcf86cd799439011",
        "videoId": "youtube_video_123",
        "platform": "youtube",
        "title": "Family Guy Funny Moments",
        "views": 10000000,
        "likes": 500000,
        "viralityScore": 0.92
      }
    ],
    "fromCache": false,
    "fetchedAt": "2024-01-15T12:00:00.000Z",
    "query": "family guy",
    "platforms": ["tiktok", "youtube"],
    "pagination": {
      "currentPage": 1,
      "totalPages": 10,
      "totalItems": 200,
      "itemsPerPage": 20,
      "hasNextPage": true,
      "hasPrevPage": false
    },
    "rateLimit": {
      "dailyLimit": 10,
      "used": 3,
      "remaining": 7
    }
  },
  "status": 200,
  "message": "Custom viral content search completed successfully."
}
```

**Important Notes:**

- Results are cached for faster subsequent searches
- Set `forceRefresh: true` to bypass cache (uses rate limit)
- Rate limits vary by subscription tier (Free: limited, Pro/Agency: higher limits)
- Check rate limit status via `/viral-content/search/rate-limit` endpoint

---

### 3. Get Custom Search Rate Limit

**URL:** `/viral-content/search/rate-limit`  
**Method:** `GET`  
**Description:** Returns the current rate limit status for custom viral content searches based on user's subscription tier.

**Authorization Required:** Yes

#### Request

**Headers:**

```http
Authorization: Bearer <JWT_TOKEN>
```

#### Response

**Success Response Structure:**

```typescript
{
  data: {
    allowed: boolean;               // Whether search is allowed
    retryAfter?: Date;               // Time when rate limit resets (if exceeded)
    dailyLimit: number;              // Daily search limit for user tier
    used: number;                    // Searches used today
    remaining: number;               // Remaining searches today
  };
  status: 200;
  message: string;
}
```

**Example Success Response:**

```json
{
  "data": {
    "allowed": true,
    "dailyLimit": 10,
    "used": 3,
    "remaining": 7
  },
  "status": 200,
  "message": "Rate limit status retrieved successfully."
}
```

**Example Rate Limit Exceeded:**

```json
{
  "data": {
    "allowed": false,
    "retryAfter": "2024-01-16T00:00:00.000Z",
    "dailyLimit": 10,
    "used": 10,
    "remaining": 0
  },
  "status": 200,
  "message": "Rate limit status retrieved successfully."
}
```

---

### 4. Semantic Search

**URL:** `/viral-content/semantic-search`  
**Method:** `POST`  
**Description:** AI-powered semantic search using natural language queries. Uses OpenAI's text-embedding-3-small model to find semantically similar content based on title, description, and hashtags.

**Authorization Required:** Yes

#### Request

**Headers:**

```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**Request Body Schema:**

```typescript
{
  query: string;                    // Natural language search query (2-200 characters)
  platforms?: string[];             // Filter by platforms (default: all)
  niches?: string[];                // Filter by niches (must match exactly)
  limit?: number;                   // Max results (1-100, default: 20)
  minScore?: number;                // Minimum similarity score (0-1, default: 0.25)
  excludeSpam?: boolean;            // Exclude spam content (default: true)
}
```

**Field Descriptions:**

| Field         | Type       | Required | Description                                                       |
| ------------- | ---------- | -------- | ----------------------------------------------------------------- |
| `query`       | `string`   | Yes      | Natural language query (2-200 characters)                         |
| `platforms`   | `string[]` | No       | Filter by platforms: `['tiktok']`, `['instagram']`, `['youtube']` |
| `niches`      | `string[]` | No       | Filter by niches (must match exactly as stored)                   |
| `limit`       | `number`   | No       | Maximum results (1-100, default: 20)                              |
| `minScore`    | `number`   | No       | Minimum similarity score (0-1, default: 0.25)                     |
| `excludeSpam` | `boolean`  | No       | Exclude spam content (default: true)                              |

**Similarity Score Guidelines:**

- **0.4+**: Strong match (very relevant content)
- **0.3-0.4**: Good match (related content)
- **0.2-0.3**: Weak match (loosely related)
- **< 0.2**: Poor match (likely not relevant)

**Recommended minScore Values:**

- **0.25-0.3**: Broad searches (more results, some noise)
- **0.35-0.4**: Precise searches (fewer, highly relevant results)
- **Default: 0.25**: Balanced results

**Example Request:**

```json
{
  "query": "motivational fitness transformation",
  "platforms": ["youtube", "tiktok"],
  "niches": ["Fitness & Health"],
  "limit": 15,
  "minScore": 0.3,
  "excludeSpam": true
}
```

#### Response

**Success Response Structure:**

```typescript
{
  data: {
    query: string;                  // Search query
    count: number;                  // Number of results
    results: Array<{
      ...ViralContentVideo;
      similarityScore: number;      // Cosine similarity score (0-1)
    }>;
  };
  status: 200;
  message: string;
}
```

**HTTP Status Codes:**

- `200 OK`: Semantic search completed successfully
- `400 Bad Request`: Validation error (query too short/long)
- `401 Unauthorized`: Invalid or expired token
- `500 Internal Server Error`: OpenAI API failure or server error

**Example Success Response:**

```json
{
  "data": {
    "query": "motivational fitness transformation",
    "count": 5,
    "results": [
      {
        "_id": "696de2f1b5b92f176b92d40c",
        "videoId": "7594599255839477006",
        "platform": "tiktok",
        "niches": ["Fitness & Health"],
        "title": "Is fitness and health your top priority in 2026?",
        "views": 150000,
        "likes": 12000,
        "viralityScore": 0.85,
        "similarityScore": 0.42
      }
    ]
  },
  "status": 200,
  "message": "Semantic search completed"
}
```

**Error Responses:**

| Status Code | Error Message                                          | Description      |
| ----------- | ------------------------------------------------------ | ---------------- |
| `400`       | `query must be longer than or equal to 2 characters`   | Query too short  |
| `400`       | `query cannot exceed 200 characters`                   | Query too long   |
| `500`       | `Embedding generation failed: API rate limit exceeded` | OpenAI API error |

---

### 5. Toggle Save Video

**URL:** `/viral-content/save/:videoId`  
**Method:** `PATCH`  
**Description:** Toggle the save status of a video. Saves the video to user's collection if `isSaved: true`, removes it if `isSaved: false`.

**Authorization Required:** Yes

#### Request

**Headers:**

```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**Path Parameters:**

| Parameter | Type     | Required | Description                   |
| --------- | -------- | -------- | ----------------------------- |
| `videoId` | `string` | Yes      | MongoDB ObjectId of the video |

**Request Body Schema:**

```typescript
{
  isSaved: boolean // true = save, false = unsave
}
```

**Example Request:**

```json
{
  "isSaved": true
}
```

#### Response

**Success Response Structure:**

```typescript
{
  data: {
    videoId: string
    isSaved: boolean
  }
  status: 200
  message: string
}
```

**HTTP Status Codes:**

- `200 OK`: Video save status updated successfully
- `400 Bad Request`: Video not found or already saved/unsaved
- `401 Unauthorized`: Invalid or expired token
- `500 Internal Server Error`: Server error

**Example Success Response:**

```json
{
  "data": {
    "videoId": "507f1f77bcf86cd799439011",
    "isSaved": true
  },
  "status": 200,
  "message": "Video saved successfully."
}
```

---

### 6. Remove Saved Video

**URL:** `/viral-content/saved/:videoId`  
**Method:** `DELETE`  
**Description:** Remove a saved video from user's collection.

**Authorization Required:** Yes

#### Request

**Headers:**

```http
Authorization: Bearer <JWT_TOKEN>
```

**Path Parameters:**

| Parameter | Type     | Required | Description                   |
| --------- | -------- | -------- | ----------------------------- |
| `videoId` | `string` | Yes      | MongoDB ObjectId of the video |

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

- `200 OK`: Video removed successfully
- `400 Bad Request`: Video not found in saved collection
- `401 Unauthorized`: Invalid or expired token
- `500 Internal Server Error`: Server error

**Example Success Response:**

```json
{
  "data": null,
  "status": 200,
  "message": "Video removed successfully."
}
```

---

### 7. Download Video

**URL:** `/viral-content/download-video`  
**Method:** `GET`  
**Description:** Downloads a video from YouTube, Instagram, or TikTok. Streams the video file directly to the client. Uses yt-dlp for all platforms (100% FREE, no API costs).

**Authorization Required:** Yes

#### Request

**Headers:**

```http
Authorization: Bearer <JWT_TOKEN>
```

**Query Parameters:**

| Parameter | Type     | Required | Description                       |
| --------- | -------- | -------- | --------------------------------- |
| `url`     | `string` | Yes      | Full URL of the video to download |

**Example Request:**

```http
GET /viral-content/download-video?url=https://www.youtube.com/shorts/ABC123
Authorization: Bearer <JWT_TOKEN>
```

#### Response

**Success Response:**

- **Content-Type**: `video/mp4` or platform-specific format
- **Content-Disposition**: `attachment; filename="video.mp4"`
- **Status Code**: `200 OK`
- **Body**: Video file stream

**HTTP Status Codes:**

- `200 OK`: Video downloaded successfully (streamed)
- `400 Bad Request`: Invalid URL or unsupported platform
- `401 Unauthorized`: Invalid or expired token
- `500 Internal Server Error`: Download failed or server error

**Supported Platforms:**

- YouTube (including Shorts)
- Instagram (including Reels)
- TikTok

**Important Notes:**

- Video is streamed directly to client (no intermediate storage)
- Download timeout: 2 minutes for larger videos
- File name is automatically generated based on platform and video ID
- Uses yt-dlp library (100% free, no API costs)

---

## Data Models / DTOs

### Request DTOs

#### ContentFiltersDto

```typescript
interface ContentFiltersDto {
  // Pagination
  page?: number // Default: 1, min: 1
  limit?: number // Default: 20, max: 100

  // Filters
  timeframe?: 'daily' | 'weekly'
  platform?: 'all' | 'tiktok' | 'instagram' | 'youtube'
  search?: string // Search by title/description/hashtags
  region?: string // Region code (US, UK, RSA, etc.)
  duration?: string // '1-10', '10-20', '20-30', '30+'
  minViews?: string // '1M+', '2M+', '5M+', '10M+'
  niches?: string[] // Array of niches

  // Virality filters
  minViralityScore?: number // 0-1
  viralityTier?: 'mega_viral' | 'viral' | 'trending' | 'growing'
  minEngagementRate?: number // 0-1
  maxAgeHours?: number // Maximum age in hours

  // Sorting
  sortBy?:
    | 'viralityScore'
    | 'viewVelocity'
    | 'engagementRate'
    | 'views'
    | 'publishedAt'
    | 'combinedScore'
  excludeSpam?: boolean // Default: true
}
```

#### CustomViralSearchDto

```typescript
interface CustomViralSearchDto {
  query: string // 2-100 characters
  platforms?: string[] // Optional platform filter
  forceRefresh?: boolean // Default: false
  page?: number // Default: 1
  limit?: number // Default: 20, max: 100
}
```

#### SemanticSearchDto

```typescript
interface SemanticSearchDto {
  query: string // 2-200 characters
  platforms?: string[] // Optional platform filter
  niches?: string[] // Optional niche filter
  limit?: number // 1-100, default: 20
  minScore?: number // 0-1, default: 0.25
  excludeSpam?: boolean // Default: true
}
```

#### ToggleSaveVideoDto

```typescript
interface ToggleSaveVideoDto {
  isSaved: boolean // true = save, false = unsave
}
```

### Response Models

#### ViralContentVideo

```typescript
interface ViralContentVideo {
  _id: string
  videoId: string
  platform: 'tiktok' | 'instagram' | 'youtube'
  niches: string[]
  title: string
  description?: string
  thumbnail?: string
  videoUrl: string
  url?: string
  contentType: 'video' | 'short' | 'reel' | 'photo' | 'slideshow'
  views: number
  likes: number
  shares: number
  comments: number
  hashtags: string[]
  mentions: string[]
  authorName?: string
  authorUrl?: string
  authorAvatar?: string
  authorUsername?: string
  authorId?: string
  authorVerified?: boolean
  authorFollowersCount?: number
  duration?: number
  publishedAt?: Date
  location?: string
  region?: string
  category: string
  language?: string
  viralityScore?: number // 0-1
  viewVelocity?: number // Views per hour
  engagementRate?: number // 0-1
  viralityTier?: string // 'mega_viral', 'viral', 'trending', 'growing'
  musicArtist?: string
  musicTitle?: string
  musicId?: string
  isSponsored?: boolean
  isAd?: boolean
  fetchedAt: Date
  createdAt: Date
  updatedAt: Date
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

**Platform:**

```typescript
type Platform = 'all' | 'tiktok' | 'instagram' | 'youtube'
```

**Timeframe:**

```typescript
type Timeframe = 'daily' | 'weekly'
```

**ContentType:**

```typescript
type ContentType = 'video' | 'short' | 'reel' | 'photo' | 'slideshow'
```

**ViralityTier:**

```typescript
type ViralityTier = 'mega_viral' | 'viral' | 'trending' | 'growing'
```

---

## Validation Rules

### Get Viral Content by Niches

| Parameter           | Required | Type     | Constraints                                          | Default                  |
| ------------------- | -------- | -------- | ---------------------------------------------------- | ------------------------ |
| `page`              | No       | Number   | >= 1                                                 | `1`                      |
| `limit`             | No       | Number   | 1-100                                                | `20`                     |
| `timeframe`         | No       | String   | `'daily'` or `'weekly'`                              | -                        |
| `platform`          | No       | String   | `'all'`, `'tiktok'`, `'instagram'`, `'youtube'`      | `'all'`                  |
| `search`            | No       | String   | -                                                    | -                        |
| `region`            | No       | String   | -                                                    | -                        |
| `duration`          | No       | String   | `'1-10'`, `'10-20'`, `'20-30'`, `'30+'`              | -                        |
| `minViews`          | No       | String   | `'1M+'`, `'2M+'`, `'5M+'`, `'10M+'`                  | -                        |
| `niches`            | No       | String[] | -                                                    | Uses user profile niches |
| `minViralityScore`  | No       | Number   | 0-1                                                  | -                        |
| `viralityTier`      | No       | String   | `'mega_viral'`, `'viral'`, `'trending'`, `'growing'` | -                        |
| `minEngagementRate` | No       | Number   | 0-1                                                  | -                        |
| `maxAgeHours`       | No       | Number   | >= 1                                                 | -                        |
| `sortBy`            | No       | String   | See enum values                                      | -                        |
| `excludeSpam`       | No       | Boolean  | -                                                    | `true`                   |

### Custom Search

| Field          | Required | Type     | Constraints           | Notes                  |
| -------------- | -------- | -------- | --------------------- | ---------------------- |
| `query`        | Yes      | String   | 2-100 characters      | Search keyword/topic   |
| `platforms`    | No       | String[] | Valid platform values | Default: all platforms |
| `forceRefresh` | No       | Boolean  | -                     | Default: false         |
| `page`         | No       | Number   | >= 1                  | Default: 1             |
| `limit`        | No       | Number   | 1-100                 | Default: 20            |

### Semantic Search

| Field         | Required | Type     | Constraints           | Notes                  |
| ------------- | -------- | -------- | --------------------- | ---------------------- |
| `query`       | Yes      | String   | 2-200 characters      | Natural language query |
| `platforms`   | No       | String[] | Valid platform values | Default: all platforms |
| `niches`      | No       | String[] | Must match exactly    | Default: all niches    |
| `limit`       | No       | Number   | 1-100                 | Default: 20            |
| `minScore`    | No       | Number   | 0-1                   | Default: 0.25          |
| `excludeSpam` | No       | Boolean  | -                     | Default: true          |

### Backend-Side Validations

**Frontend should be aware of:**

1. **Rate Limiting**: Custom searches are rate-limited based on subscription tier. Check rate limit status before allowing searches.

2. **Cache Behavior**: Custom search results are cached. Use `forceRefresh: true` to bypass cache (uses rate limit).

3. **Niche Matching**: Semantic search niche filters must match exactly as stored in database (case-sensitive).

4. **Similarity Scores**: Semantic search returns similarity scores. Filter results client-side based on score thresholds.

5. **Video Download**: Download endpoint streams video directly. Handle large file downloads with progress indicators.

6. **Spam Filtering**: By default, spam content is excluded. Set `excludeSpam: false` to include all content.

---

## Pagination, Filtering & Sorting

### Pagination

**Parameters:**

- `page`: Page number (1-indexed, default: 1)
- `limit`: Items per page (default: 20, max: 100)

**Pagination Response:**
The response includes a `pagination` object with:

- `currentPage`: Current page number
- `totalPages`: Total number of pages
- `totalItems`: Total number of items
- `itemsPerPage`: Items per page
- `hasNextPage`: Boolean indicating if there's a next page
- `hasPrevPage`: Boolean indicating if there's a previous page
- `nextPage`: Next page number or `null`
- `prevPage`: Previous page number or `null`

### Filtering Options

**Platform Filter:**

- `'all'`: All platforms (default)
- `'tiktok'`: TikTok only
- `'instagram'`: Instagram only
- `'youtube'`: YouTube only

**Timeframe Filter:**

- `'daily'`: Content from last 24 hours
- `'weekly'`: Content from last 7 days

**Duration Filter:**

- `'1-10'`: 1-10 seconds
- `'10-20'`: 10-20 seconds
- `'20-30'`: 20-30 seconds
- `'30+'`: 30+ seconds

**Views Filter:**

- `'1M+'`: 1 million or more views
- `'2M+'`: 2 million or more views
- `'5M+'`: 5 million or more views
- `'10M+'`: 10 million or more views

**Virality Tier Filter:**

- `'mega_viral'`: Extremely viral content
- `'viral'`: Highly viral content
- `'trending'`: Trending content
- `'growing'`: Growing content

### Sorting Options

**Sort Fields:**

- `'viralityScore'`: Sort by virality score (highest first)
- `'viewVelocity'`: Sort by views per hour (highest first)
- `'engagementRate'`: Sort by engagement rate (highest first)
- `'views'`: Sort by total views (highest first)
- `'publishedAt'`: Sort by publication date (newest first)
- `'combinedScore'`: Sort by combined virality metrics

**Default Sorting:**

- If no `sortBy` specified, results are sorted by relevance and virality

---

## Frontend Integration Notes

### Recommended FE Data Flow

1. **Content Discovery Flow**:

   ```javascript
   // 1. Load user's niches (from user profile)
   // 2. Fetch viral content by niches
   // 3. Apply filters (platform, duration, views, etc.)
   // 4. Display paginated results
   // 5. Allow saving/unsaving videos
   ```

2. **Custom Search Flow**:

   ```javascript
   // 1. Check rate limit status
   // 2. User enters search query
   // 3. Submit search request
   // 4. Display results (show if from cache)
   // 5. Allow pagination through results
   ```

3. **Semantic Search Flow**:

   ```javascript
   // 1. User enters natural language query
   // 2. Submit semantic search request
   // 3. Display results with similarity scores
   // 4. Filter results by similarity score threshold
   // 5. Show relevance indicators
   ```

4. **Video Download Flow**:
   ```javascript
   // 1. User clicks download button
   // 2. Construct download URL with video URL
   // 3. Open in new tab or trigger download
   // 4. Show download progress (if possible)
   ```

### State Management Considerations

**Recommended State Structure:**

```typescript
interface ViralContentState {
  content: {
    loading: boolean
    videos: ViralContentVideo[]
    pagination: PaginationInfo | null
    niches: string[]
    error: string | null
  }
  search: {
    query: string
    loading: boolean
    results: ViralContentVideo[]
    fromCache: boolean
    rateLimit: RateLimitInfo | null
    error: string | null
  }
  semantic: {
    query: string
    loading: boolean
    results: SemanticSearchResult[]
    count: number
    error: string | null
  }
  saved: {
    videos: string[] // Array of saved video IDs
    loading: boolean
    error: string | null
  }
}
```

**State Updates:**

- Update `content` state after fetching by niches
- Update `search` state after custom search
- Update `semantic` state after semantic search
- Update `saved` state after save/unsave operations
- Clear search/semantic state when starting new search

### Edge Cases FE Must Handle

1. **Rate Limit Exceeded**:
   - Check rate limit before allowing custom searches
   - Show rate limit status in UI
   - Display "Rate limit exceeded" message with retry time
   - Disable search button when limit reached

2. **Empty Results**:
   - Show empty state UI when no results found
   - Provide suggestions for different search terms
   - Allow user to adjust filters

3. **Cache vs Fresh Results**:
   - Indicate when results are from cache
   - Provide option to force refresh (uses rate limit)
   - Show when results were fetched

4. **Large Video Downloads**:
   - Show download progress indicator
   - Handle download timeouts (2 minutes)
   - Provide retry option for failed downloads
   - Show file size if available

5. **Semantic Search Scores**:
   - Filter results by similarity score threshold
   - Show similarity score badges/indicators
   - Allow user to adjust `minScore` for better results
   - Highlight highly relevant results (score > 0.4)

6. **Network Failures**:
   - Implement retry logic for network errors
   - Show user-friendly error messages
   - Allow user to retry failed operations

7. **Pagination Edge Cases**:
   - Handle empty pages gracefully
   - Disable next/prev buttons appropriately
   - Show loading state during pagination

### Retry Logic, Debouncing, or Caching Suggestions

**Retry Logic:**

- Implement exponential backoff for 500 errors (server errors)
- Do NOT retry 400 errors (client errors)
- Maximum 3 retries for network failures
- For semantic search, retry on OpenAI API failures

**Debouncing:**

- Debounce search input (300-500ms) before submitting
- Debounce filter changes before refetching
- Debounce semantic search queries

**Caching:**

- Cache custom search results locally (respect cache from API)
- Cache niche-based content (invalidate after 5-10 minutes)
- Cache rate limit status (refresh every minute)
- Use React Query, SWR, or similar for automatic caching

### Best Practices for Consuming This Module

1. **Rate Limit Management**:
   - Always check rate limit status before custom searches
   - Show remaining searches to user
   - Warn user when approaching limit
   - Use cached results when available

2. **Search UX**:
   - Show loading states during searches
   - Display search results immediately
   - Indicate when results are from cache
   - Provide clear empty states

3. **Filtering UX**:
   - Apply filters incrementally
   - Show active filters clearly
   - Allow easy filter removal
   - Remember user's filter preferences

4. **Video Display**:
   - Lazy load video thumbnails
   - Show virality indicators (badges, scores)
   - Display platform icons
   - Show save/unsave status

5. **Performance**:
   - Virtualize long video lists
   - Optimize image/video loading
   - Implement infinite scroll for better UX
   - Cache frequently accessed content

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

**Business Logic Errors** (from service layer):

```typescript
interface BusinessErrorResponse {
  data: null | any // Usually null, may contain error details
  status: number // HTTP status code
  message: string // Human-readable error message
}
```

### How FE Should Map Errors to UI

**Error Status Code Mapping:**

| Status Code | UI Action                         | User Message                                             |
| ----------- | --------------------------------- | -------------------------------------------------------- |
| `400`       | Show inline error                 | Display error message from response                      |
| `401`       | Redirect to login / Refresh token | "Session expired. Please log in again."                  |
| `403`       | Show rate limit message           | "Daily search limit reached. Please try again tomorrow." |
| `404`       | Show not found message            | "Content not found."                                     |
| `500`       | Show retry button                 | "Server error. Please try again."                        |

**Error Message Mapping:**

| Backend Error Message                | Frontend Display                                                                | Action                              |
| ------------------------------------ | ------------------------------------------------------------------------------- | ----------------------------------- |
| `Failed to fetch viral content.`     | "Unable to load content. Please try again."                                     | Show retry button                   |
| `Video not found.`                   | "Video not found or has been removed."                                          | Remove from list                    |
| `Daily custom search limit reached.` | "You've reached your daily search limit. Please upgrade or try again tomorrow." | Show upgrade prompt, disable search |
| `Invalid filter parameters.`         | "Please check your filters and try again."                                      | Highlight filter inputs             |
| `Embedding generation failed`        | "Search temporarily unavailable. Please try again later."                       | Show retry button                   |

### Common Mistakes & How to Avoid Them

1. **Not Checking Rate Limits**:

   ```javascript
   // ❌ Wrong: Search without checking rate limit
   const results = await searchCustomContent({ query: 'test' })

   // ✅ Correct: Check rate limit first
   const rateLimit = await getRateLimitStatus()
   if (!rateLimit.data.allowed) {
     showError('Rate limit exceeded. Please try again later.')
     return
   }
   const results = await searchCustomContent({ query: 'test' })
   ```

2. **Not Handling Cache Indicators**:

   ```javascript
   // ❌ Wrong: Not showing cache status
   const results = await searchCustomContent({ query: 'test' })
   displayResults(results.data.videos)

   // ✅ Correct: Show cache status
   const results = await searchCustomContent({ query: 'test' })
   if (results.data.fromCache) {
     showCacheIndicator('Results from cache')
   }
   displayResults(results.data.videos)
   ```

3. **Not Filtering Semantic Search Results**:

   ```javascript
   // ❌ Wrong: Showing all results regardless of score
   const results = await semanticSearch({ query: 'test' })
   displayResults(results.data.results)

   // ✅ Correct: Filter by similarity score
   const results = await semanticSearch({ query: 'test', minScore: 0.3 })
   const relevantResults = results.data.results.filter(
     (r) => r.similarityScore >= 0.3
   )
   displayResults(relevantResults)
   ```

4. **Not Handling Large Downloads**:

   ```javascript
   // ❌ Wrong: No progress indication
   window.open(`/viral-content/download-video?url=${videoUrl}`)

   // ✅ Correct: Show progress and handle errors
   const link = document.createElement('a')
   link.href = `/viral-content/download-video?url=${encodeURIComponent(videoUrl)}`
   link.download = 'video.mp4'
   showDownloadProgress()
   link.click()
   ```

5. **Not Debouncing Search Input**:

   ```javascript
   // ❌ Wrong: Search on every keystroke
   ;<input onChange={(e) => search(e.target.value)} />

   // ✅ Correct: Debounce search input
   const debouncedSearch = useMemo(
     () => debounce((query) => search(query), 500),
     []
   )
   ;<input onChange={(e) => debouncedSearch(e.target.value)} />
   ```

---

## Example FE Integration

### Sample API Call (Fetch)

```javascript
// Get viral content by niches
async function getViralContentByNiches(token, filters = {}) {
  const queryParams = new URLSearchParams()
  Object.keys(filters).forEach((key) => {
    if (filters[key] !== undefined && filters[key] !== null) {
      if (Array.isArray(filters[key])) {
        queryParams.append(key, filters[key].join(','))
      } else {
        queryParams.append(key, filters[key])
      }
    }
  })

  const response = await fetch(
    `http://localhost:8080/viral-content/by-niches?${queryParams.toString()}`,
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
    throw new Error(error.message || 'Failed to fetch content')
  }

  return await response.json()
}

// Custom search
async function searchCustomContent(token, query, options = {}) {
  const response = await fetch('http://localhost:8080/viral-content/search', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      query,
      ...options
    })
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message || 'Search failed')
  }

  return await response.json()
}

// Semantic search
async function semanticSearch(token, query, options = {}) {
  const response = await fetch(
    'http://localhost:8080/viral-content/semantic-search',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        query,
        ...options
      })
    }
  )

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message || 'Semantic search failed')
  }

  return await response.json()
}

// Toggle save video
async function toggleSaveVideo(token, videoId, isSaved) {
  const response = await fetch(
    `http://localhost:8080/viral-content/save/${videoId}`,
    {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ isSaved })
    }
  )

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message || 'Failed to save video')
  }

  return await response.json()
}

// Get rate limit status
async function getRateLimitStatus(token) {
  const response = await fetch(
    'http://localhost:8080/viral-content/search/rate-limit',
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    }
  )

  if (!response.ok) {
    throw new Error('Failed to get rate limit status')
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

// Get viral content by niches
async function getViralContentByNiches(filters = {}) {
  const response = await api.get('/viral-content/by-niches', {
    params: filters
  })
  return response.data
}

// Custom search
async function searchCustomContent(query, options = {}) {
  const response = await api.post('/viral-content/search', {
    query,
    ...options
  })
  return response.data
}

// Semantic search
async function semanticSearch(query, options = {}) {
  const response = await api.post('/viral-content/semantic-search', {
    query,
    ...options
  })
  return response.data
}
```

### Example Request Handling (React)

```typescript
import React, { useState, useEffect, useMemo } from 'react';
import { debounce } from 'lodash';
import { getViralContentByNiches, searchCustomContent, getRateLimitStatus } from './api';

function ViralContentComponent() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState(null);
  const [filters, setFilters] = useState({
    platform: 'all',
    search: '',
    duration: '',
    minViews: '',
  });
  const [rateLimit, setRateLimit] = useState(null);

  // Load content on mount
  useEffect(() => {
    loadContent();
    loadRateLimit();
  }, []);

  // Debounced search
  const debouncedSearch = useMemo(
    () => debounce((searchQuery) => {
      setFilters(prev => ({ ...prev, search: searchQuery }));
      loadContent({ ...filters, search: searchQuery });
    }, 500),
    [filters]
  );

  const loadContent = async (customFilters = filters) => {
    setLoading(true);
    try {
      const response = await getViralContentByNiches(customFilters);
      setVideos(response.data.videos);
      setPagination(response.data.pagination);
    } catch (error: any) {
      console.error('Failed to load content:', error);
      alert(error.message || 'Failed to load content');
    } finally {
      setLoading(false);
    }
  };

  const loadRateLimit = async () => {
    try {
      const response = await getRateLimitStatus();
      setRateLimit(response.data);
    } catch (error) {
      console.error('Failed to load rate limit:', error);
    }
  };

  const handleSearch = async (query: string) => {
    if (!rateLimit?.allowed) {
      alert('Rate limit exceeded. Please try again later.');
      return;
    }

    setLoading(true);
    try {
      const response = await searchCustomContent(query);
      setVideos(response.data.videos);
      if (response.data.fromCache) {
        console.log('Results from cache');
      }
    } catch (error: any) {
      if (error.message.includes('rate limit')) {
        alert('Daily search limit reached. Please upgrade or try again tomorrow.');
        loadRateLimit(); // Refresh rate limit status
      } else {
        alert(error.message || 'Search failed');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key: string, value: any) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    loadContent(newFilters);
  };

  return (
    <div>
      <h2>Viral Content</h2>

      {/* Rate Limit Indicator */}
      {rateLimit && (
        <div>
          Searches remaining: {rateLimit.remaining} / {rateLimit.dailyLimit}
        </div>
      )}

      {/* Filters */}
      <div>
        <select
          value={filters.platform}
          onChange={(e) => handleFilterChange('platform', e.target.value)}
        >
          <option value="all">All Platforms</option>
          <option value="tiktok">TikTok</option>
          <option value="instagram">Instagram</option>
          <option value="youtube">YouTube</option>
        </select>

        <input
          type="text"
          placeholder="Search..."
          onChange={(e) => debouncedSearch(e.target.value)}
        />
      </div>

      {/* Video List */}
      {loading ? (
        <div>Loading...</div>
      ) : (
        <div>
          {videos.map((video) => (
            <div key={video._id}>
              <img src={video.thumbnail} alt={video.title} />
              <h3>{video.title}</h3>
              <p>{video.platform} • {video.views.toLocaleString()} views</p>
              {video.viralityScore && (
                <span>Virality: {(video.viralityScore * 100).toFixed(0)}%</span>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination && (
        <div>
          <button
            disabled={!pagination.hasPrevPage}
            onClick={() => loadContent({ ...filters, page: pagination.prevPage })}
          >
            Previous
          </button>
          <span>Page {pagination.currentPage} of {pagination.totalPages}</span>
          <button
            disabled={!pagination.hasNextPage}
            onClick={() => loadContent({ ...filters, page: pagination.nextPage })}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
```

### Example Success & Error Handling

```typescript
// Success handling
function handleSearchSuccess(response: SearchResponse) {
  if (response.data.fromCache) {
    showNotification('Results from cache', 'info')
  }

  if (response.data.rateLimit) {
    updateRateLimitDisplay(response.data.rateLimit)
  }

  displayResults(response.data.videos)
}

// Error handling
function handleSearchError(error: any) {
  if (error.response) {
    const { status, data } = error.response

    switch (status) {
      case 400:
        const errorMsg = data.msg || data.message || 'Invalid request'
        if (errorMsg.includes('query must be')) {
          showError('Search query must be at least 2 characters')
        } else {
          showError(errorMsg)
        }
        break
      case 401:
        showError('Session expired. Please log in again.')
        redirectToLogin()
        break
      case 403:
        if (data.message?.includes('rate limit')) {
          showRateLimitExceeded(data.message)
          disableSearchButton()
        } else {
          showError(data.message || 'Access denied')
        }
        break
      case 500:
        showError('Server error. Please try again later.')
        break
      default:
        showError(data.msg || data.message || 'An error occurred')
    }
  } else if (error.request) {
    showError('Network error. Please check your connection.')
  } else {
    showError('Failed to search. Please try again.')
  }
}
```

---

## Environment Variables & Config

### Required Environment Variables

| Variable          | Description                                   | Example                            |
| ----------------- | --------------------------------------------- | ---------------------------------- |
| `OPENAI_API_KEY`  | OpenAI API key for semantic search embeddings | `sk-...`                           |
| `APIFY_API_TOKEN` | Apify API token for content fetching          | `apify_api_...`                    |
| `JWT_SECRET`      | Secret key for JWT token signing              | `your-secret-key`                  |
| `MONGODB_URI`     | MongoDB connection string                     | `mongodb://localhost:27017/vidsso` |

### Optional Configs

| Variable       | Description                | Default |
| -------------- | -------------------------- | ------- |
| `FRONTEND_URL` | Frontend URL for redirects | -       |

### Feature Flags

Currently, no feature flags are used for this module. All features are enabled by default if the required environment variables are set.

### Rate Limit Configuration

**Custom Search Rate Limits (by subscription tier):**

- **Free**: Limited searches per day
- **Pro**: Higher daily limit
- **Agency**: Highest daily limit

Rate limits are enforced per user and reset daily.

---

## Changelog / Versioning

### Version History

**Current Version:** `1.0.0` (Initial Release)

#### v1.0.0 (Initial Release)

- Niche-based content filtering
- Custom keyword search with caching
- AI-powered semantic search
- Video save/unsave functionality
- Video download from all platforms
- Rate limiting for custom searches
- Advanced filtering and sorting options
- Virality score calculation

### Breaking Changes

**None** - This is the initial release.

### Future Enhancements (Planned)

- Real-time content updates
- Content recommendations based on user behavior
- Batch video download
- Export search results
- Content analytics dashboard
- Advanced spam detection
- Multi-language support

---

## Additional Resources

### Related Modules

- **User Module**: User authentication and profile management
- **Subscription Module**: Rate limit management based on subscription tier
- **AI Module**: OpenAI integration for semantic search

### Support

For issues or questions:

1. Check this README first
2. Review error messages in responses
3. Verify rate limit status via `/viral-content/search/rate-limit`
4. Check backend logs for detailed error information

---

**Last Updated:** 2024-01-15  
**Module Version:** 1.0.0  
**API Version:** 1.0

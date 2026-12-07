# Advanced Creator Search Module - API Documentation

Complete API documentation for advanced YouTube creator search and filtering with real-time analytics and performance metrics.

## Table of Contents

- [Overview](#overview)
- [Request Types](#request-types)
- [Response Types](#response-types)
- [Endpoints](#endpoints)
- [Filtering Options](#filtering-options)
- [Sorting Options](#sorting-options)
- [Integration Examples](#integration-examples)
- [Error Handling](#error-handling)

---

## Overview

The Advanced Creator Search module provides powerful real-time search and filtering capabilities for YouTube creators. It analyzes:

- Creator performance metrics and analytics
- Content quality and engagement patterns
- Upload frequency and activity levels
- Niche specialization and audience targeting
- Real-time subscriber and view statistics

**All endpoints require authentication** (Bearer token).

**Key Features:**

- Real-time YouTube API integration
- Advanced filtering by performance metrics
- Multiple sorting options
- Rate-limited processing to respect API quotas
- Comprehensive error handling and reporting

---

## Request Types

### AdvancedCreatorSearchFiltersDto

```typescript
interface AdvancedCreatorSearchFiltersDto {
  // Search & Filtering
  niche?: string // Content niche (e.g., "Gaming", "Technology")
  minShortsCount?: number // Minimum Shorts count (0-30, based on recent sample)
  maxShortsCount?: number // Maximum Shorts count
  minAvgViews?: number // Minimum average views per Short

  // Activity & Sorting
  uploadActivity?: UploadActivity // Upload frequency filter
  sortBy?: CreatorSortBy // Sort criteria
  maxResults?: number // Results limit (1-50, default: 10)
}
```

### Enums

```typescript
enum CreatorSortBy {
  AVERAGE_VIEWS = 'average_views', // Sort by average views (default)
  SUBSCRIBERS = 'subscribers', // Sort by subscriber count
  GROWTH = 'growth', // Sort by growth rate (currently null)
  LAST_UPLOAD = 'last_upload', // Sort by most recent upload
  SHORTS_COUNT = 'shorts_count' // Sort by Shorts count
}

enum UploadActivity {
  ALL = 'All Activity', // All upload frequencies
  DAILY = 'Daily', // Daily uploads
  WEEKLY = 'Weekly', // Weekly uploads
  MONTHLY = 'Monthly' // Monthly uploads
}
```

---

## Response Types

### Standard Response Structure

All endpoints return a standardized response format:

```typescript
interface HttpResponse<T> {
  data: T // Response data
  status: number // HTTP status code
  message: string // Success or error message
}
```

### Creator Search Response

```typescript
interface CreatorSearchResponse {
  data: {
    creators: Creator[] // Array of creators matching filters
    totalFound: number // Number of creators returned after filtering
    totalProcessed: number // Total channels successfully processed
    errors?: CreatorError[] // Failed channels (only if errors occurred)
  }
  status: 200
  message: string
}

interface Creator {
  channelId: string // YouTube channel ID
  channelName: string // Channel display name
  niche: string // Content niche/category
  shorts: number // Number of Shorts in recent sample (max 30)
  avgViews: number // Average views per Short
  subscribers: number // Subscriber count
  growth: null // Growth rate (currently not available)
  lastUpload: string // Time since last upload (e.g., "2 hours ago")
  channelUrl: string // Full YouTube channel URL
  thumbnail: string // Channel thumbnail URL
  uploadActivity: UploadActivity // Upload frequency category
  publishedAtDate: Date // Last upload date (for sorting)
}

interface CreatorError {
  channelId: string // Failed channel ID
  channelName: string // Failed channel name
  error: string // Error description
}
```

---

## Endpoints

### GET `/advanced-creator-search`

Search and filter YouTube creators with advanced criteria and real-time analytics.

**Request Headers:**

```
Authorization: Bearer <accessToken>
```

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `niche` | string | No | Content niche (e.g., "Gaming", "Technology") |
| `minShortsCount` | number | No | Minimum Shorts count (0-30) |
| `maxShortsCount` | number | No | Maximum Shorts count |
| `minAvgViews` | number | No | Minimum average views per Short |
| `uploadActivity` | string | No | Upload frequency: `All Activity`, `Daily`, `Weekly`, `Monthly` |
| `sortBy` | string | No | Sort by: `average_views`, `subscribers`, `last_upload`, `shorts_count` |
| `maxResults` | number | No | Maximum results (1-50, default: 10) |

**Example Request:**

```
GET /advanced-creator-search?niche=Gaming&minShortsCount=10&minAvgViews=50000&sortBy=average_views&maxResults=20
```

**Success Response (200):**

```json
{
  "data": {
    "creators": [
      {
        "channelId": "UC1234567890",
        "channelName": "Gaming Pro",
        "niche": "Gaming",
        "shorts": 28,
        "avgViews": 150000,
        "subscribers": 5000000,
        "growth": null,
        "lastUpload": "2 hours ago",
        "channelUrl": "https://www.youtube.com/channel/UC1234567890",
        "thumbnail": "https://yt3.ggpht.com/...",
        "uploadActivity": "Daily",
        "publishedAtDate": "2024-01-15T14:30:00.000Z"
      }
    ],
    "totalFound": 1,
    "totalProcessed": 15,
    "errors": [
      {
        "channelId": "UC0987654321",
        "channelName": "Failed Channel",
        "error": "No videos found"
      }
    ]
  },
  "status": 200,
  "message": "Creators found successfully"
}
```

**Error Responses:**

- **400 Bad Request:** Invalid filter parameters or validation errors
- **500 Internal Server Error:** YouTube API errors or server issues

---

## Filtering Options

### Niche Filter

Search creators by content category:

- Any text string (e.g., "Gaming", "Technology", "Cooking")
- Used as search query to find relevant channels
- Case-insensitive matching

### Shorts Count Filter

Filter by number of Shorts in recent content:

- **Range:** 0-30 (based on sample of 30 most recent videos)
- **minShortsCount:** Creators with at least this many Shorts
- **maxShortsCount:** Creators with at most this many Shorts
- **Note:** This is a sample, not total Shorts count

### Average Views Filter

Filter by average views per Short:

- **minAvgViews:** Minimum average views threshold
- **Examples:** 10000, 50000, 100000, 500000
- Based on sampled Shorts only

### Upload Activity Filter

Filter by content posting frequency:

- **All Activity:** No frequency filter (default)
- **Daily:** Average upload interval ≤ 1.5 days
- **Weekly:** Average upload interval ≤ 8 days
- **Monthly:** Average upload interval ≤ 32 days

---

## Sorting Options

### Available Sort Criteria

| Sort By         | Description             | Order                                  |
| --------------- | ----------------------- | -------------------------------------- |
| `average_views` | Average views per Short | Descending (highest first)             |
| `subscribers`   | Subscriber count        | Descending (most subscribers first)    |
| `shorts_count`  | Number of Shorts        | Descending (most Shorts first)         |
| `last_upload`   | Most recent upload      | Descending (newest first)              |
| `growth`        | Growth rate             | Currently not available (returns null) |

**Default sorting:** `average_views`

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

  if (response.status === 401) {
    window.location.href = '/login'
    throw new Error('Session expired')
  }

  return response.json()
}

// Search Creators
async function searchCreators(filters: {
  niche?: string
  minShortsCount?: number
  maxShortsCount?: number
  minAvgViews?: number
  uploadActivity?: 'All Activity' | 'Daily' | 'Weekly' | 'Monthly'
  sortBy?: 'average_views' | 'subscribers' | 'last_upload' | 'shorts_count'
  maxResults?: number
}) {
  const queryParams = new URLSearchParams()

  if (filters.niche) queryParams.append('niche', filters.niche)
  if (filters.minShortsCount !== undefined)
    queryParams.append('minShortsCount', filters.minShortsCount.toString())
  if (filters.maxShortsCount !== undefined)
    queryParams.append('maxShortsCount', filters.maxShortsCount.toString())
  if (filters.minAvgViews !== undefined)
    queryParams.append('minAvgViews', filters.minAvgViews.toString())
  if (filters.uploadActivity)
    queryParams.append('uploadActivity', filters.uploadActivity)
  if (filters.sortBy) queryParams.append('sortBy', filters.sortBy)
  if (filters.maxResults)
    queryParams.append('maxResults', filters.maxResults.toString())

  return authenticatedRequest<{
    creators: any[]
    totalFound: number
    totalProcessed: number
    errors?: any[]
  }>(`/advanced-creator-search?${queryParams.toString()}`)
}
```

### React Hook Example

```typescript
import { useState, useEffect } from 'react'

interface CreatorSearchFilters {
  niche?: string
  minShortsCount?: number
  maxShortsCount?: number
  minAvgViews?: number
  uploadActivity?: 'All Activity' | 'Daily' | 'Weekly' | 'Monthly'
  sortBy?: 'average_views' | 'subscribers' | 'last_upload' | 'shorts_count'
  maxResults?: number
}

interface Creator {
  channelId: string
  channelName: string
  niche: string
  shorts: number
  avgViews: number
  subscribers: number
  growth: null
  lastUpload: string
  channelUrl: string
  thumbnail: string
  uploadActivity: string
  publishedAtDate: Date
}

export function useAdvancedCreatorSearch(filters: CreatorSearchFilters) {
  const [creators, setCreators] = useState<Creator[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [stats, setStats] = useState<{
    totalFound: number
    totalProcessed: number
    errors?: any[]
  } | null>(null)

  useEffect(() => {
    const performSearch = async () => {
      try {
        setLoading(true)
        setError(null)

        const result = await searchCreators(filters)

        if (result.status === 200) {
          setCreators(result.data.creators)
          setStats({
            totalFound: result.data.totalFound,
            totalProcessed: result.data.totalProcessed,
            errors: result.data.errors
          })
        } else {
          setError(result.message)
        }
      } catch (err) {
        setError('Failed to search creators')
        console.error('Error searching creators:', err)
      } finally {
        setLoading(false)
      }
    }

    performSearch()
  }, [JSON.stringify(filters)])

  return { creators, loading, error, stats }
}
```

### React Component Example

```typescript
import React, { useState } from 'react';

export const AdvancedCreatorSearch: React.FC = () => {
  const [filters, setFilters] = useState<CreatorSearchFilters>({
    niche: '',
    minShortsCount: 0,
    minAvgViews: 0,
    uploadActivity: 'All Activity',
    sortBy: 'average_views',
    maxResults: 20,
  });

  const { creators, loading, error, stats } = useAdvancedCreatorSearch(filters);

  const handleSearch = () => {
    // Trigger search with current filters
  };

  return (
    <div className="creator-search">
      <h1>Advanced Creator Search</h1>

      {/* Filters */}
      <div className="search-filters">
        <div className="filter-row">
          <input
            type="text"
            placeholder="Niche (e.g., Gaming, Technology)"
            value={filters.niche || ''}
            onChange={(e) => setFilters({ ...filters, niche: e.target.value })}
          />

          <select
            value={filters.uploadActivity}
            onChange={(e) => setFilters({ ...filters, uploadActivity: e.target.value as any })}
          >
            <option value="All Activity">All Activity</option>
            <option value="Daily">Daily</option>
            <option value="Weekly">Weekly</option>
            <option value="Monthly">Monthly</option>
          </select>

          <select
            value={filters.sortBy}
            onChange={(e) => setFilters({ ...filters, sortBy: e.target.value as any })}
          >
            <option value="average_views">Average Views</option>
            <option value="subscribers">Subscribers</option>
            <option value="shorts_count">Shorts Count</option>
            <option value="last_upload">Last Upload</option>
          </select>
        </div>

        <div className="filter-row">
          <input
            type="number"
            placeholder="Min Shorts (0-30)"
            min="0"
            max="30"
            value={filters.minShortsCount || ''}
            onChange={(e) => setFilters({ ...filters, minShortsCount: parseInt(e.target.value) || undefined })}
          />

          <input
            type="number"
            placeholder="Min Avg Views"
            min="0"
            value={filters.minAvgViews || ''}
            onChange={(e) => setFilters({ ...filters, minAvgViews: parseInt(e.target.value) || undefined })}
          />

          <input
            type="number"
            placeholder="Max Results (1-50)"
            min="1"
            max="50"
            value={filters.maxResults || 20}
            onChange={(e) => setFilters({ ...filters, maxResults: parseInt(e.target.value) || 20 })}
          />
        </div>

        <button onClick={handleSearch} disabled={loading}>
          {loading ? 'Searching...' : 'Search Creators'}
        </button>
      </div>

      {/* Stats */}
      {stats && (
        <div className="search-stats">
          <p>Found: {stats.totalFound} creators</p>
          <p>Processed: {stats.totalProcessed} channels</p>
          {stats.errors && stats.errors.length > 0 && (
            <p>Errors: {stats.errors.length} channels failed</p>
          )}
        </div>
      )}

      {/* Loading State */}
      {loading && <div>Loading creators...</div>}

      {/* Error State */}
      {error && <div className="error">{error}</div>}

      {/* Results */}
      <div className="creators-grid">
        {creators.map((creator) => (
          <div key={creator.channelId} className="creator-card">
            <img src={creator.thumbnail} alt={creator.channelName} />
            <h3>{creator.channelName}</h3>
            <div className="creator-stats">
              <span>👥 {formatNumber(creator.subscribers)} subscribers</span>
              <span>🎬 {creator.shorts} Shorts</span>
              <span>👁️ {formatNumber(creator.avgViews)} avg views</span>
              <span>⏰ {creator.lastUpload}</span>
              <span>📊 {creator.uploadActivity}</span>
            </div>
            <div className="creator-actions">
              <a href={creator.channelUrl} target="_blank" rel="noopener noreferrer">
                View Channel
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

function formatNumber(num: number): string {
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1)}M`;
  }
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}K`;
  }
  return num.toString();
}
```

---

## Error Handling

### Common Error Responses

#### 400 Bad Request - Invalid Parameters

```json
{
  "data": null,
  "status": 400,
  "message": "Validation failed: minShortsCount must be less than or equal to maxShortsCount"
}
```

**Solution:** Check filter parameter values and ensure they meet validation requirements.

#### 500 Internal Server Error - YouTube API Issues

```json
{
  "data": null,
  "status": 500,
  "message": "YouTube API quota exceeded"
}
```

**Solution:** YouTube API quota has been exceeded. Try again later or contact support.

### Error Messages Reference

- `"Validation failed: [field] must be [requirement]"` - Invalid filter parameters
- `"YouTube API quota exceeded"` - API rate limit reached
- `"Failed to search channels"` - General API error
- `"No channels found for niche"` - No matching channels in search results

---

## Performance Considerations

### Rate Limiting

- **200ms delay** between channel processing requests
- **Sequential processing** to respect YouTube API quotas
- **Batch channel detail fetching** for efficiency

### Data Sampling

- **30 video sample** for Shorts count and average views
- **Recent content focus** for upload activity calculation
- **Approximate metrics** based on available data

### API Quota Management

- **Conservative limits** to avoid quota exhaustion
- **Error resilience** for failed channel processing
- **Detailed error reporting** for troubleshooting

---

## Best Practices

1. **Start Broad, Then Filter:** Begin with general niche searches, then apply specific filters
2. **Reasonable Limits:** Use `maxResults` wisely (10-20 for most use cases)
3. **Monitor Errors:** Check the `errors` array for failed channel processing
4. **Rate Limiting:** Respect API delays and avoid rapid successive requests
5. **Data Interpretation:** Remember Shorts counts are based on recent samples, not totals

---

## Notes

- **Authentication Required:** All endpoints require valid Bearer token
- **YouTube API Dependent:** Performance depends on YouTube API availability and quotas
- **Real-time Data:** All metrics are fetched in real-time from YouTube
- **Sample-Based Metrics:** Shorts counts and averages based on recent 30 videos
- **Rate Limited:** Built-in delays to respect API quotas
- **Error Tolerant:** Continues processing even if some channels fail

---

## Quick Reference

### Endpoint

- `GET /advanced-creator-search` - Advanced creator search with filters

### Filter Parameters

- `niche`: string (search query)
- `minShortsCount`: number (0-30)
- `maxShortsCount`: number
- `minAvgViews`: number
- `uploadActivity`: 'All Activity' | 'Daily' | 'Weekly' | 'Monthly'
- `sortBy`: 'average_views' | 'subscribers' | 'last_upload' | 'shorts_count'
- `maxResults`: number (1-50)

### Sort Options

- `average_views` (default)
- `subscribers`
- `shorts_count`
- `last_upload`</content>
  </xai:function_call</xai:function_call

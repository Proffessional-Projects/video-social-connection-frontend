# Channel Analytics Module - API Documentation

Complete API documentation for YouTube Channel Analytics endpoints for channel analysis.

## Table of Contents

- [Overview](#overview)
- [Request Types](#request-types)
- [Response Types](#response-types)
- [Endpoints](#endpoints)
- [Integration Examples](#integration-examples)
- [Error Handling](#error-handling)

---

## Overview

The Channel Analytics module provides comprehensive analysis of YouTube channels, focusing on Shorts content. It analyzes:

- Channel performance metrics
- Upload frequency patterns
- Growth trends
- Performance trends over time
- Outlier videos (high/low performers)

**All endpoints require authentication** (Bearer token).

---

## Request Types

### AnalyzeChannelDto

```typescript
interface AnalyzeChannelDto {
  channelUrl: string // Required, valid YouTube channel URL
  from?: string // Optional, start date (YYYY-MM-DD format)
  to?: string // Optional, end date (YYYY-MM-DD format)
}
```

**Validation Rules:**

- `channelUrl`: Must be a valid URL
- `from`: Must be a valid date string (YYYY-MM-DD)
- `to`: Must be a valid date string (YYYY-MM-DD)

**Supported YouTube URL Formats:**

- `https://www.youtube.com/@channelname`
- `https://www.youtube.com/channel/CHANNEL_ID`
- `https://www.youtube.com/c/channelname`
- `https://www.youtube.com/user/username`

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

### Channel Analysis Response

```typescript
interface ChannelAnalysisResponse {
  data: {
    channelName: string // Channel name
    subscribers: number // Subscriber count
    totalRecentShorts: number // Total shorts analyzed
    totalVideos: number // Total videos on channel
    avgViews: number // Average views per video
    uploadFrequency: string // Upload frequency pattern
    totalViews: number // Total channel views
    isGrowing: boolean // Growth indicator
    performanceTrend: PerformanceTrendItem[] // Weekly performance trend
    outlierVideos: OutlierVideo[] // Top outlier videos
    recentShorts: RecentShort[] // Recent shorts data
  }
  status: 200
  message: string
}
```

### Performance Trend Item

```typescript
interface PerformanceTrendItem {
  week: string // Week start date (YYYY-MM-DD)
  avgViews: number // Average views for that week
  videoCount: number // Number of videos in that week
  hasData: boolean // Whether data exists for this week
}
```

### Outlier Video

```typescript
interface OutlierVideo {
  title: string // Video title
  views: number // View count
  likes: number // Like count
  date: Date // Publication date
  isOutlier: boolean // True if views > average
  videoId: string // YouTube video ID
}
```

### Recent Short

```typescript
interface RecentShort {
  title: string // Video title
  views: number // View count
  likes: number // Like count
  date: Date // Publication date
  videoId: string // YouTube video ID
  thumbnail: string // Thumbnail URL
}
```

---

## Endpoints

### 1. Analyze Channel

**Endpoint:** `POST /channel-analytics/analyze`

**Description:** Analyze a YouTube channel's Shorts content. Fetches up to 100 recent Shorts and provides comprehensive analytics including upload frequency, growth trends, performance trends, and outlier videos.

**Request Headers:**

```
Authorization: Bearer <accessToken>
Content-Type: application/json
```

**Request Body:**

```typescript
{
  channelUrl: string;  // Required
  from?: string;       // Optional: YYYY-MM-DD
  to?: string;         // Optional: YYYY-MM-DD
}
```

**Example Request:**

```json
{
  "channelUrl": "https://www.youtube.com/@channelname",
  "from": "2024-01-01",
  "to": "2024-12-31"
}
```

**Example Request (No Date Range):**

```json
{
  "channelUrl": "https://www.youtube.com/@channelname"
}
```

**Success Response (200):**

```json
{
  "data": {
    "channelName": "Tech Reviews",
    "subscribers": 1500000,
    "totalRecentShorts": 85,
    "totalVideos": 500,
    "avgViews": 125000,
    "uploadFrequency": "3-4 per week",
    "totalViews": 62500000,
    "isGrowing": true,
    "performanceTrend": [
      {
        "week": "2024-01-07",
        "avgViews": 100000,
        "videoCount": 3,
        "hasData": true
      },
      {
        "week": "2024-01-14",
        "avgViews": 120000,
        "videoCount": 4,
        "hasData": true
      },
      {
        "week": "2024-01-21",
        "avgViews": 0,
        "videoCount": 0,
        "hasData": false
      },
      {
        "week": "2024-01-28",
        "avgViews": 150000,
        "videoCount": 5,
        "hasData": true
      }
    ],
    "outlierVideos": [
      {
        "title": "Amazing Tech Review Goes Viral",
        "views": 5000000,
        "likes": 250000,
        "date": "2024-02-15T10:00:00.000Z",
        "isOutlier": true,
        "videoId": "dQw4w9WgXcQ"
      },
      {
        "title": "Quick Tip Video",
        "views": 5000,
        "likes": 200,
        "date": "2024-02-10T10:00:00.000Z",
        "isOutlier": false,
        "videoId": "abc123xyz"
      }
    ],
    "recentShorts": [
      {
        "title": "Latest Tech Review",
        "views": 150000,
        "likes": 7500,
        "date": "2024-02-20T10:00:00.000Z",
        "videoId": "xyz789abc",
        "thumbnail": "https://i.ytimg.com/vi/xyz789abc/hqdefault.jpg"
      }
    ]
  },
  "status": 200,
  "message": "Channel analyzed successfully."
}
```

**Error Responses:**

**400 Bad Request - No Shorts Found:**

```json
{
  "data": null,
  "status": 400,
  "message": "No shorts found for this channel."
}
```

**400 Bad Request - No Shorts in Date Range:**

```json
{
  "data": null,
  "status": 400,
  "message": "No shorts found for this channel. in the specified date range"
}
```

**404 Not Found - Channel Not Found:**

```json
{
  "data": null,
  "status": 404,
  "message": "Channel not found."
}
```

**400 Bad Request - Invalid URL:**

```json
{
  "data": null,
  "status": 400,
  "message": "Invalid YouTube channel URL."
}
```

---

## Analytics Metrics Explained

### Upload Frequency

Calculated based on average days between uploads:

- `"Daily"` - Less than 2 days between uploads
- `"3-4 per week"` - 2-4 days between uploads
- `"2-3 per week"` - 4-7 days between uploads
- `"Weekly"` - 7-14 days between uploads
- `"Bi-weekly"` - 14-30 days between uploads
- `"Monthly"` - More than 30 days between uploads
- `"Not enough data"` - Less than 2 videos

### Growth Indicator (isGrowing)

Determined by comparing recent vs older videos:

- `true` - Recent videos (last 10) have 20%+ more average views than older videos (first 10)
- `false` - No significant growth or insufficient data (< 10 videos)

### Performance Trend

Weekly breakdown of average views:

- Groups videos by week (Sunday to Saturday)
- Calculates average views per week
- Includes weeks with no data when date range is provided
- Returns last 8 weeks if no date range specified

### Outlier Videos

Videos that perform significantly different from average:

- Identified using statistical analysis (2 standard deviations)
- Top 5 outliers sorted by views
- `isOutlier: true` - Views significantly above average
- `isOutlier: false` - Views significantly below average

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

// Analyze Channel
async function analyzeChannel(channelUrl: string, from?: string, to?: string) {
  const body: any = { channelUrl }
  if (from) body.from = from
  if (to) body.to = to

  return authenticatedRequest<{
    channelName: string
    subscribers: number
    totalRecentShorts: number
    totalVideos: number
    avgViews: number
    uploadFrequency: string
    totalViews: number
    isGrowing: boolean
    performanceTrend: Array<{
      week: string
      avgViews: number
      videoCount: number
      hasData: boolean
    }>
    outlierVideos: Array<{
      title: string
      views: number
      likes: number
      date: Date
      isOutlier: boolean
      videoId: string
    }>
    recentShorts: Array<{
      title: string
      views: number
      likes: number
      date: Date
      videoId: string
      thumbnail: string
    }>
  }>('/channel-analytics/analyze', {
    method: 'POST',
    body: JSON.stringify(body)
  })
}
```

### React Hook Example

```typescript
import { useState } from 'react'

export function useChannelAnalytics() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [analysis, setAnalysis] = useState<any>(null)

  const analyzeChannel = async (
    channelUrl: string,
    from?: string,
    to?: string
  ) => {
    try {
      setLoading(true)
      setError(null)

      const result = await analyzeChannel(channelUrl, from, to)

      if (result.status === 200) {
        setAnalysis(result.data)
        return { success: true, data: result.data }
      } else {
        setError(result.message)
        return { success: false, error: result.message }
      }
    } catch (err) {
      const errorMsg = 'Failed to analyze channel'
      setError(errorMsg)
      return { success: false, error: errorMsg }
    } finally {
      setLoading(false)
    }
  }

  return {
    loading,
    error,
    analysis,
    analyzeChannel
  }
}
```

### React Component Example

```typescript
import React, { useState } from 'react';
import { useChannelAnalytics } from './hooks/useChannelAnalytics';

export const ChannelAnalyticsPage: React.FC = () => {
  const [channelUrl, setChannelUrl] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const { loading, error, analysis, analyzeChannel } = useChannelAnalytics();

  const handleAnalyze = async () => {
    if (!channelUrl) {
      alert('Please enter a channel URL');
      return;
    }

    const result = await analyzeChannel(
      channelUrl,
      fromDate || undefined,
      toDate || undefined
    );

    if (result.success) {
      console.log('Analysis complete:', result.data);
    } else {
      alert(`Error: ${result.error}`);
    }
  };

  return (
    <div className="channel-analytics">
      <h1>Channel Analytics</h1>

      {/* Input Form */}
      <div className="analytics-form">
        <div className="form-group">
          <label>YouTube Channel URL</label>
          <input
            type="text"
            value={channelUrl}
            onChange={(e) => setChannelUrl(e.target.value)}
            placeholder="https://www.youtube.com/@channelname"
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>From Date (Optional)</label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>To Date (Optional)</label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
            />
          </div>
        </div>

        <div className="form-actions">
          <button
            onClick={handleAnalyze}
            disabled={loading || !channelUrl}
          >
            {loading ? 'Analyzing...' : 'Analyze Channel'}
          </button>
        </div>
      </div>

      {/* Error Display */}
      {error && <div className="error">{error}</div>}

      {/* Analysis Results */}
      {analysis && (
        <div className="analysis-results">
          <h2>Analysis Results</h2>

          {/* Channel Overview */}
          <div className="channel-overview">
            <h3>{analysis.channelName}</h3>
            <div className="metrics-grid">
              <div className="metric">
                <label>Subscribers</label>
                <value>{analysis.subscribers.toLocaleString()}</value>
              </div>
              <div className="metric">
                <label>Total Videos</label>
                <value>{analysis.totalVideos.toLocaleString()}</value>
              </div>
              <div className="metric">
                <label>Total Views</label>
                <value>{analysis.totalViews.toLocaleString()}</value>
              </div>
              <div className="metric">
                <label>Avg Views</label>
                <value>{analysis.avgViews.toLocaleString()}</value>
              </div>
              <div className="metric">
                <label>Upload Frequency</label>
                <value>{analysis.uploadFrequency}</value>
              </div>
              <div className="metric">
                <label>Growth Status</label>
                <value className={analysis.isGrowing ? 'growing' : 'stable'}>
                  {analysis.isGrowing ? '📈 Growing' : '📊 Stable'}
                </value>
              </div>
            </div>
          </div>

          {/* Performance Trend Chart */}
          <div className="performance-trend">
            <h3>Performance Trend</h3>
            <div className="trend-chart">
              {analysis.performanceTrend.map((week: any) => (
                <div key={week.week} className="trend-item">
                  <div className="week-label">{week.week}</div>
                  <div className="week-bar">
                    <div
                      className="bar-fill"
                      style={{
                        height: `${(week.avgViews / 200000) * 100}%`,
                        opacity: week.hasData ? 1 : 0.3,
                      }}
                    />
                  </div>
                  <div className="week-value">
                    {week.hasData
                      ? `${week.avgViews.toLocaleString()} views`
                      : 'No data'}
                  </div>
                  <div className="week-count">{week.videoCount} videos</div>
                </div>
              ))}
            </div>
          </div>

          {/* Outlier Videos */}
          <div className="outlier-videos">
            <h3>Top Outlier Videos</h3>
            <div className="videos-list">
              {analysis.outlierVideos.map((video: any) => (
                <div key={video.videoId} className="video-item">
                  <div className="video-title">{video.title}</div>
                  <div className="video-stats">
                    <span>👁️ {video.views.toLocaleString()}</span>
                    <span>❤️ {video.likes.toLocaleString()}</span>
                    <span className={video.isOutlier ? 'outlier-high' : 'outlier-low'}>
                      {video.isOutlier ? '🔥 High Performer' : '📉 Low Performer'}
                    </span>
                  </div>
                  <div className="video-date">
                    {new Date(video.date).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Shorts */}
          <div className="recent-shorts">
            <h3>Recent Shorts ({analysis.totalRecentShorts})</h3>
            <div className="shorts-grid">
              {analysis.recentShorts.slice(0, 10).map((short: any) => (
                <div key={short.videoId} className="short-card">
                  <img src={short.thumbnail} alt={short.title} />
                  <div className="short-info">
                    <h4>{short.title}</h4>
                    <div className="short-stats">
                      <span>👁️ {short.views.toLocaleString()}</span>
                      <span>❤️ {short.likes.toLocaleString()}</span>
                    </div>
                    <div className="short-date">
                      {new Date(short.date).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
```

---

## Error Handling

### Common Error Responses

#### 400 Bad Request - No Shorts Found

```json
{
  "data": null,
  "status": 400,
  "message": "No shorts found for this channel."
}
```

**Solution:** The channel doesn't have any Shorts videos. Try a different channel.

#### 400 Bad Request - No Shorts in Date Range

```json
{
  "data": null,
  "status": 400,
  "message": "No shorts found for this channel. in the specified date range"
}
```

**Solution:** Adjust the date range or remove it to analyze all available Shorts.

#### 404 Not Found - Channel Not Found

```json
{
  "data": null,
  "status": 404,
  "message": "Channel not found."
}
```

**Solution:** Verify the channel URL is correct and the channel exists.

#### 400 Bad Request - Invalid URL

```json
{
  "data": null,
  "status": 400,
  "message": "Invalid YouTube channel URL."
}
```

**Solution:** Ensure the URL is a valid YouTube channel URL format.

#### 500 Internal Server Error

```json
{
  "data": null,
  "status": 500,
  "message": "Failed to analyze channel."
}
```

**Solution:** Retry the request or contact support if the issue persists.

### Error Messages Reference

- `"Channel analyzed successfully."` - Analysis completed
- `"Failed to analyze channel."` - General analysis error
- `"Invalid YouTube channel URL."` - Invalid URL format
- `"Channel not found."` - Channel doesn't exist
- `"YouTube API error occurred."` - YouTube API issue
- `"No shorts found for this channel."` - No Shorts available

---

## Best Practices

1. **Date Range Selection:** Use specific date ranges for focused analysis. Without dates, analyzes all available Shorts (up to 100).

2. **Error Handling:** Always handle errors gracefully and provide user feedback.

3. **Loading States:** Show loading indicators during analysis (can take 10-30 seconds).

4. **Caching:** Consider caching analysis results to avoid repeated API calls for the same channel.

5. **URL Validation:** Validate YouTube URLs on the frontend before sending requests.

6. **Rate Limiting:** Be aware that analysis may take time. Don't make multiple simultaneous requests.

7. **Data Visualization:** Use the performance trend data to create charts/graphs for better insights.

---

## Notes

- All endpoints require authentication (Bearer token)
- Analysis is saved per user per channel (upsert operation)
- Fetches up to 100 recent Shorts videos
- Date range filtering is optional
- Performance trend groups videos by week (Sunday to Saturday)
- Outlier detection uses statistical analysis (2 standard deviations)
- Growth indicator requires at least 10 videos for accurate calculation
- Upload frequency requires at least 2 videos
- Analysis results are stored in the database for future reference

---

## Quick Reference

### Endpoints

- `POST /channel-analytics/analyze` - Analyze YouTube channel

### Request Body

```typescript
{
  channelUrl: string;  // Required
  from?: string;       // Optional: YYYY-MM-DD
  to?: string;         // Optional: YYYY-MM-DD
}
```

### Supported URL Formats

- `https://www.youtube.com/@channelname`
- `https://www.youtube.com/channel/CHANNEL_ID`
- `https://www.youtube.com/c/channelname`
- `https://www.youtube.com/user/username`

---

For more detailed information about the analytics algorithms and metrics, refer to the service implementation.

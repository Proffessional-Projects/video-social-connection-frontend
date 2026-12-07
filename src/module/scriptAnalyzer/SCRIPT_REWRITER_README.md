# Script Rewriter Module - API Documentation

Complete API documentation for script rewriting endpoints that adapt content style based on successful YouTube channels.

## Table of Contents

- [Overview](#overview)
- [Request Types](#request-types)
- [Response Types](#response-types)
- [Endpoints](#endpoints)
- [Integration Examples](#integration-examples)
- [Error Handling](#error-handling)

---

## Overview

The Script Rewriter module analyzes successful YouTube channels and rewrites your scripts in their style. It automatically:

- Analyzes reference channel content and style patterns
- Extracts successful content elements (hooks, pacing, tone, language)
- Rewrites your script while maintaining your core message
- Preserves your unique voice while adopting proven techniques
- Provides detailed style change explanations

**All endpoints require authentication** (Bearer token).

---

## Request Types

### RewriteScriptDto

```typescript
interface RewriteScriptDto {
  script: string // Required, original script to rewrite (50-5000 characters)
  referenceChannelUrl: string // Required, YouTube channel URL to emulate style
}
```

**Validation Rules:**

- `script`: Must be 50-5000 characters long
- `referenceChannelUrl`: Must be a valid YouTube URL

**Supported YouTube URL Formats:**

- `https://www.youtube.com/@channelname`
- `https://www.youtube.com/channel/CHANNEL_ID`
- `https://www.youtube.com/c/channelname`
- `https://www.youtube.com/user/username`

### SaveRewrittenScriptDto

```typescript
interface SaveRewrittenScriptDto {
  title: string // Required, title for the saved script
  originalScript: string // Required, original script content
  rewrittenScript: string // Required, rewritten script content
  referenceChannel: string // Required, reference channel name
  styleChanges: any // Required, style change details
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

### Script Rewrite Response

```typescript
interface ScriptRewriteResponse {
  data: {
    rewrittenScript: string // The rewritten script in target style
    styleChanges: {
      // Detailed explanation of style adaptations
      tone: {
        // Tone changes made
        original: string // Original tone description
        adapted: string // Adapted tone description
        reasoning: string // Why this change was made
      }
      structure: {
        // Structural changes
        original: string // Original structure description
        adapted: string // Adapted structure description
        reasoning: string // Why this change was made
      }
      language: {
        // Language style changes
        original: string // Original language patterns
        adapted: string // Adapted language patterns
        reasoning: string // Why this change was made
      }
      pacing: {
        // Pacing adjustments
        original: string // Original pacing description
        adapted: string // Adapted pacing description
        reasoning: string // Why this change was made
      }
      hooks: {
        // Hook improvements
        original: string // Original hook approach
        adapted: string // Adapted hook approach
        reasoning: string // Why this change was made
      }
    }
    referenceChannel: string // Name of the reference channel used
  }
  status: 200
  message: string
}
```

### Save Script Response

```typescript
interface SaveScriptResponse {
  data: {
    id: string // Saved script ID
  }
  status: 201
  message: string
}
```

---

## Endpoints

### POST `/script-rewriter/rewrite`

Rewrite a script in the style of a reference YouTube channel.

**Request Body:** `RewriteScriptDto`

**Response:** `ScriptRewriteResponse`

**Example Request:**

```bash
POST /script-rewriter/rewrite
Authorization: Bearer <your-jwt-token>
Content-Type: application/json

{
  "script": "Today I'm going to show you how to improve your productivity. First, you need to wake up early...",
  "referenceChannelUrl": "https://www.youtube.com/@mrbeast"
}
```

### POST `/script-rewriter/save`

Save a rewritten script to the user's library.

**Request Body:** `SaveRewrittenScriptDto`

**Response:** `SaveScriptResponse`

**Example Request:**

```bash
POST /script-rewriter/save
Authorization: Bearer <your-jwt-token>
Content-Type: application/json

{
  "title": "Rewritten Productivity Script",
  "originalScript": "Today I'm going to show you how to improve your productivity...",
  "rewrittenScript": "What if I told you there's a simple way to 10x your productivity overnight?...",
  "referenceChannel": "MrBeast",
  "styleChanges": {
    "tone": {
      "original": "Educational and informative",
      "adapted": "Exciting and hype-driven",
      "reasoning": "MrBeast uses high-energy hooks to grab attention"
    }
  }
}
```

### GET `/script-rewriter/saved`

Retrieve all saved rewritten scripts for the authenticated user with pagination.

**Query Parameters:**

- `page` (optional, number): Page number (default: 1)
- `limit` (optional, number): Items per page (default: 10)

**Response:** `GetSavedScriptsResponse`

**Example Request:**

```bash
GET /script-rewriter/saved?page=1&limit=10
Authorization: Bearer <your-jwt-token>
```

**Response Example:**

```json
{
  "data": {
    "data": [
      {
        "_id": "507f1f77bcf86cd799439011",
        "userId": "507f1f77bcf86cd799439012",
        "title": "Rewritten Productivity Script",
        "content": "What if I told you there's a simple way to 10x your productivity...",
        "type": "rewritten",
        "originalScript": "Today I'm going to show you how to improve your productivity...",
        "referenceChannel": "MrBeast",
        "createdAt": "2024-01-15T10:30:00Z",
        "updatedAt": "2024-01-15T10:30:00Z"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 3,
      "totalItems": 28,
      "itemsPerPage": 10,
      "hasNextPage": true,
      "hasPrevPage": false,
      "nextPage": 2,
      "prevPage": null
    }
  },
  "status": 200,
  "message": "Saved scripts fetched successfully"
}
```

### JavaScript/TypeScript (Frontend Integration)

```typescript
// Script Rewriting Integration
async function rewriteScript(script: string, referenceChannelUrl: string) {
  try {
    const response = await fetch('/api/script-rewriter/rewrite', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getAuthToken()}`
      },
      body: JSON.stringify({
        script,
        referenceChannelUrl
      })
    })

    const result = await response.json()

    if (response.ok) {
      console.log('Rewrite completed:', result.data)
      return result.data
    } else {
      throw new Error(result.message)
    }
  } catch (error) {
    console.error('Script rewriting failed:', error)
    throw error
  }
}

// Save Rewritten Script
async function saveRewrittenScript(scriptData: SaveRewrittenScriptDto) {
  try {
    const response = await fetch('/api/script-rewriter/save', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getAuthToken()}`
      },
      body: JSON.stringify(scriptData)
    })

    const result = await response.json()

    if (response.ok) {
      console.log('Script saved with ID:', result.data.id)
      return result.data.id
    } else {
      throw new Error(result.message)
    }
  } catch (error) {
    console.error('Save failed:', error)
    throw error
  }
}
```

### React Hook Example

```typescript
import { useState } from 'react'

interface RewrittenScript {
  rewrittenScript: string
  styleChanges: any
  referenceChannel: string
}

export function useScriptRewriter() {
  const [isRewriting, setIsRewriting] = useState(false)
  const [result, setResult] = useState<RewrittenScript | null>(null)

  const rewriteScript = async (script: string, referenceChannelUrl: string) => {
    setIsRewriting(true)
    try {
      const response = await fetch('/api/script-rewriter/rewrite', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('authToken')}`
        },
        body: JSON.stringify({ script, referenceChannelUrl })
      })

      const result = await response.json()

      if (response.ok) {
        setResult(result.data)
        return result.data
      } else {
        throw new Error(result.message)
      }
    } catch (error) {
      console.error('Rewrite failed:', error)
      throw error
    } finally {
      setIsRewriting(false)
    }
  }

  const saveRewrittenScript = async (scriptData: SaveRewrittenScriptDto) => {
    try {
      const response = await fetch('/api/script-rewriter/save', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('authToken')}`
        },
        body: JSON.stringify(scriptData)
      })

      const result = await response.json()

      if (response.ok) {
        return result.data.id
      } else {
        throw new Error(result.message)
      }
    } catch (error) {
      console.error('Save failed:', error)
      throw error
    }
  }

  return {
    rewriteScript,
    saveRewrittenScript,
    isRewriting,
    result
  }
}
```

### Advanced Integration Example

```typescript
// Script Rewriter Component
function ScriptRewriterTool() {
  const [originalScript, setOriginalScript] = useState('');
  const [referenceUrl, setReferenceUrl] = useState('');
  const [rewrittenScript, setRewrittenScript] = useState('');
  const [styleChanges, setStyleChanges] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleRewrite = async () => {
    if (!originalScript.trim() || !referenceUrl.trim()) {
      alert('Please provide both script and reference channel URL');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/script-rewriter/rewrite', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getAuthToken()}`
        },
        body: JSON.stringify({
          script: originalScript,
          referenceChannelUrl: referenceUrl
        })
      });

      const result = await response.json();

      if (response.ok) {
        setRewrittenScript(result.data.rewrittenScript);
        setStyleChanges(result.data.styleChanges);
      } else {
        alert(`Rewrite failed: ${result.message}`);
      }
    } catch (error) {
      alert('Network error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="script-rewriter">
      <div className="input-section">
        <textarea
          placeholder="Paste your original script here..."
          value={originalScript}
          onChange={(e) => setOriginalScript(e.target.value)}
          maxLength={5000}
        />
        <input
          type="url"
          placeholder="Reference channel URL (e.g., https://youtube.com/@channel)"
          value={referenceUrl}
          onChange={(e) => setReferenceUrl(e.target.value)}
        />
        <button onClick={handleRewrite} disabled={isLoading}>
          {isLoading ? 'Rewriting...' : 'Rewrite Script'}
        </button>
      </div>

      {rewrittenScript && (
        <div className="result-section">
          <h3>Rewritten Script:</h3>
          <div className="script-content">{rewrittenScript}</div>

          {styleChanges && (
            <div className="style-changes">
              <h4>Style Adaptations:</h4>
              <div className="changes-list">
                {Object.entries(styleChanges).map(([category, details]: [string, any]) => (
                  <div key={category} className="change-item">
                    <h5>{category.charAt(0).toUpperCase() + category.slice(1)}:</h5>
                    <p><strong>Original:</strong> {details.original}</p>
                    <p><strong>Adapted:</strong> {details.adapted}</p>
                    <p><strong>Reasoning:</strong> {details.reasoning}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
```

---

## Error Handling

### Common Error Responses

```typescript
interface ErrorResponse {
  data: null
  status: number // HTTP status code
  message: string // Error description
}
```

### Error Status Codes

- **400 Bad Request**: Invalid script length, malformed URL, or no videos found
- **401 Unauthorized**: Missing or invalid authentication token
- **404 Not Found**: Channel not found or no content available
- **429 Too Many Requests**: Rate limit exceeded
- **500 Internal Server Error**: Server-side processing error

### Error Messages

- `"Script too short"`: Script must be at least 50 characters
- `"Script too long"`: Script cannot exceed 5000 characters
- `"Invalid YouTube URL"`: Provided URL is not a valid YouTube channel URL
- `"Channel not found"`: Referenced channel does not exist or is private
- `"No videos found"`: Channel has no Shorts or accessible content
- `"Transcript unavailable"`: Unable to analyze channel content
- `"Rewrite failed"`: AI rewriting service temporarily unavailable

### Frontend Error Handling Example

```typescript
try {
  const result = await rewriteScript(script, channelUrl)
  // Handle success
} catch (error) {
  if (error.message.includes('too short')) {
    showToast('Script must be at least 50 characters long', 'warning')
  } else if (error.message.includes('Invalid YouTube URL')) {
    showToast('Please provide a valid YouTube channel URL', 'warning')
  } else if (error.message.includes('Channel not found')) {
    showToast('Channel not found or not accessible', 'error')
  } else if (error.message.includes('No videos found')) {
    showToast('This channel has no content to analyze', 'error')
  } else if (error.message.includes('Unauthorized')) {
    redirectToLogin()
  } else {
    showToast('Rewrite failed. Please try again.', 'error')
  }
}
```

---

## Rate Limits

- **Rewrite endpoint**: 20 requests per hour per user
- **Save endpoint**: 50 requests per hour per user
- **Get saved scripts**: 100 requests per hour per user

## Processing Details

- **Channel Analysis**: Analyzes up to 5 recent Shorts/videos per channel
- **Content Sources**: Uses video titles, descriptions, aPnd transcripts when available
- **Style Extraction**: Identifies tone, pacing, language patterns, and engagement techniques
- **Rewrite Process**: Maintains original message while adapting successful techniques
- **Processing Time**: Typically 10-30 seconds depending on channel content volume

## Best Practices

1. **Choose Relevant Channels**: Select channels in your niche with similar audience size
2. **Script Length**: Provide complete scripts (not just hooks) for best results
3. **Quality References**: Use channels with consistent high performance
4. **Iterative Approach**: Combine insights from multiple successful channels
5. **Content Ownership**: Rewritten scripts maintain your unique voice and message

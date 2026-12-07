# Script Analyzer Module - API Documentation

Complete API documentation for video script analysis endpoints including script evaluation, performance scoring, and library management.

## Table of Contents

- [Overview](#overview)
- [Request Types](#request-types)
- [Response Types](#response-types)
- [Endpoints](#endpoints)
- [Integration Examples](#integration-examples)
- [Error Handling](#error-handling)

---

## Overview

The Script Analyzer module provides AI-powered analysis of video scripts to help creators optimize their content for better engagement. It analyzes:

- Hook quality and effectiveness
- Script structure and pacing
- Audience targeting and tone
- Call-to-action strength
- Overall engagement potential
- Improvement suggestions

**All endpoints require authentication** (Bearer token).

---

## Request Types

### AnalyzeScriptDto

```typescript
interface AnalyzeScriptDto {
  script: string // Required, video script to analyze (50-5000 characters)
  saveToLibrary?: boolean // Optional, whether to save analysis to user's library
}
```

**Validation Rules:**

- `script`: Must be 50-5000 characters long
- `saveToLibrary`: Boolean, defaults to false

### SaveScriptDto

```typescript
interface SaveScriptDto {
  title: string // Required, title for the saved script
  content: string // Required, script content
  summary?: string // Optional, script summary
  engagementScore?: number // Optional, engagement score (0-10)
  audienceTargeting?: string // Optional, audience targeting description
  hookAnalysis?: any // Optional, detailed hook analysis
  structureBreakdown?: any // Optional, structure breakdown
  ctaAnalysis?: string // Optional, CTA analysis
  toneAnalysis?: string // Optional, tone analysis
  hookQuality?: number // Optional, hook quality score
  pacing?: number // Optional, pacing score
  tone?: number // Optional, tone score
  callToAction?: string // Optional, call to action strength
  strengths?: string[] // Optional, script strengths
  retentionIssues?: string[] // Optional, retention issues
  improvementSuggestions?: string[] // Optional, improvement suggestions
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

### Script Analysis Response

```typescript
interface ScriptAnalysisResponse {
  data: {
    summary: string // Brief script summary
    engagement_score: number // Overall engagement score (0-10)
    audience_targeting: string // Target audience description
    hook_analysis: {
      // Hook quality analysis
      score: number // Hook score (0-10)
      strengths: string[] // Hook strengths
      weaknesses: string[] // Hook weaknesses
      suggestions: string[] // Hook improvement suggestions
    }
    structure_breakdown: {
      // Script structure analysis
      hook: string // Hook section
      body: string // Main content section
      cta: string // Call-to-action section
      pacing: string // Pacing assessment
    }
    cta_analysis: string // Call-to-action effectiveness
    tone: string // Script tone description
    improvement_suggestions: string[] // Overall improvement suggestions
    savedScriptId?: string // ID if saved to library (optional)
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

### Get Saved Scripts Response

```typescript
interface GetSavedScriptsResponse {
  data: SavedScript[] // Array of saved scripts
  status: 200
  message: string
}

interface SavedScript {
  _id: string
  userId: string
  title: string
  content: string
  type: 'analyzed'
  summary?: string
  engagementScore?: number
  audienceTargeting?: string
  hookAnalysis?: any
  structureBreakdown?: any
  ctaAnalysis?: string
  toneAnalysis?: string
  hookQuality?: number
  pacing?: number
  tone?: number
  callToAction?: string
  strengths?: string[]
  retentionIssues?: string[]
  improvementSuggestions?: string[]
  createdAt: Date
  updatedAt: Date
}
```

---

## Endpoints

### POST `/script-analyzer/analyze`

Analyze a video script for engagement potential and performance metrics.

**Request Body:** `AnalyzeScriptDto`

**Response:** `ScriptAnalysisResponse`

**Example Request:**

```bash
POST /script-analyzer/analyze
Authorization: Bearer <your-jwt-token>
Content-Type: application/json

{
  "script": "Are you making these mistakes with your morning routine? I used to wake up tired every single day until I discovered this simple 5-minute hack...",
  "saveToLibrary": true
}
```

### POST `/script-analyzer/save`

Save an analyzed script to the user's library.

**Request Body:** `SaveScriptDto`

**Response:** `SaveScriptResponse`

**Example Request:**

```bash
POST /script-analyzer/save
Authorization: Bearer <your-jwt-token>
Content-Type: application/json

{
  "title": "Morning Routine Hook",
  "content": "Are you making these mistakes with your morning routine?...",
  "summary": "Hook-focused script about morning routines",
  "engagementScore": 8.5
}
```

### GET `/script-analyzer/saved`

Retrieve all saved analyzed scripts for the authenticated user.

**Response:** `GetSavedScriptsResponse`

**Example Request:**

```bash
GET /script-analyzer/saved
Authorization: Bearer <your-jwt-token>
```

---

## Integration Examples

### JavaScript/TypeScript (Frontend Integration)

```typescript
// Script Analysis Integration
async function analyzeScript(script: string, saveToLibrary: boolean = false) {
  try {
    const response = await fetch('/api/script-analyzer/analyze', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getAuthToken()}`
      },
      body: JSON.stringify({
        script,
        saveToLibrary
      })
    })

    const result = await response.json()

    if (response.ok) {
      console.log('Analysis completed:', result.data)
      return result.data
    } else {
      throw new Error(result.message)
    }
  } catch (error) {
    console.error('Script analysis failed:', error)
    throw error
  }
}

// Save Analyzed Script
async function saveAnalyzedScript(scriptData: SaveScriptDto) {
  try {
    const response = await fetch('/api/script-analyzer/save', {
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

// Get Saved Scripts
async function getSavedScripts() {
  try {
    const response = await fetch('/api/script-analyzer/saved', {
      headers: {
        Authorization: `Bearer ${getAuthToken()}`
      }
    })

    const result = await response.json()

    if (response.ok) {
      return result.data // Array of SavedScript objects
    } else {
      throw new Error(result.message)
    }
  } catch (error) {
    console.error('Failed to fetch saved scripts:', error)
    throw error
  }
}
```

### React Hook Example

```typescript
import { useState, useEffect } from 'react'

interface ScriptAnalysis {
  summary: string
  engagement_score: number
  audience_targeting: string
  hook_analysis: any
  structure_breakdown: any
  cta_analysis: string
  tone: string
  improvement_suggestions: string[]
}

export function useScriptAnalyzer() {
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysis, setAnalysis] = useState<ScriptAnalysis | null>(null)
  const [savedScripts, setSavedScripts] = useState<any[]>([])

  const analyzeScript = async (script: string, saveToLibrary = false) => {
    setIsAnalyzing(true)
    try {
      const response = await fetch('/api/script-analyzer/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('authToken')}`
        },
        body: JSON.stringify({ script, saveToLibrary })
      })

      const result = await response.json()

      if (response.ok) {
        setAnalysis(result.data)
        return result.data
      } else {
        throw new Error(result.message)
      }
    } catch (error) {
      console.error('Analysis failed:', error)
      throw error
    } finally {
      setIsAnalyzing(false)
    }
  }

  const loadSavedScripts = async () => {
    try {
      const response = await fetch('/api/script-analyzer/saved', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('authToken')}`
        }
      })

      const result = await response.json()

      if (response.ok) {
        setSavedScripts(result.data)
      } else {
        throw new Error(result.message)
      }
    } catch (error) {
      console.error('Failed to load saved scripts:', error)
    }
  }

  useEffect(() => {
    loadSavedScripts()
  }, [])

  return {
    analyzeScript,
    isAnalyzing,
    analysis,
    savedScripts,
    loadSavedScripts
  }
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

- **400 Bad Request**: Invalid script length (too short/long) or malformed request
- **401 Unauthorized**: Missing or invalid authentication token
- **500 Internal Server Error**: Server-side processing error

### Error Messages

- `"Script too short"`: Script must be at least 50 characters
- `"Script too long"`: Script cannot exceed 5000 characters
- `"Invalid script format"`: Script contains invalid characters or format
- `"Analysis failed"`: AI analysis service temporarily unavailable

### Frontend Error Handling Example

```typescript
try {
  const analysis = await analyzeScript(userScript)
  // Handle success
} catch (error) {
  if (error.message.includes('too short')) {
    showToast('Script must be at least 50 characters long', 'warning')
  } else if (error.message.includes('too long')) {
    showToast('Script cannot exceed 5000 characters', 'warning')
  } else if (error.message.includes('Unauthorized')) {
    redirectToLogin()
  } else {
    showToast('Analysis failed. Please try again.', 'error')
  }
}
```

---

## Rate Limits

- **Analyze endpoint**: 50 requests per hour per user
- **Save endpoint**: 100 requests per hour per user
- **Get saved scripts**: 200 requests per hour per user

## Data Storage

- Analyzed scripts are stored when `saveToLibrary: true` is specified
- Saved scripts are associated with the authenticated user
- Scripts are retained indefinitely unless manually deleted
- Analysis results include comprehensive scoring and recommendations

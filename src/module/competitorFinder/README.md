## Competitor Finder API

This repository exposes a Competitor Finder endpoint to discover similar YouTube channels.

### Overview

The Competitor Finder module helps users discover similar YouTube channels based on:

- Subscriber count similarity
- Content topics and keywords
- Channel performance metrics

All endpoints require authentication (Bearer token).

### Endpoint

- `POST /channel-analytics/competitors` — Find competitor channels

Request Headers:

```
Authorization: Bearer <accessToken>
Content-Type: application/json
```

Request Body (JSON):

```json
{
  "channelUrl": "https://www.youtube.com/@channelname"
}
```

Success Response (200):

```json
{
  "data": {
    "channelAnalysis": {
      "channelName": "Tech Reviews",
      "subscribers": 1500000
    },
    "competitors": [
      {
        "channelId": "UCxxxxxxxxxxxxx",
        "channelName": "Tech Guru",
        "subscribers": 1800000,
        "avgViews": 200000,
        "similarity": 83,
        "commonTopics": ["review", "tech", "gadget", "unboxing", "tutorial"]
      }
    ],
    "insights": [
      "Your top competitor (83% similarity) has 1,800,000 subscribers with 200,000 average views"
    ]
  },
  "status": 200,
  "message": "Competitors found successfully."
}
```

Error Responses:

- 400 Bad Request — Invalid URL
- 404 Not Found — Channel not found
- 500 Internal Server Error — Failed to find competitors

### DTO

`FindCompetitorsDto`:

```ts
interface FindCompetitorsDto {
  channelUrl: string // Required
}
```

Supported URL formats:

- https://www.youtube.com/@channelname
- https://www.youtube.com/channel/CHANNEL_ID
- https://www.youtube.com/c/channelname
- https://www.youtube.com/user/username

### Notes

- The controller endpoint is implemented in `src/modules/channel-analytics/channel-analytics.controller.ts`.
- The service implementation that returns the documented response is `findCompetitors` in `src/modules/channel-analytics/channel-analytics.service.ts`.
- Responses use the shared serializer format `{ data, status, message }` defined in `src/utils/serializer.ts`.

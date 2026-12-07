import strings from '@/locales/en.json'
import type { DropdownOption } from '@/module/common/types'

import { PLATFORM } from '../auth/constant'

export enum VIRAL_TREND_MODE {
  DAILY = 'daily',
  WEEKLY = 'weekly'
}

export enum CONTENT_TYPE {
  VIDEO = 'video',
  SHORT = 'short',
  REEL = 'reel',
  PHOTO = 'photo',
  SLIDESHOW = 'slideshow'
}

export enum VIRAL_CONTENT_SORT_BY {
  VIEWS = 'views',
  VIRALITY_SCORE = 'viralityScore',
  VIEW_VELOCITY = 'viewVelocity',
  ENGAGEMENT_RATE = 'engagementRate',
  PUBLISHED_AT = 'publishedAt',
  COMBINED_SCORE = 'combinedScore'
}

const { viralContent } = strings

export const PLACEHOLDER_IMAGE =
  'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9ImEiIHgxPSIwJSIgeTE9IjAlIiB4Mj0iMTAwJSIgeTI9IjEwMCUiPjxzdG9wIG9mZnNldD0iMCUiIHN0b3AtY29sb3I9IiMxNzE3MTciLz48c3RvcCBvZmZzZXQ9IjEwMCUiIHN0b3AtY29sb3I9IiMyNzI3MjciLz48L2xpbmVhckdyYWRpZW50PjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2EpIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNCIgZmlsbD0iI2EwYTBiMCIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPk5vIFRodW1ibmFpbDwvdGV4dD48L3N2Zz4='

// Platform filter options matching API
export const PLATFORM_FILTER_OPTIONS: DropdownOption[] = [
  { label: viralContent.filters.platform.all, value: 'all' },
  { label: viralContent.filters.platform.tiktok, value: PLATFORM.TIKTOK },
  {
    label: viralContent.filters.platform.instagram,
    value: PLATFORM.INSTAGRAM
  },
  { label: viralContent.filters.platform.youtube, value: PLATFORM.YOUTUBE }
]

// Duration filter options matching API
export const DURATION_OPTIONS: DropdownOption[] = [
  {
    label: viralContent.filters.durationOptions.all,
    value: ''
  },
  {
    label: viralContent.filters.durationOptions['1to10'],
    value: '1-10'
  },
  { label: viralContent.filters.durationOptions['10to20'], value: '10-20' },
  {
    label: viralContent.filters.durationOptions['20to30'],
    value: '20-30'
  },
  { label: viralContent.filters.durationOptions['30plus'], value: '30+' }
]

// Minimum views filter options matching API
export const MIN_VIEWS_OPTIONS: DropdownOption[] = [
  {
    label: viralContent.filters.minViewsOptions.all,
    value: ''
  },
  {
    label: viralContent.filters.minViewsOptions['1M'],
    value: '1M+'
  },
  {
    label: viralContent.filters.minViewsOptions['2M'],
    value: '2M+'
  },
  {
    label: viralContent.filters.minViewsOptions['5M'],
    value: '5M+'
  },
  {
    label: viralContent.filters.minViewsOptions['10M'],
    value: '10M+'
  }
]

export const VIRAL_CONTENT_SORT_BY_OPTIONS: DropdownOption[] = [
  {
    label: viralContent.filters.sortByOptions.views,
    value: VIRAL_CONTENT_SORT_BY.VIEWS
  },
  {
    label: viralContent.filters.sortByOptions.viralityScore,
    value: VIRAL_CONTENT_SORT_BY.VIRALITY_SCORE
  },
  {
    label: viralContent.filters.sortByOptions.viewVelocity,
    value: VIRAL_CONTENT_SORT_BY.VIEW_VELOCITY
  },
  {
    label: viralContent.filters.sortByOptions.engagementRate,
    value: VIRAL_CONTENT_SORT_BY.ENGAGEMENT_RATE
  },
  {
    label: viralContent.filters.sortByOptions.publishedAt,
    value: VIRAL_CONTENT_SORT_BY.PUBLISHED_AT
  },
  {
    label: viralContent.filters.sortByOptions.combinedScore,
    value: VIRAL_CONTENT_SORT_BY.COMBINED_SCORE
  }
]

// Region filter options matching API
export const REGION_OPTIONS: DropdownOption[] = [
  {
    label: viralContent.filters.regionOptions.all,
    value: ''
  },
  {
    label: viralContent.filters.regionOptions.us,
    value: 'US'
  },
  {
    label: viralContent.filters.regionOptions.uk,
    value: 'UK'
  },
  {
    label: viralContent.filters.regionOptions.rsa,
    value: 'RSA'
  },
  {
    label: viralContent.filters.regionOptions.ca,
    value: 'CA'
  },
  {
    label: viralContent.filters.regionOptions.au,
    value: 'AU'
  },
  {
    label: viralContent.filters.regionOptions.in,
    value: 'IN'
  }
]

// Timeframe options matching API
export const TIMEFRAME_OPTIONS: DropdownOption[] = [
  {
    label: viralContent.filters.timeframe.daily,
    value: VIRAL_TREND_MODE.DAILY
  },
  {
    label: viralContent.filters.timeframe.weekly,
    value: VIRAL_TREND_MODE.WEEKLY
  }
]

export const VIDEO_STATS = [
  { title: viralContent.stats.views, key: 'views' },
  { title: viralContent.stats.likes, key: 'likes' },
  { title: viralContent.stats.comments, key: 'comments' },
  { title: viralContent.stats.shares, key: 'shares' }
]

export const STAT_CARD_CLASSNAME =
  'rounded-lg border-0 bg-zinc-800/50 p-3 backdrop-blur-0 hover:border-0 hover:bg-zinc-800/50 hover:shadow-none'

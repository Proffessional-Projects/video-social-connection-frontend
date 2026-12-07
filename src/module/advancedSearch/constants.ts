import strings from '@/locales/en.json'
import {
  FIELDS,
  ONBOARDING_NICHES,
  OnboardingNiche
} from '@/module/common/constants/common'
import {
  defineFormFields,
  type FormFieldConfig
} from '@/module/common/form/fieldConfig'

import type { AdvancedSearchFilters, Creator } from './types'

export enum AdvancedSearchNicheValue {
  All = 'all'
}

export type ADVANCED_SEARCH_NICHE =
  | AdvancedSearchNicheValue.All
  | OnboardingNiche

// Upload Activity enum matching API documentation
export enum UploadActivity {
  All = 'All Activity',
  Daily = 'Daily',
  Weekly = 'Weekly',
  Monthly = 'Monthly'
}

// Creator Sort By enum matching API documentation
export enum CreatorSortBy {
  AverageViews = 'average_views',
  Subscribers = 'subscribers',
  Growth = 'growth',
  LastUpload = 'last_upload'
}

export const ADVANCED_SEARCH_FILTERS_DEFAULT_VALUES: AdvancedSearchFilters = {
  minSubscribers: undefined,
  maxSubscribers: undefined,
  minAvgViews: undefined,
  niche: undefined,
  minUploadFrequency: undefined,
  maxUploadFrequency: undefined,
  sortBy: undefined
  // maxResults: 10
}

// maxResults omitted: field commented out in filters UI
export const ADVANCED_SEARCH_FILTER_WATCH_FIELDS = [
  'minSubscribers',
  'maxSubscribers',
  'minAvgViews',
  'niche',
  'minUploadFrequency',
  'maxUploadFrequency',
  'sortBy'
] as const satisfies readonly (keyof AdvancedSearchFilters)[]

export const NICHE_OPTIONS: Array<{
  label: string
  value: AdvancedSearchNicheValue | OnboardingNiche
}> = [
  {
    label: strings.advancedSearch.filters.fields.niche.allOption,
    value: AdvancedSearchNicheValue.All
  },
  ...ONBOARDING_NICHES.map((niche) => ({
    label: niche,
    value: niche
  }))
]

export const UPLOAD_ACTIVITY_OPTIONS: Array<{
  label: string
  value: UploadActivity
}> = [
  {
    label: strings.advancedSearch.filters.fields.uploadActivity.allOption,
    value: UploadActivity.All
  },
  {
    label: strings.advancedSearch.filters.fields.uploadActivity.daily,
    value: UploadActivity.Daily
  },
  {
    label: strings.advancedSearch.filters.fields.uploadActivity.weekly,
    value: UploadActivity.Weekly
  },
  {
    label: strings.advancedSearch.filters.fields.uploadActivity.monthly,
    value: UploadActivity.Monthly
  }
]

export const SORT_OPTIONS: Array<{
  label: string
  value: CreatorSortBy
}> = [
  {
    label: strings.advancedSearch.filters.fields.sortBy.avgViews,
    value: CreatorSortBy.AverageViews
  },
  {
    label: strings.advancedSearch.filters.fields.sortBy.subscribers,
    value: CreatorSortBy.Subscribers
  },
  {
    label: strings.advancedSearch.filters.fields.sortBy.lastUpload,
    value: CreatorSortBy.LastUpload
  },
  {
    label: strings.advancedSearch.filters.fields.sortBy.growth,
    value: CreatorSortBy.Growth
  }
]

export const ADVANCED_SEARCH_FILTER_FIELDS =
  defineFormFields<AdvancedSearchFilters>()([
    {
      name: 'minSubscribers',
      kind: FIELDS.INPUT,
      label: strings.advancedSearch.filters.fields.minSubscribers?.label,
      placeholder:
        strings.advancedSearch.filters.fields.minSubscribers?.placeholder,
      inputType: 'number',
      min: 0,
      labelClassName: 'text-sm text-[#364153]'
    },
    {
      name: 'maxSubscribers',
      kind: FIELDS.INPUT,
      label: strings.advancedSearch.filters.fields.maxSubscribers?.label,
      placeholder:
        strings.advancedSearch.filters.fields.maxSubscribers?.placeholder,
      inputType: 'number',
      min: 0,
      labelClassName: 'text-sm text-[#364153]'
    },
    {
      name: 'minAvgViews',
      kind: FIELDS.INPUT,
      label: strings.advancedSearch.filters.fields.minAvgViews.label,
      placeholder:
        strings.advancedSearch.filters.fields.minAvgViews.placeholder,
      inputType: 'number',
      min: 0,
      labelClassName: 'text-sm text-[#364153]'
    },
    {
      name: 'niche',
      kind: FIELDS.SELECT,
      label: strings.advancedSearch.filters.fields.niche.label,
      placeholder: strings.advancedSearch.filters.fields.niche.placeholder,
      options: NICHE_OPTIONS,
      labelClassName: 'text-sm text-[#364153]'
    },
    {
      name: 'minUploadFrequency',
      kind: FIELDS.INPUT,
      label: strings.advancedSearch.filters.fields.uploadFrequency.minLabel,
      placeholder:
        strings.advancedSearch.filters.fields.uploadFrequency.minPlaceholder,
      inputType: 'number',
      min: 0,
      labelClassName: 'text-sm text-[#364153]'
    },
    {
      name: 'maxUploadFrequency',
      kind: FIELDS.INPUT,
      label: strings.advancedSearch.filters.fields.uploadFrequency.maxLabel,
      placeholder:
        strings.advancedSearch.filters.fields.uploadFrequency.maxPlaceholder,
      inputType: 'number',
      min: 0,
      labelClassName: 'text-sm text-[#364153]'
    },
    {
      name: 'sortBy',
      kind: FIELDS.SELECT,
      label: strings.advancedSearch.filters.fields.sortBy.label,
      placeholder: strings.advancedSearch.filters.fields.sortBy.placeholder,
      options: SORT_OPTIONS,
      labelClassName: 'text-sm text-[#364153]'
    }
    // maxResults field commented out – not shown in filters UI
    // {
    //   name: 'maxResults',
    //   kind: FIELDS.INPUT,
    //   label: strings.advancedSearch.filters.fields.maxResults?.label,
    //   placeholder: strings.advancedSearch.filters.fields.maxResults?.placeholder,
    //   inputType: 'number',
    //   labelClassName: 'text-sm text-[#364153]'
    // }
  ] as const satisfies readonly FormFieldConfig<AdvancedSearchFilters>[])

export const MOCK_CREATORS: Creator[] = [
  {
    channelId: 'UC1',
    channelName: 'Gaming Legends',
    niche: OnboardingNiche.Gaming,
    avgViews: 920000,
    subscribers: 3100000,
    growth: null,
    lastUpload: '6 hours ago',
    channelUrl: 'https://www.youtube.com/channel/UC1',
    thumbnail: '',
    uploadActivity: UploadActivity.Daily,
    publishedAtDate: new Date().toISOString()
  },
  {
    channelId: 'UC2',
    channelName: 'Tech Wizards',
    niche: OnboardingNiche.Commentary,
    avgViews: 780000,
    subscribers: 2500000,
    growth: null,
    lastUpload: '1 day ago',
    channelUrl: 'https://www.youtube.com/channel/UC2',
    thumbnail: '',
    uploadActivity: UploadActivity.Weekly,
    publishedAtDate: new Date().toISOString()
  },
  {
    channelId: 'UC3',
    channelName: 'Beauty Secrets',
    niche: OnboardingNiche.Animation,
    avgViews: 560000,
    subscribers: 1800000,
    growth: null,
    lastUpload: '1 day ago',
    channelUrl: 'https://www.youtube.com/channel/UC3',
    thumbnail: '',
    uploadActivity: UploadActivity.Daily,
    publishedAtDate: new Date().toISOString()
  },
  {
    channelId: 'UC4',
    channelName: 'FitLife Pro',
    niche: OnboardingNiche.Ranking,
    avgViews: 450000,
    subscribers: 1200000,
    growth: null,
    lastUpload: '2 days ago',
    channelUrl: 'https://www.youtube.com/channel/UC4',
    thumbnail: '',
    uploadActivity: UploadActivity.Weekly,
    publishedAtDate: new Date().toISOString()
  },
  {
    channelId: 'UC5',
    channelName: 'Travel Tales',
    niche: OnboardingNiche.Commentary,
    avgViews: 410000,
    subscribers: 950000,
    growth: null,
    lastUpload: '3 days ago',
    channelUrl: 'https://www.youtube.com/channel/UC5',
    thumbnail: '',
    uploadActivity: UploadActivity.Monthly,
    publishedAtDate: new Date().toISOString()
  },
  {
    channelId: 'UC6',
    channelName: 'Cooking Made Easy',
    niche: OnboardingNiche.Ranking,
    avgViews: 320000,
    subscribers: 890000,
    growth: null,
    lastUpload: '4 hours ago',
    channelUrl: 'https://www.youtube.com/channel/UC6',
    thumbnail: '',
    uploadActivity: UploadActivity.Daily,
    publishedAtDate: new Date().toISOString()
  }
]

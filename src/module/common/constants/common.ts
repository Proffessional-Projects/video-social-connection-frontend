export enum USER_ROLE {
  CUSTOMER = 'CUSTOMER',
  ADMIN = 'ADMIN',
  VENDOR = 'VENDOR'
}

export enum VENDOR_TYPE {
  DJ = 'DJ',
  CATERING = 'CATERING',
  PHOTOGRAPHER = 'PHOTOGRAPHER',
  DECORATOR = 'DECORATOR',
  EQUIPMENT_RENTAL = 'EQUIPMENT_RENTAL',
  ENTERTAINMENT = 'ENTERTAINMENT',
  OTHER = 'OTHER'
}

export enum POSITION {
  LEFT = 'left',
  RIGHT = 'right'
}

export enum ALIGNMENT {
  START = 'start',
  END = 'end',
  CENTER = 'center'
}

export enum LAYOUT {
  VERTICAL = 'vertical',
  HORIZONTAL = 'horizontal'
}

export enum SIDE_DIRECTION {
  LEFT = 'left',
  RIGHT = 'right',
  TOP = 'top',
  BOTTOM = 'bottom'
}

export enum MODAL_STATE {
  DEFAULT = 'DEFAULT',
  SUCCESS = 'SUCCESS',
  WARNING = 'WARNING',
  INFO = 'INFO'
}

export enum FIELDS {
  INPUT = 'input',
  PHONE = 'phone',
  TEXT = 'text',
  EMAIL = 'email',
  TEXTAREA = 'textarea',
  SELECT = 'select',
  RADIO = 'radio',
  LOCATION = 'location',
  IMAGE_UPLOAD = 'imageUpload'
}

export enum SORT_OPTION {
  NEWEST = 'newest',
  PRICE_LOW_TO_HIGH = 'price_low_to_high',
  PRICE_HIGH_TO_LOW = 'price_high_to_low',
  TOP_RATED = 'top_rated'
}

export enum StatusBadgeVariant {
  Amber = 'amber',
  Emerald = 'emerald',
  Sky = 'sky',
  Red = 'red',
  Blue = 'blue',
  Purple = 'purple'
}

export const DEFAULT_PAGE_SIZE = 9
export const BUTTON_COUNT = 5

export const STATUS_BADGE_CLASSNAMES: Record<StatusBadgeVariant, string> = {
  [StatusBadgeVariant.Amber]: 'bg-amber-50 text-amber-700',
  [StatusBadgeVariant.Emerald]: 'bg-emerald-50 text-emerald-700',
  [StatusBadgeVariant.Sky]: 'bg-sky-50 text-sky-700',
  [StatusBadgeVariant.Red]: 'bg-red-50 text-red-600',
  [StatusBadgeVariant.Blue]: 'bg-blue-50 text-blue-700',
  [StatusBadgeVariant.Purple]: 'bg-purple-50 text-purple-700'
}

export enum OnboardingNiche {
  Commentary = 'Commentary',
  Ranking = 'Ranking',
  Gaming = 'Gaming',
  Animation = 'Animation'
}

export const ONBOARDING_NICHES: readonly OnboardingNiche[] = [
  OnboardingNiche.Commentary,
  OnboardingNiche.Ranking,
  OnboardingNiche.Gaming,
  OnboardingNiche.Animation
]

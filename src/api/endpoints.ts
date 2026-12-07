export const ENDPOINTS = {
  // Auth endpoints
  SIGN_IN: '/auth/login',
  SIGN_UP: '/auth/signup',
  VERIFY_SIGNUP_OTP: '/auth/verify-signup-otp',
  FORGOT_PASSWORD: '/auth/forgot-password',
  VERIFY_FORGOT_PASSWORD_OTP: '/auth/verify-forgot-password-otp',
  VERIFY_RESET_PASSWORD: '/auth/verify-reset-password',
  CHANGE_PASSWORD: '/auth/change-password',
  GOOGLE_AUTH_CALLBACK: '/auth/google/callback',
  RESEND_OTP: '/auth/resend-otp',
  RESEND_SIGNUP_OTP: '/auth/resend-signup-otp',
  RESEND_FORGOT_PASSWORD_OTP: '/auth/resend-forgot-password-otp',
  DELETE_ACCOUNT_SEND_OTP: '/users/me/delete-account/send-otp',
  USER_ONBOARDING: '/auth/onboarding',

  // Onboarding endpoints
  GET_AVAILABLE_NICHES: '/onboarding/niches',
  SAVE_NICHES: '/onboarding/complete',
  GET_SOCIAL_CONNECTION_STATUS: '/onboarding/social-connections',
  OAUTH_AUTHORIZE: '/oauth/:platform/authorize',

  // OAuth Connections
  OAUTH_CONNECTIONS: '/oauth/connections',
  OAUTH_CONNECTION_BY_ID: '/oauth/connections/:connectionId',
  OAUTH_CONNECTION_REFRESH: '/oauth/connections/:connectionId/refresh',

  // Viral Content
  VIRAL_CONTENT_BY_NICHES: '/viral-content/by-niches',
  VIRAL_CONTENT_SEMANTIC_SEARCH: '/viral-content/semantic-search',
  VIRAL_CONTENT_SAVE: '/viral-content/save/:videoId',
  VIRAL_CONTENT_REMOVE_SAVED: '/viral-content/saved/:videoId',
  VIRAL_CONTENT_DOWNLOAD_VIDEO: '/viral-content/download-video',
  VIRAL_CONTENT_FETCH_AND_SAVE: '/viral-content/fetch-and-save',
  VIRAL_CONTENT_IMPORT_SOCIAL: '/viral-content/import-social-content',
  VIRAL_CONTENT_SEMANTIC_SEARCH_ASYNC: '/viral-content/semantic-search/async',

  // Jobs (async flow: status + WebSocket)
  JOBS: '/jobs',
  JOBS_BY_ID: '/jobs/:jobId',

  // Channel Analytics
  CHANNEL_ANALYTICS_ANALYZE: '/channel-analytics/analyze',

  // Advanced Creator Search
  ADVANCED_CREATOR_SEARCH: '/advanced-creator-search',

  // Competitor Finder
  COMPETITOR_FINDER_FIND_COMPETITORS: '/channel-analytics/competitors',
  COMPETITOR_FINDER_ASYNC: '/channel-analytics/competitors/async',

  // Script Analyzer
  SCRIPT_ANALYZER_ANALYZE: '/script-analyzer/analyze',
  SCRIPT_ANALYZER_ANALYZE_ASYNC: '/script-analyzer/analyze/async',
  SCRIPT_ANALYZER_SAVE: '/script-analyzer/save',
  SCRIPT_ANALYZER_SAVED: '/script-rewriter/saved',

  // Script Rewriter
  SCRIPT_REWRITER_REWRITE_START: '/script-rewriter/rewrite/start',
  SCRIPT_REWRITER_REWRITE_GET: '/script-rewriter/rewrite/:sessionId',
  SCRIPT_REWRITER_REWRITE_APPROVE_STYLE:
    '/script-rewriter/rewrite/:sessionId/approve-style',
  SCRIPT_REWRITER_REWRITE_REVISE_STYLE:
    '/script-rewriter/rewrite/:sessionId/revise-style',
  SCRIPT_REWRITER_SAVE: '/script-rewriter/save',
  SCRIPT_REWRITER_SAVED: '/script-rewriter/saved',
  SCRIPT_REWRITER_VIDEO_TRANSCRIPT: '/script-rewriter/video-transcript',
  SCRIPT_REWRITER_CHANNEL_TRANSCRIPTS: '/script-rewriter/channel-transcripts',
  SCRIPT_REWRITER_CHANNEL_TRANSCRIPTS_ASYNC:
    '/script-rewriter/channel-transcripts/async',

  // Media
  MEDIA_UPLOAD: '/mediabucket/presign-upload',
  MEDIA_UPLOAD_BULK: '/mediabucket/presign-upload/bulk',

  // Video Upload
  VIDEO_UPLOAD_PLATFORMS: '/video-upload/platforms',
  VIDEO_UPLOAD_UPLOAD: '/video-upload/upload',
  VIDEO_UPLOAD_RECENT_POSTS: '/video-upload/recent-posts',
  VIDEO_UPLOAD_DELETE_POST: '/video-upload/posts/:postId',

  // Stripe - Cards
  STRIPE_CARDS: '/stripe/cards',
  STRIPE_CARDS_ALL: '/stripe/cards/all',
  STRIPE_CARD_BY_ID: '/stripe/cards/:id',
  STRIPE_CARD_SET_DEFAULT: '/stripe/cards/:id/default',

  // Stripe - Invoices
  STRIPE_INVOICES: '/stripe/invoices',
  STRIPE_INVOICE_BY_ID: '/stripe/invoices/:id',
  STRIPE_INVOICE_PAY: '/stripe/invoices/pay/:id',

  // Stripe - Payments
  STRIPE_PAYMENT_INTENT: '/stripe/payments/intent',
  STRIPE_PAYMENT_INTENT_BY_ID: '/stripe/payments/intent/:id',
  STRIPE_PAYMENT_CHECKOUT: '/stripe/payments/checkout',
  STRIPE_PAYMENT_VERIFY_SESSION: '/stripe/payments/verify-session/:sessionId',

  // Stripe - Subscriptions
  STRIPE_SUBSCRIPTION_CHECKOUT: '/stripe/subscriptions/checkout',
  STRIPE_SUBSCRIPTION_INTENT: '/stripe/subscriptions/intent',
  STRIPE_SUBSCRIPTIONS: '/stripe/subscriptions',
  STRIPE_SUBSCRIPTION_HISTORY: '/stripe/subscriptions/history',
  STRIPE_SUBSCRIPTION_PLANS: '/stripe/subscriptions/plans',
  STRIPE_SUBSCRIPTION_USAGE: '/stripe/subscriptions/usage',
  STRIPE_SUBSCRIPTION_CANCEL: '/stripe/subscriptions/cancel',
  STRIPE_SUBSCRIPTION_RESUME: '/stripe/subscriptions/resume',
  STRIPE_SUBSCRIPTION_AUTO_RECHARGE: '/stripe/subscriptions/auto-recharge',
  STRIPE_SUBSCRIPTION_VERIFY: '/stripe/subscriptions/verify/:sessionId',

  // Stripe - Connected Accounts
  STRIPE_ONBOARDING: '/stripe/connected-account/onboarding-link',
  STRIPE_ONBOARDING_STATUS: '/stripe/connected-account/onboarding-status',
  STRIPE_LOGIN_LINK: '/stripe/connected-account/login-link',
  STRIPE_CURRENT_BALANCE: '/stripe/connected-account/current-balance',

  // Dashboard
  DASHBOARD_KPIS: '/dashboard/kpis',
  DASHBOARD_RECENT_VIDEOS: '/dashboard/recent-videos',
  DASHBOARD_RECENT_SCRIPTS: '/dashboard/recent-scripts',

  // User Management
  GET_AUTHENTICATED_USER: '/auth/get-authenticated-user',
  USER: '/users/me',
  USER_PROFILE: '/users/profile',
  USER_BY_ID: '/users/:id'
}

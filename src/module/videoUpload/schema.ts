import { z } from 'zod'

// Platform enum schema
export const PlatformSchema = z.enum(['tiktok', 'instagram', 'youtube'])

// Upload activity enum schema
export const UploadActivitySchema = z.enum([
  'All Activity',
  'Daily',
  'Weekly',
  'Monthly'
])

// Upload video request schema
export const UploadVideoRequestSchema = z.object({
  video: z.instanceof(File, {
    message: 'Video file is required'
  }),
  caption: z.string().min(1, 'Caption is required'),
  hashtags: z.string().min(1, 'Hashtags are required'),
  platforms: z
    .array(PlatformSchema)
    .min(1, 'At least one platform must be selected')
})

// Get recent posts query schema
export const GetRecentPostsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(50).optional().default(10)
})

// Delete post params schema
export const DeletePostParamsSchema = z.object({
  postId: z.string().min(1, 'Post ID is required')
})

// Type exports
export type UploadVideoRequestInput = z.infer<typeof UploadVideoRequestSchema>
export type GetRecentPostsQueryInput = z.infer<typeof GetRecentPostsQuerySchema>
export type DeletePostParamsInput = z.infer<typeof DeletePostParamsSchema>

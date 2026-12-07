import { REACT_QUERY_KEYS } from '@/api/queryKeys'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import type { GetRecentPostsQueryInput } from './schema'
import {
  deletePost,
  disconnectPlatform,
  getConnectedPlatforms,
  getOAuthConnections,
  getRecentPosts,
  uploadVideo
} from './services'
import type { UploadVideoRequest } from './types'

/**
 * Hook to fetch connected platforms
 */
export const useConnectedPlatforms = () => {
  return useQuery({
    queryKey: [REACT_QUERY_KEYS.VIDEO_UPLOAD_PLATFORMS],
    queryFn: () => getConnectedPlatforms()
  })
}

/**
 * Hook to upload video to platforms
 */
export const useUploadVideo = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: UploadVideoRequest) => uploadVideo(data),
    onSuccess: () => {
      // Invalidate recent posts to refresh the list
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.VIDEO_UPLOAD_RECENT_POSTS]
      })
    }
  })
}

/**
 * Hook to fetch recent posts with pagination
 */
export const useRecentPosts = (query: GetRecentPostsQueryInput) => {
  return useQuery({
    queryKey: [REACT_QUERY_KEYS.VIDEO_UPLOAD_RECENT_POSTS, query],
    queryFn: () => getRecentPosts(query)
  })
}

/**
 * Hook to delete a post
 */
export const useDeletePost = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (postId: string) => deletePost(postId),
    onSuccess: () => {
      // Invalidate recent posts to refresh the list
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.VIDEO_UPLOAD_RECENT_POSTS]
      })
    }
  })
}

/**
 * Hook to fetch OAuth connections with connection IDs
 */
export const useOAuthConnections = () => {
  return useQuery({
    queryKey: ['oauth', 'connections'],
    queryFn: () => getOAuthConnections()
  })
}

/**
 * Hook to disconnect a platform
 */
export const useDisconnectPlatform = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (connectionId: string) => disconnectPlatform(connectionId),
    onSuccess: () => {
      // Invalidate both OAuth connections and platform statuses
      queryClient.invalidateQueries({
        queryKey: ['oauth', 'connections']
      })
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.VIDEO_UPLOAD_PLATFORMS]
      })
    }
  })
}

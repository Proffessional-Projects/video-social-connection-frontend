import { useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { Upload } from 'lucide-react'

import { REACT_QUERY_KEYS } from '@/api/queryKeys'
import ImageUploadField from '@/components/fields/ImageUploadField'
import SectionHeader from '@/components/project_components/SectionHeader'
import strings from '@/locales/en.json'
import { PLATFORM } from '@/module/auth/constant'
import { useLoader } from '@/module/loader/LoaderContext.tsx'
import { PlatformConnections } from '@/module/videoUpload/components/PlatformConnections'
import { PostActionButton } from '@/module/videoUpload/components/PostActionButton'
import { PostDetailsForm } from '@/module/videoUpload/components/PostDetailsForm'
import { RecentPostsList } from '@/module/videoUpload/components/RecentPostsList'
import { DEFAULT_LIMIT, DEFAULT_PAGE } from '@/module/videoUpload/constants'
import {
  useConnectedPlatforms,
  useDisconnectPlatform,
  useOAuthConnections,
  useRecentPosts,
  useUploadVideo
} from '@/module/videoUpload/hooks'
import { UploadVideoRequestSchema } from '@/module/videoUpload/schema'
import type { UploadVideoRequest } from '@/module/videoUpload/types'
import { useQueryClient } from '@tanstack/react-query'

const { videoUpload, validation } = strings

const ManualPostingPage = () => {
  const { showLoader, hideLoader } = useLoader()
  const queryClient = useQueryClient()

  const [selectedPlatforms, setSelectedPlatforms] = useState<PLATFORM[]>([])
  const [videoFile, setVideoFile] = useState<File | null>(null)
  const [videoPreview, setVideoPreview] = useState<string>('')
  const [caption, setCaption] = useState('')
  const [hashtags, setHashtags] = useState('')
  const [postedSuccessfully, setPostedSuccessfully] = useState(false)

  const { data: platformStatuses } = useConnectedPlatforms()

  const { data: oauthConnections } = useOAuthConnections()

  const { mutateAsync: disconnectPlatform, isPending: isDisconnecting } =
    useDisconnectPlatform()

  const { mutateAsync: uploadVideo, isPending: isUploading } = useUploadVideo()

  const { data: recentPostsData, isLoading: isLoadingPosts } = useRecentPosts({
    page: DEFAULT_PAGE,
    limit: DEFAULT_LIMIT
  })

  // Map OAuth connections to platform -> connectionId
  const platformConnectionMap = useMemo(() => {
    const map: Record<PLATFORM, string | null> = {
      [PLATFORM.TIKTOK]: null,
      [PLATFORM.INSTAGRAM]: null,
      [PLATFORM.YOUTUBE]: null
    }

    if (oauthConnections) {
      oauthConnections.forEach((connection) => {
        if (connection.isActive) {
          map[connection.platform] = connection._id
        }
      })
    }

    return map
  }, [oauthConnections])

  const connectedPlatforms = useMemo(() => {
    const status: Record<PLATFORM, boolean> = {
      [PLATFORM.TIKTOK]: false,
      [PLATFORM.INSTAGRAM]: false,
      [PLATFORM.YOUTUBE]: false
    }

    if (platformStatuses) {
      platformStatuses.forEach((platformStatus) => {
        status[platformStatus.platform] = platformStatus.connected
      })
    }

    return status
  }, [platformStatuses])

  const connectedCount = useMemo(
    () => Object.values(connectedPlatforms).filter(Boolean).length,
    [connectedPlatforms]
  )

  const isDisconnectDisabledForPlatform = (platform: PLATFORM) =>
    Boolean(connectedPlatforms[platform] && connectedCount <= 1)

  const handleConnectionChange = () => {
    // Invalidate platform statuses and OAuth connections when connection changes
    queryClient.invalidateQueries({
      queryKey: [REACT_QUERY_KEYS.VIDEO_UPLOAD_PLATFORMS]
    })
    queryClient.invalidateQueries({
      queryKey: ['oauth', 'connections']
    })
  }

  const handleDisconnect = async (platform: PLATFORM) => {
    const currentlyConnectedCount =
      Object.values(connectedPlatforms).filter(Boolean).length

    // Prevent disconnecting the last connected platform – at least one must remain
    if (connectedPlatforms[platform] && currentlyConnectedCount <= 1) {
      toast.error(validation.manualPosting.mustKeepAtLeastOnePlatformConnected)
      return
    }

    const connectionId = platformConnectionMap[platform]

    if (!connectionId) {
      toast.error('Connection not found')
      return
    }

    await disconnectPlatform(connectionId)
    // Remove from selected platforms if it was selected
    setSelectedPlatforms((prev) => prev.filter((p) => p !== platform))
    // Note: Queries are already invalidated by useDisconnectPlatform hook's onSuccess
  }

  const togglePlatform = (platform: PLATFORM) => {
    setSelectedPlatforms((prev) =>
      prev.includes(platform)
        ? prev.filter((p) => p !== platform)
        : [...prev, platform]
    )
  }

  const handleVideoChange = (file: File | null) => {
    if (file) {
      setVideoFile(file)
      const previewUrl = URL.createObjectURL(file)
      setVideoPreview(previewUrl)
    } else {
      setVideoFile(null)
      if (videoPreview) {
        URL.revokeObjectURL(videoPreview)
      }
      setVideoPreview('')
    }
  }

  const handlePost = async () => {
    if (!videoFile) {
      toast.error('Please select a video file')
      return
    }

    if (selectedPlatforms.length === 0) {
      toast.error('Please select at least one platform')
      return
    }

    if (!caption.trim()) {
      toast.error('Please enter a caption')
      return
    }

    if (!hashtags.trim()) {
      toast.error('Please enter hashtags')
      return
    }

    const formData = {
      video: videoFile,
      caption: caption.trim(),
      hashtags: hashtags.trim(),
      platforms: selectedPlatforms
    }

    const validation = UploadVideoRequestSchema.safeParse(formData)

    if (!validation.success) {
      const [firstError] = validation.error.errors
      toast.error(firstError?.message ?? 'Validation failed')
      return
    }

    const validatedData = validation.data
    const uploadData: UploadVideoRequest = {
      video: validatedData.video,
      caption: validatedData.caption,
      hashtags: validatedData.hashtags,
      platforms: validatedData.platforms as PLATFORM[]
    }

    await uploadVideo(uploadData)
    setPostedSuccessfully(true)

    handleVideoChange(null)
    setCaption('')
    setHashtags('')
    setSelectedPlatforms([])

    setTimeout(() => {
      setPostedSuccessfully(false)
    }, 3000)
  }

  // Show/hide loader for video uploads (can take time for large files)
  useEffect(() => {
    if (isUploading) {
      const platformNames = selectedPlatforms
        .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
        .join(', ')
      showLoader({
        message: `Uploading video to ${platformNames}`,
        variant: 'dotStream'
      })
    } else {
      hideLoader()
    }
  }, [isUploading, selectedPlatforms, showLoader, hideLoader])

  return (
    <>
      <section className="mx-auto w-full max-w-7xl space-y-4">
        <SectionHeader
          title={videoUpload.manualPosting.title}
          subtitle={videoUpload.manualPosting.subtitle}
          icon={<Upload className="size-6 text-orange-400" />}
        />

        <PlatformConnections
          connectedPlatforms={connectedPlatforms}
          onDisconnect={handleDisconnect}
          isDisconnecting={isDisconnecting}
          onConnectionChange={handleConnectionChange}
          isDisconnectDisabledForPlatform={isDisconnectDisabledForPlatform}
        />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <ImageUploadField
            name="video"
            label={videoUpload.postDetails.uploadVideo}
            files={videoFile ? [videoFile] : []}
            fileType="video"
            videoFile={videoFile}
            videoPreview={videoPreview}
            onVideoChange={handleVideoChange}
            onFilesChange={() => {
              // Not used for video type, but required by interface
            }}
          />

          <PostDetailsForm
            caption={caption}
            hashtags={hashtags}
            selectedPlatforms={selectedPlatforms}
            connectedPlatforms={connectedPlatforms}
            onCaptionChange={setCaption}
            onHashtagsChange={setHashtags}
            onPlatformToggle={togglePlatform}
          />
        </div>

        <PostActionButton
          selectedPlatforms={selectedPlatforms}
          isPosting={isUploading}
          postedSuccessfully={postedSuccessfully}
          onPost={handlePost}
          disabled={!videoFile || selectedPlatforms.length === 0 || isUploading}
        />

        <RecentPostsList
          posts={recentPostsData?.data ?? []}
          isLoading={isLoadingPosts}
        />
      </section>
    </>
  )
}

export default ManualPostingPage

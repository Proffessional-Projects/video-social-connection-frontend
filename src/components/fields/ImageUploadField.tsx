import React, { useEffect, useState } from 'react'
import type { FieldErrors } from 'react-hook-form'
import { Upload, Video, X } from 'lucide-react'

import Typography from '@/components/core/Typography'
import { cn } from '@/lib/utils'
import strings from '@/locales/en.json'

interface ImageUploadFieldProps {
  name: string
  label: string
  files: File[]
  maxFiles?: number
  onFilesChange: (files: File[]) => void
  isRequired?: boolean
  className?: string
  variant?: 'compact' | 'panel'
  existingImages?: { url: string }[]
  onExistingImagesChange?: (images: { url: string }[]) => void
  errors?: FieldErrors
  // Video upload props
  fileType?: 'image' | 'video'
  videoFile?: File | null
  videoPreview?: string
  onVideoChange?: (file: File | null) => void
}

const { common } = strings

const ImageUploadField: React.FC<ImageUploadFieldProps> = ({
  name,
  label,
  files,
  maxFiles = 2,
  onFilesChange,
  isRequired = false,
  className,
  variant = 'compact',
  existingImages = [],
  onExistingImagesChange,
  errors,
  fileType = 'image',
  videoFile = null,
  videoPreview = '',
  onVideoChange
}) => {
  const totalImagesCount = files.length + existingImages.length
  const canAddMore = totalImagesCount < maxFiles
  const [isDragging, setIsDragging] = useState(false)
  const [localVideoPreview, setLocalVideoPreview] =
    useState<string>(videoPreview)

  // Sync video preview when videoFile changes
  useEffect(() => {
    if (fileType === 'video' && videoFile) {
      const previewUrl = URL.createObjectURL(videoFile)
      setLocalVideoPreview((prev) => {
        if (prev) {
          URL.revokeObjectURL(prev)
        }
        return previewUrl
      })
      return () => {
        URL.revokeObjectURL(previewUrl)
      }
    } else if (fileType === 'video' && !videoFile) {
      setLocalVideoPreview((prev) => {
        if (prev) {
          URL.revokeObjectURL(prev)
        }
        return ''
      })
    }
  }, [videoFile, fileType])

  const handleFileChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ): void => {
    if (fileType === 'video') {
      const selectedFile = event.target.files?.[0] ?? null
      if (selectedFile && onVideoChange) {
        onVideoChange(selectedFile)
      }
      event.target.value = ''
      return
    }

    const selectedFiles = Array.from(event.target.files ?? [])

    if (!selectedFiles.length) {
      return
    }

    const remainingSlots = Math.max(0, maxFiles - totalImagesCount)
    const nextFiles = [...files, ...selectedFiles.slice(0, remainingSlots)]

    onFilesChange(nextFiles)
    event.target.value = ''
  }

  const handleVideoRemove = (): void => {
    if (onVideoChange) {
      onVideoChange(null)
    }
  }

  const formatFileSize = (bytes: number): string => {
    return (bytes / (1024 * 1024)).toFixed(2)
  }

  const handleRemoveFile = (index: number): void => {
    const nextFiles = files.filter((_, fileIndex) => fileIndex !== index)
    onFilesChange(nextFiles)
  }

  const handleRemoveExistingImage = (index: number): void => {
    if (!onExistingImagesChange) return
    const nextImages = existingImages.filter(
      (_, imageIndex) => imageIndex !== index
    )
    onExistingImagesChange(nextImages)
  }

  const handleDragOver = (event: React.DragEvent<HTMLLabelElement>): void => {
    event.preventDefault()
    if (!canAddMore) return
    setIsDragging(true)
  }

  const handleDragLeave = (event: React.DragEvent<HTMLLabelElement>): void => {
    event.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (event: React.DragEvent<HTMLLabelElement>): void => {
    event.preventDefault()
    setIsDragging(false)

    if (fileType === 'video') {
      const droppedFiles = Array.from(event.dataTransfer.files ?? []).filter(
        (file) => file.type.startsWith('video/')
      )
      if (droppedFiles.length > 0 && onVideoChange) {
        onVideoChange(droppedFiles[0])
      }
      return
    }

    if (!canAddMore) return

    const droppedFiles = Array.from(event.dataTransfer.files ?? []).filter(
      (file) => file.type.startsWith('image/')
    )

    if (!droppedFiles.length) {
      return
    }

    const remainingSlots = Math.max(0, maxFiles - totalImagesCount)
    const nextFiles = [...files, ...droppedFiles.slice(0, remainingSlots)]
    onFilesChange(nextFiles)
  }

  const chips = [
    ...existingImages.map((image, index) => ({
      key: `existing-${image.url}-${index}`,
      label: image.url.split('/').pop() || image.url,
      onRemove:
        onExistingImagesChange !== undefined
          ? () => handleRemoveExistingImage(index)
          : undefined
    })),
    ...files.map((file, index) => ({
      key: `new-${file.name}-${index}`,
      label: file.name,
      onRemove: () => handleRemoveFile(index)
    }))
  ]

  const renderVideoVariant = () => {
    const preview = localVideoPreview || videoPreview
    const currentVideoFile = videoFile || (files.length > 0 ? files[0] : null)

    return (
      <div className="flex h-full flex-col rounded-xl border border-zinc-800/50 bg-zinc-900/50 p-6 backdrop-blur-xl">
        <Typography variant="subtitle" className="mb-4 text-white">
          {label}
        </Typography>

        {!preview ? (
          <label className="flex flex-1">
            <div
              className={cn(
                'flex size-full cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-zinc-700 p-12 text-center transition-all hover:border-orange-400 hover:bg-orange-500/5',
                isDragging && 'border-orange-400 bg-orange-500/10'
              )}
              onDragOver={(e: React.DragEvent<HTMLDivElement>) => {
                e.preventDefault()
                setIsDragging(true)
              }}
              onDragLeave={(e: React.DragEvent<HTMLDivElement>) => {
                e.preventDefault()
                setIsDragging(false)
              }}
              onDrop={(e: React.DragEvent<HTMLDivElement>) => {
                e.preventDefault()
                setIsDragging(false)
                const droppedFiles = Array.from(
                  e.dataTransfer.files ?? []
                ).filter((file) => file.type.startsWith('video/'))
                if (droppedFiles.length > 0 && onVideoChange) {
                  onVideoChange(droppedFiles[0])
                }
              }}
            >
              <Upload className="mx-auto mb-4 size-12 text-gray-500" />
              <Typography variant="subtitle" className="mb-2 text-gray-300">
                {common.clickToUploadVideo}
              </Typography>
              <Typography variant="extraSmall" className="text-gray-400">
                {common.orDragAndDrop}
              </Typography>
              <Typography variant="extraSmall" className="mt-2 text-gray-500">
                {common.mp4MovUpTo500mb}
              </Typography>
            </div>
            <input
              type="file"
              accept="video/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        ) : (
          <div className="space-y-4">
            <div className="relative mx-auto max-w-xs overflow-hidden rounded-lg bg-black">
              <div className="aspect-[9/16]">
                <video
                  src={preview}
                  controls
                  className="size-full object-contain"
                />
              </div>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-zinc-800/50 p-4">
              <div className="flex items-center gap-3">
                <Video className="size-5 text-orange-400" />
                <div>
                  <Typography variant="subtitle" className="text-white">
                    {currentVideoFile?.name}
                  </Typography>
                  <Typography variant="extraSmall" className="text-gray-400">
                    {currentVideoFile
                      ? `${formatFileSize(currentVideoFile.size)} MB`
                      : '0 MB'}
                  </Typography>
                </div>
              </div>
              <button
                onClick={handleVideoRemove}
                className="rounded-lg border border-red-500/30 bg-red-500/20 p-2 text-red-400 transition-all hover:bg-red-500/30"
                type="button"
              >
                <X className="size-5" />
              </button>
            </div>
          </div>
        )}
      </div>
    )
  }

  const renderCompactVariant = () => (
    <div className="border-party-gray/40 rounded-xl border border-dashed bg-white/60 p-3">
      <label className="flex cursor-pointer items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-lg">
            <Upload className="size-4" />
          </div>
          <div>
            <Typography variant="extraSmall" className="font-medium">
              {common.uploadImagesLabel} {isRequired ? '*' : ''} (max {maxFiles}
              )
            </Typography>
            <Typography variant="extraSmall">
              {common.uploadImagesFormats}
            </Typography>
          </div>
        </div>

        <input
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileChange}
          disabled={!canAddMore}
          className="hidden"
        />

        <span className="rounded-md px-3 py-1 text-xs font-semibold text-white">
          {canAddMore ? common.uploadChooseFiles : common.uploadLimitReached}
        </span>
      </label>
    </div>
  )

  const renderPanelVariant = () => (
    <div>
      <div className="flex flex-col items-baseline justify-between gap-1">
        <Typography variant="extraSmall" className="font-medium">
          {label} ({totalImagesCount}/{maxFiles})
        </Typography>
        <Typography variant="verySmall">{common.uploadPanelHint}</Typography>
      </div>

      <label
        className={cn(
          'border-party-gray/40 mt-2 flex min-h-[180px] cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed bg-muted/40 py-4 text-center transition-colors',
          isDragging && 'border-party-charcoal bg-white'
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <div className="flex flex-col items-center gap-3">
          <div className="flex size-14 items-center justify-center rounded-full bg-white shadow-sm">
            <Upload className="size-6" />
          </div>

          <div className="space-y-1">
            <Typography className="text-sm font-medium">
              {common.uploadPanelTitle}
            </Typography>
            <Typography variant="extraSmall">
              {common.uploadPanelSubtitle}
            </Typography>
          </div>

          <span className="border-party-charcoal/20 inline-flex items-center rounded-md border bg-white px-4 py-1.5 text-xs font-semibold shadow-sm">
            {common.uploadPanelSelectImages}
          </span>
        </div>

        <input
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileChange}
          disabled={!canAddMore}
          className="hidden"
        />
      </label>
    </div>
  )

  // Render video variant
  if (fileType === 'video') {
    return (
      <div className={cn('space-y-2', className)}>
        {renderVideoVariant()}
        {name && errors?.[name]?.message && (
          <Typography variant="verySmall" className="mt-1 text-destructive">
            {String(errors[name]?.message)}
          </Typography>
        )}
      </div>
    )
  }

  // Render image variants
  return (
    <div className={cn('space-y-2', className)}>
      {variant === 'compact' && (
        <Typography variant="extraSmall" className="mb-1">
          {label}
        </Typography>
      )}

      {variant === 'compact' ? renderCompactVariant() : renderPanelVariant()}

      {(existingImages.length > 0 || files.length > 0) && (
        <div className="flex flex-wrap gap-2">
          {chips.map((chip) => (
            <div
              key={chip.key}
              className="flex items-center gap-2 rounded-full px-3 py-1 text-[11px]"
            >
              <span className="max-w-[140px] truncate">{chip.label}</span>
              {chip.onRemove && (
                <button
                  type="button"
                  onClick={chip.onRemove}
                  className="hover:"
                  aria-label="Remove image"
                >
                  <X className="size-3" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {name && errors?.[name]?.message && (
        <Typography variant="verySmall" className="mt-1 text-destructive">
          {String(errors[name]?.message)}
        </Typography>
      )}
    </div>
  )
}

export default ImageUploadField

import axiosInstance from '@/api/axiosInstance'
import { ENDPOINTS } from '@/api/endpoints'

import { MEDIA_FOLDER } from './constant'
import type { BulkMediaUploadResponse, MediaUploadResponse } from './types'

export const uploadVerificationFile = async (file: File): Promise<string> => {
  const response = await axiosInstance.post<MediaUploadResponse>(
    ENDPOINTS.MEDIA_UPLOAD,
    { fileName: file.name }
  )

  return response.data.data.url
}

const uploadFilesBulk = async (
  files: File[],
  folderName: MEDIA_FOLDER
): Promise<string[]> => {
  if (files.length === 0) {
    return []
  }

  const fileNames = files.map((file) => file.name)
  const contentType =
    files[0]?.type && files[0].type.trim().length > 0
      ? files[0].type
      : 'image/png'

  const response = await axiosInstance.post<BulkMediaUploadResponse>(
    ENDPOINTS.MEDIA_UPLOAD_BULK,
    {
      fileNames,
      folderName,
      contentType
    }
  )

  return response.data.map((item) => item.url)
}

export const uploadVerificationFilesBulk = async (
  files: File[]
): Promise<string[]> => uploadFilesBulk(files, MEDIA_FOLDER.PROFILE)

export const uploadListingImagesBulk = async (
  files: File[]
): Promise<string[]> => uploadFilesBulk(files, MEDIA_FOLDER.WORKSPACE)

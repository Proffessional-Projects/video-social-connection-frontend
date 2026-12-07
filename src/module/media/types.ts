export interface MediaUploadData {
  fileName: string
  key: string
  method: string
  url: string
}

export interface MediaUploadResponse {
  data: MediaUploadData
  status: number
  message: string
}

export interface BulkMediaUploadRequest {
  fileNames: string[]
  folderName: string
  contentType: string
}

export type BulkMediaUploadResponse = MediaUploadData[]

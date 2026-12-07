import { useMutation } from '@tanstack/react-query'

import { uploadVerificationFile, uploadVerificationFilesBulk } from './services'

export const useMediaUpload = () => {
  return useMutation<string, Error, File>({
    mutationFn: uploadVerificationFile
  })
}

export const useBulkMediaUpload = () => {
  return useMutation<string[], Error, File[]>({
    mutationFn: uploadVerificationFilesBulk
  })
}

import type { User } from '@/module/auth/types'

import type { UpdateProfileFormData } from './schema'
import type { UpdateUserDto } from './types'

interface BuildUpdatePayloadParams {
  values: UpdateProfileFormData
  user: User | null
  existingVerificationImages: { url: string }[]
}

export const buildUpdatePayload = async ({
  values,
  user
}: BuildUpdatePayloadParams): Promise<UpdateUserDto> => {
  const updatePayload: UpdateUserDto = {}

  // Check and add name if changed
  if (values.name && values.name !== user?.name) {
    updatePayload.name = values.name
  }

  // Check and add username if changed
  if (values.user_name && values.user_name !== user?.user_name) {
    updatePayload.user_name = values.user_name
  }

  // Check and add email if changed
  if (values.email && values.email !== user?.email) {
    updatePayload.email = values.email
  }

  return updatePayload
}

export const hasChanges = (payload: UpdateUserDto): boolean => {
  return Object.keys(payload).length > 0
}

import type { User } from '@/module/auth/types'

export interface UpdateUserDto {
  name?: string
  user_name?: string
  email?: string
  phone?: string
  avatar?: string
}

export interface UpdateUserApiResponse {
  data: User
}

export interface GetUserApiResponse {
  data: User
}

export interface ChangePasswordRequest {
  currentPassword: string
  newPassword: string
}

export interface ChangeOrDeletePasswordApiResponse {
  data: null
}

export interface DeleteAccountRequest {
  /** Required for CUSTOM (email/password) users */
  password?: string
  /** Required for GOOGLE OAuth users */
  otp?: string
}

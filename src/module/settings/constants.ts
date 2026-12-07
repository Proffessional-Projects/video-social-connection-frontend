import strings from '@/locales/en.json'
import type { User } from '@/module/auth/types'
import { FIELDS, VENDOR_TYPE } from '@/module/common/constants/common'
import {
  defineFormFields,
  type FormFieldConfig
} from '@/module/common/form/fieldConfig'
import type { DropdownOption } from '@/module/common/types'

import type { DashboardKPIs } from '../dashboard/types'

import type {
  ChangePasswordFormData,
  DeleteAccountFormData,
  UpdateProfileFormData
} from './schema'

const { common, settings } = strings

export const VENDOR_TYPE_OPTIONS: DropdownOption[] = [
  { label: 'DJ', value: VENDOR_TYPE.DJ },
  { label: 'Catering', value: VENDOR_TYPE.CATERING },
  { label: 'Photographer', value: VENDOR_TYPE.PHOTOGRAPHER },
  { label: 'Decorator', value: VENDOR_TYPE.DECORATOR },
  { label: 'Equipment Rental', value: VENDOR_TYPE.EQUIPMENT_RENTAL },
  { label: 'Entertainment', value: VENDOR_TYPE.ENTERTAINMENT },
  { label: 'Other', value: VENDOR_TYPE.OTHER }
]

export const PROFILE_FIELDS_CONFIG = defineFormFields<UpdateProfileFormData>()([
  {
    name: 'name',
    kind: FIELDS.TEXT,
    label: common.fields.fullName,
    placeholder: common.fields.fullName
  },
  {
    name: 'user_name',
    kind: FIELDS.TEXT,
    isRequired: true,
    label: common.fields.userName,
    placeholder: common.fields.userName
  },
  {
    name: 'email',
    kind: FIELDS.EMAIL,
    isRequired: true,
    label: common.fields.email,
    placeholder: common.fields.email,
    disabled: true
  }
] as const satisfies readonly FormFieldConfig<UpdateProfileFormData>[])

export const DELETE_ACCOUNT_FIELDS_CONFIG =
  defineFormFields<DeleteAccountFormData>()([
    {
      name: 'password',
      kind: FIELDS.INPUT,
      inputType: 'password',
      label: settings.profileSettings.modals.deleteAccount.passwordLabel,
      placeholder:
        settings.profileSettings.modals.deleteAccount.passwordPlaceholder,
      isRequired: true
    }
  ])

export const PROFILE_FORM_DEFAULT_VALUES = (
  user: User | null
): Partial<UpdateProfileFormData> => {
  return {
    name: user?.name ?? '',
    user_name: user?.user_name ?? '',
    email: user?.email ?? ''
  }
}

export const CHANGE_PASSWORD_DEFAULT_VALUES: ChangePasswordFormData = {
  currentPassword: '',
  newPassword: '',
  confirmNewPassword: ''
}

export const CHANGE_PASSWORD_FIELDS_CONFIG =
  defineFormFields<ChangePasswordFormData>()([
    {
      name: 'currentPassword',
      kind: FIELDS.INPUT,
      inputType: 'password',
      label: settings.changePassword.currentPasswordLabel,
      placeholder: settings.changePassword.currentPasswordPlaceholder,
      isRequired: true
    },
    {
      name: 'newPassword',
      kind: FIELDS.INPUT,
      inputType: 'password',
      label: settings.changePassword.newPasswordLabel,
      placeholder: settings.changePassword.newPasswordPlaceholder,
      isRequired: true
    },
    {
      name: 'confirmNewPassword',
      kind: FIELDS.INPUT,
      inputType: 'password',
      label: settings.changePassword.confirmNewPasswordLabel,
      placeholder: settings.changePassword.confirmNewPasswordPlaceholder,
      isRequired: true
    }
  ] as const satisfies readonly FormFieldConfig<ChangePasswordFormData>[])

export const PROFILE_SAVED_CONTENT_ITEMS = [
  {
    key: 'savedVideos',
    value: 24,
    label: settings.profileSettings.savedContent.savedVideos
  },
  {
    key: 'savedScripts',
    value: 12,
    label: settings.profileSettings.savedContent.savedScripts
  }
]

export const savedContentItems = (kpis: DashboardKPIs) => [
  {
    key: 'savedVideos',
    value: kpis?.savedVideos ?? 0,
    label: settings.profileSettings.savedContent.savedVideos
  },
  {
    key: 'savedScripts',
    value: kpis?.savedScripts ?? 0,
    label: settings.profileSettings.savedContent.savedScripts
  }
]

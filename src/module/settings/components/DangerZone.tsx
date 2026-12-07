import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Trash2 } from 'lucide-react'

import Modal from '@/components/core/Modal'
import Typography from '@/components/core/Typography'
import FormFieldRenderer from '@/components/fields/FormFieldRenderer'
import { Button } from '@/components/ui/button'
import strings from '@/locales/en.json'
import { AUTH_PROVIDER } from '@/module/auth/constant'
import { useAuthStore } from '@/module/auth/store'
import { zodResolver } from '@hookform/resolvers/zod'

import { DELETE_ACCOUNT_FIELDS_CONFIG } from '../constants'
import { useDeleteAccount } from '../hooks'
import { type DeleteAccountFormData, deleteAccountSchema } from '../schema'

import { DeleteAccountOtpSection } from './DeleteAccountOtpSection'

const { settings } = strings

export const DangerZone = () => {
  const [deleteOpen, setDeleteOpen] = useState(false)
  const { authStorage } = useAuthStore()
  const user = authStorage?.user
  const isGoogleUser = user?.provider === AUTH_PROVIDER.GOOGLE
  const userEmail = user?.email ?? ''

  const { mutateAsync: deleteAccount, isPending: isDeleting } =
    useDeleteAccount()

  const form = useForm<DeleteAccountFormData>({
    resolver: zodResolver(deleteAccountSchema),
    defaultValues: {
      password: ''
    },
    mode: 'onChange'
  })

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset
  } = form

  const handleConfirmDelete = async (values: DeleteAccountFormData) => {
    await deleteAccount({ password: values.password })
    setDeleteOpen(false)
    reset()
  }

  const handleConfirmDeleteWithOtp = async (otp: string) => {
    await deleteAccount({ otp })
    setDeleteOpen(false)
  }

  const handleClose = () => {
    if (isDeleting) return
    setDeleteOpen(false)
    reset()
  }

  const modalDescription = isGoogleUser
    ? settings.profileSettings.modals.deleteAccount.descriptionGoogle
    : settings.profileSettings.modals.deleteAccount.description

  return (
    <>
      <div className="rounded-xl border-2 border-red-500/30 bg-zinc-900/50 p-6 backdrop-blur-xl">
        <Typography variant="subtitle" className="mb-4">
          {settings.profileSettings.dangerZone.title}
        </Typography>

        <div className="flex flex-col justify-between gap-4 rounded-lg border border-red-500/30 bg-red-500/10 p-4 md:flex-row md:items-center md:gap-0">
          <div>
            <Typography variant="extraSmall" className="mb-1 text-gray-400">
              {settings.profileSettings.dangerZone.deleteTitle}
            </Typography>
            <Typography variant="extraSmall" className="text-gray-400">
              {settings.profileSettings.dangerZone.deleteDescription}
            </Typography>
          </div>
          <Button
            type="button"
            variant="destructive"
            icon={<Trash2 className="size-5" />}
            onClick={() => setDeleteOpen(true)}
          >
            {settings.profileSettings.dangerZone.delete}
          </Button>
        </div>
      </div>

      <Modal
        open={deleteOpen}
        handleCloseModal={handleClose}
        title={settings.profileSettings.modals.deleteAccount.title}
        description={modalDescription}
        primaryBtnLabel={
          isGoogleUser
            ? undefined
            : settings.profileSettings.modals.deleteAccount.confirm
        }
        primaryBtnAction={
          isGoogleUser ? undefined : handleSubmit(handleConfirmDelete)
        }
        primaryBtnDisabled={isDeleting}
        secondaryBtnLabel={settings.profileSettings.modals.deleteAccount.cancel}
        secondaryBtnAction={handleClose}
        isLoading={isDeleting}
        primaryButtonClassName="bg-destructive hover:bg-destructive/90 text-white"
        disableOutsideClick={isDeleting}
        isDismissible={!isDeleting}
      >
        <div className="space-y-4 pt-2">
          {isGoogleUser ? (
            <DeleteAccountOtpSection
              email={userEmail}
              sendOtpOnMount={deleteOpen}
              isDeleting={isDeleting}
              onConfirmDelete={handleConfirmDeleteWithOtp}
            />
          ) : (
            <form onSubmit={handleSubmit(handleConfirmDelete)}>
              {DELETE_ACCOUNT_FIELDS_CONFIG.map((config) => (
                <FormFieldRenderer
                  key={config.name}
                  config={config}
                  control={control}
                  errors={errors}
                  form={form}
                />
              ))}
            </form>
          )}
        </div>
      </Modal>
    </>
  )
}

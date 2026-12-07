import { AlertTriangle, Check, Info } from 'lucide-react'

import { type ButtonProps } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { MODAL_STATE } from '@/module/common/constants/common'

import Typography from '../Typography'

import Modal from '.'

type ConfirmationModalProps = {
  isOpen: boolean
  onClose: () => void
  primaryBtnAction?: () => void
  secondaryBtnAction?: () => void
  label?: string
  description?: string
  loading?: boolean
  state?: MODAL_STATE
  secondaryBtnLabel?: string
  primaryBtnLabel?: string
}

type ConfirmationModalStateConfig = {
  icon?: React.ComponentType<{ className?: string }>
  iconBg?: string
  iconBorder?: string
  confirmVariant: ButtonProps['variant']
  buttonClassName?: string
}

export const getConfirmationModalStateConfig = (
  state: MODAL_STATE
): ConfirmationModalStateConfig => {
  switch (state) {
    case MODAL_STATE.SUCCESS:
      return {
        icon: Check,
        iconBg: 'bg-green-500/90',
        iconBorder: 'border-green-500/30',
        confirmVariant: 'default',
        buttonClassName: 'bg-green-500 hover:bg-green-600 text-white'
      }
    case MODAL_STATE.WARNING:
      return {
        icon: AlertTriangle,
        iconBg: 'bg-destructive',
        iconBorder: 'border-red-500/30',
        confirmVariant: 'destructive',
        buttonClassName: 'bg-destructive hover:bg-destructive/90 text-white'
      }
    case MODAL_STATE.INFO:
      return {
        icon: Info,
        iconBg: 'bg-blue-500/90',
        iconBorder: 'border-blue-500/30',
        confirmVariant: 'default',
        buttonClassName: 'bg-blue-500 hover:bg-blue-600 text-white'
      }
    default:
      return {
        confirmVariant: 'default'
      }
  }
}

const ConfirmationModal = ({
  isOpen,
  onClose,
  primaryBtnAction,
  secondaryBtnAction,
  loading = false,
  label,
  description,
  secondaryBtnLabel,
  primaryBtnLabel,
  state = MODAL_STATE.DEFAULT
}: ConfirmationModalProps) => {
  const config = getConfirmationModalStateConfig(state)
  const IconComponent = config.icon

  const handleClose = (open: boolean) => {
    if (loading) return
    if (!open) {
      onClose()
    }
  }

  return (
    <Modal
      open={isOpen}
      handleCloseModal={handleClose}
      primaryButtonClassName={config.buttonClassName}
      primaryBtnLabel={primaryBtnLabel}
      primaryBtnAction={primaryBtnAction}
      secondaryBtnLabel={secondaryBtnLabel}
      secondaryBtnAction={secondaryBtnAction}
      isLoading={loading}
    >
      <div className="mb-4 bg-transparent px-2 text-center">
        {IconComponent && (
          <div className="mb-2 flex justify-center">
            <div
              className={cn(
                'flex size-12 items-center justify-center rounded-full border-4',
                config.iconBorder,
                config.iconBg
              )}
            >
              <IconComponent className="size-6 text-white" />
            </div>
          </div>
        )}

        <Typography variant="subtitle" className="font-semibold text-white">
          {label}
        </Typography>

        <Typography variant="extraSmall" className="mt-2 text-gray-300">
          {description}
        </Typography>
      </div>
    </Modal>
  )
}

export default ConfirmationModal

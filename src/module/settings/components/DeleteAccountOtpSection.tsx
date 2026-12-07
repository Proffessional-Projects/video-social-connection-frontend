import { useEffect, useRef, useState } from 'react'
import { Trash2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot
} from '@/components/ui/input-otp'
import strings from '@/locales/en.json'
import {
  OTP_TIMER_SECONDS,
  OTP_VERIFICATION_LENGTH
} from '@/module/auth/constant'
import { POSITION } from '@/module/common/constants/common'
import { useSendDeleteAccountOtp } from '@/module/settings/hooks'

const { settings } = strings

export type DeleteAccountOtpSectionProps = {
  email: string
  /** When true, send OTP on mount (e.g. modal just opened) */
  sendOtpOnMount?: boolean
  isDeleting: boolean
  onConfirmDelete: (otp: string) => Promise<void>
}

export const DeleteAccountOtpSection = ({
  email,
  sendOtpOnMount = true,
  isDeleting,
  onConfirmDelete
}: DeleteAccountOtpSectionProps) => {
  const [otp, setOtp] = useState('')
  const [secondsLeft, setSecondsLeft] = useState(OTP_TIMER_SECONDS)

  const { mutateAsync: sendOtp, isPending: isSending } =
    useSendDeleteAccountOtp()
  const hasRequestedInitialOtpRef = useRef(false)

  const canSubmit =
    otp.length === OTP_VERIFICATION_LENGTH && Boolean(email) && !isDeleting

  useEffect(() => {
    if (!sendOtpOnMount || !email) return
    if (hasRequestedInitialOtpRef.current) return
    hasRequestedInitialOtpRef.current = true
    sendOtp().catch(() => {})
  }, [email, sendOtpOnMount, sendOtp])

  useEffect(() => {
    if (!email) return
    setSecondsLeft(OTP_TIMER_SECONDS)
    const timer = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [email])

  const handleResend = async () => {
    if (!email || secondsLeft > 0 || isSending) return
    await sendOtp()
    setSecondsLeft(OTP_TIMER_SECONDS)
  }

  const subtitle = email
    ? settings.profileSettings.modals.deleteAccount.otpDescription.replace(
        '{{email}}',
        email
      )
    : ''

  const handleConfirm = async () => {
    if (!canSubmit) return
    await onConfirmDelete(otp)
  }

  return (
    <div className="space-y-4">
      <p className="text-xs text-gray-400">{subtitle}</p>

      <div className="flex justify-center">
        <InputOTP
          maxLength={OTP_VERIFICATION_LENGTH}
          value={otp}
          onChange={setOtp}
          containerClassName="justify-center"
        >
          <InputOTPGroup>
            {Array.from({ length: OTP_VERIFICATION_LENGTH }, (_, i) => (
              <InputOTPSlot key={i} index={i} />
            ))}
          </InputOTPGroup>
        </InputOTP>
      </div>

      <div className="flex flex-col gap-3">
        <Button
          type="button"
          variant="destructive"
          className="w-full"
          disabled={!canSubmit}
          isLoading={isDeleting}
          icon={<Trash2 className="size-4" />}
          iconPosition={POSITION.LEFT}
          onClick={handleConfirm}
        >
          {settings.profileSettings.modals.deleteAccount.confirm}
        </Button>

        <div className="flex justify-end">
          <Button
            type="button"
            variant="link"
            className="h-fit p-0 text-gray-400"
            disabled={secondsLeft > 0 || !email || isSending}
            isLoading={isSending}
            onClick={handleResend}
          >
            {secondsLeft > 0
              ? `${strings.auth.otpWillExpireIn} ${secondsLeft}s`
              : strings.auth.resendOtp}
          </Button>
        </div>
      </div>
    </div>
  )
}

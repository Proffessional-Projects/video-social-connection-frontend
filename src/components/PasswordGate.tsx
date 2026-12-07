import { type ReactNode, useState } from 'react'
import type { FieldErrors } from 'react-hook-form'

import logo from '@/assets/Vidso logo.avif'
import Typography from '@/components/core/Typography'
import { InputField } from '@/components/fields/InputField'
import { Button } from '@/components/ui/button'
import { useAppPassword } from '@/hooks/useAppPassword'
import { cn } from '@/lib/utils'
import strings from '@/locales/en.json'

type PasswordGateProps = {
  children: ReactNode
}

const { common } = strings

const PasswordGate = ({ children }: PasswordGateProps) => {
  const { isUnlocked, isPasswordRequired, unlock } = useAppPassword()
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (unlock(password)) return
    setError(common.passwordGateError)
  }

  if (!isPasswordRequired || isUnlocked) {
    return <>{children}</>
  }

  return (
    <main className="mesh-gradient relative flex min-h-screen items-center justify-center overflow-hidden p-4">
      {/* Static gradient orbs - no animation to avoid high CPU usage */}
      <div
        className="pointer-events-none absolute left-0 top-0 size-96 rounded-full bg-blue-400/10 blur-2xl"
        aria-hidden
      />
      <div
        className="bg-blue-500/8 pointer-events-none absolute bottom-0 right-0 size-96 rounded-full blur-2xl"
        aria-hidden
      />

      <div className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-center">
        <section
          className={cn(
            'slide-in-up relative flex w-full max-w-md flex-col rounded-2xl border border-zinc-800/50 bg-zinc-900/80 p-6 shadow-2xl backdrop-blur-xl md:p-8'
          )}
        >
          <div className="absolute -inset-0.5 rounded-2xl bg-gradient-to-r from-blue-500 to-blue-600 opacity-20 blur" />

          <div className="relative">
            <div className="mb-6 text-center">
              <div className="mx-auto mb-4 flex size-[56px] items-center justify-center shadow-md">
                <img
                  src={logo}
                  alt={common.logoAlt}
                  className="size-full"
                  aria-hidden="true"
                />
              </div>
              <Typography
                variant="title"
                className="gradient-text text-2xl font-semibold tracking-tight"
              >
                {common.passwordGateTitle}
              </Typography>
              <Typography variant="extraSmall" className="mt-1 text-gray-400">
                {common.passwordGateSubtitle}
              </Typography>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <InputField
                name="appPassword"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={common.passwordGatePlaceholder}
                autoFocus
                autoComplete="current-password"
                errors={
                  error
                    ? ({
                        appPassword: { message: error }
                      } as unknown as FieldErrors)
                    : undefined
                }
              />
              <Button type="submit" className="w-full">
                {common.passwordGateSubmit}
              </Button>
            </form>
          </div>
        </section>
      </div>
    </main>
  )
}

export default PasswordGate

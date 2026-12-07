import { type ReactNode, useEffect } from 'react'

import logo from '@/assets/Vidso logo.avif'
import Typography from '@/components/core/Typography'
import { cn } from '@/lib/utils'
import strings from '@/locales/en.json'
import { initializeGoogleAuth } from '@/module/auth/utils/googleAuth'

type AuthLayoutProps = {
  title: string
  subtitle?: string
  children: ReactNode
  footer?: ReactNode
  cardClassName?: string
  showHeader?: boolean
  headerBetween?: ReactNode
}

const { common } = strings

export const AuthLayout = ({
  title,
  subtitle,
  children,
  footer,
  cardClassName,
  showHeader = true,
  headerBetween
}: AuthLayoutProps) => {
  useEffect(() => {
    initializeGoogleAuth().catch(() => {
      // Silent fail; script will load on first Google button click
    })
  }, [])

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
            'slide-in-up relative flex w-full max-w-md flex-col rounded-2xl border border-zinc-800/50 bg-zinc-900/80 p-6 shadow-2xl backdrop-blur-xl md:p-8',
            cardClassName
          )}
        >
          {/* Decorative gradient border */}
          <div className="absolute -inset-0.5 rounded-2xl bg-gradient-to-r from-blue-500 to-blue-600 opacity-20 blur" />

          <div className="relative">
            {showHeader && (
              <div className="mb-6 text-center">
                <div className="mx-auto mb-4 flex size-[56px] items-center justify-center shadow-md">
                  <img
                    src={logo}
                    alt={common.logoAlt}
                    className="size-full"
                    aria-hidden="true"
                  />
                </div>

                {headerBetween}

                <Typography
                  variant="title"
                  className="gradient-text text-2xl font-semibold tracking-tight"
                >
                  {title}
                </Typography>
                {subtitle && (
                  <Typography
                    variant="extraSmall"
                    className="mt-1 text-gray-400"
                  >
                    {subtitle}
                  </Typography>
                )}
              </div>
            )}

            <div className="min-h-0 flex-1">{children}</div>

            {footer && <div className="mt-6">{footer}</div>}
          </div>
        </section>
      </div>
    </main>
  )
}

export default AuthLayout

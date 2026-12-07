import React, { forwardRef, type ReactNode, useMemo, useState } from 'react'
import type { FieldErrors } from 'react-hook-form'
import { Eye, EyeOff, type LucideIcon } from 'lucide-react'

import Typography from '@/components/core/Typography'
import { cn } from '@/lib/utils'

interface BaseProps {
  name: string
  label?: string
  errors?: FieldErrors
  prefixIcon?: ReactNode
  postfixIcon?: ReactNode
  icon?: ReactNode | LucideIcon
  labelClassName?: string
  multiline?: boolean
  isRequired?: boolean
  inputClassName?: string
}

type InputProps = BaseProps &
  React.InputHTMLAttributes<HTMLInputElement> &
  React.TextareaHTMLAttributes<HTMLTextAreaElement>

export const InputField = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      name,
      type = 'text',
      placeholder,
      label,
      className,
      inputClassName,
      disabled = false,
      errors,
      prefixIcon,
      postfixIcon,
      icon,
      labelClassName,
      multiline = false,
      isRequired = false,
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = useState(false)
    const isPassword = type === 'password'
    const resolvedType = isPassword && showPassword ? 'text' : type
    const resolvedPrefixIcon = useMemo<ReactNode>(() => {
      if (icon) {
        if (typeof icon === 'function') {
          const IconComponent = icon as LucideIcon
          return <IconComponent className="size-4" />
        }
        return icon
      }
      return prefixIcon
    }, [icon, prefixIcon])

    const hasPrefixIcon = Boolean(resolvedPrefixIcon)

    const baseClasses = cn(
      'block w-full rounded-lg border text-xs 2xl:text-sm bg-black/40 text-white placeholder-gray-500 transition-all duration-200 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:pointer-events-none disabled:opacity-50',
      {
        // Slightly reduced height for single-line inputs
        'h-9 pr-3 py-2 text-xs md:text-sm': !multiline,
        'pl-10': !multiline && hasPrefixIcon,
        'pl-3': !multiline && !hasPrefixIcon,
        'px-4 py-3': multiline,
        'border-zinc-700': !errors?.[name],
        'border-red-500/30 focus:border-red-500 focus:ring-red-500/20':
          errors?.[name],
        'pr-12': isPassword
      },
      inputClassName || className
    )

    return (
      <div className="w-full">
        {label && (
          <Typography
            variant="verySmall"
            className={cn('mb-2 text-gray-300', labelClassName)}
          >
            {label} {isRequired && <span className="text-destructive">*</span>}
          </Typography>
        )}

        <div className="group relative">
          {resolvedPrefixIcon && (
            <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-gray-500 transition-colors group-focus-within:text-blue-500">
              {resolvedPrefixIcon}
            </div>
          )}

          {multiline ? (
            <textarea
              id={name}
              name={name}
              placeholder={placeholder}
              disabled={disabled}
              className={cn(
                'chat-text-area min-h-32 w-full resize-none px-4 py-3',
                baseClasses
              )}
              {...(props as React.TextareaHTMLAttributes<HTMLTextAreaElement>)}
            />
          ) : (
            <input
              ref={ref}
              id={name}
              name={name}
              type={resolvedType}
              placeholder={placeholder}
              disabled={disabled}
              className={baseClasses}
              {...(props as React.InputHTMLAttributes<HTMLInputElement>)}
            />
          )}

          {isPassword && (
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-3 flex items-center text-gray-500 transition-colors hover:text-blue-500"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          )}

          {postfixIcon && !isPassword && (
            <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
              {postfixIcon}
            </div>
          )}
        </div>

        {name && errors?.[name]?.message && (
          <Typography variant="verySmall" className="mt-1 text-destructive">
            {String(errors[name]?.message)}
          </Typography>
        )}
      </div>
    )
  }
)

InputField.displayName = 'InputField'

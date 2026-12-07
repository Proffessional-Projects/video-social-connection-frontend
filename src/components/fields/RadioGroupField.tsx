import { type ReactNode } from 'react'
import type { FieldErrors } from 'react-hook-form'

import Typography from '@/components/core/Typography'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { cn } from '@/lib/utils'

export interface RadioOption {
  value: string
  label: ReactNode
}

interface RadioGroupFieldProps {
  name: string
  label?: string
  value?: string
  options: RadioOption[]
  onChange: (value: string) => void
  isRequired?: boolean
  errors?: FieldErrors
  className?: string
  labelClassName?: string
}

export const RadioGroupField = ({
  name,
  label,
  value,
  options,
  onChange,
  isRequired,
  errors,
  className,
  labelClassName
}: RadioGroupFieldProps) => {
  return (
    <div className={cn('space-y-2', className)}>
      {label && (
        <Typography variant="extraSmall" className={cn('mb-1', labelClassName)}>
          {label} {isRequired && <span className="text-destructive">*</span>}
        </Typography>
      )}

      <RadioGroup
        value={value}
        onValueChange={onChange}
        className="flex flex-col items-start gap-2 sm:flex-row sm:items-center"
        aria-label={name}
      >
        {options.map((option) => (
          <label
            key={option.value}
            className="flex cursor-pointer items-center gap-2 px-0 py-2 text-xs sm:px-3 sm:first:px-0"
          >
            <RadioGroupItem value={option.value} />
            <span>{option.label}</span>
          </label>
        ))}
      </RadioGroup>

      {name && errors?.[name]?.message && (
        <Typography variant="verySmall" className="mt-1 text-destructive">
          {String(errors[name]?.message)}
        </Typography>
      )}
    </div>
  )
}

export default RadioGroupField

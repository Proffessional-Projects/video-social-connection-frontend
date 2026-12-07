import { useState } from 'react'
import {
  Controller,
  type FieldValues,
  type Path,
  type UseFormClearErrors,
  type UseFormReturn,
  type UseFormSetValue,
  type UseFormTrigger
} from 'react-hook-form'
import PhoneInput, { type CountryData } from 'react-phone-input-2'

import Typography from '@/components/core/Typography'
import { cn } from '@/lib/utils'
import { validatePhoneNumber } from '@/module/common/utils/common'

import 'react-phone-input-2/lib/style.css'

interface PhoneInputFieldProps<TFieldValues extends FieldValues> {
  name: Path<TFieldValues>
  label: string
  form: UseFormReturn<TFieldValues>
  isPhoneValid?: boolean
  setPhoneValid: (valid: boolean) => void
  disabled?: boolean
  isRequired?: boolean
  labelClassName?: string
  inputClassName?: string
  onCountryChange?: (country: CountryData) => void
}

const getFormHelpers = <TFieldValues extends FieldValues>(
  form: UseFormReturn<TFieldValues>
): {
  setValue: UseFormSetValue<TFieldValues>
  trigger: UseFormTrigger<TFieldValues>
  clearErrors: UseFormClearErrors<TFieldValues>
} => {
  const { setValue, trigger, clearErrors } = form
  return { setValue, trigger, clearErrors }
}

export const PhoneInputField = <TFieldValues extends FieldValues>({
  name,
  label,
  form,
  isPhoneValid,
  setPhoneValid,
  disabled = false,
  isRequired = false,
  labelClassName,
  inputClassName,
  onCountryChange
}: PhoneInputFieldProps<TFieldValues>) => {
  const [, setCurrentCountry] = useState<CountryData | undefined>()
  const {
    control,
    formState: { errors },
    ...formRest
  } = form
  const { setValue, trigger, clearErrors } = getFormHelpers(formRest as never)

  const handleChange = (phoneValue: string, country: CountryData) => {
    setCurrentCountry(country)

    if (phoneValue) {
      const isValid = validatePhoneNumber(phoneValue, country)
      setPhoneValid(isValid)

      setValue(name as Path<TFieldValues>, phoneValue as never, {
        shouldValidate: true,
        shouldDirty: true,
        shouldTouch: true
      })

      if (onCountryChange) {
        onCountryChange(country)
      }

      void trigger(name)
    } else {
      setPhoneValid(true)

      setValue(name as Path<TFieldValues>, '' as never, {
        shouldValidate: true,
        shouldDirty: true,
        shouldTouch: true
      })

      clearErrors(name)
    }
  }

  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => {
        const error = errors[name]

        return (
          <div className="w-full">
            <Typography
              variant="verySmall"
              className={cn('mb-2 text-gray-300', labelClassName)}
            >
              {label}{' '}
              {isRequired && <span className="text-destructive">*</span>}
            </Typography>

            <PhoneInput
              country="ph"
              enableSearch
              value={(field.value as string) || ''}
              onChange={handleChange}
              onBlur={field.onBlur}
              masks={{ ph: '... ... ....' }}
              inputProps={{
                name: field.name,
                required: true,
                style: {
                  backgroundColor: 'rgba(0, 0, 0, 0.4)',
                  color: '#ffffff'
                }
              }}
              disabled={disabled}
              isValid={isPhoneValid}
              onMount={(_, country: CountryData) => {
                setCurrentCountry(country)
                if (onCountryChange) {
                  onCountryChange(country)
                }
              }}
              inputClass={cn(
                '!rounded-lg !h-9 text-xs 2xl:text-sm !w-full pl-12',
                '!bg-black/40 !text-white !placeholder-gray-500',
                'border transition-all duration-200',
                'focus:outline-none focus:ring-2',
                'disabled:pointer-events-none disabled:opacity-50',
                inputClassName,
                error
                  ? '!border-red-500/30 focus:!border-red-500 focus:!ring-red-500/20'
                  : '!border-zinc-700 focus:!border-blue-500 focus:!ring-blue-500/20'
              )}
              buttonClass="!border-zinc-700 !bg-black/40 hover:!bg-black/60 !text-white"
              containerClass="w-full"
              dropdownClass="!bg-zinc-900 !border-zinc-700 !text-white"
              searchClass="!bg-zinc-800 !border-zinc-700 !text-white placeholder:!text-gray-500"
            />

            {error && (
              <Typography variant="verySmall" className="mt-1 text-destructive">
                {String(error.message)}
              </Typography>
            )}
          </div>
        )
      }}
    />
  )
}

export default PhoneInputField

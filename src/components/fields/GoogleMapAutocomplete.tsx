/// <reference types="@types/google.maps" />

import { useEffect, useRef, useState } from 'react'
import type { FieldErrors } from 'react-hook-form'
import { MapPin } from 'lucide-react'

import { InputField } from '@/components/fields/InputField'
import strings from '@/locales/en.json'
import { loadGoogleScript } from '@/module/common/utils/googleMapUtils'

const { common } = strings
interface Props {
  name?: string
  value?: string
  onChange?: (value: string) => void
  label?: string
  placeholder?: string
  isRequired?: boolean
  labelClassName?: string
  onSelectAddress: (data: {
    address: string
    lat: number
    lng: number
    city?: string
    state?: string
    country?: string
    postalCode?: string
  }) => void
  errors?: FieldErrors
}

export default function AddressAutocomplete({
  name = 'address',
  value,
  onChange,
  label = common.fields.address,
  placeholder,
  isRequired,
  labelClassName,
  onSelectAddress,
  errors
}: Props) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY
  const inputRef = useRef<HTMLInputElement | null>(null)
  const autoCompleteRef = useRef<google.maps.places.Autocomplete | null>(null)
  const placeChangedListenerRef = useRef<google.maps.MapsEventListener | null>(
    null
  )

  // Avoid re-initializing Google Autocomplete on every render (common in modals),
  // while still calling the latest handlers.
  const onSelectAddressRef = useRef(onSelectAddress)
  const onChangeRef = useRef(onChange)
  const [isScrollLocked, setIsScrollLocked] = useState(false)

  useEffect(() => {
    onSelectAddressRef.current = onSelectAddress
  }, [onSelectAddress])

  useEffect(() => {
    onChangeRef.current = onChange
  }, [onChange])

  useEffect(() => {
    if (!isScrollLocked) return

    const preventScroll = (event: WheelEvent | TouchEvent) => {
      const target = event.target as HTMLElement | null
      const isInsidePlacesDropdown = target?.closest('.pac-container') !== null

      if (!isInsidePlacesDropdown) {
        event.preventDefault()
      }
    }

    window.addEventListener('wheel', preventScroll, { passive: false })
    window.addEventListener('touchmove', preventScroll, { passive: false })

    return () => {
      window.removeEventListener('wheel', preventScroll)
      window.removeEventListener('touchmove', preventScroll)
    }
  }, [isScrollLocked])

  useEffect(() => {
    async function initAutocomplete() {
      if (!apiKey) {
        console.error(
          'Google Maps API key is missing. Please set VITE_GOOGLE_MAPS_API_KEY.'
        )
        return
      }

      await loadGoogleScript(apiKey)

      if (!inputRef.current) return

      // If already initialized for this input, don't create another instance.
      if (autoCompleteRef.current) return

      const autocomplete = new google.maps.places.Autocomplete(
        inputRef.current,
        {
          types: ['address'],
          componentRestrictions: { country: ['us', 'pk', 'ae', 'gb', 'in'] }
        }
      )

      autoCompleteRef.current = autocomplete

      placeChangedListenerRef.current = autocomplete.addListener(
        'place_changed',
        () => {
          const place = autocomplete.getPlace()
          const location = place?.geometry?.location

          if (!place || !location) return

          let city = ''
          let state = ''
          let country = ''
          let postalCode = ''

          place.address_components?.forEach(
            (component: google.maps.GeocoderAddressComponent) => {
              const { types } = component
              if (types.includes('locality')) city = component.long_name
              if (types.includes('administrative_area_level_1'))
                state = component.long_name
              if (types.includes('country')) country = component.long_name
              if (types.includes('postal_code'))
                postalCode = component.long_name
            }
          )

          const address = place.formatted_address || ''

          // If the input is controlled, ensure React state is updated immediately.
          onChangeRef.current?.(address)

          onSelectAddressRef.current({
            address,
            lat: location.lat(),
            lng: location.lng(),
            city,
            state,
            country,
            postalCode
          })
        }
      )
    }

    initAutocomplete()
    return () => {
      placeChangedListenerRef.current?.remove()
      placeChangedListenerRef.current = null
      autoCompleteRef.current = null
    }
  }, [apiKey])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && document.querySelector('.pac-container')) {
      e.preventDefault()
    }
  }

  return (
    <div>
      <InputField
        ref={inputRef}
        name={name}
        label={label}
        type="text"
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder ?? common.fields.addressPlaceholder}
        prefixIcon={<MapPin className="size-4 text-gray-400" />}
        isRequired={isRequired}
        labelClassName={labelClassName}
        onKeyDown={(e) =>
          handleKeyDown(e as React.KeyboardEvent<HTMLInputElement>)
        }
        onFocus={() => setIsScrollLocked(true)}
        onBlur={() => setIsScrollLocked(false)}
        errors={errors}
      />
    </div>
  )
}

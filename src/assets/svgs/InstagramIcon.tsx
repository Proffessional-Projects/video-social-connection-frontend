import React from 'react'

type InstagramIconProps = {
  className?: string
  size?: number
}

/**
 * Simple Instagram glyph (monochrome) for use on gradient backgrounds.
 * Note: Render with `text-white` for white icon.
 */
const InstagramIcon: React.FC<InstagramIconProps> = ({
  className = 'size-6',
  size
}) => {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="6.5"
        y="6.5"
        width="11"
        height="11"
        rx="3"
        stroke="currentColor"
        strokeWidth="2"
      />
      <circle cx="12" cy="12" r="2.8" stroke="currentColor" strokeWidth="2" />
      <circle cx="15.9" cy="8.2" r="1" fill="currentColor" />
    </svg>
  )
}

export default InstagramIcon

import React from 'react'

type YouTubeIconProps = {
  className?: string
  size?: number
}

/**
 * Simple YouTube play glyph (monochrome) for use on red backgrounds.
 * Note: Render with `text-white` for white icon.
 */
const YouTubeIcon: React.FC<YouTubeIconProps> = ({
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
        x="5.5"
        y="7.5"
        width="13"
        height="9"
        rx="2.2"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path d="M11 10.3v3.4l3-1.7-3-1.7z" fill="currentColor" />
    </svg>
  )
}

export default YouTubeIcon

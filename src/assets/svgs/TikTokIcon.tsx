import React from 'react'

type TikTokIconProps = {
  className?: string
  size?: number
}

/**
 * Simple TikTok mark (monochrome) for use on dark backgrounds.
 * Note: Render with `text-white` for white icon.
 */
const TikTokIcon: React.FC<TikTokIconProps> = ({
  className = 'size-6',
  size
}) => {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M17.9 6.2c-1.1-.7-2-1.7-2.4-3V3h-3.2v12.2a2.7 2.7 0 0 1-4.3 2.1 2.7 2.7 0 0 1 1.6-4.8c.3 0 .6.1.9.1V9.4c-.3 0-.6-.1-.9-.1A6 6 0 0 0 3 15.2a6 6 0 0 0 9.6 4.8c1.5-1.1 2.3-2.8 2.3-4.7V9.9c1.1.8 2.5 1.3 3.9 1.4V8.1c-.4 0-.8-.1-1-.2z" />
    </svg>
  )
}

export default TikTokIcon

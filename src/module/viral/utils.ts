/**
 * Formats a number to a compact string representation
 * @param num - The number to format
 * @returns Formatted string (e.g., "40.4B", "1.5M", "2.3K", "500")
 */
export const formatNumber = (num: number): string => {
  const abs = Math.abs(num)
  const sign = num < 0 ? '-' : ''

  // Trillions (T)
  if (abs >= 1000000000000) {
    const value = abs / 1000000000000
    const decimals = value >= 100 ? 0 : 1
    return `${sign}${value.toFixed(decimals).replace(/\.0+$/, '')}T`
  }

  // Billions (B)
  if (abs >= 1000000000) {
    const value = abs / 1000000000
    const decimals = value >= 100 ? 0 : 1
    return `${sign}${value.toFixed(decimals).replace(/\.0+$/, '')}B`
  }

  // Millions (M)
  if (abs >= 1000000) {
    const value = abs / 1000000
    const decimals = value >= 100 ? 0 : 1
    return `${sign}${value.toFixed(decimals).replace(/\.0+$/, '')}M`
  }

  // Thousands (K)
  if (abs >= 1000) {
    const value = abs / 1000
    const decimals = value >= 100 ? 0 : 1
    return `${sign}${value.toFixed(decimals).replace(/\.0+$/, '')}K`
  }

  return num.toString()
}

/**
 * Formats duration in seconds to MM:SS format
 * @param seconds - Duration in seconds (can be decimal, will be rounded)
 * @returns Formatted duration string (e.g., "0:23", "1:45")
 */
export const formatDuration = (seconds?: number): string => {
  if (!seconds && seconds !== 0) return '0:00'
  // Round to nearest integer to handle decimal values (e.g., 23.149999618530273)
  const totalSeconds = Math.round(Number(seconds))
  const mins = Math.floor(totalSeconds / 60)
  const secs = totalSeconds % 60
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

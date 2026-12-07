import { cn } from '@/lib/utils'

export type HashtagListProps = {
  hashtags: string[]
  className?: string
  tagClassName?: string
  withHashPrefix?: boolean
}

const HashtagList = ({
  hashtags,
  className,
  tagClassName,
  withHashPrefix = true
}: HashtagListProps) => {
  if (!hashtags?.length) return null

  return (
    <div className={cn('flex flex-wrap gap-1', className)}>
      {hashtags.map((tag, index) => (
        <span
          key={`${tag}-${index}`}
          className={cn('text-xs font-medium text-blue-400', tagClassName)}
        >
          {withHashPrefix ? `#${tag}` : tag}
        </span>
      ))}
    </div>
  )
}

export default HashtagList

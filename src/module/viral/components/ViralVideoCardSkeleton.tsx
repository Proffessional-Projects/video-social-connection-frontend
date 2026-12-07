import { cn } from '@/lib/utils'

export type ViralVideoCardSkeletonProps = {
  className?: string
}

const ViralVideoCardSkeleton = ({ className }: ViralVideoCardSkeletonProps) => {
  return (
    <div
      className={cn(
        'overflow-hidden rounded-xl border border-zinc-800/50 bg-zinc-900/50 backdrop-blur-xl',
        className
      )}
    >
      <div className="relative h-[360px] w-full animate-pulse bg-zinc-800" />

      <div className="space-y-3 p-4">
        <div className="h-4 w-3/4 animate-pulse rounded bg-zinc-800" />

        <div className="flex flex-wrap gap-1">
          <div className="h-4 w-14 animate-pulse rounded bg-zinc-800" />
          <div className="h-4 w-10 animate-pulse rounded bg-zinc-800" />
          <div className="h-4 w-16 animate-pulse rounded bg-zinc-800" />
        </div>

        <div className="flex items-end justify-between">
          <div className="space-y-2">
            <div className="h-3 w-16 animate-pulse rounded bg-zinc-800" />
            <div className="h-3 w-10 animate-pulse rounded bg-zinc-800" />
          </div>
          <div className="space-y-2 text-right">
            <div className="h-3 w-16 animate-pulse rounded bg-zinc-800" />
            <div className="ml-auto h-3 w-10 animate-pulse rounded bg-zinc-800" />
          </div>
        </div>

        <div className="flex items-center gap-2 pt-2">
          <div className="h-9 flex-1 animate-pulse rounded-xl bg-zinc-800" />
          <div className="size-9 animate-pulse rounded-xl bg-zinc-800" />
          <div className="size-9 animate-pulse rounded-xl bg-zinc-800" />
        </div>
      </div>
    </div>
  )
}

export default ViralVideoCardSkeleton

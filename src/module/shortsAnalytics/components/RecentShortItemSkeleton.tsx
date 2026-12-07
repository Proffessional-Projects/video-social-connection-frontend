const RecentShortItemSkeleton = () => {
  return (
    <div className="animate-pulse rounded-lg border-2 border-zinc-700 bg-zinc-800/30 p-4">
      <div className="flex items-start gap-4">
        <div className="h-20 w-32 shrink-0 rounded-lg bg-zinc-800" />
        <div className="flex-1 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="h-4 w-2/3 rounded bg-zinc-800" />
            <div className="h-6 w-16 rounded-full bg-zinc-800" />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="h-3 rounded bg-zinc-800" />
            <div className="h-3 rounded bg-zinc-800" />
            <div className="h-3 rounded bg-zinc-800" />
          </div>
          <div className="h-2 w-full rounded-full bg-zinc-800" />
        </div>
      </div>
    </div>
  )
}

export default RecentShortItemSkeleton

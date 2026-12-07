import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import {
  STATUS_BADGE_CLASSNAMES,
  StatusBadgeVariant
} from '@/module/common/constants/common'

const STATUS_LABELS: Record<StatusBadgeVariant, string> = {
  [StatusBadgeVariant.Amber]: 'Pending',
  [StatusBadgeVariant.Emerald]: 'Success',
  [StatusBadgeVariant.Sky]: 'Info',
  [StatusBadgeVariant.Red]: 'Error',
  [StatusBadgeVariant.Blue]: 'Active',
  [StatusBadgeVariant.Purple]: 'New'
}

interface StatusProps {
  status?: StatusBadgeVariant
  label?: string
  variant?: StatusBadgeVariant
  className?: string
}

const Status = ({ status, label, variant, className }: StatusProps) => {
  const resolvedVariant = variant ?? status ?? StatusBadgeVariant.Sky

  const statusLabel = label ?? (status ? STATUS_LABELS[status] : undefined)
  if (!statusLabel) return null

  return (
    <Badge
      variant="outline"
      className={cn(
        'mt-1 w-fit rounded-full px-2.5 py-0.5 text-xs tracking-wide',
        STATUS_BADGE_CLASSNAMES[resolvedVariant],
        className
      )}
    >
      {statusLabel}
    </Badge>
  )
}

export default Status

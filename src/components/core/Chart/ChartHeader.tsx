import type { Dispatch, SetStateAction } from 'react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { DATE_RANGE } from '@/module/common/constants/charts'

import Typography from '../Typography'

interface HeaderProps {
  title: string
  dateRange?: DATE_RANGE
  setDateRange?: Dispatch<SetStateAction<DATE_RANGE>>
  disabled?: boolean
  showDateToggles?: boolean
}

const ChartHeader = ({
  title,
  dateRange,
  setDateRange,
  disabled = false,
  showDateToggles = true
}: HeaderProps) => {
  return (
    <div className="flex flex-col space-y-3">
      <div className="xxs:flex-row xxs:items-center xxs:justify-between flex flex-col justify-center gap-2">
        <Typography className="font-oswald justify-start font-semibold tracking-wide text-primary">
          {title}
        </Typography>

        {showDateToggles && (
          <div className="flex items-center justify-end gap-1.5">
            {Object.values(DATE_RANGE).map((range) => (
              <Button
                key={range}
                variant={dateRange === range ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setDateRange?.(range)}
                disabled={disabled}
                className={cn(
                  '3xl:text-sm xs:h-7 h-7 rounded-sm text-[10px] font-medium md:text-xs',
                  {
                    'bg-primary text-background': dateRange === range,
                    'bg-primaryGray/10 text-primaryGray hover:bg-snowflake':
                      dateRange !== range
                  }
                )}
              >
                {range}
              </Button>
            ))}
          </div>
        )}
      </div>
      <div className="bg-muted" />
    </div>
  )
}

export default ChartHeader

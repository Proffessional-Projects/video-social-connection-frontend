import type { ReactNode } from 'react'

import AsyncListState from '@/components/core/AsyncListState'
import Typography from '@/components/core/Typography'
import { cn } from '@/lib/utils'
import strings from '@/locales/en.json'

export type InsightsBannerProps<T> = {
  insights?: readonly T[] | null
  isLoading?: boolean
  title?: string
  titleVariant?: 'heading' | 'title' | 'subtitle' | 'extraSmall' | 'verySmall'
  icon?: ReactNode
  variant?:
    | 'blue'
    | 'orange'
    | 'zinc'
    | 'leftBorder'
    | 'dot'
    | 'none'
    | (string & {})
  itemRenderType?: 'bullet' | 'dot' | 'number' | 'icon' | 'custom'
  layout?: 'list' | 'grid'
  gridCols?: '1' | '2' | '3' | '4'
  className?: string
  showEmptyState?: boolean
  emptyHeading?: string
  emptyDescription?: string
  containerClassName?: string
  headerClassName?: string
  titleClassName?: string
  listClassName?: string
  itemClassName?: string
  accentClassName?: string
}

const isTitleDescriptionItem = (
  item: unknown
): item is { title: string; description: string } => {
  if (!item || typeof item !== 'object') return false
  const maybe = item as { title?: unknown; description?: unknown }
  return (
    typeof maybe.title === 'string' && typeof maybe.description === 'string'
  )
}

const InsightsBanner = <T,>({
  isLoading,
  insights,
  title = strings.competitorFinder.insights.title,
  titleVariant = 'title',
  icon,
  variant = 'dot',
  itemRenderType = 'bullet',
  layout = 'list',
  gridCols = '1',
  className,
  showEmptyState = true,
  emptyHeading = strings.competitorFinder.insights.emptyHeading,
  emptyDescription = strings.competitorFinder.insights.emptyDescription,
  containerClassName,
  headerClassName,
  titleClassName,
  listClassName,
  itemClassName,
  accentClassName
}: InsightsBannerProps<T>) => {
  const getVariantConfig = () => {
    switch (variant) {
      case 'blue':
        return {
          container: 'border-blue-500/30 bg-blue-500/10',
          accent: accentClassName ?? 'bg-blue-400',
          itemStyle: 'dot'
        }
      case 'orange':
        return {
          container: 'border-orange-500/30 bg-orange-500/10',
          accent: accentClassName ?? 'bg-orange-400',
          itemStyle: 'dot'
        }
      case 'leftBorder':
        return {
          container: 'border-zinc-800/50 bg-zinc-900/50',
          accent: accentClassName ?? 'bg-blue-400',
          itemStyle: 'leftBorder'
        }
      case 'none':
        return {
          container: 'border-zinc-800/50 bg-zinc-900/50',
          accent: accentClassName ?? 'bg-blue-400',
          itemStyle: 'none'
        }
      case 'dot':
      case 'zinc':
      default:
        return {
          container: 'border-zinc-800/50 bg-zinc-900/50',
          accent: accentClassName ?? 'bg-blue-400',
          itemStyle: 'dot'
        }
    }
  }

  const {
    container: variantContainer,
    accent: variantAccent,
    itemStyle
  } = getVariantConfig()

  const loadingSkeleton = (
    <div className="animate-pulse space-y-2">
      <div className="h-3 w-3/4 rounded bg-zinc-800" />
      <div className="h-3 w-5/6 rounded bg-zinc-800" />
      <div className="h-3 w-2/3 rounded bg-zinc-800" />
      <div className="h-3 w-4/5 rounded bg-zinc-800" />
    </div>
  )

  const renderListItem = (item: T, index: number) => {
    // 1) itemRenderType controls the visual prefix (number/icon/dot/custom)
    switch (itemRenderType) {
      case 'custom': {
        if (!isTitleDescriptionItem(item)) {
          return (
            <li key={index} className={cn(itemClassName ?? 'text-gray-300')}>
              {String(item)}
            </li>
          )
        }

        return (
          <li
            key={index}
            className={cn(
              'rounded-lg border border-zinc-800/50 bg-zinc-900/40 p-3',
              itemClassName
            )}
          >
            <Typography
              variant="verySmall"
              className="text-xs font-semibold text-white 2xl:text-sm"
            >
              {item.title}
            </Typography>
            <Typography
              variant="verySmall"
              className="mt-0.5 !text-[10px] text-gray-400 2xl:!text-xs"
            >
              {item.description}
            </Typography>
          </li>
        )
      }
      case 'number': {
        const pillClass =
          variant === 'orange'
            ? 'bg-orange-500/20 text-orange-300'
            : 'bg-blue-500/20 text-blue-300'

        return (
          <li
            key={index}
            className={cn(
              'flex items-start gap-1.5',
              itemClassName ?? 'text-gray-300'
            )}
          >
            <span
              className={cn(
                'mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold 2xl:text-xs',
                pillClass
              )}
            >
              {index + 1}
            </span>
            <span className="min-w-0 text-xs 2xl:text-sm">{String(item)}</span>
          </li>
        )
      }
      case 'icon': {
        return (
          <li
            key={index}
            className={cn(
              itemClassName ?? 'flex items-start gap-1.5 [&_svg]:size-4'
            )}
          >
            {icon}
            <span
              className={cn(
                'min-w-0 text-xs 2xl:text-sm',
                itemClassName ? '' : 'text-gray-300'
              )}
            >
              {String(item)}
            </span>
          </li>
        )
      }
      case 'dot':
      case 'bullet':
      default:
        break
    }

    // 2) variant controls the overall list item style (border/dot/none/default)
    switch (itemStyle) {
      case 'leftBorder':
        return (
          <li
            key={index}
            className={cn(
              'border-l-2 pl-3 text-xs 2xl:text-sm',
              accentClassName ?? 'border-blue-400',
              itemClassName ?? 'text-gray-400'
            )}
          >
            {String(item)}
          </li>
        )
      case 'none':
        return (
          <li
            key={index}
            className={cn(
              'text-xs 2xl:text-sm',
              itemClassName ?? 'text-gray-300'
            )}
          >
            {String(item)}
          </li>
        )
      case 'dot':
      default:
        return (
          <li
            key={index}
            className={cn('flex items-center gap-1.5', itemClassName)}
          >
            <div
              className={cn('size-1.5 shrink-0 rounded-full', variantAccent)}
            />
            <span
              className={cn(
                'text-xs 2xl:text-sm',
                itemClassName ? '' : 'text-gray-300'
              )}
            >
              {String(item)}
            </span>
          </li>
        )
    }
  }

  let gridColsClass = 'grid-cols-1'
  if (gridCols === '2') gridColsClass = 'grid-cols-1 md:grid-cols-2'
  if (gridCols === '3') gridColsClass = 'grid-cols-1 md:grid-cols-3'
  if (gridCols === '4') gridColsClass = 'grid-cols-1 md:grid-cols-4'

  return (
    <div
      className={cn(
        'rounded-lg border p-3 backdrop-blur-xl',
        variantContainer,
        containerClassName,
        className
      )}
    >
      {title && (
        <div
          className={cn(
            'mb-3 flex items-center gap-1.5 [&_svg]:size-4',
            headerClassName
          )}
        >
          {itemRenderType !== 'icon' && icon}
          <Typography
            variant={titleVariant}
            className={cn(
              'text-sm font-semibold text-white 2xl:text-base',
              titleClassName
            )}
          >
            {title}
          </Typography>
        </div>
      )}

      <AsyncListState
        isLoading={isLoading ?? false}
        items={insights}
        loader={loadingSkeleton}
        emptyHeading={showEmptyState ? emptyHeading : undefined}
        emptyDescription={showEmptyState ? emptyDescription : undefined}
      >
        {(items) => (
          <ul
            className={cn(
              'text-xs 2xl:text-sm',
              layout === 'grid' ? `grid gap-2 ${gridColsClass}` : 'space-y-1.5',
              listClassName
            )}
          >
            {items.map(renderListItem)}
          </ul>
        )}
      </AsyncListState>
    </div>
  )
}

export default InsightsBanner

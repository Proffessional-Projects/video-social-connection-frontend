import type { SVGProps } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  XAxis,
  YAxis
} from 'recharts'

import { cn } from '@/lib/utils'
import { CHART_TYPE, DEFAULT_COLORS } from '@/module/common/constants/charts'
import { LAYOUT } from '@/module/common/constants/common'

import { ChartEmptyState } from './ChartEmptyState'
import { ChartLoading } from './ChartLoading'
import Legend from './Legend'

interface ChartDataPoint {
  [key: string]: string | number
}

interface BarGraphProps {
  data: ChartDataPoint[]
  dataKey: string | string[]
  xAxisKey: string
  height: number
  width?: number
  colors?: string[]
  stacked?: boolean
  layout?: LAYOUT
  showFooter?: boolean
  strokeDasharray?: string
  radius?: [number, number, number, number]
  barSize?: number
  tickStyle?: SVGProps<SVGTextElement>
  className?: string
  yAxisTickFormatter?: (val: number | string) => string
  xAxisTickFormatter?: (val: number | string) => string
  formatLegendLabel?: (key: string) => string
  showStroke?: boolean
  isLoading?: boolean
  emptyMessage?: string
  showVerticalStroke?: boolean
  showHorizontalStroke?: boolean
  tickPrefix?: string
}

const DEFAULT_TICK_STYLE = {
  fill: '#929394',
  fontSize: 14,
  fontFamily: 'oswald',
  fontWeight: 400
}

const addCommaIfFiveDigits = (val: number | string, prefix?: string) => {
  let formatted = ''
  if (typeof val === 'number' && val >= 10000) {
    formatted = val.toLocaleString()
  } else if (typeof val === 'string' && /^\d{5,}$/.test(val)) {
    formatted = Number(val).toLocaleString()
  } else {
    formatted = String(val)
  }
  return prefix ? `${prefix}${formatted}` : formatted
}

const BarGraph: React.FC<BarGraphProps> = ({
  data,
  dataKey,
  xAxisKey,
  height,
  width,
  colors = DEFAULT_COLORS,
  stacked = false,
  layout = LAYOUT.VERTICAL,
  showFooter = false,
  strokeDasharray,
  radius = [8, 8, 8, 8],
  barSize = 48,
  tickStyle,
  className,
  yAxisTickFormatter,
  xAxisTickFormatter,
  formatLegendLabel,
  isLoading = false,
  emptyMessage,
  showVerticalStroke = false,
  showHorizontalStroke = false,
  tickPrefix = ''
}) => {
  const keys = Array.isArray(dataKey) ? dataKey : [dataKey]
  const isLayoutVertical = layout === LAYOUT.VERTICAL

  if (isLoading) {
    return <ChartLoading />
  }

  if (!data?.length) {
    return (
      <ChartEmptyState
        type={CHART_TYPE.BAR}
        message={emptyMessage}
        className={className}
      />
    )
  }

  return (
    <div
      className={cn(
        'flex w-full flex-col items-center justify-center',
        `h-[${height}px]`
      )}
    >
      {!!formatLegendLabel && (
        <Legend
          keys={keys}
          colors={colors}
          formatLegendLabel={formatLegendLabel}
        />
      )}
      <div className={cn('w-full flex-1', className)} style={{ height, width }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout={isLayoutVertical ? LAYOUT.HORIZONTAL : LAYOUT.VERTICAL}
            margin={{
              top: isLayoutVertical ? 40 : 10,
              right: isLayoutVertical ? 10 : 40,
              left: 0,
              bottom: showFooter ? 20 : 0
            }}
          >
            <CartesianGrid
              strokeDasharray={strokeDasharray || '3 3'}
              stroke={'#E4E6E9'}
              vertical={showVerticalStroke}
              horizontal={showHorizontalStroke}
            />
            {isLayoutVertical ? (
              <>
                <XAxis
                  dataKey={xAxisKey}
                  tick={tickStyle || DEFAULT_TICK_STYLE}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={
                    xAxisTickFormatter ||
                    ((val: number | string) =>
                      addCommaIfFiveDigits(val, tickPrefix))
                  }
                  interval="preserveStartEnd"
                />
                <YAxis
                  tick={tickStyle || DEFAULT_TICK_STYLE}
                  tickLine={false}
                  axisLine={false}
                  tickMargin={0}
                  tickFormatter={
                    yAxisTickFormatter ||
                    ((val: number | string) =>
                      addCommaIfFiveDigits(val, tickPrefix))
                  }
                />
              </>
            ) : (
              <>
                <XAxis
                  type="number"
                  tick={tickStyle || DEFAULT_TICK_STYLE}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={
                    xAxisTickFormatter ||
                    ((val: number | string) =>
                      addCommaIfFiveDigits(val, tickPrefix))
                  }
                  interval="preserveStartEnd"
                />
                <YAxis
                  type="category"
                  dataKey={xAxisKey}
                  tick={tickStyle || DEFAULT_TICK_STYLE}
                  tickLine={false}
                  axisLine={false}
                  tickMargin={0}
                />
              </>
            )}
            {keys.map((key, index) => (
              <Bar
                key={key}
                dataKey={key}
                {...(stacked ? { stackId: 'stack' } : {})}
                fill={colors[index % colors.length]}
                radius={
                  stacked && index === keys.length - 1 ? [0, 8, 8, 0] : radius
                }
                barSize={barSize}
              >
                {!stacked && (
                  <LabelList
                    dataKey={key}
                    position={isLayoutVertical ? 'top' : 'right'}
                    fill={`var(--chart-label-color)`}
                    fontSize={12}
                    fontFamily="oswald"
                    fontWeight={400}
                    offset={5}
                  />
                )}
                {data.map((entry, i) => (
                  <Cell
                    key={`cell-${i}-${entry[xAxisKey]}`}
                    fill={
                      keys.length > 1
                        ? colors[index % colors.length]
                        : colors[i % colors.length]
                    }
                  />
                ))}
              </Bar>
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export default BarGraph

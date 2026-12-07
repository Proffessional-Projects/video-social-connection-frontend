/* eslint-disable no-nested-ternary */
import { Fragment } from 'react'
import {
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts'

import {
  CHART_TYPE,
  LINE_CHART_COLORS,
  LineChartDots
} from '@/module/common/constants/charts'

import { ChartEmptyState } from './ChartEmptyState'
import { ChartLoading } from './ChartLoading'

export type LineChartDatum = Record<string, unknown>

type LineChartTooltipPayloadItem = {
  dataKey?: string | number
  name?: string
  value?: unknown
}

type LineChartTooltipProps = {
  active?: boolean
  payload?: readonly LineChartTooltipPayloadItem[]
  label?: unknown
}

const CustomTooltip = ({ active, payload, label }: LineChartTooltipProps) => {
  if (!active || !payload?.length) return null

  const seen = new Set<string | number>()
  const uniquePayload = payload.filter((p: LineChartTooltipPayloadItem) => {
    const { dataKey } = p
    if (!dataKey || seen.has(dataKey)) return false
    seen.add(dataKey)
    return true
  })

  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-2 text-xs text-white">
      <div className="mb-1 font-semibold">{String(label ?? '')}</div>
      {uniquePayload.map((entry: LineChartTooltipPayloadItem) => (
        <div key={entry.dataKey} className="text-white">
          {entry.name}: {String(entry.value ?? '')}
        </div>
      ))}
    </div>
  )
}

// Custom tick component for rotated X-axis labels
const CustomXTick = (props: {
  x?: string | number
  y?: string | number
  payload?: { value: string | number }
}) => {
  const { x, y, payload } = props
  const xNum =
    typeof x === 'number'
      ? x
      : typeof x === 'string'
        ? parseFloat(x)
        : undefined
  const yNum =
    typeof y === 'number'
      ? y
      : typeof y === 'string'
        ? parseFloat(y)
        : undefined

  if (xNum === undefined || yNum === undefined || isNaN(xNum) || isNaN(yNum)) {
    return null
  }

  return (
    <g transform={`translate(${xNum},${yNum})`}>
      <text
        x={0}
        y={0}
        dy={16}
        textAnchor="end"
        fill="rgb(var(--text-muted))"
        fontSize={11}
        transform="rotate(-45)"
      >
        {payload?.value}
      </text>
    </g>
  )
}

interface LineChartProps<TData extends LineChartDatum = LineChartDatum> {
  data: TData[]
  xAxisKey: keyof TData & string
  lineDataKeys: Array<keyof TData & string>
  isLoading?: boolean
  height?: number
  showBottomLabels?: boolean
  showYAxis?: boolean
  ariaLabel?: string
}

const LineChart = ({
  data,
  xAxisKey,
  lineDataKeys,
  isLoading = false,
  height = 180,
  showBottomLabels = true,
  showYAxis = false,
  ariaLabel = 'Line chart'
}: LineChartProps) => {
  // Calculate Y-axis range with clean integer values
  const maxValue = data.reduce((max, i) => {
    const v = Number((i as any)[lineDataKeys[0]])
    return Number.isFinite(v) ? Math.max(max, v) : max
  }, 0)
  const paddedMax = Math.max(Math.ceil(maxValue * 1.2), maxValue + 2)
  const yAxisDomain: [number, number] = [0, paddedMax]

  // Color mapping for multiple lines - blue theme for dark mode
  const getChartColor = () => LINE_CHART_COLORS

  // ----------- Rendering -----------
  if (isLoading) return <ChartLoading type={CHART_TYPE.LINE} />
  if (!data?.length) return <ChartEmptyState type={CHART_TYPE.LINE} />

  return (
    <div className="mt-4">
      <div className="relative w-full overflow-hidden rounded-xl">
        <div style={{ height }}>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data}>
              <CartesianGrid
                vertical={false}
                stroke="rgb(var(--border-color))"
                strokeDasharray="3 3"
              />
              <XAxis
                dataKey={xAxisKey}
                tick={showBottomLabels ? CustomXTick : undefined}
                axisLine={{ stroke: 'rgb(var(--text-muted))' }}
                tickLine={false}
                height={showBottomLabels ? 60 : 0}
                label={
                  showBottomLabels
                    ? {
                        value: 'Week',
                        position: 'insideBottom',
                        offset: -5,
                        style: {
                          textAnchor: 'middle',
                          fill: 'rgb(var(--text-muted))',
                          fontSize: 12
                        }
                      }
                    : undefined
                }
              />
              <YAxis
                tick={{ fill: 'rgb(var(--text-muted))', fontSize: 12 }}
                axisLine={{ stroke: 'rgb(var(--text-muted))' }}
                tickLine={false}
                domain={yAxisDomain}
                tickMargin={8}
                allowDecimals={false}
                tickCount={5}
                hide={!showYAxis}
                label={
                  showYAxis
                    ? {
                        value: 'Avg Views',
                        angle: -90,
                        position: 'insideLeft',
                        style: {
                          textAnchor: 'middle',
                          fill: 'rgb(var(--text-muted))',
                          fontSize: 12
                        }
                      }
                    : undefined
                }
                tickFormatter={(value) => {
                  const num = Math.round(Number(value))
                  if (isNaN(num)) return '0'
                  // Format large numbers (e.g., 2102543 -> 2.1M)
                  if (num >= 1000000) {
                    return `${(num / 1000000).toFixed(1)}M`
                  }
                  if (num >= 1000) {
                    return `${(num / 1000).toFixed(1)}K`
                  }
                  return num.toString()
                }}
              />
              <Tooltip content={(props) => <CustomTooltip {...props} />} />
              {lineDataKeys.map((key) => {
                const { stroke, dot } = getChartColor()
                return (
                  <Fragment key={key}>
                    <Line
                      aria-label={ariaLabel}
                      type="monotone"
                      dataKey={key}
                      stroke={stroke}
                      strokeWidth={3}
                      dot={LineChartDots(dot ?? '')}
                      activeDot={LineChartDots(dot ?? '')}
                    />
                  </Fragment>
                )
              })}
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {showBottomLabels && !showYAxis ? (
          <div className="grid grid-cols-8 gap-2 px-6 pb-2 text-xs text-gray-400">
            {data.slice(0, 8).map((d, i) => (
              <div key={i} className="text-center">
                {String((d as any)[xAxisKey] ?? '')}
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  )
}

export default LineChart

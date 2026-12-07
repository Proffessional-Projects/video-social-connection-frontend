import React, { useState } from 'react'
import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts'

import { CHART_TYPE, PIE_COLORS } from '@/module/common/constants/charts'

import { ChartEmptyState } from './ChartEmptyState'
import { ChartLoading } from './ChartLoading'
import PieLabel from './PieLabel'

interface PieChartsProps {
  data: Array<{
    name: string
    value: number
  }>
  isLoading?: boolean
  emptyMessage?: string
}

const PieCharts: React.FC<PieChartsProps> = ({
  data,
  isLoading = false,
  emptyMessage
}) => {
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  if (isLoading) {
    return <ChartLoading type={CHART_TYPE.PIE} />
  }

  if (!data?.length) {
    return <ChartEmptyState type={CHART_TYPE.PIE} message={emptyMessage} />
  }

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            outerRadius={100}
            dataKey="value"
            onMouseEnter={(_, index) => setActiveIndex(index)}
            onMouseLeave={() => setActiveIndex(null)}
            label={(props) => <PieLabel {...props} activeIndex={activeIndex} />}
          >
            {data.map((_, index) => (
              <Cell
                key={`cell-${index}`}
                fill={PIE_COLORS[index % PIE_COLORS.length]}
              />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}

export default PieCharts

import { ALIGNMENT } from '@/module/common/constants/common'

interface CustomizedLabelProps {
  cx?: number
  cy?: number
  midAngle?: number
  outerRadius?: number
  percent?: number
  index?: number
  name?: string
  activeIndex: number | null
}

const PieLabel = ({
  cx,
  cy,
  midAngle,
  outerRadius,
  percent,
  name,
  index,
  activeIndex
}: CustomizedLabelProps) => {
  // Only render label if this segment is being hovered
  if (index !== activeIndex) return null
  if (
    cx === undefined ||
    cy === undefined ||
    midAngle === undefined ||
    outerRadius === undefined
  )
    return null

  // Format percent as integer with % sign
  const formattedPercent = `${((percent ?? 0) * 100).toFixed(0)}%`

  // Calculate positions for the line and label
  const RADIAN = Math.PI / 180

  // Label position (end)
  const labelRadius = outerRadius + 9
  const labelX = cx + labelRadius * Math.cos(-midAngle * RADIAN)
  const labelY = cy + labelRadius * Math.sin(-midAngle * RADIAN)

  return (
    <g>
      <text
        x={labelX}
        y={labelY}
        textAnchor={labelX > cx ? ALIGNMENT.START : ALIGNMENT.END}
        alignmentBaseline="middle"
        className="font-oswald text-[9px] md:text-xs"
      >
        {name ?? ''}: {formattedPercent}
      </text>
    </g>
  )
}

export default PieLabel

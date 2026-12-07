import Typography from '../Typography'

interface TooltipPayloadItem {
  name: string
  value: number | string
}

interface CustomTooltipProps {
  active?: boolean
  payload?: TooltipPayloadItem[]
}

const CustomTooltip: React.FC<CustomTooltipProps> = ({ active, payload }) => {
  if (active && payload?.length) {
    if (payload.length === 1) {
      return (
        <div className="font-oswald rounded-lg bg-background px-4 py-2 text-[14px] shadow-lg">
          <Typography variant="extraSmall">
            {`${payload[0].name}: $${payload[0].value}`}
          </Typography>
        </div>
      )
    }
    return (
      <div className="font-oswald flex flex-col gap-1 rounded-lg bg-background px-4 py-2 text-[14px] shadow-lg">
        {payload.map((item, idx) => (
          <Typography key={idx} variant="extraSmall">
            {`${item.name}: $${item.value}`}
          </Typography>
        ))}
      </div>
    )
  }
  return null
}

export default CustomTooltip

import Typography from '@/components/core/Typography'

interface LegendProps {
  keys: string[]
  colors: string[]
  formatLegendLabel?: (key: string) => string
}

const Legend: React.FC<LegendProps> = ({ keys, colors, formatLegendLabel }) => (
  <div className="mx-10 flex flex-wrap gap-2">
    <div className="flex flex-wrap justify-center gap-4 py-2.5" role="legend">
      {keys.map((key, index) => (
        <div key={key} className="flex items-center gap-1.5 whitespace-nowrap">
          <div
            className="size-3 rounded-sm"
            style={{ backgroundColor: colors[index % colors.length] }}
          />
          <Typography variant="verySmall" className="font-bold">
            {formatLegendLabel?.(key) || key}
          </Typography>
        </div>
      ))}
    </div>
  </div>
)

export default Legend

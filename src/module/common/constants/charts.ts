export interface BarConfig {
  height: string
  width: string
}

export interface ChartLoadingProps {
  type?: CHART_TYPE
  className?: string
}

export const enum CHART_TYPE {
  BAR = 'bar',
  PIE = 'pie',
  LINE = 'line'
}

export enum DATE_RANGE {
  DAY = 'By Day',
  WEEK = 'By Week',
  MONTH = 'By Month'
}

export const LINE_STROKES = [
  'rgb(var(--blue-primary))',
  'rgb(var(--blue-dark))'
]
export const DOT_COLORS = ['rgb(var(--blue-dark))', 'rgb(var(--blue-primary))']
export const LINE_TICK_STYLE = { fill: 'rgb(var(--text-muted))', fontSize: 12 }
export const LINE_AXIS_LINE_STYLE = { display: 'none' }
export const DEFAULT_COLORS = [
  'rgb(var(--text-secondary))',
  'rgb(var(--text-muted))',
  'rgb(var(--border-color))',
  'rgb(var(--bg-card))'
]
export const PIE_COLORS = [
  'rgb(var(--bg-primary))',
  'rgb(var(--text-secondary))'
]

export enum TimeRange {
  Weekly = 'weekly',
  Monthly = 'monthly'
}

export const LINE_CHART_MARGIN = {
  top: 10,
  right: 10,
  left: -10,
  bottom: 10
}

export const LINE_CHART_COLORS = {
  stroke: 'rgb(var(--blue-primary))',
  dot: 'rgb(var(--blue-accent))'
}

export const TOOLTIP_LABEL_STYLE = {
  fontWeight: 500,
  fontSize: 10,
  color: 'hsl(var(--background))'
}

export const TOOLTIP_CONTENT_STYLE = {
  background: 'var(--chart-line-color3)',
  borderRadius: '0.5rem',
  fontSize: 10,
  color: 'hsl(var(--background))',
  padding: 8
}

export const LineChartDots = (color: string) => ({
  r: 4,
  stroke: color,
  strokeWidth: 2,
  fill: color
})

export const BAR_CONFIGS: BarConfig[] = [
  { height: '20', width: '16' },
  { height: '40', width: '24' },
  { height: '60', width: '32' },
  { height: '80', width: '20' },
  { height: '30', width: '28' },
  { height: '50', width: '20' },
  { height: '70', width: '24' },
  { height: '90', width: '16' },
  { height: '25', width: '32' },
  { height: '45', width: '20' },
  { height: '65', width: '28' },
  { height: '85', width: '24' }
]

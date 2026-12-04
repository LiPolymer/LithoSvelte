export type ChartCurve = 'linear' | 'smooth'

export type ChartOrientation = 'vertical' | 'horizontal'

export type ChartTone =
  | 'chart-1'
  | 'chart-2'
  | 'chart-3'
  | 'chart-4'
  | 'chart-5'
  | 'chart-6'
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'error'

export type ChartSeries = {
  id: string
  label: string
  data: readonly (number | null)[]
  color?: string
  dashed?: boolean
  area?: boolean
}

export type DonutSlice = {
  id?: string
  label: string
  value: number
  color?: string
}

export type ChartPoint = {
  x: number
  y: number
}

export type NiceScale = {
  min: number
  max: number
  step: number
  ticks: number[]
}

const CHART_COLOR_TOKENS = [
  'var(--color-lds-chart-1)',
  'var(--color-lds-chart-2)',
  'var(--color-lds-chart-3)',
  'var(--color-lds-chart-4)',
  'var(--color-lds-chart-5)',
  'var(--color-lds-chart-6)',
] as const

const TONE_COLOR_MAP: Record<ChartTone, string> = {
  'chart-1': 'var(--color-lds-chart-1)',
  'chart-2': 'var(--color-lds-chart-2)',
  'chart-3': 'var(--color-lds-chart-3)',
  'chart-4': 'var(--color-lds-chart-4)',
  'chart-5': 'var(--color-lds-chart-5)',
  'chart-6': 'var(--color-lds-chart-6)',
  primary: 'var(--md-sys-color-primary)',
  secondary: 'var(--md-sys-color-secondary)',
  tertiary: 'var(--md-sys-color-tertiary)',
  error: 'var(--md-sys-color-error)',
}

export function resolveChartColor(index: number, customColor?: string): string {
  if (customColor) return customColor
  return CHART_COLOR_TOKENS[
    ((index % CHART_COLOR_TOKENS.length) + CHART_COLOR_TOKENS.length) %
      CHART_COLOR_TOKENS.length
  ]
}

export function resolveChartTone(tone: ChartTone, customColor?: string): string {
  if (customColor) return customColor
  return TONE_COLOR_MAP[tone]
}

function niceStep(roughStep: number): number {
  if (!Number.isFinite(roughStep) || roughStep <= 0) return 1

  const exponent = Math.floor(Math.log10(roughStep))
  const fraction = roughStep / 10 ** exponent

  let niceFraction: number
  if (fraction <= 1) niceFraction = 1
  else if (fraction <= 2) niceFraction = 2
  else if (fraction <= 2.5) niceFraction = 2.5
  else if (fraction <= 5) niceFraction = 5
  else niceFraction = 10

  return niceFraction * 10 ** exponent
}

export function computeNiceScale(
  rawMin: number,
  rawMax: number,
  tickCount = 4,
  includeZero = true,
): NiceScale {
  const safeCount = Math.max(2, Math.floor(tickCount))
  let minVal = Number.isFinite(rawMin) ? rawMin : 0
  let maxVal = Number.isFinite(rawMax) ? rawMax : 1

  if (includeZero) {
    if (minVal > 0) minVal = 0
    if (maxVal < 0) maxVal = 0
  }

  if (minVal === maxVal) {
    if (minVal === 0) {
      maxVal = safeCount
    } else {
      const pad = Math.abs(minVal) * 0.2 || 1
      minVal -= pad
      maxVal += pad
    }
  }

  const step = niceStep((maxVal - minVal) / safeCount)
  const niceMin = Math.floor(minVal / step) * step
  const niceMax = Math.ceil(maxVal / step) * step

  const ticks: number[] = []
  const count = Math.round((niceMax - niceMin) / step)
  for (let i = 0; i <= count; i += 1) {
    const value = niceMin + i * step
    // Avoid floating point noise like 0.30000000000000004
    ticks.push(Math.abs(value) < step * 1e-9 ? 0 : Number(value.toPrecision(10)))
  }

  return {
    min: ticks[0] ?? niceMin,
    max: ticks[ticks.length - 1] ?? niceMax,
    step,
    ticks,
  }
}

/**
 * Monotone cubic interpolation (Fritsch-Carlson) so smooth curves never
 * overshoot data points.
 */
export function buildLinePath(
  points: readonly ChartPoint[],
  curve: ChartCurve = 'linear',
): string {
  if (points.length === 0) return ''
  if (points.length === 1) {
    return `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`
  }

  if (curve === 'linear' || points.length === 2) {
    return points
      .map(
        (point, index) =>
          `${index === 0 ? 'M' : 'L'} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`,
      )
      .join(' ')
  }

  const n = points.length
  const dx: number[] = []
  const slopes: number[] = []

  for (let i = 0; i < n - 1; i += 1) {
    const deltaX = points[i + 1].x - points[i].x
    dx.push(deltaX)
    slopes.push(deltaX === 0 ? 0 : (points[i + 1].y - points[i].y) / deltaX)
  }

  const tangents: number[] = new Array(n).fill(0)
  tangents[0] = slopes[0]
  tangents[n - 1] = slopes[n - 2]

  for (let i = 1; i < n - 1; i += 1) {
    if (slopes[i - 1] * slopes[i] <= 0) {
      tangents[i] = 0
    } else {
      const w1 = 2 * dx[i] + dx[i - 1]
      const w2 = dx[i] + 2 * dx[i - 1]
      tangents[i] = (w1 + w2) / (w1 / slopes[i - 1] + w2 / slopes[i])
    }
  }

  let path = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`
  for (let i = 0; i < n - 1; i += 1) {
    const p0 = points[i]
    const p1 = points[i + 1]
    const h = dx[i] / 3
    const cp1x = p0.x + h
    const cp1y = p0.y + tangents[i] * h
    const cp2x = p1.x - h
    const cp2y = p1.y - tangents[i + 1] * h
    path += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`
  }

  return path
}

export function buildAreaPath(
  points: readonly ChartPoint[],
  baselineY: number,
  curve: ChartCurve = 'linear',
): string {
  if (points.length < 2) return ''
  const line = buildLinePath(points, curve)
  const first = points[0]
  const last = points[points.length - 1]
  return `${line} L ${last.x.toFixed(2)} ${baselineY.toFixed(2)} L ${first.x.toFixed(2)} ${baselineY.toFixed(2)} Z`
}

export function splitContiguousPoints(
  points: readonly (ChartPoint | null)[],
): ChartPoint[][] {
  const segments: ChartPoint[][] = []
  let current: ChartPoint[] = []

  for (const point of points) {
    if (point) {
      current.push(point)
    } else if (current.length > 0) {
      segments.push(current)
      current = []
    }
  }

  if (current.length > 0) segments.push(current)
  return segments
}

export function formatChartNumber(value: number): string {
  if (!Number.isFinite(value)) return '0'
  const abs = Math.abs(value)
  if (abs >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(abs >= 10_000_000 ? 0 : 1)}M`
  }
  if (abs >= 10_000) {
    return `${(value / 1_000).toFixed(abs >= 100_000 ? 0 : 1)}k`
  }
  if (Number.isInteger(value)) return String(value)
  return Number(value.toFixed(2)).toString()
}

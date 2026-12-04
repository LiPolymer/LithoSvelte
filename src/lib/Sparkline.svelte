<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements'
  import {
    buildAreaPath,
    buildLinePath,
    resolveChartTone,
    type ChartCurve,
    type ChartPoint,
    type ChartTone,
  } from './chartUtils'

  export type SparklineProps = Omit<
    HTMLAttributes<HTMLSpanElement>,
    'children' | 'class'
  > & {
    data: readonly number[]
    height?: number
    curve?: ChartCurve
    filled?: boolean
    showEndDot?: boolean
    tone?: ChartTone
    color?: string
    min?: number
    max?: number
    strokeWidth?: number
    label?: string
    class?: string
  }

  let {
    data,
    height = 32,
    curve = 'smooth',
    filled = true,
    showEndDot = false,
    tone = 'chart-1',
    color,
    min,
    max,
    strokeWidth = 1.65,
    label,
    class: className = '',
    role,
    'aria-label': ariaLabel,
    'aria-hidden': ariaHidden,
    ...attributes
  }: SparklineProps = $props()

  const componentId = $props.id()
  let gradientId = $derived(`${componentId}-spark-grad`)
  let hostElement = $state<HTMLSpanElement>()
  let measuredWidth = $state(140)

  let resolvedColor = $derived(resolveChartTone(tone, color))
  let resolvedLabel = $derived(label ?? ariaLabel)
  let isDecorative = $derived(!resolvedLabel)

  let padding = $derived(Math.max(3, Math.ceil(strokeWidth) + (showEndDot ? 2 : 1)))
  let svgWidth = $derived(Math.max(40, measuredWidth))
  let svgHeight = $derived(Math.max(16, height))

  let points = $derived.by<ChartPoint[]>(() => {
    if (data.length === 0) return []

    const finiteValues = data.filter((v) => Number.isFinite(v))
    if (finiteValues.length === 0) return []

    const rawMin = min ?? Math.min(...finiteValues)
    const rawMax = max ?? Math.max(...finiteValues)
    const span = rawMax - rawMin
    const plotW = Math.max(1, svgWidth - padding * 2)
    const plotH = Math.max(1, svgHeight - padding * 2)

    return data.map((value, index) => {
      const safeVal = Number.isFinite(value) ? value : rawMin
      const x =
        data.length === 1
          ? padding + plotW / 2
          : padding + (index / (data.length - 1)) * plotW
      const ratio = span === 0 ? 0.5 : (safeVal - rawMin) / span
      const y = padding + (1 - Math.min(1, Math.max(0, ratio))) * plotH
      return { x, y }
    })
  })

  let linePath = $derived(buildLinePath(points, curve))
  let areaPath = $derived(
    filled && points.length >= 2
      ? buildAreaPath(points, svgHeight - padding / 2, curve)
      : '',
  )
  let lastPoint = $derived(points.at(-1))

  $effect(() => {
    const el = hostElement
    if (!el) return

    const update = () => {
      const width = el.clientWidth
      if (width > 0) measuredWidth = width
    }

    update()

    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  })
</script>

<span
  {...attributes}
  bind:this={hostElement}
  class={`lds-sparkline ${className}`}
  style={`--lds-sparkline-color: ${resolvedColor}; height: ${svgHeight}px;`}
  role={role ?? (isDecorative ? undefined : 'img')}
  aria-label={resolvedLabel}
  aria-hidden={ariaHidden ?? (isDecorative ? 'true' : undefined)}
>
  <svg
    class="lds-sparkline__svg"
    viewBox={`0 0 ${svgWidth} ${svgHeight}`}
    width={svgWidth}
    height={svgHeight}
    aria-hidden="true"
  >
    {#if filled && areaPath}
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--lds-sparkline-color)" stop-opacity="0.22" />
          <stop offset="100%" stop-color="var(--lds-sparkline-color)" stop-opacity="0" />
        </linearGradient>
      </defs>
      <path class="lds-sparkline__area" d={areaPath} fill={`url(#${gradientId})`} />
    {/if}

    {#if linePath}
      <path
        class="lds-sparkline__line"
        d={linePath}
        fill="none"
        stroke="var(--lds-sparkline-color)"
        stroke-width={strokeWidth}
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    {/if}

    {#if showEndDot && lastPoint}
      <circle
        class="lds-sparkline__dot"
        cx={lastPoint.x}
        cy={lastPoint.y}
        r={strokeWidth + 1.1}
        fill="var(--lds-sparkline-color)"
      />
    {/if}
  </svg>
</span>

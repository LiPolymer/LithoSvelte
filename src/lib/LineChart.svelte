<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements'
  import {
    buildAreaPath,
    buildLinePath,
    computeNiceScale,
    formatChartNumber,
    resolveChartColor,
    splitContiguousPoints,
    type ChartCurve,
    type ChartPoint,
    type ChartSeries,
  } from './chartUtils'

  export type LineChartProps = Omit<
    HTMLAttributes<HTMLDivElement>,
    'children' | 'class'
  > & {
    categories: readonly string[]
    series: readonly ChartSeries[]
    height?: number
    curve?: ChartCurve
    showGrid?: boolean
    showLegend?: boolean
    showTooltip?: boolean
    showDots?: boolean
    includeZero?: boolean
    yTicks?: number
    valueFormatter?: (value: number) => string
    label?: string
    class?: string
  }

  let {
    categories,
    series,
    height = 220,
    curve = 'linear',
    showGrid = true,
    showLegend = true,
    showTooltip = true,
    showDots = false,
    includeZero = true,
    yTicks = 4,
    valueFormatter = formatChartNumber,
    label = 'Line chart',
    class: className = '',
    ...attributes
  }: LineChartProps = $props()

  const componentId = $props.id()
  let plotElement = $state<HTMLDivElement>()
  let measuredWidth = $state(480)
  let activeIndex = $state<number | null>(null)
  let hiddenSeries = $state<Record<string, boolean>>({})

  let resolvedSeries = $derived(
    series.map((item, index) => ({
      ...item,
      color: resolveChartColor(index, item.color),
      visible: !hiddenSeries[item.id],
    })),
  )

  let visibleSeries = $derived(resolvedSeries.filter((item) => item.visible))

  let yScale = $derived.by(() => {
    const values: number[] = []
    for (const s of visibleSeries) {
      for (const value of s.data) {
        if (value !== null && Number.isFinite(value)) values.push(value)
      }
    }
    if (values.length === 0) return computeNiceScale(0, 10, yTicks, true)
    return computeNiceScale(
      Math.min(...values),
      Math.max(...values),
      yTicks,
      includeZero,
    )
  })

  let formattedYTicks = $derived(
    yScale.ticks.map((value) => ({
      value,
      label: valueFormatter(value),
    })),
  )

  let svgWidth = $derived(Math.max(220, measuredWidth))
  let svgHeight = $derived(Math.max(120, height))

  let padLeft = $derived.by(() => {
    const maxLen = Math.max(
      2,
      ...formattedYTicks.map((tick) => tick.label.length),
    )
    return Math.min(72, Math.max(32, maxLen * 7.2 + 12))
  })
  const padRight = 14
  const padTop = 12
  const padBottom = 26

  let plotWidth = $derived(Math.max(40, svgWidth - padLeft - padRight))
  let plotHeight = $derived(Math.max(40, svgHeight - padTop - padBottom))

  function xForIndex(index: number): number {
    if (categories.length <= 1) return padLeft + plotWidth / 2
    return padLeft + (index / (categories.length - 1)) * plotWidth
  }

  function yForValue(value: number): number {
    const span = yScale.max - yScale.min || 1
    const ratio = (value - yScale.min) / span
    return padTop + (1 - ratio) * plotHeight
  }

  let baselineY = $derived(
    yForValue(Math.min(Math.max(0, yScale.min), yScale.max)),
  )

  let xAxisLabels = $derived.by(() => {
    const count = categories.length
    if (count === 0) return []
    const maxLabels = Math.max(2, Math.floor(plotWidth / 64))
    const step = Math.max(1, Math.ceil(count / maxLabels))
    const items: { index: number; label: string; x: number }[] = []

    for (let i = 0; i < count; i += step) {
      items.push({ index: i, label: categories[i], x: xForIndex(i) })
    }
    if (items.at(-1)?.index !== count - 1) {
      const last = items.at(-1)
      const lastX = xForIndex(count - 1)
      if (!last || lastX - last.x >= 40) {
        items.push({ index: count - 1, label: categories[count - 1], x: lastX })
      }
    }
    return items
  })

  let seriesPaths = $derived(
    visibleSeries.map((s) => {
      const mapped: (ChartPoint | null)[] = categories.map((_, index) => {
        const raw = s.data[index]
        if (raw === null || raw === undefined || !Number.isFinite(raw)) {
          return null
        }
        return { x: xForIndex(index), y: yForValue(raw) }
      })

      const segments = splitContiguousPoints(mapped)
      return {
        ...s,
        points: mapped,
        linePaths: segments.map((seg) => buildLinePath(seg, curve)),
        areaPaths: s.area
          ? segments
              .filter((seg) => seg.length >= 2)
              .map((seg) => buildAreaPath(seg, baselineY, curve))
          : [],
      }
    }),
  )

  let activeX = $derived(
    activeIndex !== null && activeIndex >= 0 && activeIndex < categories.length
      ? xForIndex(activeIndex)
      : null,
  )

  let activeEntries = $derived.by(() => {
    if (activeIndex === null) return []
    return visibleSeries.map((s) => {
      const val = s.data[activeIndex!]
      return {
        id: s.id,
        label: s.label,
        color: s.color,
        value: val !== null && val !== undefined && Number.isFinite(val) ? val : null,
      }
    })
  })

  let tooltipFlipLeft = $derived(
    activeX !== null && activeX > padLeft + plotWidth * 0.58,
  )

  let liveAnnouncement = $derived.by(() => {
    if (activeIndex === null || !categories[activeIndex]) return ''
    const parts = activeEntries
      .filter((entry) => entry.value !== null)
      .map((entry) => `${entry.label} ${valueFormatter(entry.value!)}`)
    return `${categories[activeIndex]}: ${parts.join(', ')}`
  })

  function toggleSeries(id: string) {
    hiddenSeries = {
      ...hiddenSeries,
      [id]: !hiddenSeries[id],
    }
  }

  function updateActiveFromPointer(event: PointerEvent) {
    if (!plotElement || categories.length === 0) return
    const rect = plotElement.getBoundingClientRect()
    const relX = event.clientX - rect.left
    if (relX < padLeft - 12 || relX > svgWidth - padRight + 12) {
      activeIndex = null
      return
    }
    const ratio = Math.min(1, Math.max(0, (relX - padLeft) / plotWidth))
    activeIndex =
      categories.length === 1
        ? 0
        : Math.round(ratio * (categories.length - 1))
  }

  function handleKeydown(event: KeyboardEvent) {
    if (categories.length === 0) return

    if (event.key === 'Escape') {
      if (activeIndex !== null) {
        event.preventDefault()
        activeIndex = null
      }
      return
    }

    if (event.key === 'ArrowRight') {
      event.preventDefault()
      activeIndex =
        activeIndex === null
          ? 0
          : Math.min(categories.length - 1, activeIndex + 1)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      activeIndex =
        activeIndex === null
          ? categories.length - 1
          : Math.max(0, activeIndex - 1)
    } else if (event.key === 'Home') {
      event.preventDefault()
      activeIndex = 0
    } else if (event.key === 'End') {
      event.preventDefault()
      activeIndex = categories.length - 1
    }
  }

  $effect(() => {
    const el = plotElement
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

<div
  {...attributes}
  class={`lds-chart lds-line-chart ${className}`}
  role="figure"
  aria-label={label}
>
  <div
    bind:this={plotElement}
    class="lds-chart__plot"
    role="slider"
    aria-roledescription="interactive chart"
    aria-orientation="horizontal"
    aria-valuemin={0}
    aria-valuemax={Math.max(0, categories.length - 1)}
    aria-valuenow={activeIndex ?? 0}
    aria-valuetext={liveAnnouncement || label}
    tabindex="0"
    aria-label={label}
    onpointermove={updateActiveFromPointer}
    onpointerleave={() => (activeIndex = null)}
    onkeydown={handleKeydown}
    onblur={() => (activeIndex = null)}
  >
    <svg
      class="lds-chart__svg"
      viewBox={`0 0 ${svgWidth} ${svgHeight}`}
      width={svgWidth}
      height={svgHeight}
      aria-hidden="true"
    >
      <defs>
        {#each seriesPaths as s (s.id)}
          {#if s.area}
            <linearGradient
              id={`${componentId}-area-${s.id}`}
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop offset="0%" stop-color={s.color} stop-opacity="0.22" />
              <stop offset="100%" stop-color={s.color} stop-opacity="0" />
            </linearGradient>
          {/if}
        {/each}
      </defs>

      <!-- Grid and Y axis -->
      {#each formattedYTicks as tick (tick.value)}
        {@const y = yForValue(tick.value)}
        {#if showGrid}
          <line
            class="lds-chart__grid-line"
            x1={padLeft}
            y1={y}
            x2={svgWidth - padRight}
            y2={y}
          />
        {/if}
        <text
          class="lds-chart__axis-label"
          x={padLeft - 8}
          y={y + 3.5}
          text-anchor="end"
        >
          {tick.label}
        </text>
      {/each}

      <!-- X axis labels -->
      {#each xAxisLabels as item (item.index)}
        <text
          class="lds-chart__axis-label"
          x={item.x}
          y={svgHeight - 6}
          text-anchor={item.index === 0
            ? 'start'
            : item.index === categories.length - 1
              ? 'end'
              : 'middle'}
        >
          {item.label}
        </text>
      {/each}

      <!-- Areas -->
      {#each seriesPaths as s (s.id)}
        {#each s.areaPaths as path, pathIdx (pathIdx)}
          <path
            class="lds-line-chart__area"
            d={path}
            fill={`url(#${componentId}-area-${s.id})`}
          />
        {/each}
      {/each}

      <!-- Lines & static dots -->
      {#each seriesPaths as s (s.id)}
        {#each s.linePaths as path, pathIdx (pathIdx)}
          <path
            class="lds-line-chart__path"
            d={path}
            fill="none"
            stroke={s.color}
            stroke-dasharray={s.dashed ? '4.5 3.5' : undefined}
          />
        {/each}

        {#if showDots}
          {#each s.points as pt, ptIdx (ptIdx)}
            {#if pt}
              <circle
                class="lds-line-chart__dot"
                cx={pt.x}
                cy={pt.y}
                r="2.6"
                fill={s.color}
              />
            {/if}
          {/each}
        {/if}
      {/each}

      <!-- Crosshair & active dots -->
      {#if activeX !== null && activeIndex !== null}
        <line
          class="lds-chart__crosshair"
          x1={activeX}
          y1={padTop}
          x2={activeX}
          y2={padTop + plotHeight}
        />

        {#each seriesPaths as s (s.id)}
          {@const activePt = s.points[activeIndex]}
          {#if activePt}
            <circle
              class="lds-line-chart__active-dot"
              cx={activePt.x}
              cy={activePt.y}
              r="3.8"
              fill={s.color}
            />
          {/if}
        {/each}
      {/if}
    </svg>

    {#if showTooltip && activeIndex !== null && activeX !== null && activeEntries.length > 0}
      <div
        class="lds-chart__tooltip"
        style={`left: ${activeX}px; top: ${padTop + 4}px;`}
        data-side={tooltipFlipLeft ? 'left' : 'right'}
        aria-hidden="true"
      >
        <div class="lds-chart__tooltip-title">{categories[activeIndex]}</div>
        <div class="lds-chart__tooltip-rows">
          {#each activeEntries as entry (entry.id)}
            <div class="lds-chart__tooltip-row">
              <span
                class="lds-chart__swatch"
                style={`background: ${entry.color};`}
              ></span>
              <span class="lds-chart__tooltip-label">{entry.label}</span>
              <span class="lds-chart__tooltip-value">
                {entry.value === null ? '—' : valueFormatter(entry.value)}
              </span>
            </div>
          {/each}
        </div>
      </div>
    {/if}

    <span class="lds-visually-hidden" aria-live="polite">{liveAnnouncement}</span>
  </div>

  {#if showLegend && resolvedSeries.length > 0}
    <div class="lds-chart__legend" role="group" aria-label="图例开关">
      {#each resolvedSeries as item (item.id)}
        <button
          type="button"
          class="lds-chart__legend-btn"
          aria-pressed={item.visible}
          data-hidden={!item.visible}
          onclick={() => toggleSeries(item.id)}
        >
          <span
            class={`lds-chart__swatch ${item.dashed ? 'lds-chart__swatch--dashed' : ''}`}
            style={`background: ${item.color};`}
            aria-hidden="true"
          ></span>
          <span>{item.label}</span>
        </button>
      {/each}
    </div>
  {/if}
</div>

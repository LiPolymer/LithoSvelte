<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements'
  import {
    computeNiceScale,
    formatChartNumber,
    resolveChartColor,
    type ChartOrientation,
    type ChartSeries,
  } from './chartUtils'

  export type BarChartProps = Omit<
    HTMLAttributes<HTMLDivElement>,
    'children' | 'class'
  > & {
    categories: readonly string[]
    series: readonly ChartSeries[]
    height?: number
    stacked?: boolean
    orientation?: ChartOrientation
    showGrid?: boolean
    showLegend?: boolean
    showTooltip?: boolean
    ticks?: number
    valueFormatter?: (value: number) => string
    label?: string
    class?: string
  }

  let {
    categories,
    series,
    height = 220,
    stacked = false,
    orientation = 'vertical',
    showGrid = true,
    showLegend = true,
    showTooltip = true,
    ticks = 4,
    valueFormatter = formatChartNumber,
    label = 'Bar chart',
    class: className = '',
    ...attributes
  }: BarChartProps = $props()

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

  let valueScale = $derived.by(() => {
    if (visibleSeries.length === 0 || categories.length === 0) {
      return computeNiceScale(0, 10, ticks, true)
    }

    let minV = 0
    let maxV = 0

    if (stacked) {
      for (let i = 0; i < categories.length; i += 1) {
        let posSum = 0
        let negSum = 0
        for (const s of visibleSeries) {
          const val = s.data[i]
          if (val === null || val === undefined || !Number.isFinite(val)) continue
          if (val >= 0) posSum += val
          else negSum += val
        }
        if (posSum > maxV) maxV = posSum
        if (negSum < minV) minV = negSum
      }
    } else {
      for (const s of visibleSeries) {
        for (const val of s.data) {
          if (val === null || val === undefined || !Number.isFinite(val)) continue
          if (val > maxV) maxV = val
          if (val < minV) minV = val
        }
      }
    }

    return computeNiceScale(minV, maxV, ticks, true)
  })

  let formattedTicks = $derived(
    valueScale.ticks.map((value) => ({
      value,
      label: valueFormatter(value),
    })),
  )

  let svgWidth = $derived(Math.max(220, measuredWidth))
  let svgHeight = $derived(Math.max(120, height))

  let padLeft = $derived.by(() => {
    if (orientation === 'horizontal') {
      const maxCatLen = Math.max(
        3,
        ...categories.map((cat) => Math.min(cat.length, 10)),
      )
      return Math.min(112, Math.max(48, maxCatLen * 10 + 14))
    }
    const maxLen = Math.max(
      2,
      ...formattedTicks.map((tick) => tick.label.length),
    )
    return Math.min(72, Math.max(32, maxLen * 7.2 + 12))
  })
  const padRight = 16
  const padTop = 12
  const padBottom = 26

  let plotWidth = $derived(Math.max(40, svgWidth - padLeft - padRight))
  let plotHeight = $derived(Math.max(40, svgHeight - padTop - padBottom))

  function posForValue(value: number): number {
    const span = valueScale.max - valueScale.min || 1
    const ratio = (value - valueScale.min) / span
    if (orientation === 'horizontal') {
      return padLeft + ratio * plotWidth
    }
    return padTop + (1 - ratio) * plotHeight
  }

  let zeroPos = $derived(posForValue(0))

  type BarRect = {
    key: string
    x: number
    y: number
    width: number
    height: number
    color: string
  }

  let categoryGroups = $derived.by(() => {
    const count = categories.length
    if (count === 0) return []

    const seriesCount = Math.max(1, visibleSeries.length)
    const bandSize =
      orientation === 'horizontal' ? plotHeight / count : plotWidth / count
    const groupRatio = stacked ? 0.56 : 0.68
    const groupSize = Math.max(6, Math.min(bandSize * groupRatio, stacked ? 34 : 56))
    const barGap = stacked ? 1.5 : 3
    const singleBarSize = stacked
      ? groupSize
      : Math.max(
          3,
          (groupSize - barGap * (seriesCount - 1)) / seriesCount,
        )

    return categories.map((cat, catIndex) => {
      const bandStart =
        (orientation === 'horizontal' ? padTop : padLeft) + catIndex * bandSize
      const groupStart = bandStart + (bandSize - groupSize) / 2
      const center = bandStart + bandSize / 2
      const rects: BarRect[] = []

      if (stacked) {
        let posAcc = 0
        let negAcc = 0

        visibleSeries.forEach((s, sIndex) => {
          const raw = s.data[catIndex]
          if (raw === null || raw === undefined || !Number.isFinite(raw) || raw === 0) {
            return
          }

          const startVal = raw >= 0 ? posAcc : negAcc
          const endVal = startVal + raw
          if (raw >= 0) posAcc = endVal
          else negAcc = endVal

          const pStart = posForValue(startVal)
          const pEnd = posForValue(endVal)

          if (orientation === 'horizontal') {
            const x = Math.min(pStart, pEnd) + (startVal !== 0 ? barGap / 2 : 0)
            const w = Math.max(1.5, Math.abs(pEnd - pStart) - (startVal !== 0 ? barGap / 2 : 0))
            rects.push({
              key: `${catIndex}-${s.id}-${sIndex}`,
              x,
              y: groupStart,
              width: w,
              height: singleBarSize,
              color: s.color,
            })
          } else {
            const y = Math.min(pStart, pEnd)
            const h = Math.max(1.5, Math.abs(pEnd - pStart) - (startVal !== 0 ? barGap : 0))
            rects.push({
              key: `${catIndex}-${s.id}-${sIndex}`,
              x: groupStart,
              y,
              width: singleBarSize,
              height: h,
              color: s.color,
            })
          }
        })
      } else {
        visibleSeries.forEach((s, sIndex) => {
          const raw = s.data[catIndex]
          if (raw === null || raw === undefined || !Number.isFinite(raw) || raw === 0) {
            return
          }

          const pVal = posForValue(raw)
          const offset = groupStart + sIndex * (singleBarSize + barGap)

          if (orientation === 'horizontal') {
            const x = Math.min(zeroPos, pVal)
            const w = Math.max(1.5, Math.abs(pVal - zeroPos))
            rects.push({
              key: `${catIndex}-${s.id}-${sIndex}`,
              x,
              y: offset,
              width: w,
              height: singleBarSize,
              color: s.color,
            })
          } else {
            const y = Math.min(zeroPos, pVal)
            const h = Math.max(1.5, Math.abs(pVal - zeroPos))
            rects.push({
              key: `${catIndex}-${s.id}-${sIndex}`,
              x: offset,
              y,
              width: singleBarSize,
              height: h,
              color: s.color,
            })
          }
        })
      }

      return {
        index: catIndex,
        label: cat,
        bandStart,
        bandSize,
        center,
        rects,
      }
    })
  })

  let activeGroup = $derived(
    activeIndex !== null ? categoryGroups[activeIndex] ?? null : null,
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

  let activeTotal = $derived(
    stacked
      ? activeEntries.reduce((sum, entry) => sum + (entry.value ?? 0), 0)
      : null,
  )

  let tooltipLeft = $derived.by(() => {
    if (!activeGroup) return padLeft
    if (orientation === 'horizontal') {
      return padLeft + plotWidth * 0.55
    }
    return activeGroup.center
  })

  let tooltipTop = $derived.by(() => {
    if (!activeGroup) return padTop
    if (orientation === 'horizontal') {
      return Math.min(svgHeight - 72, Math.max(padTop, activeGroup.center - 18))
    }
    return padTop + 4
  })

  let tooltipFlipLeft = $derived(
    orientation === 'vertical' &&
      activeGroup !== null &&
      activeGroup.center > padLeft + plotWidth * 0.58,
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

    if (orientation === 'horizontal') {
      const relY = event.clientY - rect.top
      if (relY < padTop || relY > padTop + plotHeight) {
        activeIndex = null
        return
      }
      const idx = Math.floor(((relY - padTop) / plotHeight) * categories.length)
      activeIndex = Math.min(categories.length - 1, Math.max(0, idx))
    } else {
      const relX = event.clientX - rect.left
      if (relX < padLeft || relX > padLeft + plotWidth) {
        activeIndex = null
        return
      }
      const idx = Math.floor(((relX - padLeft) / plotWidth) * categories.length)
      activeIndex = Math.min(categories.length - 1, Math.max(0, idx))
    }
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

    const nextKey = orientation === 'horizontal' ? 'ArrowDown' : 'ArrowRight'
    const prevKey = orientation === 'horizontal' ? 'ArrowUp' : 'ArrowLeft'

    if (event.key === nextKey) {
      event.preventDefault()
      activeIndex =
        activeIndex === null
          ? 0
          : Math.min(categories.length - 1, activeIndex + 1)
    } else if (event.key === prevKey) {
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
  class={`lds-chart lds-bar-chart lds-bar-chart--${orientation} ${className}`}
  role="figure"
  aria-label={label}
>
  <div
    bind:this={plotElement}
    class="lds-chart__plot"
    role="slider"
    aria-roledescription="interactive chart"
    aria-orientation={orientation === 'horizontal' ? 'vertical' : 'horizontal'}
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
      <!-- Grid & Value axis -->
      {#each formattedTicks as tick (tick.value)}
        {@const pos = posForValue(tick.value)}
        {#if orientation === 'horizontal'}
          {#if showGrid}
            <line
              class="lds-chart__grid-line"
              x1={pos}
              y1={padTop}
              x2={pos}
              y2={padTop + plotHeight}
            />
          {/if}
          <text
            class="lds-chart__axis-label"
            x={pos}
            y={svgHeight - 6}
            text-anchor="middle"
          >
            {tick.label}
          </text>
        {:else}
          {#if showGrid}
            <line
              class="lds-chart__grid-line"
              x1={padLeft}
              y1={pos}
              x2={svgWidth - padRight}
              y2={pos}
            />
          {/if}
          <text
            class="lds-chart__axis-label"
            x={padLeft - 8}
            y={pos + 3.5}
            text-anchor="end"
          >
            {tick.label}
          </text>
        {/if}
      {/each}

      <!-- Hover band highlight -->
      {#if activeGroup}
        {#if orientation === 'horizontal'}
          <rect
            class="lds-bar-chart__band"
            x={padLeft}
            y={activeGroup.bandStart + 2}
            width={plotWidth}
            height={Math.max(0, activeGroup.bandSize - 4)}
            rx="3"
          />
        {:else}
          <rect
            class="lds-bar-chart__band"
            x={activeGroup.bandStart + 2}
            y={padTop}
            width={Math.max(0, activeGroup.bandSize - 4)}
            height={plotHeight}
            rx="3"
          />
        {/if}
      {/if}

      <!-- Bars & Category labels -->
      {#each categoryGroups as group (group.index)}
        {@const isDimmed = activeIndex !== null && activeIndex !== group.index}
        <g class="lds-bar-chart__group" data-dimmed={isDimmed}>
          {#each group.rects as rect (rect.key)}
            <rect
              class="lds-bar-chart__rect"
              x={rect.x}
              y={rect.y}
              width={rect.width}
              height={rect.height}
              rx="2.5"
              fill={rect.color}
            />
          {/each}
        </g>

        {#if orientation === 'horizontal'}
          <text
            class="lds-chart__axis-label"
            x={padLeft - 8}
            y={group.center + 3.5}
            text-anchor="end"
          >
            {group.label}
          </text>
        {:else}
          <text
            class="lds-chart__axis-label"
            x={group.center}
            y={svgHeight - 6}
            text-anchor="middle"
          >
            {group.label}
          </text>
        {/if}
      {/each}
    </svg>

    {#if showTooltip && activeIndex !== null && activeGroup && activeEntries.length > 0}
      <div
        class="lds-chart__tooltip"
        style={`left: ${tooltipLeft}px; top: ${tooltipTop}px;`}
        data-side={tooltipFlipLeft ? 'left' : 'right'}
        aria-hidden="true"
      >
        <div class="lds-chart__tooltip-title">{activeGroup.label}</div>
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
          {#if stacked && visibleSeries.length > 1 && activeTotal !== null}
            <div class="lds-chart__tooltip-row lds-chart__tooltip-row--total">
              <span class="lds-chart__tooltip-label">合计</span>
              <span class="lds-chart__tooltip-value">
                {valueFormatter(activeTotal)}
              </span>
            </div>
          {/if}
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
            class="lds-chart__swatch"
            style={`background: ${item.color};`}
            aria-hidden="true"
          ></span>
          <span>{item.label}</span>
        </button>
      {/each}
    </div>
  {/if}
</div>

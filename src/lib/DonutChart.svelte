<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements'
  import {
    formatChartNumber,
    resolveChartColor,
    type DonutSlice,
  } from './chartUtils'

  export type DonutChartProps = Omit<
    HTMLAttributes<HTMLDivElement>,
    'children' | 'class'
  > & {
    data: readonly DonutSlice[]
    size?: number
    thickness?: number
    centerLabel?: string
    centerValue?: string
    showLegend?: boolean
    valueFormatter?: (value: number) => string
    label?: string
    class?: string
  }

  let {
    data,
    size = 148,
    thickness = 16,
    centerLabel,
    centerValue,
    showLegend = true,
    valueFormatter = formatChartNumber,
    label = 'Donut chart',
    class: className = '',
    ...attributes
  }: DonutChartProps = $props()

  let hoveredIndex = $state<number | null>(null)
  let pinnedIndex = $state<number | null>(null)

  let activeIndex = $derived(hoveredIndex ?? pinnedIndex)

  let normalizedSlices = $derived.by(() => {
    const clean = data.map((slice, index) => ({
      key: slice.id ?? `${slice.label}-${index}`,
      label: slice.label,
      value: Math.max(0, Number.isFinite(slice.value) ? slice.value : 0),
      color: resolveChartColor(index, slice.color),
    }))
    const total = clean.reduce((sum, item) => sum + item.value, 0)
    return { items: clean, total }
  })

  let radius = $derived(Math.max(12, (size - thickness - 6) / 2))
  let circumference = $derived(2 * Math.PI * radius)
  let positiveCount = $derived(
    normalizedSlices.items.filter((item) => item.value > 0).length,
  )
  let gapLength = $derived(positiveCount > 1 ? 2.4 : 0)

  let segments = $derived.by(() => {
    const { items, total } = normalizedSlices
    if (total <= 0) return []

    let offset = 0
    return items.map((item, index) => {
      const ratio = item.value / total
      const rawLength = ratio * circumference
      const dashLength = Math.max(0, rawLength - gapLength)
      const segment = {
        ...item,
        index,
        ratio,
        percent: Math.round(ratio * 100),
        dashLength,
        dashOffset: -offset,
      }
      offset += rawLength
      return segment
    })
  })

  let activeSegment = $derived(
    activeIndex !== null ? segments[activeIndex] ?? null : null,
  )
  let displayValue = $derived(
    activeSegment
      ? `${activeSegment.percent}%`
      : (centerValue ?? valueFormatter(normalizedSlices.total)),
  )
  let displayLabel = $derived(
    activeSegment ? activeSegment.label : (centerLabel ?? ''),
  )

  function togglePin(index: number) {
    pinnedIndex = pinnedIndex === index ? null : index
  }

  function handleSegmentKeydown(index: number, event: KeyboardEvent) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      togglePin(index)
    }
  }
</script>

<div
  {...attributes}
  class={`lds-chart lds-donut-chart ${className}`}
  role="figure"
  aria-label={label}
>
  <div
    class="lds-donut-chart__figure"
    style={`width: ${size}px; height: ${size}px;`}
  >
    <svg
      class="lds-donut-chart__svg"
      viewBox={`0 0 ${size} ${size}`}
      width={size}
      height={size}
      role="img"
      aria-label={label}
    >
      <circle
        class="lds-donut-chart__track"
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke-width={thickness}
      />

      <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
        {#each segments as seg (seg.key)}
          {#if seg.value > 0}
            {@const isHighlighted = activeIndex === seg.index}
            {@const isDimmed = activeIndex !== null && !isHighlighted}
            <circle
              class="lds-donut-chart__segment"
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={seg.color}
              stroke-width={isHighlighted ? thickness + 3 : thickness}
              stroke-dasharray={`${seg.dashLength} ${circumference}`}
              stroke-dashoffset={seg.dashOffset}
              role="button"
              tabindex={showLegend ? -1 : 0}
              aria-label={`${seg.label}: ${valueFormatter(seg.value)} (${seg.percent}%)`}
              aria-pressed={pinnedIndex === seg.index}
              data-active={isHighlighted}
              data-dimmed={isDimmed}
              onpointerenter={() => (hoveredIndex = seg.index)}
              onpointerleave={() => (hoveredIndex = null)}
              onfocus={() => (hoveredIndex = seg.index)}
              onblur={() => (hoveredIndex = null)}
              onclick={() => togglePin(seg.index)}
              onkeydown={(event) => handleSegmentKeydown(seg.index, event)}
            />
          {/if}
        {/each}
      </g>
    </svg>

    <div class="lds-donut-chart__center" aria-live="polite">
      <strong class="lds-donut-chart__value">{displayValue}</strong>
      {#if displayLabel}
        <span class="lds-donut-chart__caption">{displayLabel}</span>
      {/if}
    </div>
  </div>

  {#if showLegend && normalizedSlices.items.length > 0}
    <ul class="lds-donut-chart__legend">
      {#each normalizedSlices.items as item, index (item.key)}
        {@const isHighlighted = activeIndex === index}
        {@const isDimmed = activeIndex !== null && !isHighlighted}
        {@const percent =
          normalizedSlices.total > 0
            ? Math.round((item.value / normalizedSlices.total) * 100)
            : 0}
        <li>
          <button
            type="button"
            class="lds-donut-chart__legend-item"
            aria-pressed={pinnedIndex === index}
            data-active={isHighlighted}
            data-dimmed={isDimmed}
            onpointerenter={() => (hoveredIndex = index)}
            onpointerleave={() => (hoveredIndex = null)}
            onfocus={() => (hoveredIndex = index)}
            onblur={() => (hoveredIndex = null)}
            onclick={() => togglePin(index)}
          >
            <span
              class="lds-chart__swatch"
              style={`background: ${item.color};`}
              aria-hidden="true"
            ></span>
            <span class="lds-donut-chart__legend-label">{item.label}</span>
            <span class="lds-donut-chart__legend-value">
              {valueFormatter(item.value)}
            </span>
            <span class="lds-donut-chart__legend-percent">{percent}%</span>
          </button>
        </li>
      {/each}
    </ul>
  {/if}
</div>

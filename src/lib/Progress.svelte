<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements'

  export type ProgressTone = 'primary' | 'secondary' | 'tertiary' | 'error'
  export type ProgressSize = 'sm' | 'md'

  export type ProgressProps = Omit<
    HTMLAttributes<HTMLDivElement>,
    'children' | 'class' | 'role'
  > & {
    value?: number
    max?: number
    indeterminate?: boolean
    label?: string
    showValue?: boolean
    valueText?: string
    tone?: ProgressTone
    size?: ProgressSize
    class?: string
  }

  let {
    value,
    max = 100,
    indeterminate,
    label,
    showValue = false,
    valueText,
    tone = 'primary',
    size = 'md',
    class: className = '',
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    'aria-valuetext': ariaValueText,
    ...attributes
  }: ProgressProps = $props()

  const componentId = $props.id()
  let labelId = $derived(`${componentId}-label`)
  let safeMax = $derived(max > 0 ? max : 100)
  let isIndeterminate = $derived(indeterminate ?? value === undefined)
  let clampedValue = $derived(
    value === undefined
      ? 0
      : Math.min(Math.max(value, 0), safeMax),
  )
  let percent = $derived((clampedValue / safeMax) * 100)
  let formattedValue = $derived(
    valueText ?? (isIndeterminate ? '' : `${Math.round(percent)}%`),
  )
  let resolvedLabelledBy = $derived(
    ariaLabelledBy ?? (label ? labelId : undefined),
  )
</script>

<div
  {...attributes}
  class={`lds-progress lds-progress--${tone} lds-progress--${size} ${isIndeterminate ? 'lds-progress--indeterminate' : ''} ${className}`}
  data-tone={tone}
  data-size={size}
  data-indeterminate={isIndeterminate}
>
  {#if label || (showValue && formattedValue)}
    <div class="lds-progress__head">
      {#if label}
        <span id={labelId} class="lds-progress__label">{label}</span>
      {/if}
      {#if showValue && formattedValue}
        <span class="lds-progress__value">{formattedValue}</span>
      {/if}
    </div>
  {/if}

  <div
    class="lds-progress__track"
    role="progressbar"
    aria-label={resolvedLabelledBy ? undefined : ariaLabel}
    aria-labelledby={resolvedLabelledBy}
    aria-valuemin={0}
    aria-valuemax={safeMax}
    aria-valuenow={isIndeterminate ? undefined : clampedValue}
    aria-valuetext={ariaValueText ?? (valueText || undefined)}
  >
    <div
      class="lds-progress__bar"
      style={isIndeterminate ? undefined : `width: ${percent}%;`}
    ></div>
  </div>
</div>

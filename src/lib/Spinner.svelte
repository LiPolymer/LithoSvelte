<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements'

  export type SpinnerSize = 'sm' | 'md' | 'lg'
  export type SpinnerTone = 'current' | 'primary' | 'muted'

  export type SpinnerProps = Omit<
    HTMLAttributes<HTMLSpanElement>,
    'children' | 'class'
  > & {
    size?: SpinnerSize
    tone?: SpinnerTone
    label?: string
    class?: string
  }

  let {
    size = 'md',
    tone = 'primary',
    label,
    class: className = '',
    role,
    'aria-hidden': ariaHidden,
    'aria-label': ariaLabel,
    ...attributes
  }: SpinnerProps = $props()

  let resolvedLabel = $derived(label ?? ariaLabel)
  let isDecorative = $derived(!resolvedLabel)
</script>

<span
  {...attributes}
  class={`lds-spinner lds-spinner--${size} lds-spinner--${tone} ${className}`}
  role={role ?? (isDecorative ? undefined : 'status')}
  aria-label={resolvedLabel}
  aria-hidden={ariaHidden ?? (isDecorative ? 'true' : undefined)}
  data-size={size}
  data-tone={tone}
>
  <svg class="lds-spinner__svg" viewBox="0 0 24 24" aria-hidden="true">
    <circle
      class="lds-spinner__track"
      cx="12"
      cy="12"
      r="9"
      fill="none"
      stroke-width="2.5"
    />
    <circle
      class="lds-spinner__arc"
      cx="12"
      cy="12"
      r="9"
      fill="none"
      stroke-width="2.5"
      stroke-linecap="round"
    />
  </svg>
</span>

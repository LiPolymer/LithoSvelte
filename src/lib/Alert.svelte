<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import Icon, { type IconSource } from './Icon.svelte'

  export type AlertTone =
    | 'neutral'
    | 'primary'
    | 'secondary'
    | 'tertiary'
    | 'error'

  export type AlertVariant = 'soft' | 'emphasized' | 'quote' | 'outline'

  export type AlertProps = Omit<
    HTMLAttributes<HTMLDivElement>,
    'children' | 'class' | 'title'
  > & {
    title?: string
    children?: Snippet
    actions?: Snippet
    tone?: AlertTone
    variant?: AlertVariant
    icon?: IconSource | false
    dismissible?: boolean
    dismissLabel?: string
    open?: boolean
    class?: string
    ondismiss?: (event: MouseEvent) => void
  }

  const DEFAULT_ICONS: Record<AlertTone, string> = {
    neutral: 'information-o',
    primary: 'information-o',
    secondary: 'information-o',
    tertiary: 'status_warning',
    error: 'error',
  }

  let {
    title,
    children,
    actions,
    tone = 'neutral',
    variant = 'soft',
    icon,
    dismissible = false,
    dismissLabel = 'Dismiss',
    open = $bindable(true),
    class: className = '',
    role,
    ondismiss,
    ...attributes
  }: AlertProps = $props()

  let resolvedIcon = $derived<IconSource | null>(
    icon === false || (typeof icon === 'string' && icon.trim() === '')
      ? null
      : (icon ?? (variant === 'quote' ? null : DEFAULT_ICONS[tone])),
  )
  let resolvedRole = $derived(
    role ?? (tone === 'error' ? 'alert' : 'status'),
  )

  function handleDismiss(event: MouseEvent) {
    ondismiss?.(event)
    if (event.defaultPrevented) return
    open = false
  }
</script>

{#if open}
  <div
    {...attributes}
    class={`lds-alert lds-alert--${tone} lds-alert--${variant} ${className}`}
    role={resolvedRole}
    data-tone={tone}
    data-variant={variant}
  >
    {#if resolvedIcon}
      <span class="lds-alert__icon" aria-hidden="true">
        <Icon name={resolvedIcon} size="var(--lds-alert-icon-size)" />
      </span>
    {/if}

    <div class="lds-alert__body">
      {#if title}
        <strong class="lds-alert__title">{title}</strong>
      {/if}

      {#if children}
        <div class="lds-alert__content">
          {@render children()}
        </div>
      {/if}

      {#if actions}
        <div class="lds-alert__actions">
          {@render actions()}
        </div>
      {/if}
    </div>

    {#if dismissible}
      <button
        type="button"
        class="lds-alert__dismiss"
        aria-label={dismissLabel}
        onclick={handleDismiss}
      >
        <Icon name="close" size="var(--lds-alert-dismiss-icon-size)" />
      </button>
    {/if}
  </div>
{/if}

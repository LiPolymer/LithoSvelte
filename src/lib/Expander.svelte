<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import Icon from './Icon.svelte'

  export type ExpanderVariant = 'subtle' | 'outlined' | 'ghost'

  export type ExpanderProps = Omit<
    HTMLAttributes<HTMLDivElement>,
    'children' | 'class' | 'title'
  > & {
    title?: string
    description?: string
    summary?: Snippet
    leading?: Snippet
    trailing?: Snippet
    children: Snippet
    open?: boolean
    variant?: ExpanderVariant
    disabled?: boolean
    id?: string
    class?: string
    onopenchange?: (open: boolean) => void
  }

  let {
    title,
    description,
    summary,
    leading,
    trailing,
    children,
    open = $bindable(false),
    variant = 'subtle',
    disabled = false,
    id,
    class: className = '',
    onopenchange,
    ...attributes
  }: ExpanderProps = $props()

  const componentId = $props.id()
  let triggerId = $derived(id ? `${id}-trigger` : `${componentId}-trigger`)
  let panelId = $derived(id ? `${id}-panel` : `${componentId}-panel`)

  function toggle() {
    if (disabled) return
    open = !open
    onopenchange?.(open)
  }
</script>

<div
  {...attributes}
  {id}
  class={`lds-expander lds-expander--${variant} ${disabled ? 'lds-expander--disabled' : ''} ${className}`}
  data-open={open}
  data-variant={variant}
  data-disabled={disabled}
>
  <button
    id={triggerId}
    type="button"
    class="lds-expander__trigger"
    aria-expanded={open}
    aria-controls={panelId}
    {disabled}
    onclick={toggle}
  >
    <span class="lds-expander__chevron" aria-hidden="true">
      <Icon name="chevron-right" size="var(--lds-expander-chevron-size)" />
    </span>

    {#if leading}
      <span class="lds-expander__leading" aria-hidden="true">
        {@render leading()}
      </span>
    {/if}

    <span class="lds-expander__heading">
      <span class="lds-expander__title">
        {#if summary}
          {@render summary()}
        {:else if title}
          {title}
        {/if}
      </span>

      {#if description}
        <span class="lds-expander__description">{description}</span>
      {/if}
    </span>

    {#if trailing}
      <span class="lds-expander__trailing">
        {@render trailing()}
      </span>
    {/if}
  </button>

  <div
    id={panelId}
    class="lds-expander__reveal"
    role="region"
    aria-labelledby={triggerId}
    aria-hidden={!open}
    inert={!open}
  >
    <div class="lds-expander__reveal-inner">
      <div class="lds-expander__content">
        {@render children()}
      </div>
    </div>
  </div>
</div>

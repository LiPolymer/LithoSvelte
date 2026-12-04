<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements'
  import Icon from './Icon.svelte'
  import { isEmptyIcon } from './icons.svelte'
  import { portal, type PortalTarget } from './internal/overlay/portal'
  import {
    toaster as defaultToaster,
    type Toaster,
    type ToastPlacement,
    type ToastRecord,
  } from './toast.svelte'

  export type ToastRegionProps = Omit<
    HTMLAttributes<HTMLDivElement>,
    'children' | 'class' | 'role'
  > & {
    toaster?: Toaster
    placement?: ToastPlacement
    label?: string
    portalTarget?: PortalTarget
    class?: string
  }

  let {
    toaster = defaultToaster,
    placement = 'bottom-end',
    label = 'Notifications',
    portalTarget,
    class: className = '',
    ...attributes
  }: ToastRegionProps = $props()

  let items = $derived(toaster.items)

  function handleActionClick(item: ToastRecord, event: MouseEvent) {
    item.action?.onclick(event)
    if (!event.defaultPrevented && item.action?.dismissOnClick !== false) {
      toaster.dismiss(item.id)
    }
  }

  function handleTransitionend(item: ToastRecord, event: TransitionEvent) {
    if (
      event.currentTarget === event.target &&
      event.propertyName === 'grid-template-rows' &&
      item.closing
    ) {
      toaster.completeClose(item.id)
    }
  }
</script>

<div
  {...attributes}
  class={`lds-toast-region lds-toast-region--${placement} ${className}`}
  role="region"
  aria-label={label}
  data-placement={placement}
  use:portal={portalTarget}
>
  {#each items as item (item.id)}
    <div
      class="lds-toast-slot"
      data-revealed={item.revealed}
      data-closing={item.closing}
      ontransitionend={(event) => handleTransitionend(item, event)}
    >
      <div class="lds-toast-slot__inner">
        <div
          class={`lds-toast lds-toast--${item.tone}`}
          role={item.tone === 'error' ? 'alert' : 'status'}
          aria-live={item.tone === 'error' ? 'assertive' : 'polite'}
          aria-atomic="true"
          data-tone={item.tone}
          onpointerenter={() => toaster.pause(item.id)}
          onpointerleave={() => toaster.resume(item.id)}
          onfocusin={() => toaster.pause(item.id)}
          onfocusout={() => toaster.resume(item.id)}
        >
          {#if !isEmptyIcon(item.icon)}
            <span class="lds-toast__icon" aria-hidden="true">
              <Icon name={item.icon} size="var(--lds-toast-icon-size)" />
            </span>
          {/if}

          <div class="lds-toast__body">
            <strong class="lds-toast__title">{item.title}</strong>
            {#if item.description}
              <p class="lds-toast__description">{item.description}</p>
            {/if}
          </div>

          {#if item.action}
            <button
              type="button"
              class="lds-toast__action"
              onclick={(event) => handleActionClick(item, event)}
            >
              {item.action.label}
            </button>
          {/if}

          {#if item.dismissible}
            <button
              type="button"
              class="lds-toast__dismiss"
              aria-label={item.dismissLabel}
              onclick={() => toaster.dismiss(item.id)}
            >
              <Icon name="close" size="var(--lds-toast-dismiss-icon-size)" />
            </button>
          {/if}
        </div>
      </div>
    </div>
  {/each}
</div>

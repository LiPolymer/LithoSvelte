<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { getPopoverContext } from './popoverContext'

  type PopoverCloseMouseEvent = MouseEvent & {
    currentTarget: EventTarget & HTMLSpanElement
  }

  export type PopoverCloseProps = Omit<
    HTMLAttributes<HTMLSpanElement>,
    'children' | 'class' | 'onclick'
  > & {
    children: Snippet
    class?: string
    onclick?: (event: PopoverCloseMouseEvent) => void
  }

  let {
    children,
    class: className = '',
    onclick: userOnclick,
    ...attributes
  }: PopoverCloseProps = $props()

  const popover = getPopoverContext()

  if (!popover) {
    throw new Error('PopoverClose must be used inside Popover.')
  }

  const popoverContext = popover

  function handleClick(event: PopoverCloseMouseEvent) {
    userOnclick?.(event)
    if (event.defaultPrevented || event.button !== 0) return

    const trigger =
      event.target instanceof Element
        ? event.target.closest<HTMLElement>(
            'button, a[href], input, select, textarea, [tabindex]',
          )
        : null

    if (
      !trigger ||
      !event.currentTarget.contains(trigger) ||
      trigger.matches(':disabled') ||
      trigger.getAttribute('aria-disabled') === 'true'
    ) {
      return
    }

    popoverContext.close(event)
  }
</script>

<span
  {...attributes}
  class={`lds-popover-close ${className}`}
  onclick={handleClick}
>
  {@render children()}
</span>

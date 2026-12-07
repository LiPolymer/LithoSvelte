<script lang="ts">
  import { onDestroy, tick, type Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import FloatingLayer from './internal/overlay/FloatingLayer.svelte'
  import Overlay from './internal/overlay/Overlay.svelte'
  import type {
    FloatingAlign,
    FloatingPlacement,
  } from './internal/overlay/floating'
  import {
    restoreOverlayFocus,
    type OverlayDismissDetails,
  } from './internal/overlay/overlayStack'
  import {
    setPopoverContext,
    type PopoverOpenChangeDetails,
  } from './popoverContext'

  export type PopoverInitialFocus = 'first' | 'surface' | 'none'

  export type PopoverProps = Omit<
    HTMLAttributes<HTMLDivElement>,
    'aria-label' | 'aria-labelledby' | 'children' | 'class' | 'id' | 'role'
  > & {
    trigger?: Snippet
    children: Snippet
    anchor?: HTMLElement | null
    open?: boolean
    placement?: FloatingPlacement
    align?: FloatingAlign
    gap?: number
    modal?: boolean
    dismissOnEscape?: boolean
    dismissOnPointerOutside?: boolean
    restoreFocus?: boolean
    initialFocus?: PopoverInitialFocus
    label?: string
    labelledby?: string
    id?: string
    class?: string
    onopenchange?: (
      open: boolean,
      details: PopoverOpenChangeDetails,
    ) => void
  }

  const TRIGGER_SELECTOR = [
    '[data-lds-popover-trigger]',
    'button',
    'a[href]',
    'input',
    'select',
    'textarea',
    '[tabindex]',
  ].join(',')

  const FOCUSABLE_SELECTOR = [
    'a[href]',
    'button:not(:disabled)',
    'input:not(:disabled):not([type="hidden"])',
    'select:not(:disabled)',
    'textarea:not(:disabled)',
    'summary',
    '[tabindex]:not([tabindex="-1"])',
    '[contenteditable="true"]',
  ].join(',')

  let {
    trigger,
    children,
    anchor: externalAnchor = null,
    open = $bindable(false),
    placement = 'bottom',
    align = 'center',
    gap = 6,
    modal = false,
    dismissOnEscape = true,
    dismissOnPointerOutside = true,
    restoreFocus = true,
    initialFocus = 'surface',
    label,
    labelledby,
    id,
    class: className = '',
    onopenchange,
    ...attributes
  }: PopoverProps = $props()

  let popoverAttributes = $derived(
    attributes as HTMLAttributes<HTMLDivElement>,
  )
  const componentId = $props.id()
  let popoverId = $derived(id ?? `${componentId}-popover`)
  let popoverElement = $state<HTMLDivElement>()
  let surfaceElement = $state<HTMLDivElement>()
  let triggerElement = $state<HTMLElement | null>(null)
  let positioned = $state(false)
  let revealed = $state(false)
  let closing = $state(false)
  let needsInitialFocus = false
  let restoreFocusAfterClose = false
  let wasOpen = false
  let triggerAttributes: Map<string, string | null> | undefined

  let resolvedAnchor = $derived(externalAnchor ?? triggerElement)
  let present = $derived(open || closing)

  setPopoverContext({
    close(originalEvent) {
      closePopover(
        { reason: 'close-action', originalEvent },
        restoreFocus,
      )
    },
  })

  function resolveTrigger(
    target: EventTarget | null,
    anchor: HTMLSpanElement,
  ) {
    const closestTrigger =
      target instanceof Element
        ? target.closest<HTMLElement>(TRIGGER_SELECTOR)
        : null

    if (closestTrigger && anchor.contains(closestTrigger)) {
      return closestTrigger
    }

    return anchor.querySelector<HTMLElement>(TRIGGER_SELECTOR)
  }

  function restoreTriggerAttributes() {
    if (!triggerElement || !triggerAttributes) return

    for (const [name, value] of triggerAttributes) {
      if (value === null) {
        triggerElement.removeAttribute(name)
      } else {
        triggerElement.setAttribute(name, value)
      }
    }

    triggerAttributes = undefined
  }

  function setTriggerElement(nextTrigger: HTMLElement | null) {
    if (triggerElement === nextTrigger) return

    restoreTriggerAttributes()
    triggerElement = nextTrigger

    if (nextTrigger) {
      triggerAttributes = new Map(
        ['aria-controls', 'aria-expanded', 'aria-haspopup'].map((name) => [
          name,
          nextTrigger.getAttribute(name),
        ]),
      )
    }

    syncTriggerAttributes()
  }

  function syncTriggerAttributes() {
    if (!triggerElement) return

    triggerElement.setAttribute('aria-haspopup', 'dialog')
    triggerElement.setAttribute('aria-controls', popoverId)
    triggerElement.setAttribute('aria-expanded', String(open))
  }

  function triggerIsDisabled(element: HTMLElement) {
    return (
      element.matches(':disabled') ||
      element.getAttribute('aria-disabled') === 'true'
    )
  }

  function isVisibleFocusable(element: HTMLElement) {
    return (
      !element.hidden &&
      element.getAttribute('aria-hidden') !== 'true' &&
      element.getAttribute('aria-disabled') !== 'true' &&
      !element.closest('[inert]') &&
      getComputedStyle(element).visibility !== 'hidden'
    )
  }

  function applyInitialFocus() {
    if (!popoverElement || initialFocus === 'none') return

    if (initialFocus === 'surface') {
      popoverElement.focus({ preventScroll: true })
      return
    }

    const explicitTarget = popoverElement.querySelector<HTMLElement>(
      '[autofocus], [data-lds-popover-initial-focus]',
    )
    if (explicitTarget && isVisibleFocusable(explicitTarget)) {
      explicitTarget.focus({ preventScroll: true })
      return
    }

    const focusables = Array.from(
      popoverElement.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
    ).filter(isVisibleFocusable)

    ;(focusables[0] ?? popoverElement).focus({ preventScroll: true })
  }

  function openPopover(details: PopoverOpenChangeDetails) {
    restoreFocusAfterClose = false
    closing = false

    if (open) return

    positioned = false
    revealed = false
    needsInitialFocus = true
    open = true
    onopenchange?.(true, details)
  }

  function closePopover(
    details: PopoverOpenChangeDetails,
    shouldRestoreFocus = restoreFocus,
  ) {
    if (!open && !closing) return

    const shouldNotify = open
    restoreFocusAfterClose = shouldRestoreFocus
    revealed = false
    needsInitialFocus = false
    open = false
    closing = true

    if (shouldNotify) onopenchange?.(false, details)

    if (shouldRestoreFocus) {
      queueMicrotask(() => {
        if (
          !open &&
          restoreFocusAfterClose &&
          triggerElement?.isConnected
        ) {
          restoreOverlayFocus(triggerElement)
          restoreFocusAfterClose = false
        }
      })
    }
  }

  function completeClose() {
    if (open || !closing) return
    closing = false
    restoreFocusAfterClose = false
  }

  function handleSurfaceTransitionend(event: TransitionEvent) {
    if (
      event.currentTarget === event.target &&
      event.propertyName === 'transform' &&
      !open
    ) {
      completeClose()
    }
  }

  function handleOverlayOpenchange(
    nextOpen: boolean,
    details: OverlayDismissDetails,
  ) {
    if (nextOpen) return

    closePopover(
      {
        reason:
          details.reason === 'escape' ? 'escape' : 'outside-pointer',
        originalEvent: details.originalEvent,
      },
      restoreFocus,
    )
  }

  function popoverAnchor(anchor: HTMLSpanElement) {
    function updateTrigger() {
      setTriggerElement(resolveTrigger(null, anchor))
    }

    function handleClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0) return

      const target = resolveTrigger(event.target, anchor)
      if (!target || triggerIsDisabled(target)) return

      setTriggerElement(target)

      if (open) {
        closePopover({ reason: 'trigger', originalEvent: event })
      } else {
        openPopover({ reason: 'trigger', originalEvent: event })
      }
    }

    updateTrigger()
    const observer = new MutationObserver(updateTrigger)
    observer.observe(anchor, { childList: true, subtree: true })
    anchor.addEventListener('click', handleClick)

    return {
      destroy() {
        observer.disconnect()
        anchor.removeEventListener('click', handleClick)
        restoreTriggerAttributes()
        triggerElement = null
      },
    }
  }

  $effect(() => {
    popoverId
    syncTriggerAttributes()

    if (open) {
      const justOpened = !wasOpen
      closing = false
      wasOpen = true

      if (justOpened) {
        positioned = false
        revealed = false
        needsInitialFocus = true
      }
    } else {
      revealed = false
      if (wasOpen && !closing) {
        restoreFocusAfterClose = restoreFocus
        closing = true
        if (restoreFocus) {
          queueMicrotask(() => {
            if (
              !open &&
              restoreFocusAfterClose &&
              triggerElement?.isConnected
            ) {
              restoreOverlayFocus(triggerElement)
              restoreFocusAfterClose = false
            }
          })
        }
      }
      wasOpen = false
    }
  })

  $effect(() => {
    if (!open || !positioned) {
      revealed = false
      return
    }

    let firstFrame: number | undefined
    let secondFrame: number | undefined

    function reveal() {
      if (!open || !positioned) return

      revealed = true

      if (needsInitialFocus) {
        needsInitialFocus = false
        void tick().then(() => {
          if (open) applyInitialFocus()
        })
      }
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      reveal()
    } else {
      firstFrame = requestAnimationFrame(() => {
        secondFrame = requestAnimationFrame(reveal)
      })
    }

    return () => {
      if (firstFrame !== undefined) cancelAnimationFrame(firstFrame)
      if (secondFrame !== undefined) cancelAnimationFrame(secondFrame)
    }
  })

  $effect(() => {
    if (!closing || !surfaceElement) return

    let cancelled = false

    void tick().then(() => {
      if (cancelled || !closing || !surfaceElement) return

      const hasMotion = getComputedStyle(surfaceElement)
        .transitionDuration.split(',')
        .some((duration) => Number.parseFloat(duration) > 0)

      if (!hasMotion) queueMicrotask(completeClose)
    })

    return () => {
      cancelled = true
    }
  })

  onDestroy(() => {
    restoreTriggerAttributes()
  })
</script>

{#if trigger}
  <span class="lds-popover-anchor" use:popoverAnchor>
    {@render trigger()}

    <Overlay
      {open}
      {present}
      {modal}
      {dismissOnEscape}
      {dismissOnPointerOutside}
      restoreFocus={false}
      class="lds-popover-overlay"
      onopenchange={handleOverlayOpenchange}
    >
      <FloatingLayer
        bind:element={popoverElement}
        bind:positioned
        anchor={resolvedAnchor}
        {open}
        {placement}
        {align}
        {gap}
        portal={false}
        stacked={false}
        {...popoverAttributes}
        id={popoverId}
        class={`lds-popover ${className}`}
        role="dialog"
        tabindex={-1}
        aria-modal={modal ? 'true' : undefined}
        aria-label={label}
        aria-labelledby={labelledby}
        aria-hidden={!open}
        inert={!open}
        data-lds-overlay-surface=""
        data-revealed={revealed}
      >
        <div
          bind:this={surfaceElement}
          class="lds-popover__surface"
          aria-hidden="true"
          ontransitionend={handleSurfaceTransitionend}
        ></div>
        <div class="lds-popover__clip" role="presentation">
          {@render children()}
        </div>
      </FloatingLayer>
    </Overlay>
  </span>
{:else}
  <Overlay
    {open}
    {present}
    {modal}
    {dismissOnEscape}
    {dismissOnPointerOutside}
    restoreFocus={false}
    class="lds-popover-overlay"
    onopenchange={handleOverlayOpenchange}
  >
    <FloatingLayer
      bind:element={popoverElement}
      bind:positioned
      anchor={resolvedAnchor}
      {open}
      {placement}
      {align}
      {gap}
      portal={false}
      stacked={false}
      {...popoverAttributes}
      id={popoverId}
      class={`lds-popover ${className}`}
      role="dialog"
      tabindex={-1}
      aria-modal={modal ? 'true' : undefined}
      aria-label={label}
      aria-labelledby={labelledby}
      aria-hidden={!open}
      inert={!open}
      data-lds-overlay-surface=""
      data-revealed={revealed}
    >
      <div
        bind:this={surfaceElement}
        class="lds-popover__surface"
        aria-hidden="true"
        ontransitionend={handleSurfaceTransitionend}
      ></div>
      <div class="lds-popover__clip" role="presentation">
        {@render children()}
      </div>
    </FloatingLayer>
  </Overlay>
{/if}

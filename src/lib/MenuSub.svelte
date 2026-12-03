<script lang="ts">
  import { onDestroy, tick, type Snippet } from 'svelte'
  import type { HTMLButtonAttributes } from 'svelte/elements'
  import Icon from './Icon.svelte'
  import FloatingLayer from './internal/overlay/FloatingLayer.svelte'
  import {
    getMenuContext,
    setMenuContext,
    type MenuOpenChangeDetails,
  } from './menuContext'

  type SubTriggerKeyboardEvent = KeyboardEvent & {
    currentTarget: EventTarget & HTMLButtonElement
  }

  type SubMenuKeyboardEvent = KeyboardEvent & {
    currentTarget: EventTarget & HTMLDivElement
  }

  export type MenuSubProps = Omit<
    HTMLButtonAttributes,
    | 'aria-controls'
    | 'aria-expanded'
    | 'aria-haspopup'
    | 'children'
    | 'class'
    | 'disabled'
    | 'id'
    | 'onclick'
    | 'onkeydown'
    | 'onpointerenter'
    | 'onpointerleave'
    | 'onpointermove'
    | 'role'
    | 'tabindex'
    | 'type'
  > & {
    label: string
    textValue?: string
    leading?: Snippet
    children: Snippet
    open?: boolean
    disabled?: boolean
    gap?: number
    loop?: boolean
    id?: string
    class?: string
    menuClass?: string
    onopenchange?: (
      open: boolean,
      details: MenuOpenChangeDetails,
    ) => void
    onclick?: HTMLButtonAttributes['onclick']
    onkeydown?: HTMLButtonAttributes['onkeydown']
    onpointerenter?: HTMLButtonAttributes['onpointerenter']
    onpointermove?: HTMLButtonAttributes['onpointermove']
    onpointerleave?: HTMLButtonAttributes['onpointerleave']
  }

  const ITEM_SELECTOR = '[role^="menuitem"]:not(:disabled)'
  const HOVER_OPEN_DELAY = 240
  const HOVER_CLOSE_DELAY = 180
  const HOVER_CLICK_GRACE = 280

  let {
    label,
    textValue = label,
    leading,
    children,
    open = $bindable(false),
    disabled = false,
    gap = 4,
    loop = true,
    id,
    class: className = '',
    menuClass = '',
    onopenchange,
    onclick: userOnclick,
    onkeydown: userOnkeydown,
    onpointerenter: userOnpointerenter,
    onpointermove: userOnpointermove,
    onpointerleave: userOnpointerleave,
    ...attributes
  }: MenuSubProps = $props()

  const parent = getMenuContext()

  if (!parent) {
    throw new Error('MenuSub must be used inside Menu.')
  }

  const parentMenu = parent
  const componentId = $props.id()
  let submenuId = $derived(id ?? `${componentId}-submenu`)
  let triggerElement = $state<HTMLButtonElement>()
  let menuElement = $state<HTMLDivElement>()
  let surfaceElement = $state<HTMLDivElement>()
  let positioned = $state(false)
  let revealed = $state(false)
  let closing = $state(false)
  let needsInitialFocus = false
  let pendingInitialFocus: 'first' | 'last' = 'first'
  let wasOpen = false
  let openedBy: 'hover' | 'click' | 'keyboard' | null = null
  let openedAt = 0
  let suppressedHoverOpen = false
  let openTimer: ReturnType<typeof setTimeout> | undefined
  let closeTimer: ReturnType<typeof setTimeout> | undefined
  let closeFallbackTimer: ReturnType<typeof setTimeout> | undefined
  let typeaheadTimer: ReturnType<typeof setTimeout> | undefined
  let typeaheadQuery = ''
  const nestedSubmenus = new Map<string, () => void>()

  let present = $derived(open || closing)
  let depth = $derived(parentMenu.depth + 1)

  function isRtl() {
    if (!triggerElement) return false
    return getComputedStyle(triggerElement).direction === 'rtl'
  }

  function clearOpenTimer() {
    if (openTimer !== undefined) {
      clearTimeout(openTimer)
      openTimer = undefined
    }
  }

  function clearCloseTimer() {
    if (closeTimer !== undefined) {
      clearTimeout(closeTimer)
      closeTimer = undefined
    }
  }

  function clearCloseFallbackTimer() {
    if (closeFallbackTimer !== undefined) {
      clearTimeout(closeFallbackTimer)
      closeFallbackTimer = undefined
    }
  }

  function cancelPendingClose() {
    clearCloseTimer()
    parentMenu.cancelPendingClose?.()
  }

  function closeNestedSubmenus(exceptId?: string) {
    for (const [subId, closeSelf] of nestedSubmenus) {
      if (subId !== exceptId) closeSelf()
    }
  }

  setMenuContext({
    get isOpen() {
      return open
    },
    get depth() {
      return depth
    },
    get overlayElement() {
      return parentMenu.overlayElement
    },
    close(details, restoreFocus = true) {
      clearOpenTimer()
      clearCloseTimer()
      clearCloseFallbackTimer()
      closeNestedSubmenus()
      openedBy = null
      suppressedHoverOpen = false
      wasOpen = false
      open = false
      closing = false
      revealed = false
      parentMenu.close(details, restoreFocus)
    },
    registerSubmenu(subId, closeSelf) {
      nestedSubmenus.set(subId, closeSelf)
      return () => {
        if (nestedSubmenus.get(subId) === closeSelf) {
          nestedSubmenus.delete(subId)
        }
      }
    },
    closeSubmenus: closeNestedSubmenus,
    cancelPendingClose,
  })

  function getItems() {
    if (!menuElement) return []

    return Array.from(
      menuElement.querySelectorAll<HTMLButtonElement>(ITEM_SELECTOR),
    ).filter(
      (item) =>
        item.closest<HTMLElement>('[role="menu"]') === menuElement &&
        !item.hidden &&
        item.getAttribute('aria-hidden') !== 'true',
    )
  }

  function focusItemAt(index: number) {
    const items = getItems()
    if (items.length === 0) return

    const resolvedIndex = loop
      ? (index + items.length) % items.length
      : Math.min(Math.max(index, 0), items.length - 1)
    items[resolvedIndex]?.focus({ preventScroll: true })
  }

  function focusInitialItem(preference: 'first' | 'last') {
    const items = getItems()
    const item = preference === 'last' ? items.at(-1) : items[0]
    item?.focus({ preventScroll: true })
  }

  function openSubmenu(
    source: 'hover' | 'click' | 'keyboard',
    focusItems: boolean,
    details: MenuOpenChangeDetails,
  ) {
    if (disabled) return

    const alreadyMounted = present
    clearOpenTimer()
    clearCloseTimer()
    clearCloseFallbackTimer()
    parentMenu.closeSubmenus(componentId)
    closing = false
    openedBy = source
    openedAt = performance.now()

    if (open) {
      if (focusItems) focusInitialItem('first')
      return
    }

    if (!alreadyMounted) {
      positioned = false
    }
    revealed = false
    pendingInitialFocus = 'first'
    needsInitialFocus = focusItems
    open = true
    onopenchange?.(true, details)
  }

  function closeSubmenu(
    details: MenuOpenChangeDetails,
    restoreFocus = false,
  ) {
    clearOpenTimer()
    clearCloseTimer()
    clearCloseFallbackTimer()
    closeNestedSubmenus()
    openedBy = null

    if (!open && !closing) return

    const shouldNotify = open
    revealed = false
    needsInitialFocus = false
    open = false
    closing = true
    closeFallbackTimer = setTimeout(() => {
      closeFallbackTimer = undefined
      completeClose()
    }, 240)

    if (shouldNotify) onopenchange?.(false, details)

    if (restoreFocus && triggerElement?.isConnected) {
      triggerElement.focus({ preventScroll: true })
    }
  }

  function completeClose() {
    clearCloseFallbackTimer()
    if (open || !closing) return
    closing = false
  }

  function scheduleHoverClose() {
    clearOpenTimer()
    clearCloseTimer()
    closeTimer = setTimeout(() => {
      closeTimer = undefined
      if (openedBy === 'hover') {
        closeSubmenu({ reason: 'submenu' }, false)
      }
    }, HOVER_CLOSE_DELAY)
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

  function handleTriggerClick(
    event: MouseEvent & { currentTarget: EventTarget & HTMLButtonElement },
  ) {
    userOnclick?.(event)
    if (event.defaultPrevented || disabled) return

    clearOpenTimer()
    clearCloseTimer()

    if (!open) {
      suppressedHoverOpen = false
      openSubmenu('click', false, {
        reason: 'trigger',
        originalEvent: event,
      })
      return
    }

    // If hover just opened the submenu right before the user clicked,
    // promote it to click-opened instead of immediately collapsing it.
    if (
      openedBy === 'hover' &&
      performance.now() - openedAt < HOVER_CLICK_GRACE
    ) {
      openedBy = 'click'
      return
    }

    suppressedHoverOpen = true
    closeSubmenu({ reason: 'trigger', originalEvent: event }, false)
  }

  function handleTriggerKeydown(event: SubTriggerKeyboardEvent) {
    userOnkeydown?.(event)
    if (event.defaultPrevented || disabled) return

    const openKey = isRtl() ? 'ArrowLeft' : 'ArrowRight'
    if (
      event.key === openKey ||
      event.key === 'Enter' ||
      event.key === ' '
    ) {
      event.preventDefault()
      event.stopPropagation()
      suppressedHoverOpen = false
      openSubmenu('keyboard', true, {
        reason: 'trigger',
        originalEvent: event,
      })
    }
  }

  function handleTriggerPointerenter(
    event: PointerEvent & { currentTarget: EventTarget & HTMLButtonElement },
  ) {
    userOnpointerenter?.(event)
    if (event.defaultPrevented || disabled || event.pointerType === 'touch') {
      return
    }

    cancelPendingClose()
    parentMenu.closeSubmenus(componentId)

    const focusInsideSubmenu =
      menuElement &&
      document.activeElement instanceof Node &&
      menuElement.contains(document.activeElement)
    if (!focusInsideSubmenu && document.activeElement !== event.currentTarget) {
      event.currentTarget.focus({ preventScroll: true })
    }

    if (!open && !suppressedHoverOpen && openTimer === undefined) {
      openTimer = setTimeout(() => {
        openTimer = undefined
        if (parentMenu.isOpen && !disabled && !suppressedHoverOpen && !open) {
          openSubmenu('hover', false, {
            reason: 'submenu',
            originalEvent: event,
          })
        }
      }, HOVER_OPEN_DELAY)
    }
  }

  function handleTriggerPointermove(
    event: PointerEvent & { currentTarget: EventTarget & HTMLButtonElement },
  ) {
    userOnpointermove?.(event)
    if (event.defaultPrevented || disabled || event.pointerType === 'touch') {
      return
    }

    cancelPendingClose()

    const focusInsideSubmenu =
      menuElement &&
      document.activeElement instanceof Node &&
      menuElement.contains(document.activeElement)
    if (!focusInsideSubmenu && document.activeElement !== event.currentTarget) {
      event.currentTarget.focus({ preventScroll: true })
    }
  }

  function handleTriggerPointerleave(
    event: PointerEvent & { currentTarget: EventTarget & HTMLButtonElement },
  ) {
    userOnpointerleave?.(event)
    if (event.defaultPrevented || event.pointerType === 'touch') return

    clearOpenTimer()
    suppressedHoverOpen = false
    if (open && openedBy === 'hover') {
      scheduleHoverClose()
    }
  }

  function handleSubmenuPointerenter(event: PointerEvent) {
    if (event.pointerType === 'touch') return
    cancelPendingClose()
  }

  function handleSubmenuPointerleave(event: PointerEvent) {
    if (event.pointerType === 'touch') return
    if (open && openedBy === 'hover') {
      scheduleHoverClose()
    }
  }

  function getItemText(item: HTMLElement) {
    return (
      item.dataset.textValue ??
      item.textContent ??
      ''
    ).trim().toLocaleLowerCase()
  }

  function handleTypeahead(
    key: string,
    currentItem: HTMLButtonElement | null,
  ) {
    if (typeaheadTimer !== undefined) clearTimeout(typeaheadTimer)

    typeaheadQuery += key.toLocaleLowerCase()
    const items = getItems()
    const startIndex = currentItem ? items.indexOf(currentItem) : -1

    function findMatch(query: string) {
      for (let offset = 1; offset <= items.length; offset += 1) {
        const index = (startIndex + offset) % items.length
        if (getItemText(items[index]).startsWith(query)) return items[index]
      }
    }

    let match = findMatch(typeaheadQuery)

    if (!match && typeaheadQuery.length > 1) {
      typeaheadQuery = key.toLocaleLowerCase()
      match = findMatch(typeaheadQuery)
    }

    match?.focus({ preventScroll: true })

    typeaheadTimer = setTimeout(() => {
      typeaheadQuery = ''
      typeaheadTimer = undefined
    }, 500)
  }

  function handleSubmenuKeydown(event: SubMenuKeyboardEvent) {
    const closeKey = isRtl() ? 'ArrowRight' : 'ArrowLeft'

    if (event.key === closeKey || event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      closeSubmenu(
        {
          reason: event.key === 'Escape' ? 'escape' : 'submenu',
          originalEvent: event,
        },
        true,
      )
      return
    }

    if (event.key === 'Tab') {
      event.preventDefault()
      event.stopPropagation()
      parentMenu.close({ reason: 'tab', originalEvent: event }, false)
      return
    }

    const currentItem =
      event.target instanceof Element
        ? event.target.closest<HTMLButtonElement>(ITEM_SELECTOR)
        : null

    if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault()
      event.stopPropagation()
      focusItemAt(event.key === 'Home' ? 0 : getItems().length - 1)
      return
    }

    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault()
      event.stopPropagation()
      const items = getItems()
      const currentIndex = currentItem ? items.indexOf(currentItem) : -1
      focusItemAt(
        currentIndex < 0
          ? event.key === 'ArrowUp'
            ? items.length - 1
            : 0
          : currentIndex + (event.key === 'ArrowUp' ? -1 : 1),
      )
      return
    }

    if (
      event.key.length === 1 &&
      event.key !== ' ' &&
      !event.altKey &&
      !event.ctrlKey &&
      !event.metaKey
    ) {
      event.stopPropagation()
      handleTypeahead(event.key, currentItem)
    }
  }

  $effect(() => {
    return parentMenu.registerSubmenu(componentId, () => {
      closeSubmenu({ reason: 'submenu' }, false)
    })
  })

  $effect(() => {
    if (!parentMenu.isOpen && (open || closing)) {
      clearOpenTimer()
      clearCloseTimer()
      clearCloseFallbackTimer()
      closeNestedSubmenus()
      openedBy = null
      suppressedHoverOpen = false
      wasOpen = false
      open = false
      closing = false
      revealed = false
    }
  })

  $effect(() => {
    if (open) {
      const justOpened = !wasOpen
      closing = false
      wasOpen = true

      if (justOpened) {
        revealed = false
      }
    } else {
      revealed = false
      if (wasOpen && !closing) {
        closing = true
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
          if (open) focusInitialItem(pendingInitialFocus)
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
    clearOpenTimer()
    clearCloseTimer()
    clearCloseFallbackTimer()
    if (typeaheadTimer !== undefined) clearTimeout(typeaheadTimer)
  })
</script>

<button
  {...attributes}
  bind:this={triggerElement}
  class={`lds-menu__item lds-menu__sub-trigger ${className}`}
  type="button"
  role="menuitem"
  tabindex="-1"
  {disabled}
  aria-haspopup="menu"
  aria-expanded={open}
  aria-controls={submenuId}
  data-text-value={textValue}
  data-submenu-open={open}
  onclick={handleTriggerClick}
  onkeydown={handleTriggerKeydown}
  onpointerenter={handleTriggerPointerenter}
  onpointermove={handleTriggerPointermove}
  onpointerleave={handleTriggerPointerleave}
>
  {#if leading}
    <span class="lds-menu__leading" aria-hidden="true">
      {@render leading()}
    </span>
  {/if}

  <span class="lds-menu__item-label">{label}</span>

  <span class="lds-menu__trailing lds-menu__sub-arrow" aria-hidden="true">
    <Icon name="chevron-right" size={12} />
  </span>
</button>

{#if present && parentMenu.overlayElement}
  <FloatingLayer
    bind:element={menuElement}
    bind:positioned
    anchor={triggerElement}
    open={present}
    placement={isRtl() ? 'left' : 'right'}
    align="start"
    {gap}
    portal={true}
    portalTarget={parentMenu.overlayElement}
    stacked={false}
    id={submenuId}
    class={`lds-menu lds-menu--sub ${menuClass}`}
    style={`z-index: ${depth + 1};`}
    role="menu"
    aria-label={label}
    aria-orientation="vertical"
    aria-hidden={!open}
    inert={!open}
    data-lds-overlay-surface=""
    data-revealed={revealed}
    onkeydown={handleSubmenuKeydown}
    onpointerenter={handleSubmenuPointerenter}
    onpointerleave={handleSubmenuPointerleave}
  >
    <div
      bind:this={surfaceElement}
      class="lds-menu__surface"
      aria-hidden="true"
      ontransitionend={handleSurfaceTransitionend}
    ></div>
    <div class="lds-menu__clip" role="presentation">
      {@render children()}
    </div>
  </FloatingLayer>
{/if}

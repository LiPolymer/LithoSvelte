<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'

  export type ScrollFadeRowProps = Omit<
    HTMLAttributes<HTMLDivElement>,
    'children' | 'class'
  > & {
    children: Snippet
    fadeStart?: string
    fadeEnd?: string
    gap?: string
    threshold?: number
    class?: string
  }

  let {
    children,
    fadeStart = '1rem',
    fadeEnd = '1.5rem',
    gap,
    threshold = 2,
    class: className = '',
    onscroll: userOnScroll,
    ...attributes
  }: ScrollFadeRowProps = $props()

  let rowEl = $state<HTMLDivElement | null>(null)
  let fadeLeft = $state(false)
  let fadeRight = $state(false)

  function updateFade() {
    if (!rowEl) {
      fadeLeft = false
      fadeRight = false
      return
    }

    const { scrollLeft, clientWidth, scrollWidth } = rowEl
    const isRtl =
      typeof getComputedStyle === 'function' &&
      getComputedStyle(rowEl).direction === 'rtl'

    if (isRtl) {
      const offset = Math.abs(scrollLeft)
      fadeRight = offset > threshold
      fadeLeft = offset + clientWidth < scrollWidth - threshold
    } else {
      fadeLeft = scrollLeft > threshold
      fadeRight = scrollLeft + clientWidth < scrollWidth - threshold
    }
  }

  $effect(() => {
    const el = rowEl
    if (!el) return

    let rafId: number | null = null
    const scheduleUpdate = () => {
      if (rafId !== null && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(rafId)
      }
      if (typeof requestAnimationFrame === 'function') {
        rafId = requestAnimationFrame(() => {
          rafId = null
          updateFade()
        })
      } else {
        updateFade()
      }
    }

    updateFade()

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(scheduleUpdate)
        : null
    resizeObserver?.observe(el)

    const mutationObserver =
      typeof MutationObserver !== 'undefined'
        ? new MutationObserver(scheduleUpdate)
        : null
    mutationObserver?.observe(el, { childList: true, subtree: true })

    return () => {
      if (rafId !== null && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(rafId)
      }
      resizeObserver?.disconnect()
      mutationObserver?.disconnect()
    }
  })

  function handleScroll(
    event: UIEvent & { currentTarget: EventTarget & HTMLDivElement },
  ) {
    updateFade()
    userOnScroll?.(event)
  }
</script>

<div
  {...attributes}
  bind:this={rowEl}
  class={`lds-scroll-fade-row ${className}`}
  style:--lds-scroll-fade-start={fadeStart}
  style:--lds-scroll-fade-end={fadeEnd}
  style:--lds-scroll-fade-gap={gap}
  data-fade-left={fadeLeft}
  data-fade-right={fadeRight}
  onscroll={handleScroll}
>
  {@render children()}
</div>

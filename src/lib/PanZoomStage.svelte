<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import IconButton from './IconButton.svelte'
  import Tooltip from './Tooltip.svelte'
  import {
    clampPanZoomScale,
    computePinchPanZoom,
    computeWheelPanZoom,
    zoomAtPoint,
    type PanZoomPoint,
  } from './panZoom'

  export type PanZoomMouseButton = 'primary-and-middle' | 'middle'

  export type PanZoomStageProps = Omit<
    HTMLAttributes<HTMLDivElement>,
    'children' | 'class'
  > & {
    children: Snippet
    open?: boolean
    scale?: number
    panX?: number
    panY?: number
    minScale?: number
    maxScale?: number
    panStep?: number
    zoomStep?: number
    snapToUnit?: boolean
    controls?: boolean
    panButtons?: PanZoomMouseButton
    controlsLabel?: string
    panUpLabel?: string
    panDownLabel?: string
    panLeftLabel?: string
    panRightLabel?: string
    zoomInLabel?: string
    zoomOutLabel?: string
    resetLabel?: string
    class?: string
  }

  let {
    children,
    open = true,
    scale = $bindable(1),
    panX = $bindable(0),
    panY = $bindable(0),
    minScale = 0.4,
    maxScale = 5,
    panStep = 72,
    zoomStep = 1.25,
    snapToUnit = true,
    controls = true,
    panButtons = 'primary-and-middle',
    controlsLabel = 'Pan and zoom controls',
    panUpLabel = 'Pan up',
    panDownLabel = 'Pan down',
    panLeftLabel = 'Pan left',
    panRightLabel = 'Pan right',
    zoomInLabel = 'Zoom in',
    zoomOutLabel = 'Zoom out',
    resetLabel = 'Reset view',
    class: className = '',
    ...attributes
  }: PanZoomStageProps = $props()

  let viewportEl = $state<HTMLDivElement | null>(null)
  let isPanning = $state(false)

  let activePointerId: number | null = null
  let dragStartX = 0
  let dragStartY = 0
  let startPanX = 0
  let startPanY = 0

  const touchPointers = new Map<number, PanZoomPoint>()
  let tapStart: { x: number; y: number; time: number; moved: boolean } | null =
    null
  let lastTap: { x: number; y: number; time: number } | null = null

  function clampScale(value: number): number {
    return clampPanZoomScale(value, minScale, maxScale)
  }

  function isInteractiveTarget(target: EventTarget | null): boolean {
    if (!(target instanceof Element)) return false
    return Boolean(
      target.closest(
        'button, a, input, select, textarea, [contenteditable="true"]',
      ),
    )
  }

  export function reset() {
    scale = 1
    panX = 0
    panY = 0
    isPanning = false
    activePointerId = null
    touchPointers.clear()
    tapStart = null
    lastTap = null
  }

  function panBy(dx: number, dy: number) {
    panX += dx
    panY += dy
  }

  function zoomAroundCenter(factor: number) {
    const nextScale = clampScale(scale * factor)
    if (nextScale === scale || scale <= 0) return
    const ratio = nextScale / scale
    panX *= ratio
    panY *= ratio
    scale = nextScale
  }

  let previousOpen: boolean | undefined
  $effect(() => {
    const isOpen = open
    if (isOpen && previousOpen === false) {
      reset()
    }
    previousOpen = isOpen
  })

  $effect(() => {
    const el = viewportEl
    if (!el) return

    const handleWheel = (event: WheelEvent) => {
      event.preventDefault()
      if (event.deltaY === 0) return

      const rect = el.getBoundingClientRect()
      const next = computeWheelPanZoom({
        clientX: event.clientX,
        clientY: event.clientY,
        centerX: rect.left + rect.width / 2,
        centerY: rect.top + rect.height / 2,
        deltaY: event.deltaY,
        scale,
        panX,
        panY,
        minScale,
        maxScale,
        snapToUnit,
      })

      if (!next) return
      scale = next.scale
      panX = next.panX
      panY = next.panY
    }

    el.addEventListener('wheel', handleWheel, { passive: false })
    return () => {
      el.removeEventListener('wheel', handleWheel)
    }
  })

  function safeSetPointerCapture(pointerId: number) {
    if (!viewportEl) return
    try {
      viewportEl.setPointerCapture(pointerId)
    } catch {
      // Ignore synthetic/unsupported pointer capture failures.
    }
  }

  function safeReleasePointerCapture(pointerId: number) {
    if (!viewportEl) return
    try {
      if (viewportEl.hasPointerCapture(pointerId)) {
        viewportEl.releasePointerCapture(pointerId)
      }
    } catch {
      // Ignore release errors when pointer is already gone.
    }
  }

  function isPanMouseButton(button: number): boolean {
    if (panButtons === 'middle') return button === 1
    return button === 0 || button === 1
  }

  function handlePointerDown(event: PointerEvent) {
    if (!viewportEl) return

    if (event.pointerType === 'mouse') {
      if (!isPanMouseButton(event.button) || isInteractiveTarget(event.target)) {
        return
      }
      event.preventDefault()
      activePointerId = event.pointerId
      dragStartX = event.clientX
      dragStartY = event.clientY
      startPanX = panX
      startPanY = panY
      isPanning = true
      safeSetPointerCapture(event.pointerId)
      return
    }

    if (isInteractiveTarget(event.target)) return

    // Touch / pen gestures: single-pointer pan, two-finger pinch+pan, double-tap toggle.
    event.preventDefault()
    touchPointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
    safeSetPointerCapture(event.pointerId)
    isPanning = true

    if (touchPointers.size === 1) {
      tapStart = {
        x: event.clientX,
        y: event.clientY,
        time: performance.now(),
        moved: false,
      }
    } else {
      tapStart = null
    }
  }

  function handlePointerMove(event: PointerEvent) {
    if (event.pointerType === 'mouse') {
      if (!isPanning || event.pointerId !== activePointerId) return
      panX = startPanX + (event.clientX - dragStartX)
      panY = startPanY + (event.clientY - dragStartY)
      return
    }

    const prevPoint = touchPointers.get(event.pointerId)
    if (!prevPoint) return

    if (tapStart && !tapStart.moved) {
      if (
        Math.hypot(event.clientX - tapStart.x, event.clientY - tapStart.y) > 8
      ) {
        tapStart.moved = true
      }
    }

    const nextPoint: PanZoomPoint = { x: event.clientX, y: event.clientY }

    if (touchPointers.size === 1) {
      panX += nextPoint.x - prevPoint.x
      panY += nextPoint.y - prevPoint.y
      touchPointers.set(event.pointerId, nextPoint)
      return
    }

    const entries = Array.from(touchPointers.entries())
    const [idA, prevA] = entries[0]
    const [idB, prevB] = entries[1]
    touchPointers.set(event.pointerId, nextPoint)

    if ((event.pointerId !== idA && event.pointerId !== idB) || !viewportEl) {
      return
    }

    const nextA = event.pointerId === idA ? nextPoint : prevA
    const nextB = event.pointerId === idB ? nextPoint : prevB
    const rect = viewportEl.getBoundingClientRect()
    const next = computePinchPanZoom({
      prevA,
      prevB,
      nextA,
      nextB,
      centerX: rect.left + rect.width / 2,
      centerY: rect.top + rect.height / 2,
      scale,
      panX,
      panY,
      minScale,
      maxScale,
    })

    if (next) {
      scale = next.scale
      panX = next.panX
      panY = next.panY
    }
  }

  function toggleZoomAtPoint(clientX: number, clientY: number) {
    if (!viewportEl) return
    isPanning = false
    if (scale !== 1 || Math.abs(panX) > 1 || Math.abs(panY) > 1) {
      reset()
      return
    }

    const rect = viewportEl.getBoundingClientRect()
    const next = zoomAtPoint({
      clientX,
      clientY,
      centerX: rect.left + rect.width / 2,
      centerY: rect.top + rect.height / 2,
      scale,
      panX,
      panY,
      nextScale: clampScale(Math.min(maxScale, 2)),
    })

    if (next) {
      scale = next.scale
      panX = next.panX
      panY = next.panY
    }
  }

  function endPan(event: PointerEvent, allowTap = false) {
    if (event.pointerType === 'mouse') {
      if (event.pointerId !== activePointerId) return
      activePointerId = null
      isPanning = touchPointers.size > 0
      safeReleasePointerCapture(event.pointerId)
      return
    }

    if (!touchPointers.has(event.pointerId)) return
    touchPointers.delete(event.pointerId)
    safeReleasePointerCapture(event.pointerId)

    if (allowTap && touchPointers.size === 0 && tapStart && !tapStart.moved) {
      const now = performance.now()
      const isQuickTap = now - tapStart.time < 300
      if (
        isQuickTap &&
        lastTap &&
        now - lastTap.time < 320 &&
        Math.hypot(event.clientX - lastTap.x, event.clientY - lastTap.y) < 28
      ) {
        lastTap = null
        tapStart = null
        toggleZoomAtPoint(event.clientX, event.clientY)
        return
      }
      if (isQuickTap) {
        lastTap = { x: event.clientX, y: event.clientY, time: now }
      }
    }

    if (touchPointers.size === 0) {
      tapStart = null
    }
    isPanning = touchPointers.size > 0 || activePointerId !== null
  }

  function handleDoubleClick(event: MouseEvent) {
    if (isInteractiveTarget(event.target)) return
    toggleZoomAtPoint(event.clientX, event.clientY)
  }

  function preventMiddleClickDefault(event: MouseEvent) {
    if (event.button === 1 && !isInteractiveTarget(event.target)) {
      event.preventDefault()
    }
  }

  let scalePercent = $derived(Math.round(scale * 100))
</script>

<div
  {...attributes}
  class={`lds-pan-zoom-stage ${className}`}
  data-pan-buttons={panButtons}
>
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div
    bind:this={viewportEl}
    class="lds-pan-zoom-stage__viewport"
    data-panning={isPanning}
    onpointerdown={handlePointerDown}
    onpointermove={handlePointerMove}
    onpointerup={(event) => endPan(event, true)}
    onpointercancel={(event) => endPan(event, false)}
    onlostpointercapture={(event) => endPan(event, false)}
    ondblclick={handleDoubleClick}
    onmousedown={preventMiddleClickDefault}
    onauxclick={preventMiddleClickDefault}
  >
    <div
      class="lds-pan-zoom-stage__canvas"
      data-panning={isPanning}
      style={`transform: translate3d(${panX}px, ${panY}px, 0) scale(${scale});`}
    >
      {@render children()}
    </div>
  </div>

  {#if controls}
    <div
      class="lds-pan-zoom-stage__pad"
      role="group"
      aria-label={controlsLabel}
    >
      <div class="lds-pan-zoom-stage__cell lds-pan-zoom-stage__up">
        <Tooltip content={panUpLabel} placement="top">
          <IconButton
            icon="chevron-up"
            label={panUpLabel}
            variant="ghost"
            size="compact"
            onclick={() => panBy(0, -panStep)}
          />
        </Tooltip>
      </div>

      <div class="lds-pan-zoom-stage__cell lds-pan-zoom-stage__zoom-in">
        <Tooltip content={zoomInLabel} placement="top">
          <IconButton
            icon="search-plus"
            label={zoomInLabel}
            variant="ghost"
            size="compact"
            disabled={scale >= maxScale}
            onclick={() => zoomAroundCenter(zoomStep)}
          />
        </Tooltip>
      </div>

      <div class="lds-pan-zoom-stage__cell lds-pan-zoom-stage__left">
        <Tooltip content={panLeftLabel} placement="left">
          <IconButton
            icon="chevron-left"
            label={panLeftLabel}
            variant="ghost"
            size="compact"
            onclick={() => panBy(-panStep, 0)}
          />
        </Tooltip>
      </div>

      <div class="lds-pan-zoom-stage__cell lds-pan-zoom-stage__reset">
        <Tooltip content={`${resetLabel} (${scalePercent}%)`} placement="top">
          <IconButton
            icon="repeat"
            label={resetLabel}
            variant="ghost"
            size="compact"
            onclick={reset}
          />
        </Tooltip>
      </div>

      <div class="lds-pan-zoom-stage__cell lds-pan-zoom-stage__right">
        <Tooltip content={panRightLabel} placement="right">
          <IconButton
            icon="chevron-right"
            label={panRightLabel}
            variant="ghost"
            size="compact"
            onclick={() => panBy(panStep, 0)}
          />
        </Tooltip>
      </div>

      <div class="lds-pan-zoom-stage__cell lds-pan-zoom-stage__down">
        <Tooltip content={panDownLabel} placement="bottom">
          <IconButton
            icon="chevron-down"
            label={panDownLabel}
            variant="ghost"
            size="compact"
            onclick={() => panBy(0, panStep)}
          />
        </Tooltip>
      </div>

      <div class="lds-pan-zoom-stage__cell lds-pan-zoom-stage__zoom-out">
        <Tooltip content={zoomOutLabel} placement="bottom">
          <IconButton
            icon="search-minus"
            label={zoomOutLabel}
            variant="ghost"
            size="compact"
            disabled={scale <= minScale}
            onclick={() => zoomAroundCenter(1 / zoomStep)}
          />
        </Tooltip>
      </div>
    </div>
  {/if}
</div>

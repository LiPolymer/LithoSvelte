export interface PanZoomPoint {
  x: number
  y: number
}

export interface PanZoomTransform {
  scale: number
  panX: number
  panY: number
}

export interface PointZoomInput {
  clientX: number
  clientY: number
  centerX: number
  centerY: number
  scale: number
  panX: number
  panY: number
  nextScale: number
  snapToUnit?: boolean
}

export interface WheelPanZoomInput {
  clientX: number
  clientY: number
  centerX: number
  centerY: number
  deltaY: number
  scale: number
  panX: number
  panY: number
  minScale: number
  maxScale: number
  stepFactor?: number
  snapToUnit?: boolean
}

export interface PinchPanZoomInput {
  prevA: PanZoomPoint
  prevB: PanZoomPoint
  nextA: PanZoomPoint
  nextB: PanZoomPoint
  centerX: number
  centerY: number
  scale: number
  panX: number
  panY: number
  minScale: number
  maxScale: number
}

/** Clamps scale to `[minScale, maxScale]` rounded to 3 decimal places. */
export function clampPanZoomScale(
  value: number,
  minScale: number,
  maxScale: number,
): number {
  const low = Math.min(minScale, maxScale)
  const high = Math.max(minScale, maxScale)
  return Math.min(high, Math.max(low, Math.round(value * 1000) / 1000))
}

/** Computes a new pan/scale transform keeping `(clientX, clientY)` anchored in place. */
export function zoomAtPoint(input: PointZoomInput): PanZoomTransform | null {
  if (input.nextScale === input.scale || input.scale <= 0) return null

  const cursorX = input.clientX - input.centerX
  const cursorY = input.clientY - input.centerY
  const ratio = input.nextScale / input.scale

  let panX = cursorX - (cursorX - input.panX) * ratio
  let panY = cursorY - (cursorY - input.panY) * ratio

  if (input.snapToUnit && input.nextScale === 1) {
    if (Math.abs(panX) < 0.75 && Math.abs(panY) < 0.75) {
      panX = 0
      panY = 0
    }
  }

  return { scale: input.nextScale, panX, panY }
}

/** Computes wheel zoom centered on the cursor with optional snap-to-1x detent. */
export function computeWheelPanZoom(
  input: WheelPanZoomInput,
): PanZoomTransform | null {
  if (input.deltaY === 0) return null

  const stepFactor = input.stepFactor ?? 1.12
  const factor = input.deltaY < 0 ? stepFactor : 1 / stepFactor
  let nextScale = clampPanZoomScale(
    input.scale * factor,
    input.minScale,
    input.maxScale,
  )

  if (
    input.snapToUnit &&
    ((input.scale > 1 && nextScale < 1) || (input.scale < 1 && nextScale > 1))
  ) {
    nextScale = 1
  }

  return zoomAtPoint({
    clientX: input.clientX,
    clientY: input.clientY,
    centerX: input.centerX,
    centerY: input.centerY,
    scale: input.scale,
    panX: input.panX,
    panY: input.panY,
    nextScale,
    snapToUnit: input.snapToUnit,
  })
}

/** Computes combined scale and translation for a two-finger pinch gesture. */
export function computePinchPanZoom(
  input: PinchPanZoomInput,
): PanZoomTransform | null {
  const prevDist = Math.hypot(
    input.prevB.x - input.prevA.x,
    input.prevB.y - input.prevA.y,
  )
  const nextDist = Math.hypot(
    input.nextB.x - input.nextA.x,
    input.nextB.y - input.nextA.y,
  )
  if (prevDist <= 4 || nextDist <= 4 || input.scale <= 0) return null

  const prevMidX = (input.prevA.x + input.prevB.x) / 2
  const prevMidY = (input.prevA.y + input.prevB.y) / 2
  const nextMidX = (input.nextA.x + input.nextB.x) / 2
  const nextMidY = (input.nextA.y + input.nextB.y) / 2

  const low = Math.min(input.minScale, input.maxScale)
  const high = Math.max(input.minScale, input.maxScale)
  const nextScale = Math.min(
    high,
    Math.max(low, input.scale * (nextDist / prevDist)),
  )
  const ratio = nextScale / input.scale

  const prevLocalX = prevMidX - input.centerX
  const prevLocalY = prevMidY - input.centerY
  const nextLocalX = nextMidX - input.centerX
  const nextLocalY = nextMidY - input.centerY

  return {
    scale: nextScale,
    panX: nextLocalX - (prevLocalX - input.panX) * ratio,
    panY: nextLocalY - (prevLocalY - input.panY) * ratio,
  }
}

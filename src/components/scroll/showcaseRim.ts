// Pure logic for the Showcase rim: one horizontal track of demos where the active
// demo sits at the horizon apex and the others fall away along the arc.

export function wrapRimIndex(index: number, total: number): number {
  if (total <= 0) return 0
  return ((index % total) + total) % total
}

// Signed distance of a marker from the apex, by the shortest way round the track.
// With an even total the far side is on the left (-total / 2).
export function getRimOffset(index: number, activeIndex: number, total: number): number {
  if (total <= 0) return 0
  let offset = wrapRimIndex(index - activeIndex, total)
  if (offset >= total / 2) offset -= total
  return offset
}

export function getRimIndexForKey(activeIndex: number, key: string, total: number): number | null {
  if (total <= 0) return null
  if (key === "ArrowRight") return wrapRimIndex(activeIndex + 1, total)
  if (key === "ArrowLeft") return wrapRimIndex(activeIndex - 1, total)
  if (key === "Home") return 0
  if (key === "End") return total - 1
  return null
}

export interface RimWheelInput { deltaX: number; deltaY: number; deltaMode?: number; shiftKey?: boolean }

// A sideways wheel, a sideways trackpad swipe, or shift plus a vertical mouse wheel.
// Returns the sideways amount in pixels, or 0 when the page should scroll instead.
export function getRimWheelDelta(e: RimWheelInput): number {
  const shifted = !!e.shiftKey && !e.deltaX && !!e.deltaY
  const sideways = shifted || (Math.abs(e.deltaX) >= 2 && Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.2)
  if (!sideways) return 0
  return (shifted ? e.deltaY : e.deltaX) * (e.deltaMode === 1 ? 16 : 1)
}

export const RIM_WHEEL_THRESHOLD = 40
export const RIM_WHEEL_IDLE_MS = 160
export const RIM_WHEEL_LOCK_MS = 650

// Turns a stream of sideways wheel deltas into single steps: one step each time the
// travel passes the threshold, then nothing more from the same gesture (a trackpad
// keeps sending momentum) until the wheel rests or the lock time has passed.
export function createRimWheelStepper() {
  let amount = 0
  let lastEvent = -1e9
  let lastStep = -1e9
  return function step(delta: number, now: number): -1 | 0 | 1 {
    const idle = now - lastEvent > RIM_WHEEL_IDLE_MS
    lastEvent = now
    if (idle) amount = 0
    if (!idle && now - lastStep < RIM_WHEEL_LOCK_MS) return 0
    amount += delta
    if (Math.abs(amount) < RIM_WHEEL_THRESHOLD) return 0
    const dir = amount > 0 ? 1 : -1
    amount = 0
    lastStep = now
    return dir
  }
}

// A touch swipe or a pointer drag along the rim. Dragging left brings the next demo in.
export function getRimSwipeStep(dx: number, dy: number): -1 | 0 | 1 {
  if (Math.abs(dx) <= 45 || Math.abs(dx) <= Math.abs(dy) * 1.2) return 0
  return dx < 0 ? 1 : -1
}

export interface GalaxyFlightHost {
  getScrollY: () => number
  setScrollY: (y: number) => void
  now?: () => number
  requestFrame?: (cb: (timestamp: number) => void) => number
  cancelFrame?: (id: number) => void
}

export interface FlyOptions {
  stops: number
  reducedMotion?: boolean
  onComplete?: () => void
}

export interface GalaxyFlightController {
  flyTo: (targetY: number, options: FlyOptions) => void
  cancel: () => void
  isFlying: () => boolean
}

export function easeInOutQuint(t: number): number {
  const x = Math.max(0, Math.min(1, t))
  return x < 0.5 ? 16 * x * x * x * x * x : 1 - Math.pow(-2 * x + 2, 5) / 2
}

/**
 * Duration scales smoothly with the number of galaxy stations crossed so
 * short hops feel snappy (~850ms) and cross-galaxy warps feel cinematic (~2.1s).
 */
export function flightDurationMs(stops: number): number {
  const count = Math.max(1, Math.abs(stops))
  return Math.min(2150, Math.max(720, Math.round(640 + count * 170)))
}

export function createGalaxyFlight(host: GalaxyFlightHost): GalaxyFlightController {
  const now = host.now ?? (() => (typeof performance !== "undefined" ? performance.now() : Date.now()))
  const requestFrame = host.requestFrame ?? (cb => window.requestAnimationFrame(cb))
  const cancelFrame = host.cancelFrame ?? (id => window.cancelAnimationFrame(id))

  let frameId: number | null = null
  let active = false

  function cancel() {
    if (frameId !== null) {
      cancelFrame(frameId)
      frameId = null
    }
    active = false
  }

  function flyTo(targetY: number, options: FlyOptions) {
    cancel()
    const startY = host.getScrollY()
    const delta = targetY - startY

    if (options.reducedMotion || Math.abs(delta) < 2) {
      host.setScrollY(targetY)
      options.onComplete?.()
      return
    }

    const duration = flightDurationMs(options.stops)
    const startTime = now()
    active = true

    const tick = (timestamp: number) => {
      if (!active) return
      const elapsed = Math.max(0, timestamp - startTime)
      const progress = Math.min(1, elapsed / duration)
      const nextY = startY + delta * easeInOutQuint(progress)
      host.setScrollY(nextY)

      if (progress >= 1) {
        frameId = null
        active = false
        options.onComplete?.()
        return
      }
      frameId = requestFrame(tick)
    }

    frameId = requestFrame(tick)
  }

  return {
    flyTo,
    cancel,
    isFlying: () => active,
  }
}

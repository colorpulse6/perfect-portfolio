/**
 * How the scroll home moves between stations when the visitor did not scroll there:
 * a nav jump, or a phone settling on a station after a swipe.
 *
 * The stations are pinned, so the page's scroll position is invisible. A jump writes
 * the final scroll position at once and then plays one short move on screen. Scroll
 * and picture can never disagree about where the visitor is, and scrolling during the
 * move simply shifts where it ends.
 */

/** Past this far beyond a station it can no longer be seen (it has flown by). */
export const GONE_BEHIND = 0.42
/** Further ahead than this a station cannot be seen yet. */
export const GONE_AHEAD = 0.65
/** Calm motion only crossfades, and is dark either side of this. */
export const GONE_CALM = 0.48

/** Moves at once and lands softly: no wait after the click. */
export function easeOutCubic(t: number): number {
  const x = Math.max(0, Math.min(1, t))
  return 1 - Math.pow(1 - x, 3)
}

export interface Travel {
  readonly from: number
  readonly to: number
  readonly durationMs: number
  /** Scenes actually shown on the way; the stations in between are skipped. */
  readonly length: number
  /** Position at progress t (0 to 1). `drift` is how far the visitor has scrolled since. */
  at(t: number, drift?: number): number
}

/** Leave the station on screen, skip everything between, arrive at the target. */
export function planTravel(from: number, to: number, calm = false): Travel {
  const dir = to >= from ? 1 : -1
  const near = Math.round(from)
  const leaveBy = calm ? GONE_CALM : dir > 0 ? GONE_BEHIND : GONE_AHEAD
  const arriveBy = calm ? GONE_CALM : dir > 0 ? GONE_AHEAD : GONE_BEHIND
  const leave = dir > 0 ? Math.max(from, near + leaveBy) : Math.min(from, near - leaveBy)
  const arrive = to - dir * arriveBy
  const skips = dir * (arrive - leave) > 0
  const first = skips ? Math.abs(leave - from) : Math.abs(to - from)
  const length = skips ? first + arriveBy : first
  return {
    from,
    to,
    length,
    durationMs: Math.round(calm ? 260 : Math.max(280, Math.min(720, 300 + 400 * length))),
    at(t, drift = 0) {
      const eased = easeOutCubic(t), gone = eased * length
      if (eased === 0) return from
      const base = !skips || gone < first ? from + dir * gone : arrive + dir * (gone - first)
      return base + drift * eased
    },
  }
}

/** A swipe shorter than this share of a station's scroll length returns to where it began. */
export const SWIPE_MIN = 0.05
/** A long swipe that runs this far past a station carries on to the next one. */
export const SWIPE_CARRY = 0.25

/** Tracks an active touch swipe and its pending post-momentum settle. */
export interface SwipeState {
  live: boolean
  down: boolean
  caught: boolean
  start: number
  y: number
}

/**
 * Starts a touch gesture. Any new touch after fingers were lifted resets the swipe
 * origin, even if a previous settle timer was still pending, so a catch-and-reverse
 * settles in the new direction rather than the earlier one. If the new touch caught
 * an unsettled swipe off a station, `caught` remembers that releasing without moving
 * must still settle onto a station instead of resting between two. Adding a second
 * finger while already touching keeps the current origin.
 */
export function beginSwipeTouch(state: SwipeState, scrollPos: number, scrollY: number, touchCount: number): void {
  if (!state.down) {
    const offStation = Math.abs(scrollPos - Math.round(scrollPos)) > 0.005
    const movedBeforeCatch = state.live && (state.caught || Math.abs(scrollY - state.y) >= 2 || offStation)
    state.live = true
    state.caught = movedBeforeCatch
    state.start = scrollPos
    state.y = scrollY
  }
  state.down = touchCount > 0
}

/** Whether a finished touch gesture moved the page or caught an unsettled swipe. */
export function shouldSettleSwipe(state: Pick<SwipeState, "caught" | "y">, scrollY: number): boolean {
  return state.caught || Math.abs(scrollY - state.y) >= 2
}

/**
 * The station a finished swipe settles on. It always moves at least one station in the
 * direction of the swipe, and never against it.
 */
export function settleStation(start: number, end: number, count: number): number {
  const clamp = (i: number) => Math.max(0, Math.min(count - 1, i))
  const moved = end - start, home = Math.round(start)
  if (Math.abs(moved) < SWIPE_MIN) return clamp(home)
  if (moved > 0) {
    const base = Math.floor(end)
    return clamp(Math.max(home + 1, end - base > SWIPE_CARRY ? base + 1 : base))
  }
  const base = Math.ceil(end)
  return clamp(Math.min(home - 1, base - end > SWIPE_CARRY ? base - 1 : base))
}

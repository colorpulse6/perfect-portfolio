/**
 * Tracks a newsletter issue aligned in plain mode before web fonts finish loading.
 * Stationary inputs (taps or wheels that do not move scrollY) leave the pending target
 * intact; a newer newsletter selection updates the target; explicit navigation elsewhere
 * or an actual scroll position change cancels it so post-font realignment never undoes
 * a newer destination.
 */
export interface PlainIssueAlignState {
  fontsReady: boolean
  issueIndex: number
  alignedY: number
}

export function createPlainIssueAlign(): PlainIssueAlignState {
  return { fontsReady: false, issueIndex: -1, alignedY: 0 }
}

export function markPlainIssueAligned(state: PlainIssueAlignState, issueIndex: number, scrollY: number): void {
  if (state.fontsReady) {
    state.issueIndex = -1
    return
  }
  state.issueIndex = issueIndex
  state.alignedY = scrollY
}

export function cancelPlainIssueAlign(state: PlainIssueAlignState): void {
  state.issueIndex = -1
}

export function handlePlainScroll(state: PlainIssueAlignState, scrollY: number): void {
  if (state.issueIndex >= 0 && Math.abs(scrollY - state.alignedY) > 2) {
    state.issueIndex = -1
  }
}

export function consumePlainIssueOnFontsReady(state: PlainIssueAlignState, scrollY: number): number {
  state.fontsReady = true
  const target = state.issueIndex >= 0 && Math.abs(scrollY - state.alignedY) <= 2 ? state.issueIndex : -1
  state.issueIndex = -1
  return target
}

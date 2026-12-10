// Visual arc order places the primary live demo (index 0) at the glowing horizon apex.
export const SHOWCASE_RIM_INDICES = [1, 2, 0, 3] as const

export function getNextExtraDemoIndex(activeIndex: number, total: number): number {
  const start = SHOWCASE_RIM_INDICES.length
  const extraCount = total - start
  if (extraCount <= 0) return 0
  if (activeIndex < start || activeIndex >= total) return start
  return start + ((activeIndex - start + 1) % extraCount)
}

export function getNextRimSlotPosition(currentPos: number, key: string, slotCount: number): number | null {
  if (slotCount <= 0) return null
  if (key === "ArrowRight") return (currentPos + 1) % slotCount
  if (key === "ArrowLeft") return (currentPos - 1 + slotCount) % slotCount
  if (key === "Home") return 0
  if (key === "End") return slotCount - 1
  return null
}

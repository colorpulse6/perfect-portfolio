export const MOTION_STORAGE_KEY = "ss-reduce-motion"

export interface StorageLike {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

export function getBrowserStorage(host?: { readonly localStorage?: StorageLike } | null): StorageLike | null {
  const target = host === undefined ? (typeof window !== "undefined" ? window : null) : host
  if (!target) return null
  try {
    return target.localStorage ?? null
  } catch {
    // Blocked storage can throw SecurityError when reading the localStorage getter itself.
    return null
  }
}

export function readStoredMotion(storage: StorageLike | null | undefined): boolean | null {
  if (!storage) return null
  try {
    const value = storage.getItem(MOTION_STORAGE_KEY)
    if (value === "1" || value === "true") return true
    if (value === "0" || value === "false") return false
  } catch {
    // Private browsing or blocked storage: fall back to system preference.
  }
  return null
}

export function writeStoredMotion(storage: StorageLike | null | undefined, reduced: boolean): void {
  if (!storage) return
  try {
    storage.setItem(MOTION_STORAGE_KEY, reduced ? "1" : "0")
  } catch {
    // Ignore storage quota or sandbox errors.
  }
}

export function resolveInitialReducedMotion(options: {
  queryRm: boolean
  stored: boolean | null
  prefersReduced: boolean
}): boolean {
  if (options.queryRm) return true
  if (options.stored !== null) return options.stored
  return options.prefersReduced
}

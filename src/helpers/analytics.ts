type AnalyticsProps = Record<string, string | number | boolean | null | undefined>

interface PostHogLike {
  init: (apiKey: string, config: Record<string, unknown>) => void
  capture: (event: string, properties?: AnalyticsProps) => void
}

export interface InitAnalyticsOptions {
  apiKey?: string
  apiHost?: string
  uiHost?: string
}

export interface TrackEventOptions {
  flush?: boolean
}

interface QueuedEvent {
  event: string
  props?: AnalyticsProps
  timestamp: string
}

let client: PostHogLike | null = null
let initPromise: Promise<boolean> | null = null
let pagehideBound = false
const pendingQueue: QueuedEvent[] = []
const MAX_QUEUED_EVENTS = 40
let memoryDistinctId: string | null = null

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof document !== "undefined"
}

function readPostHogKey(): string {
  return (typeof process !== "undefined" && process.env && process.env.GATSBY_POSTHOG_KEY ? process.env.GATSBY_POSTHOG_KEY : "").trim()
}

function readPostHogHost(): string {
  return (typeof process !== "undefined" && process.env && process.env.GATSBY_POSTHOG_HOST ? process.env.GATSBY_POSTHOG_HOST : "").trim()
}

function readPostHogUiHost(): string {
  return (typeof process !== "undefined" && process.env && process.env.GATSBY_POSTHOG_UI_HOST ? process.env.GATSBY_POSTHOG_UI_HOST : "").trim()
}

function resolveApiHost(override?: string): string {
  const configured = (override ?? readPostHogHost()).trim()
  if (configured) return configured.replace(/\/+$/, "")
  if (isBrowser() && (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1")) {
    return "https://eu.i.posthog.com"
  }
  return "/ingest"
}

function getMemoryDistinctId(): string {
  if (memoryDistinctId) return memoryDistinctId
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    memoryDistinctId = `anon_${crypto.randomUUID()}`
  } else {
    memoryDistinctId = `anon_${Math.random().toString(36).slice(2)}_${Date.now().toString(36)}`
  }
  return memoryDistinctId
}

export function buildBatchPayload(
  apiKey: string,
  events: readonly QueuedEvent[],
  distinctId = getMemoryDistinctId()
): string {
  return JSON.stringify({
    api_key: apiKey,
    batch: events.map(item => ({
      event: item.event,
      timestamp: item.timestamp,
      properties: {
        distinct_id: distinctId,
        $process_person_profile: false,
        ...item.props,
      },
    })),
  })
}

export function flushPendingWithBeacon(options: { apiKey?: string; apiHost?: string } = {}): boolean {
  if (!isBrowser() || client || pendingQueue.length === 0) return false
  const apiKey = (options.apiKey ?? readPostHogKey()).trim()
  if (!apiKey) return false

  const batch = pendingQueue.splice(0, pendingQueue.length)
  const url = `${resolveApiHost(options.apiHost)}/batch/`
  const payload = buildBatchPayload(apiKey, batch)

  if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
    const blob = new Blob([payload], { type: "application/json" })
    if (navigator.sendBeacon(url, blob)) return true
  }

  if (typeof fetch === "function") {
    void fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    }).catch(() => undefined)
    return true
  }
  return false
}

export async function initAnalytics(options: InitAnalyticsOptions = {}): Promise<boolean> {
  if (!isBrowser()) return false
  const apiKey = (options.apiKey ?? readPostHogKey()).trim()
  if (!apiKey) return false
  if (client) return true
  if (initPromise) return initPromise

  const apiHost = resolveApiHost(options.apiHost)
  const uiHost = (options.uiHost ?? readPostHogUiHost()) || "https://eu.posthog.com"

  if (!pagehideBound) {
    pagehideBound = true
    window.addEventListener("pagehide", () => {
      flushPendingWithBeacon({ apiKey, apiHost })
    })
  }

  initPromise = import("posthog-js")
    .then(mod => {
      const ph = (mod.default ?? mod) as unknown as PostHogLike
      ph.init(apiKey, {
        api_host: apiHost,
        ui_host: uiHost,
        persistence: "memory",
        person_profiles: "identified_only",
        autocapture: false,
        capture_pageview: false,
        capture_pageleave: false,
        disable_session_recording: false,
        session_recording: {
          maskAllInputs: true,
          blockClass: "ph-no-capture",
        },
      })
      client = ph
      while (pendingQueue.length > 0) {
        const next = pendingQueue.shift()
        if (next) ph.capture(next.event, next.props)
      }
      return true
    })
    .catch(() => {
      initPromise = null
      return false
    })

  return initPromise
}

export function trackEvent(event: string, props?: AnalyticsProps, options?: TrackEventOptions): void {
  if (!isBrowser()) return
  if (client) {
    client.capture(event, props)
    return
  }
  const apiKey = readPostHogKey()
  if (!apiKey) return
  if (pendingQueue.length < MAX_QUEUED_EVENTS) {
    pendingQueue.push({ event, props, timestamp: new Date().toISOString() })
  }
  if (options?.flush) {
    flushPendingWithBeacon({ apiKey })
  }
}

export function trackPageView(pathname: string): void {
  if (!isBrowser()) return
  let referrerHost = ""
  try {
    if (document.referrer) referrerHost = new URL(document.referrer).hostname
  } catch {
    referrerHost = ""
  }
  trackEvent("$pageview", {
    $current_url: window.location.href,
    pathname,
    referrer_host: referrerHost || undefined,
  })
}

export type SceneVisitMethod = "scroll" | "gravity_field" | "hud_nav" | "cta"

export function createSceneTracker(
  totalScenes: number,
  emit: (event: string, props: AnalyticsProps) => void = trackEvent
) {
  const seen = new Set<string>()
  let maxSceneIndex = 0

  return {
    visit(sceneId: string, sceneIndex: number, method: SceneVisitMethod = "scroll") {
      if (sceneIndex > maxSceneIndex) maxSceneIndex = sceneIndex
      if (seen.has(sceneId)) return
      seen.add(sceneId)
      emit("scene_reached", {
        scene_id: sceneId,
        scene_index: sceneIndex,
        scene_number: sceneIndex + 1,
        total_scenes: totalScenes,
        max_scene_reached: maxSceneIndex,
        method,
      })
    },
    reset() {
      seen.clear()
      maxSceneIndex = 0
    },
  }
}

import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { buildBatchPayload, createSceneTracker, initAnalytics, trackEvent } from "../src/helpers/analytics.ts"

test("analytics is a safe no-op without a browser or PostHog key", async () => {
  const initialized = await initAnalytics({ apiKey: "" })
  assert.equal(initialized, false)
  assert.doesNotThrow(() => trackEvent("test_event", { ok: true }))
})

test("buildBatchPayload formats cookieless PostHog batch events for beacon flush", () => {
  const raw = buildBatchPayload(
    "phc_test_key",
    [{ event: "showcase_open", props: { source: "showcase_scene" }, timestamp: "2026-12-10T15:00:00.000Z" }],
    "anon_test"
  )
  const parsed = JSON.parse(raw)
  assert.equal(parsed.api_key, "phc_test_key")
  assert.equal(parsed.batch.length, 1)
  assert.equal(parsed.batch[0].event, "showcase_open")
  assert.equal(parsed.batch[0].properties.distinct_id, "anon_test")
  assert.equal(parsed.batch[0].properties.$process_person_profile, false)
  assert.equal(parsed.batch[0].properties.source, "showcase_scene")
})

test("createSceneTracker records each scene once and tracks deepest reach", () => {
  const captured: Array<{ event: string; props: Record<string, unknown> }> = []
  const tracker = createSceneTracker(12, (event, props) => captured.push({ event, props }))

  tracker.visit("hero", 0, "scroll")
  tracker.visit("hero", 0, "scroll")
  tracker.visit("showcase", 3, "gravity_field")
  tracker.visit("about", 1, "scroll")

  assert.equal(captured.length, 3)
  assert.deepEqual(captured.map(c => c.props.scene_id), ["hero", "showcase", "about"])
  assert.equal(captured[1].props.method, "gravity_field")
  assert.equal(captured[1].props.max_scene_reached, 3)
  assert.equal(captured[2].props.max_scene_reached, 3)
})

test("netlify.toml proxies PostHog ingestion first-party under /ingest/", () => {
  const toml = readFileSync(new URL("../netlify.toml", import.meta.url), "utf8")
  assert.match(toml, /from = "\/ingest\/static\/\*"/)
  assert.match(toml, /from = "\/ingest\/\*"/)
  assert.match(toml, /status = 200/)
})

test("analytics reads Gatsby env variables statically so Webpack DefinePlugin inlines them", () => {
  const src = readFileSync(new URL("../src/helpers/analytics.ts", import.meta.url), "utf8")
  assert.match(src, /process\.env\.GATSBY_POSTHOG_KEY/)
  assert.match(src, /process\.env\.GATSBY_POSTHOG_HOST/)
  assert.doesNotMatch(src, /process\.env\[/)
})

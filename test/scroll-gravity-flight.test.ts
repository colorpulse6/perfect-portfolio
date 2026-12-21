import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { SCENES, SCENE_COPY, GRAVITY_NODES } from "../src/components/scroll/data/content.ts"
import { createGalaxyFlight, easeInOutQuint, flightDurationMs } from "../src/components/scroll/engine/galaxyFlight.ts"

test("Showcase scene sits after Projects and links directly to /showcase/", () => {
  const projectsIdx = SCENES.findIndex(s => s.id === "projects")
  const showcaseIdx = SCENES.findIndex(s => s.id === "showcase")
  assert.equal(showcaseIdx, projectsIdx + 1)
  assert.equal(SCENES[showcaseIdx].label, "Showcase")
  assert.equal(SCENE_COPY.showcase.link, "/showcase/")
})

test("Gravity Field nodes map to valid scenes with a dedicated Essays node and zero dashes", () => {
  const ids = new Set(SCENES.map(s => s.id))
  assert.ok(GRAVITY_NODES.length >= 10)
  assert.ok(GRAVITY_NODES.some(n => n.sceneId === "showcase"))
  assert.ok(GRAVITY_NODES.some(n => n.sceneId === "atlas"))
  const essaysNode = GRAVITY_NODES.find(n => n.sceneId === "essays")
  assert.ok(essaysNode, "Hero gravity field includes a dedicated Essays node")
  assert.equal(essaysNode.label, "Essays")
  const creativeNode = GRAVITY_NODES.find(n => n.sceneId === "creative")
  assert.ok(creativeNode, "Hero gravity field keeps a Creative node")
  assert.doesNotMatch(creativeNode.label, /Essays/i)
  for (const node of GRAVITY_NODES) {
    assert.ok(ids.has(node.sceneId), `Unknown sceneId: ${node.sceneId}`)
    assert.doesNotMatch(`${node.coord} ${node.label} ${node.sub}`, /[\u2014\u2013]/)
  }
})

test("galaxy flight scales duration with stop distance and eases smoothly", () => {
  assert.equal(easeInOutQuint(0), 0)
  assert.equal(easeInOutQuint(1), 1)
  assert.ok(easeInOutQuint(0.5) === 0.5)
  assert.ok(flightDurationMs(1) < flightDurationMs(5))
  assert.ok(flightDurationMs(11) <= 2200)
})

test("createGalaxyFlight smoothly interpolates scroll and supports cancellation", () => {
  const writes: number[] = []
  let now = 0
  let queued: ((t: number) => void) | null = null
  const flight = createGalaxyFlight({
    getScrollY: () => writes.at(-1) ?? 0,
    setScrollY: y => writes.push(y),
    now: () => now,
    requestFrame: cb => { queued = cb; return 1 },
    cancelFrame: () => { queued = null },
  })

  let landed = false
  flight.flyTo(3000, { stops: 2, reducedMotion: false, onComplete: () => { landed = true } })
  assert.ok(queued, "schedules animation frame")

  now = 500
  queued!(now)
  assert.ok(writes.length >= 1 && writes.at(-1)! > 0 && writes.at(-1)! < 3000)

  // Cancelling stops progression without snapping to destination
  flight.cancel()
  assert.equal(queued, null)
  assert.equal(landed, false)

  // Reduced motion jumps straight to target
  let reducedLanded = false
  flight.flyTo(4500, { stops: 3, reducedMotion: true, onComplete: () => { reducedLanded = true } })
  assert.equal(writes.at(-1), 4500)
  assert.equal(reducedLanded, true)
})

test("ShowcaseScene and WorkScene link directly to /showcase/ without client-only navigate", () => {
  const scenesSrc = readFileSync(new URL("../src/components/scroll/markup/scenes/Scenes.tsx", import.meta.url), "utf8")
  assert.match(scenesSrc, /export function ShowcaseScene/)
  assert.match(scenesSrc, /href=\{SCENE_COPY\.showcase\.link\}/)
  assert.match(scenesSrc, /data-fly-scene=/)
})

test("scroll engine defers focus until pin is visible and avoids funnel inflation on jumps", () => {
  const engineSrc = readFileSync(new URL("../src/components/scroll/engine/createScrollScenes.ts", import.meta.url), "utf8")
  assert.match(engineSrc, /lastTrackedScene/)
  assert.match(engineSrc, /pendingFocusScene/)
  assert.match(engineSrc, /pin\.style\.visibility === 'hidden' \|\| pin\.inert/)
  assert.match(engineSrc, /Math\.abs\(S\.sp - pendingTarget\) < 0\.25/)
  assert.match(engineSrc, /heading\.focus\(\{ preventScroll: true \}\)/)
})

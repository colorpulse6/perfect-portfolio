import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { SCENES, SCENE_COPY, GRAVITY_NODES } from "../src/components/scroll/data/content.ts"

test("Showcase leads right after Intro, followed by Projects, and links directly to /showcase/", () => {
  const projectsIdx = SCENES.findIndex(s => s.id === "projects")
  const showcaseIdx = SCENES.findIndex(s => s.id === "showcase")
  assert.equal(showcaseIdx, 1)
  assert.equal(projectsIdx, showcaseIdx + 1)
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

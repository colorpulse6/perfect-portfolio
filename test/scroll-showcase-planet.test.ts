import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { SHOWCASE_DEMOS, SCENE_COPY } from "../src/components/scroll/data/content.ts"

test("SHOWCASE_DEMOS lists Ostra Supply live plus upcoming slots with clean copy", () => {
  assert.ok(SHOWCASE_DEMOS.length >= 5, "should expose at least five horizon slots")
  const live = SHOWCASE_DEMOS.filter(d => d.status === "live")
  assert.ok(live.length >= 1, "at least one live demo")
  assert.equal(live[0].slug, "ostra-supply")
  assert.equal(live[0].brand, "Ostra Supply")
  assert.ok(live[0].link.startsWith("/showcase/"))

  for (const demo of SHOWCASE_DEMOS) {
    assert.ok(demo.num.length === 2, `${demo.slug}: two-digit slot num`)
    assert.ok(demo.shortLabel.length > 0, `${demo.slug}: shortLabel for rim beacon`)
    assert.doesNotMatch(`${demo.brand} ${demo.title} ${demo.pitch} ${demo.shortLabel}`, /[\u2014\u2013]/)
  }
})

test("ShowcaseScene renders the Horizon Limb planet, beacon card, and rim selector", () => {
  const scenesSrc = readFileSync(new URL("../src/components/scroll/markup/scenes/Scenes.tsx", import.meta.url), "utf8")
  const cssSrc = readFileSync(new URL("../src/components/scroll/scroll.css", import.meta.url), "utf8")

  assert.match(scenesSrc, /showcase-horizon/)
  assert.match(scenesSrc, /showcase-beacon/)
  assert.match(scenesSrc, /showcase-beacon-panel/)
  assert.match(scenesSrc, /aria-controls="showcase-beacon-panel"/)
  assert.match(scenesSrc, /showcase-rim/)
  assert.match(scenesSrc, /SHOWCASE_DEMOS/)
  assert.match(scenesSrc, /href=\{SCENE_COPY\.showcase\.link\}/)
  assert.equal(SCENE_COPY.showcase.link, "/showcase/")
  assert.match(cssSrc, /\.ss #showcase \.showcase-horizon/)
  assert.match(cssSrc, /\.ss #showcase \.showcase-beacon[\s\S]*?box-sizing:\s*border-box/)
  assert.match(cssSrc, /\.ss #showcase \.showcase-rim/)
})

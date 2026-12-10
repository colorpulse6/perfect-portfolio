import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { SHOWCASE_DEMOS, SCENE_COPY } from "../src/components/scroll/data/content.ts"
import { SHOWCASE_RIM_INDICES, getNextExtraDemoIndex, getNextRimSlotPosition } from "../src/components/scroll/showcaseRim.ts"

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

test("getNextExtraDemoIndex cycles planned slots 05 -> 06 -> 07 -> 08 -> 05", () => {
  const sequence: string[] = []
  let idx = 0
  for (let i = 0; i < 5; i += 1) {
    idx = getNextExtraDemoIndex(idx, SHOWCASE_DEMOS.length)
    sequence.push(SHOWCASE_DEMOS[idx].num)
  }
  assert.deepEqual(sequence, ["05", "06", "07", "08", "05"])
})

test("getNextRimSlotPosition wraps arrow keys and supports Home/End", () => {
  assert.equal(SHOWCASE_RIM_INDICES[2], 0, "primary live demo sits at apex arc-2")
  assert.equal(getNextRimSlotPosition(0, "ArrowLeft", 5), 4)
  assert.equal(getNextRimSlotPosition(4, "ArrowRight", 5), 0)
  assert.equal(getNextRimSlotPosition(2, "Home", 5), 0)
  assert.equal(getNextRimSlotPosition(2, "End", 5), 4)
  assert.equal(getNextRimSlotPosition(2, "Tab", 5), null)
})

test("ShowcaseScene places tablist before tabpanel in DOM, restores return focus, and meets contrast", () => {
  const scenesSrc = readFileSync(new URL("../src/components/scroll/markup/scenes/Scenes.tsx", import.meta.url), "utf8")
  const cssSrc = readFileSync(new URL("../src/components/scroll/scroll.css", import.meta.url), "utf8")

  const showcaseStart = scenesSrc.indexOf("export function ShowcaseScene")
  const showcaseEnd = scenesSrc.indexOf("export function ToolsScene")
  const showcaseSlice = scenesSrc.slice(showcaseStart, showcaseEnd)

  const rimIdx = showcaseSlice.indexOf('role="tablist"')
  const panelIdx = showcaseSlice.indexOf('role="tabpanel"')
  assert.ok(rimIdx > 0 && panelIdx > rimIdx, "tablist must precede tabpanel in DOM so Tab reaches panel actions")
  assert.match(showcaseSlice, /showcase-horizon/)
  assert.match(showcaseSlice, /showcase-beacon-panel/)
  assert.match(showcaseSlice, /aria-controls="showcase-beacon-panel"/)
  assert.match(showcaseSlice, /focusPrimaryAction:\s*true/)
  assert.match(showcaseSlice, /href=\{SCENE_COPY\.showcase\.link\}/)
  assert.equal(SCENE_COPY.showcase.link, "/showcase/")

  assert.match(cssSrc, /\.ss #showcase \.showcase-horizon/)
  assert.match(cssSrc, /\.ss #showcase \.showcase-beacon[\s\S]*?order:\s*3/)
  assert.match(cssSrc, /\.ss #showcase \.showcase-beacon[\s\S]*?box-sizing:\s*border-box/)
  assert.match(cssSrc, /\.ss #showcase \.showcase-rim[\s\S]*?order:\s*4/)
  assert.doesNotMatch(cssSrc, /\.ss #showcase \.showcase-kicker\s*\{[^}]*var\(--faint\)/)
  assert.doesNotMatch(cssSrc, /\.ss #showcase \.rim-marker\s*\{[^}]*var\(--faint\)/)
})

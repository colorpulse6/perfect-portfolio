import test from "node:test"
import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import { SHOWCASE_DEMOS, SCENE_COPY } from "../src/components/scroll/data/content.ts"
import { createRimWheelStepper, getRimIndexForKey, getRimOffset, getRimSwipeStep, getRimWheelDelta, wrapRimIndex } from "../src/components/scroll/showcaseRim.ts"

test("SHOWCASE_DEMOS lists only the built demos: Ostra Supply, Gantry CBAM, KOMA, Casa Velaria, STEG, Vane and Pipwick, with clean copy", () => {
  assert.equal(SHOWCASE_DEMOS.length, 7)
  const live = SHOWCASE_DEMOS.filter(d => d.status === "live")
  assert.deepEqual(live.map(d => d.slug), ["ostra-supply", "cbam-workbench", "motion-site", "luxury-stay", "configurator", "saas-launch", "wonder-factory"])
  assert.equal(SHOWCASE_DEMOS.filter(d => d.status !== "live").length, 0, "demos that are not built stay off the planet")
  assert.equal(live[0].brand, "Ostra Supply")
  assert.equal(live[1].brand, "Gantry CBAM")
  assert.equal(live[1].link, "/showcase/cbam-workbench/")
  assert.equal(live[2].brand, "KOMA")
  assert.equal(live[2].link, "/showcase/motion-site/")
  assert.equal(live[2].image, "showcase-koma-motion.webp")
  assert.equal(live[3].brand, "Casa Velaria")
  assert.equal(live[3].num, "04")
  assert.equal(live[3].link, "/showcase/luxury-stay/")
  assert.equal(live[3].image, "showcase-casa-velaria.webp")
  assert.equal(live[4].brand, "STEG")
  assert.equal(live[4].num, "05")
  assert.equal(live[4].link, "/showcase/configurator/")
  assert.equal(live[4].image, "showcase-steg-configurator.webp")
  assert.equal(live[5].brand, "Vane")
  assert.equal(live[5].num, "06")
  assert.equal(live[5].link, "/showcase/saas-launch/")
  assert.equal(live[5].image, "showcase-vane-saas.webp")
  assert.equal(live[6].brand, "Pipwick Wonderworks")
  assert.equal(live[6].num, "07")
  assert.equal(live[6].link, "/showcase/wonder-factory/")
  assert.equal(live[6].image, "showcase-pipwick-factory.webp")

  for (const demo of SHOWCASE_DEMOS) {
    assert.ok(demo.num.length === 2, `${demo.slug}: two-digit slot num`)
    assert.ok(demo.shortLabel.length > 0, `${demo.slug}: shortLabel for rim beacon`)
    assert.doesNotMatch(`${demo.brand} ${demo.title} ${demo.pitch} ${demo.shortLabel} ${demo.category} ${demo.imageAlt ?? ""}`, /[—–]/)
    if (demo.status === "live") {
      assert.ok(demo.link.startsWith(`/showcase/${demo.slug}/`), `${demo.slug}: live demo links to its own page`)
      assert.ok(demo.image && demo.imageAlt, `${demo.slug}: live demo has a real screenshot and alt text`)
      assert.ok(existsSync(new URL(`../src/components/scroll/images/${demo.image}`, import.meta.url)), `${demo.slug}: screenshot file exists`)
    } else {
      assert.equal(demo.image, undefined, `${demo.slug}: no invented screenshot for a demo that cannot be opened`)
    }
  }
})

test("getRimOffset centres the active demo and wraps the shortest way round", () => {
  assert.equal(wrapRimIndex(-1, 8), 7)
  assert.equal(wrapRimIndex(8, 8), 0)
  assert.equal(getRimOffset(0, 0, 8), 0)
  assert.equal(getRimOffset(1, 0, 8), 1)
  assert.equal(getRimOffset(7, 0, 8), -1)
  assert.equal(getRimOffset(4, 0, 8), -4)
  assert.equal(getRimOffset(0, 7, 8), 1)
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7].map(i => getRimOffset(i, 2, 8)), [-2, -1, 0, 1, 2, 3, -4, -3])
  assert.deepEqual(SHOWCASE_DEMOS.map((_, i) => getRimOffset(i, 0, SHOWCASE_DEMOS.length)), [0, 1, 2, 3, -3, -2, -1])
})

test("getRimIndexForKey wraps arrow keys and supports Home/End", () => {
  assert.equal(getRimIndexForKey(0, "ArrowLeft", 8), 7)
  assert.equal(getRimIndexForKey(7, "ArrowRight", 8), 0)
  assert.equal(getRimIndexForKey(2, "ArrowRight", 8), 3)
  assert.equal(getRimIndexForKey(2, "Home", 8), 0)
  assert.equal(getRimIndexForKey(2, "End", 8), 7)
  assert.equal(getRimIndexForKey(2, "Tab", 8), null)
})

test("getRimWheelDelta takes sideways wheels and leaves vertical scroll to the page", () => {
  assert.equal(getRimWheelDelta({ deltaX: 0, deltaY: 120 }), 0)
  assert.equal(getRimWheelDelta({ deltaX: 10, deltaY: 30 }), 0)
  assert.equal(getRimWheelDelta({ deltaX: 1, deltaY: 0 }), 0)
  assert.equal(getRimWheelDelta({ deltaX: 30, deltaY: 4 }), 30)
  assert.equal(getRimWheelDelta({ deltaX: -30, deltaY: 4 }), -30)
  assert.equal(getRimWheelDelta({ deltaX: 0, deltaY: 100, shiftKey: true }), 100)
  assert.equal(getRimWheelDelta({ deltaX: 3, deltaY: 0, deltaMode: 1 }), 48)
})

test("createRimWheelStepper gives one step for one trackpad gesture", () => {
  const step = createRimWheelStepper()
  let now = 1000
  const steps: number[] = []
  // one swipe with momentum: 30 events, 16 ms apart, far past the threshold
  for (let i = 0; i < 30; i += 1) { steps.push(step(25, now)); now += 16 }
  assert.equal(steps.filter(s => s !== 0).length, 1)
  assert.equal(steps.find(s => s !== 0), 1)
  // a new swipe the other way after a rest
  now += 400
  const back: number[] = []
  for (let i = 0; i < 10; i += 1) { back.push(step(-25, now)); now += 16 }
  assert.deepEqual(back.filter(s => s !== 0), [-1])
  // a small nudge does nothing
  now += 400
  assert.equal(step(10, now), 0)
  // one long continuous drag keeps turning, one step per lock period
  now += 400
  let long = 0
  for (let i = 0; i < 90; i += 1) { if (step(25, now) !== 0) long += 1; now += 16 }
  assert.equal(long, 3)
})

test("getRimSwipeStep reads a sideways drag and ignores taps and vertical drags", () => {
  assert.equal(getRimSwipeStep(-80, 5), 1)
  assert.equal(getRimSwipeStep(80, 5), -1)
  assert.equal(getRimSwipeStep(-20, 0), 0)
  assert.equal(getRimSwipeStep(-60, 90), 0)
})

test("ShowcaseScene keeps tab semantics, sideways controls, screenshots, and a pin that cannot scroll", () => {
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
  assert.match(showcaseSlice, /showcase_slot_select/)
  assert.match(showcaseSlice, /aria-label="Previous demo"/)
  assert.match(showcaseSlice, /aria-label="Next demo"/)
  assert.match(showcaseSlice, /SHOWCASE_DEMOS\.map/, "every demo sits on the one rim track")
  assert.doesNotMatch(showcaseSlice, /planned`/, "the cycling '+N planned' slot is gone")
  assert.match(showcaseSlice, /loading="lazy"/)
  assert.match(showcaseSlice, /width=\{1640\}/)
  assert.match(scenesSrc, /"showcase-koma-motion\.webp":\s*komaShot/, "the KOMA screenshot is wired to its demo")
  assert.equal(SCENE_COPY.showcase.link, "/showcase/")

  assert.match(cssSrc, /\.ss #showcase \.showcase-horizon/)
  assert.match(cssSrc, /\.ss #showcase \.showcase-beacon[\s\S]*?order:\s*3/)
  assert.match(cssSrc, /\.ss #showcase \.showcase-beacon[\s\S]*?box-sizing:\s*border-box/)
  assert.match(cssSrc, /\.ss #showcase \.showcase-rimbar[\s\S]*?order:\s*4/)
  // PR 36 review: the pin must clip the horizon without becoming a scroll container,
  // and must keep its content clear of the bottom legend.
  const pinRule = cssSrc.match(/\.ss #showcase \.pin\s*\{([^}]*)\}/)
  assert.ok(pinRule, "showcase pin rule exists")
  assert.match(pinRule[1], /overflow:\s*clip/)
  assert.match(pinRule[1], /padding-bottom:[^;]*--hud-bottom/)
  assert.doesNotMatch(cssSrc, /\.ss #showcase \.showcase-kicker\s*\{[^}]*var\(--faint\)/)
  assert.doesNotMatch(cssSrc, /\.ss #showcase \.rim-marker\s*\{[^}]*var\(--faint\)/)
})

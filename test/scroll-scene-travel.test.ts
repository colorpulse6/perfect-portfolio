import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { SCENES, GRAVITY_NODES } from "../src/components/scroll/data/content.ts"
import { beginSwipeTouch, easeOutCubic, planTravel, settleStation, shouldSettleSwipe } from "../src/components/scroll/engine/sceneTravel.ts"

const samples = (from: number, to: number, calm = false) => {
  const travel = planTravel(from, to, calm)
  return Array.from({ length: 201 }, (_, i) => travel.at(i / 200))
}

test("a jump starts moving at once and lands exactly on its station", () => {
  assert.equal(easeOutCubic(0), 0)
  assert.equal(easeOutCubic(1), 1)
  for (const [from, to] of [[0, 1], [0, 11], [11, 0], [7, 6], [3.4, 9], [8.7, 2]]) {
    const travel = planTravel(from, to)
    assert.equal(travel.at(0), from)
    assert.ok(Math.abs(travel.at(1) - to) < 1e-9, `${from} to ${to}`)
    assert.ok(Math.abs(travel.at(0.1) - from) > 0.15, `${from} to ${to} hesitates`)
  }
})

test("a jump never turns back, however far it goes", () => {
  for (let from = 0; from < 12; from++) for (let to = 0; to < 12; to++) for (const calm of [false, true]) {
    if (from === to) continue
    const path = samples(from, to, calm), dir = Math.sign(to - from)
    path.slice(1).forEach((x, i) => assert.ok(dir * (x - path[i]) >= -1e-9, `${from} to ${to} reverses`))
  }
})

test("a long jump skips the stations in between and takes no longer than a short one", () => {
  const path = samples(1, 10)
  for (let station = 2; station < 10; station++) assert.ok(path.every(x => Math.abs(x - station) > 0.3), `passes station ${station}`)
  for (const [from, to] of [[0, 1], [0, 11], [11, 0]]) assert.ok(planTravel(from, to).durationMs <= 720)
})

test("scrolling during a jump moves where it ends", () => {
  const travel = planTravel(2, 8)
  assert.equal(travel.at(0, 0.4), 2)
  assert.ok(Math.abs(travel.at(1, 0.4) - 8.4) < 1e-9)
})

test("a jump starts at from even when the leave segment has zero length", () => {
  for (const [from, to, calm] of [[0.45, 5, false], [0.42, 5, false], [3.35, 0, false], [4.5, 0, true]] as const) {
    const travel = planTravel(from, to, calm)
    assert.equal(travel.at(0), from, `${from} to ${to} calm=${calm}: at(0)`)
    assert.equal(travel.at(0, 0.3), from, `${from} to ${to} calm=${calm}: at(0, drift)`)
    assert.ok(Math.abs(travel.at(1) - to) < 1e-9, `${from} to ${to} calm=${calm}: at(1)`)
    const path = samples(from, to, calm), dir = Math.sign(to - from)
    path.slice(1).forEach((x, i) => assert.ok(dir * (x - path[i]) >= -1e-9, `${from} to ${to} reverses`))
  }
})

test("an interrupted swipe resets its origin when a new touch begins during settle", () => {
  const swipe = { live: false, down: false, caught: false, start: 0, y: 0 }
  // First swipe: start at station 1, drag forward to 1.25, lift finger (live stays true while settle timer is pending)
  beginSwipeTouch(swipe, 1.0, 2700, 1)
  assert.equal(swipe.start, 1.0)
  assert.equal(swipe.down, true)
  assert.equal(swipe.caught, false)
  // Adding a second finger mid-swipe must keep the ongoing gesture's origin
  beginSwipeTouch(swipe, 1.15, 3105, 2)
  assert.equal(swipe.start, 1.0)
  assert.equal(swipe.y, 2700)
  swipe.down = false
  // Catch-and-reverse touch starts before the pending settle finishes (live is still true, down is false)
  beginSwipeTouch(swipe, 1.25, 3375, 1)
  assert.equal(swipe.start, 1.25)
  assert.equal(swipe.y, 3375)
  assert.equal(swipe.caught, true)
  assert.equal(shouldSettleSwipe(swipe, 3375), true)
  // Reversing from 1.25 back to 1.15 settles backward (0) instead of continuing forward (2) as stale start=1.0 would
  assert.equal(settleStation(1.0, 1.15, 12), 2)
  assert.equal(settleStation(swipe.start, 1.15, 12), 0)
  // Catching past midpoint (2.65) and reversing to 2.55 settles back on station 2
  swipe.down = false
  beginSwipeTouch(swipe, 2.65, 7155, 1)
  assert.equal(settleStation(swipe.start, 2.55, 12), 2)
})

test("catching a fling without moving still settles onto a station, while plain taps do not", () => {
  const tap = { live: false, down: false, caught: false, start: 0, y: 0 }
  beginSwipeTouch(tap, 2.0, 5400, 1)
  tap.down = false
  assert.equal(shouldSettleSwipe(tap, 5400), false)
  // A second tap while stationary on station 2 also does not trigger settling
  beginSwipeTouch(tap, 2.0, 5400, 1)
  tap.down = false
  assert.equal(tap.caught, false)
  assert.equal(shouldSettleSwipe(tap, 5400), false)

  // Catching a fling between stations at 1.4 and lifting without moving must still settle
  const fling = { live: false, down: false, caught: false, start: 0, y: 0 }
  beginSwipeTouch(fling, 1.0, 2700, 1)
  fling.down = false
  beginSwipeTouch(fling, 1.4, 3780, 1)
  fling.down = false
  assert.equal(fling.caught, true)
  assert.equal(shouldSettleSwipe(fling, 3780), true)
  assert.equal(settleStation(fling.start, 1.4, 12), 1)
  // Catching a second time at 1.4 before settle fires keeps caught true
  beginSwipeTouch(fling, 1.4, 3780, 1)
  fling.down = false
  assert.equal(fling.caught, true)
  assert.equal(shouldSettleSwipe(fling, 3780), true)
})

test("a swipe settles one station on in its own direction", () => {
  assert.equal(settleStation(3, 3.1, 12), 4)
  assert.equal(settleStation(3, 2.9, 12), 2)
  assert.equal(settleStation(3, 3.02, 12), 3)
  assert.equal(settleStation(3, 4.2, 12), 4)
  assert.equal(settleStation(3, 4.4, 12), 5)
  assert.equal(settleStation(3, 1.6, 12), 1)
  assert.equal(settleStation(0, -0.2, 12), 0)
  assert.equal(settleStation(11, 11.4, 12), 11)
  for (let start = 0; start < 12; start++) for (let end = 0; end <= 11; end += 0.07) {
    const moved = end - start, to = settleStation(start, end, 12)
    assert.ok(Number.isInteger(to))
    if (Math.abs(moved) >= 0.05) assert.ok(Math.sign(to - start) === Math.sign(moved), `${start} to ${end} settled on ${to}`)
  }
})

test("sections are sized in 100vh, which a phone's address bar does not change", () => {
  const css = readFileSync(new URL("../src/components/scroll/scroll.css", import.meta.url), "utf8")
  const engine = readFileSync(new URL("../src/components/scroll/engine/createScrollScenes.ts", import.meta.url), "utf8")
  assert.match(css, /\.ss \.scene \{ height: 300vh;/)
  assert.match(engine, /const unit = \$\('\.scene'\)\.offsetHeight \/ PITCH/)
  assert.doesNotMatch(engine, /PITCH \* (S\.vh|innerHeight)/)
})

test("the landing nodes run in station order and carry their station's number", () => {
  const index = (id: string) => SCENES.findIndex(scene => scene.id === id)
  assert.deepEqual(GRAVITY_NODES.map(node => node.sceneId), SCENES.slice(1).map(scene => scene.id))
  for (const node of GRAVITY_NODES) assert.ok(node.coord.startsWith(`${String(index(node.sceneId) + 1).padStart(2, "0")} · `), node.coord)
})

test("phones show the real headline text, not the particle one", () => {
  const css = readFileSync(new URL("../src/components/scroll/scroll.css", import.meta.url), "utf8")
  assert.match(css, /@media \(min-width: 769px\) and \(min-height: 501px\) \{\s*html\.ss-on:not\(\.calm\) \.ss \.pin h1, html\.ss-on:not\(\.calm\) \.ss \.pin h2 \{ opacity: 0; \}/)
  assert.doesNotMatch(css.replace(/@media \(min-width: 769px\) and \(min-height: 501px\) \{\s*html\.ss-on:not\(\.calm\) \.ss \.pin h1[^}]*\}/, ""), /html\.ss-on:not\(\.calm\) \.ss \.pin h1/)
})

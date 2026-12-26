import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { SCENES, GRAVITY_NODES } from "../src/components/scroll/data/content.ts"
import { easeOutCubic, planTravel, settleStation } from "../src/components/scroll/engine/sceneTravel.ts"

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

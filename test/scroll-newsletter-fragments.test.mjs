import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"

const read = path => readFileSync(path, "utf8")

test("newsletter issue links point at stable in-page targets while preserving issue anchors", () => {
  const scenes = read("src/components/scroll/markup/scenes/Scenes.tsx")
  const scrollScenes = read("src/components/scroll/ScrollScenes.tsx")
  assert.match(scenes, /id=\{letter\.link\.slice\(1\)\}/)
  assert.match(scenes, /id=\{`issue-\$\{letter\.num\}`\}/)
  assert.match(scrollScenes, /\.ss \.issue\[hidden\] \{ display: flex; \}/)
})

test("newsletter fragment navigation selects the matching orbit letter", () => {
  const engine = read("src/components/scroll/engine/createScrollScenes.ts")
  assert.match(engine, /LETTERS\.findIndex\(\(letter\) => letter\.link === window\.location\.hash\)/)
  assert.match(engine, /input\.listen\(window, 'hashchange', selectNewsletterFragment\)/)
  assert.match(engine, /if \(S\.frames > 0\) flyToScene\(NEWS, 'cta'\);\s*else window\.scrollTo\(\{ top: stationY\(NEWS\), behavior: 'auto' \}\)/)
})

test("newsletter chips leave modified and non-primary clicks to browser navigation", () => {
  const engine = read("src/components/scroll/engine/createScrollScenes.ts")
  assert.match(engine, /e\.metaKey \|\| e\.ctrlKey \|\| e\.shiftKey \|\| e\.altKey \|\| e\.button !== 0/)
})

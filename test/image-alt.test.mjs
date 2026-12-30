import assert from "node:assert/strict"
import fs from "node:fs"
import test from "node:test"

const scenes = fs.readFileSync("src/components/scroll/markup/scenes/Scenes.tsx", "utf8")
const letterBody = fs.readFileSync("src/components/scroll/markup/LetterBody.tsx", "utf8")
const scrollEngine = fs.readFileSync("src/components/scroll/engine/createScrollScenes.ts", "utf8")
const project = fs.readFileSync("src/components/Project.tsx", "utf8")

test("homepage content images have meaningful alternative text", () => {
  assert.match(scenes, /<span className="thumb"><img src=\{item\.image\} alt=\{item\.imageAlt\}/)
  assert.match(scenes, /<div className="project-media"><img src=\{item\.image\} alt=\{item\.imageAlt\}/)
  assert.match(scenes, /<img src=\{item\.image\} alt=\{item\.imageAlt\}/)
})

test("homepage decorative image variants remain hidden from assistive technology", () => {
  assert.match(scenes, /<span className="project-orb"><img src=\{item\.image\} alt=""/)
  assert.match(scenes, /<span className="vinyl-label"><img src=\{releaseCovers\[release\.cover\]\} alt=""/)
})

test("newsletter image descriptions are announced once", () => {
  assert.match(letterBody, /<img src=\{block\.src\} data-source-file=\{block\.file\} alt=\{block\.alt\}/)
  assert.doesNotMatch(letterBody, /\bdata-src=/)
  assert.match(letterBody, /<figcaption aria-hidden=\{Boolean\(block\.alt\)\}>\{block\.alt\}<\/figcaption>/)
})

test("expanded project detail and technology marks preserve accessible names", () => {
  assert.match(scrollEngine, /img\.alt = p\.imageAlt \|\| ''/)
  assert.match(project, /alt=\{getTechImageAlt\(imageSource\)\}/)
  assert.doesNotMatch(project, /Technology \$\{i \+ 1\}/)
})

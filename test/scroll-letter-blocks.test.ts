import test from "node:test"
import assert from "node:assert/strict"
import { letterBlocks } from "../src/components/scroll/data/letterBlocks.ts"
import { readdirSync, readFileSync } from "node:fs"

test("letter blocks preserve the supported structure and inline parts", () => {
  assert.deepEqual(letterBlocks("## Hello\n\nRead [there](https://example.com) and `code`.\n\n![A view](./img/a.jpg)"), [
    { kind: "heading", text: "Hello" },
    { kind: "paragraph", parts: [
      { kind: "text", text: "Read " }, { kind: "link", text: "there", href: "https://example.com" },
      { kind: "text", text: " and " }, { kind: "code", text: "code" }, { kind: "text", text: "." },
    ] },
    { kind: "image", alt: "A view", src: "./img/a.jpg" },
  ])
  assert.deepEqual(letterBlocks("Visible before.\n\n<!-- Editorial\nnotes stay private.\n-->\n\nVisible after with `code`."), [
    { kind: "paragraph", parts: [{ kind: "text", text: "Visible before." }] },
    { kind: "paragraph", parts: [{ kind: "text", text: "Visible after with " }, { kind: "code", text: "code" }, { kind: "text", text: "." }] },
  ])
  assert.deepEqual(letterBlocks("Show `<!-- example -->` here."), [
    { kind: "paragraph", parts: [{ kind: "text", text: "Show " }, { kind: "code", text: "<!-- example -->" }, { kind: "text", text: " here." }] },
  ])
  for (const raw of ["- list", "> quote", "**bold**", "```js\nx\n```", "<div>x</div>"]) {
    assert.throws(() => letterBlocks(raw))
  }
})

test("all current site letters use the supported grammar", () => {
  const root = new URL("../content/newsletter/", import.meta.url)
  const weeks = readdirSync(root).filter(name => /^\d{4}-W\d{2}$/.test(name)).sort().reverse()
  assert.ok(weeks.length >= 14)
  const counts = Object.fromEntries(weeks.map(week => {
    const raw = readFileSync(new URL(`${week}/index.md`, root), "utf8")
    const blocks = letterBlocks(raw.split(/^---\s*$/m).slice(2).join("---"))
    assert.ok(blocks.length, `${week} has no visible blocks`)
    return [week, blocks.length]
  }))

  const historicalCounts = Object.fromEntries(Object.entries(counts)
    .filter(([week]) => week >= "2026-W29" && week <= "2026-W42"))
  assert.deepEqual(historicalCounts, {
    "2026-W42": 27, "2026-W41": 24, "2026-W40": 26, "2026-W39": 28,
    "2026-W38": 27, "2026-W37": 25, "2026-W36": 39, "2026-W35": 26,
    "2026-W34": 25, "2026-W33": 25, "2026-W32": 27, "2026-W31": 30,
    "2026-W30": 29, "2026-W29": 23,
  })
})

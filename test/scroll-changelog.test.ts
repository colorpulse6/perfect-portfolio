import test from "node:test"
import assert from "node:assert/strict"
import { changelogItems } from "../src/components/scroll/data/changelogItems.ts"
import { readdirSync, readFileSync } from "node:fs"

const VALID_TYPES = new Set(["project", "update", "writing"])
const VALID_STATUSES = new Set(["live", "released", "published", "in-progress"])
const NO_EM_DASH_SINCE = "2026-06-18"

function loadSiteChangelogNodes() {
  const root = new URL("../content/changelog/", import.meta.url)
  return readdirSync(root)
    .filter(name => name.endsWith(".md"))
    .sort()
    .map(name => {
      const raw = readFileSync(new URL(name, root), "utf8")
      const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(raw)
      assert.ok(match, `${name}: missing YAML frontmatter`)
      const fields = Object.fromEntries(
        match[1]
          .split("\n")
          .filter(line => line.trim().length > 0)
          .map(line => {
            const at = line.indexOf(":")
            assert.ok(at > 0, `${name}: malformed frontmatter line "${line}"`)
            return [line.slice(0, at).trim(), line.slice(at + 1).trim().replace(/^"|"$/g, "")]
          })
      )
      return {
        file: name,
        name: name.slice(0, -3),
        raw,
        frontmatter: {
          title: fields.title,
          date: fields.date,
          type: fields.type,
          status: fields.status ?? null,
          project: fields.project ?? null,
        },
        rawMarkdownBody: match[2],
      }
    })
}

test("changelog chooses six latest records with stable ties and first paragraph", () => {
  const items = changelogItems([
    { name: "b", frontmatter: { title: "B", date: "2026-07-26", type: "update", project: "Web" }, rawMarkdownBody: "First.\n\nSecond." },
    { name: "a", frontmatter: { title: "A", date: "2026-07-26", type: "update", project: "Web" }, rawMarkdownBody: "Opening." },
  ])
  assert.deepEqual(items.map(item => item.title), ["A", "B"])
  assert.equal(items[0].excerpt, "Opening.")
  assert.equal(items[0].meta, "Update · Web · 26 July 2026")
})

test("all site changelog entries satisfy schema, date, and copy invariants", () => {
  const nodes = loadSiteChangelogNodes()
  assert.ok(nodes.length >= 6, "site changelog should have at least six entries")

  for (const node of nodes) {
    const { title, date, type, status } = node.frontmatter
    assert.ok(title && title.length > 0, `${node.file}: title is required`)
    assert.match(date, /^\d{4}-\d{2}-\d{2}$/, `${node.file}: date must be YYYY-MM-DD`)
    const [year, month, day] = date.split("-").map(Number)
    const parsedDate = new Date(Date.UTC(year, month - 1, day))
    assert.equal(
      !Number.isNaN(parsedDate.getTime()) && parsedDate.toISOString().slice(0, 10),
      date,
      `${node.file}: invalid calendar date ${date}`
    )
    assert.ok(VALID_TYPES.has(type), `${node.file}: unexpected type "${type}"`)
    if (status) {
      assert.ok(VALID_STATUSES.has(status), `${node.file}: unexpected status "${status}"`)
    }
    const firstParagraph = node.rawMarkdownBody.trim().split(/\n\s*\n/, 1)[0]?.trim() ?? ""
    assert.ok(firstParagraph.length > 0, `${node.file}: body must have a non-empty first paragraph`)
    if (date >= NO_EM_DASH_SINCE) {
      assert.ok(!node.raw.includes("\u2014"), `${node.file}: em-dashes are not allowed in changelog entries`)
    }
  }
})

test("site changelog supplies the six latest entries ordered newest first", () => {
  const nodes = loadSiteChangelogNodes()
  const expectedTopSix = [...nodes]
    .sort((a, b) => b.frontmatter.date.localeCompare(a.frontmatter.date) || a.name.localeCompare(b.name))
    .slice(0, 6)

  const items = changelogItems(nodes)
  assert.equal(items.length, 6)
  assert.deepEqual(
    items.map(item => item.title),
    expectedTopSix.map(node => node.frontmatter.title)
  )
  for (const item of items) {
    assert.ok(item.excerpt.length > 0, `${item.title}: excerpt should be non-empty`)
    assert.equal(item.link, "#changelog")
    assert.match(item.kindLabel, /^[A-Z][a-z]{2} \d{4}$/)
  }
})

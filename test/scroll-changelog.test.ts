import test from "node:test"
import assert from "node:assert/strict"
import { allChangelogItems, changelogItems, countByType, filterChangelogEntries } from "../src/components/scroll/data/changelogItems.ts"
import { readdirSync, readFileSync } from "node:fs"

const VALID_TYPES = new Set(["project", "update", "writing"])
const VALID_STATUSES = new Set(["live", "released", "published", "in-progress"])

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
          link: fields.link ?? null,
          cta: fields.cta ?? null,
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
    assert.doesNotMatch(node.raw, /[\u2014\u2013]/, `${node.file}: em-dashes and en-dashes are not allowed in changelog entries`)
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

test("allChangelogItems returns every entry newest first, keeps full paragraphs, and strips retired links", () => {
  const nodes = loadSiteChangelogNodes()
  const all = allChangelogItems(nodes)
  assert.equal(all.length, nodes.length)
  assert.ok(all.length >= 50, "all site changelog entries should be included")
  for (let i = 1; i < all.length; i += 1) {
    assert.ok(all[i - 1].date >= all[i].date, "entries stay ordered newest first")
  }
  for (const item of all) {
    assert.ok(item.paragraphs.length >= 1, `${item.id}: at least one paragraph`)
    assert.doesNotMatch(item.link, /^(?:https?:\/\/(?:www\.)?nichalasbarnes\.com)?\/(about|projects|writing|changelog|contact|newsletter|work-with-me)(?:[/#?]|$)/)
  }

  const synthetic = allChangelogItems([
    { name: "retired", frontmatter: { title: "Old Route", date: "2026-06-01", type: "update", project: "Web", status: "live", link: "/projects/demo/", cta: "Visit" }, rawMarkdownBody: "First.\n\nSecond." },
    { name: "live", frontmatter: { title: "Live Demo", date: "2026-06-02", type: "project", project: "Web", status: "live", link: "/showcase/ostra-supply/", cta: "Launch demo" }, rawMarkdownBody: "Live body." },
  ])
  assert.equal(synthetic[0].link, "/showcase/ostra-supply/")
  assert.equal(synthetic[0].cta, "Launch demo")
  assert.equal(synthetic[1].link, "")
  assert.deepEqual(synthetic[1].paragraphs, ["First.", "Second."])
})

test("filterChangelogEntries filters by type and search query and counts by type", () => {
  const items = allChangelogItems([
    { name: "a", frontmatter: { title: "Chimera: World Map", date: "2026-12-18", type: "update", project: "Game", status: "in-progress", link: "https://projectchimera.dev/", cta: "Visit" }, rawMarkdownBody: "Added painted hill town map." },
    { name: "b", frontmatter: { title: "Agile Anarchy", date: "2026-03-30", type: "writing", project: "Web", status: "published", link: "https://medium.com/x", cta: "Read" }, rawMarkdownBody: "Essay on teams and AI." },
    { name: "c", frontmatter: { title: "Cerebro Public Beta", date: "2026-10-01", type: "project", project: "macOS", status: "live", link: "https://trycerebro.com/", cta: "Download" }, rawMarkdownBody: "Multi-agent macOS workspace." },
  ])
  assert.deepEqual(countByType(items), { all: 3, project: 1, update: 1, writing: 1 })
  assert.deepEqual(filterChangelogEntries(items, { type: "writing", query: "" }).map(x => x.id), ["b"])
  assert.deepEqual(filterChangelogEntries(items, { type: "all", query: "hill town" }).map(x => x.id), ["a"])
  assert.deepEqual(filterChangelogEntries(items, { type: "project", query: "macos" }).map(x => x.id), ["c"])
  assert.deepEqual(filterChangelogEntries(items, { type: "project", query: "essay" }), [])
})

test("the open changelog archive lifts the page wrapper above the music player and its Spotify box", () => {
  const css = (file: string) => readFileSync(new URL(`../src/components/${file}`, import.meta.url), "utf8")
  const layer = (source: string, rule: RegExp) => Number(source.match(rule)?.[1])
  const archive = layer(css("scroll/scroll.css"), /^html\.ss-on \.tl-wrapper:has\(\.changelog-archive\.on\) \{[^}]*z-index: (\d+)/m)
  const music = css("music/music.css")
  assert.ok(archive > layer(music, /^\.music-bar \{[^}]*z-index: (\d+)/m))
  assert.ok(archive > layer(music, /^\.music-host-open \{[^}]*z-index: (\d+)/m))
})

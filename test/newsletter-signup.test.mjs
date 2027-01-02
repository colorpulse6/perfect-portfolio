import assert from "node:assert/strict"
import fs from "node:fs"
import test from "node:test"
import { createRequire } from "node:module"
import vm from "node:vm"
import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import ts from "typescript"

const require = createRequire(import.meta.url)
const { buildNewsletterFeed } = require("../src/helpers/newsletterFeed.js")
const read = file =>
  fs.readFileSync(new URL("../" + file, import.meta.url), "utf8")

function loadSignup() {
  const { outputText } = ts.transpileModule(
    read("src/components/LetterSignup.tsx"),
    {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2020,
        jsx: ts.JsxEmit.React,
        esModuleInterop: true,
      },
    },
  )
  const exports = {}
  vm.runInNewContext(outputText, {
    exports,
    URLSearchParams,
    AbortController,
    setTimeout,
    clearTimeout,
    require(name) {
      if (name === "react") return React
      if (name.endsWith(".css")) return {}
      throw new Error("Unexpected runtime dependency: " + name)
    },
  })
  return exports
}

test("signup forms have unique accessible labels, portfolio consent, honeypot and RSS", () => {
  const Signup = loadSignup().default
  const html = renderToStaticMarkup(
    React.createElement(
      React.Fragment,
      null,
      React.createElement(Signup),
      React.createElement(Signup, { variant: "section" }),
    ),
  )
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(match => match[1])
  assert.equal(new Set(ids).size, ids.length)
  const labels = [...html.matchAll(/<label[^>]*for="([^"]+)"/g)].map(
    match => match[1],
  )
  assert.equal(labels.length, 4)
  for (const label of labels) assert.ok(ids.includes(label))
  assert.equal(
    (
      html.match(
        /action="https:\/\/chimera-newsletter\.colorpulse\.workers\.dev\/subscribe"/g,
      ) || []
    ).length,
    2,
  )
  assert.equal(
    (html.match(/name="source" value="portfolio-letters"/g) || []).length,
    2,
  )
  assert.equal(
    (html.match(/name="consent" value="portfolio-letters-v1"/g) || []).length,
    2,
  )
  assert.equal((html.match(/href="\/newsletter\/rss.xml"/g) || []).length, 2)
  assert.match(
    html,
    /<div class="letter-signup-trap" aria-hidden="true"><label[^>]*>Leave this field empty<\/label><input[^>]*name="website"/,
  )
  assert.match(html, /role="status" aria-live="polite"/)
  assert.doesNotMatch(html, /chimera-updates-v1/)
})

test("signup sends portfolio source and reports success only for that list", async () => {
  const { requestLetterSubscription, LETTER_SIGNUP_ENDPOINT } = loadSignup()
  let request
  const result = await requestLetterSubscription(
    " Reader@Example.COM ",
    "",
    async (url, options) => {
      request = { url, options }
      return new Response(
        JSON.stringify({ ok: true, source: "portfolio-letters" }),
        { status: 200 },
      )
    },
  )
  assert.equal(result.ok, true)
  assert.match(result.message, /Check your inbox/)
  assert.equal(request.url, LETTER_SIGNUP_ENDPOINT)
  assert.equal(request.options.method, "POST")
  assert.deepEqual(Object.fromEntries(request.options.body), {
    email: "reader@example.com",
    consent: "portfolio-letters-v1",
    source: "portfolio-letters",
    website: "",
    response: "json",
  })

  let honeypot
  await requestLetterSubscription(
    "bot@example.com",
    "spam",
    async (_, options) => {
      honeypot = options.body.get("website")
      return new Response(
        JSON.stringify({ ok: true, source: "portfolio-letters" }),
      )
    },
  )
  assert.equal(honeypot, "spam")
})

test("signup shows errors for invalid input, rejected requests and unrelated responses", async () => {
  const { requestLetterSubscription } = loadSignup()
  const invalid = await requestLetterSubscription(
    "not an email",
    "",
    async () => {
      assert.fail("Invalid email must not be sent")
    },
  )
  assert.equal(invalid.ok, false)
  assert.equal(invalid.message, "Enter a valid email address.")

  for (const response of [
    () => new Response("<html>Forbidden</html>", { status: 403 }),
    () => new Response("limited", { status: 429 }),
    () => new Response("unavailable", { status: 503 }),
    () => new Response("<html>Check your inbox</html>", { status: 200 }),
    () => new Response(JSON.stringify({ ok: true, source: "chimera" })),
    () => {
      throw new Error("network")
    },
  ]) {
    const result = await requestLetterSubscription(
      "reader@example.com",
      "",
      async () => response(),
    )
    assert.equal(result.ok, false)
    assert.ok(result.message.length > 0)
    assert.doesNotMatch(result.message, /Check your inbox/)
  }
})

test("every letter page, the homepage reader and the Newsletter section include signup", () => {
  assert.match(
    read("src/templates/newsletter-issue.tsx"),
    /buy me a coffee[\s\S]*<LetterSignup \/>/,
  )
  assert.match(
    read("src/components/scroll/markup/LetterBody.tsx"),
    /buy me a coffee[\s\S]*<LetterSignup \/>/,
  )
  const scenes = read("src/components/scroll/markup/scenes/Scenes.tsx")
  const newsletter = scenes.slice(
    scenes.indexOf("export function NewsletterScene"),
    scenes.indexOf("export function ChangelogScene"),
  )
  assert.match(newsletter, /<LetterSignup variant="section" \/>/)
  assert.match(read("src/components/seo.tsx"), /type: "application\/rss\+xml"/)
})

test("RSS includes all supplied letters, newest first, with escaped text and dates", () => {
  const letter = (slug, date, issue, title = slug) => ({
    fields: { slug },
    frontmatter: { title, date, issue, deck: "Summary & details <here>" },
  })
  const xml = buildNewsletterFeed([
    letter("2026-w29", "2026-07-13", 1),
    letter("2026-w51", "2026-12-21", 23, 'Quotes "and" & <tags>'),
    letter("2026-w50", "2026-12-21", 22),
  ])
  assert.match(xml, /<rss version="2.0"/)
  assert.equal((xml.match(/<item>/g) || []).length, 3)
  const links = [...xml.matchAll(/<item>[\s\S]*?<link>(.*?)<\/link>/g)].map(
    match => match[1],
  )
  assert.deepEqual(links, [
    "https://nichalasbarnes.com/newsletter/2026-w51/",
    "https://nichalasbarnes.com/newsletter/2026-w50/",
    "https://nichalasbarnes.com/newsletter/2026-w29/",
  ])
  assert.ok(
    xml.includes("<title>Quotes &quot;and&quot; &amp; &lt;tags&gt;</title>"),
  )
  assert.ok(
    xml.includes(
      "<description>Summary &amp; details &lt;here&gt;</description>",
    ),
  )
  assert.ok(xml.includes("<pubDate>Mon, 21 Dec 2026 00:00:00 GMT</pubDate>"))
  assert.match(buildNewsletterFeed([]), /<channel>/)
})

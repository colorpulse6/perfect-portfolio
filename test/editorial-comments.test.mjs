import assert from "node:assert/strict"
import { createRequire } from "node:module"
import test from "node:test"

const require = createRequire(import.meta.url)
const { stripEditorialComments } = require("../src/helpers/editorialComments.js")
const { createResolvers } = require("../gatsby-node.js")
let resolvers
createResolvers({ createResolvers: value => { resolvers = value.MarkdownRemark } })

const editorialComment = "<!-- Internal editorial note\nKeep this out of public data.\n-->"

test("strips standalone editorial comments and preserves literal inline code", () => {
  assert.equal(
    stripEditorialComments(`Visible before.\n\n${editorialComment}\n\nShow \`<!-- example -->\` here.`),
    "Visible before.\n\n\nShow `<!-- example -->` here.",
  )
})

test("preserves literal HTML comments in fenced and indented Markdown code", () => {
  const fencedCode = "```html\n<!-- author-visible example -->\n<div>Example</div>\n```"
  const indentedCode = "    <!-- author-visible example -->\n    <div>Example</div>"

  assert.equal(stripEditorialComments(fencedCode), fencedCode)
  assert.equal(stripEditorialComments(indentedCode), indentedCode)
})

test("does not close a Markdown fence when its candidate delimiter has text after it", () => {
  const unclosedCode = "```html\n<!-- first author-visible example -->\n``` not a closing fence\n<!-- second author-visible example -->"
  const manyCandidateOpeners = `~~~html\n${Array.from({ length: 100 }, (_, index) => `~~~ example ${index}\n<!-- example ${index} -->`).join("\n")}`

  assert.equal(stripEditorialComments(unclosedCode), unclosedCode)
  assert.equal(stripEditorialComments(manyCandidateOpeners), manyCandidateOpeners)
})

test("rendered newsletter HTML omits editorial comments and preserves visible code", async () => {
  const html = `<p>Visible <code>&lt;!-- example --&gt;</code>.</p>\n    ${editorialComment}`
  const info = { originalResolver: async () => html }
  const render = sourceInstanceName =>
    resolvers.html.resolve({ fields: { sourceInstanceName } }, {}, {}, info)

  assert.equal(await render("newsletter"), "<p>Visible <code>&lt;!-- example --&gt;</code>.</p>")
  assert.equal(await render("changelog"), html)
})

test("public Markdown resolver sanitizes newsletter source", () => {
  const resolve = resolvers.publicMarkdownBody.resolve
  assert.equal(resolve({ fields: { sourceInstanceName: "newsletter" }, rawMarkdownBody: editorialComment }).includes("Internal editorial note"), false)
  assert.equal(resolve({ fields: { sourceInstanceName: "changelog" }, rawMarkdownBody: editorialComment }), editorialComment)
})

test("Markdown fences close before editorial comments on CRLF input", () => {
  const example = ["```html", "<!-- visible example -->", "```", "<!-- internal -->", "Prose."].join("\r\n")
  assert.equal(stripEditorialComments(example), example.replace("<!-- internal -->\r\n", ""))
})

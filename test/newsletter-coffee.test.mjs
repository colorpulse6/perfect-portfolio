import assert from "node:assert/strict"
import fs from "node:fs"
import test from "node:test"
import vm from "node:vm"
import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import ts from "typescript"

function load(file) {
  const source = fs.readFileSync(new URL("../" + file, import.meta.url), "utf8")
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      jsx: ts.JsxEmit.React,
      esModuleInterop: true,
    },
  })
  const exports = {}
  vm.runInNewContext(outputText, {
    exports,
    require(name) {
      if (name === "react") return React
      if (name === "gatsby") return { graphql: () => "" }
      if (
        name === "gatsby-plugin-transition-link" ||
        name === "../components/seo" ||
        name === "../components/SideBarCollapsed"
      )
        return () => null
      if (name === "../helpers/usePageTransition")
        return { usePageTransition() {} }
      if (name === "../helpers/structuredData")
        return {
          blogPosting: () => ({}),
          SITE_URL: "https://nichalasbarnes.com",
        }
      if (name === "../helpers/newsletterImages.js")
        return { newsletterSocialHero: () => undefined }
      if (name === "../components/LetterSignup" || name === "../../LetterSignup")
        return load("src/components/LetterSignup.tsx")
      if (name.endsWith(".css")) return {}
      throw new Error("Unexpected runtime dependency: " + name)
    },
  })
  return exports
}

const coffee =
  '<p>If this was useful, you can <a href="https://buymeacoffee.com/nicbarnes">buy me a coffee</a>.</p>'

test("weekly letter pages end with a plain Buy Me a Coffee link in the body style", () => {
  const NewsletterIssue = load("src/templates/newsletter-issue.tsx").default
  const html = renderToStaticMarkup(
    React.createElement(NewsletterIssue, {
      location: { pathname: "/newsletter/2026-w51/" },
      data: {
        markdownRemark: {
          html: "<p>The original letter.</p>",
          fields: { slug: "2026-w51" },
          frontmatter: {
            title: "Weekly letter",
            date: "2026-12-20",
            issue: 1,
            deck: "Deck",
          },
        },
        allFile: { nodes: [] },
      },
    }),
  )
  assert.ok(
    html.includes(
      '<div class="newsletter-body"><p>The original letter.</p></div><div class="newsletter-body">' +
        coffee +
        "</div><div class=\"letter-signup letter-signup-end\">",
    ),
    html,
  )
  assert.equal(html.split("If this was useful").length - 1, 1)
})

test("weekly letters in the homepage reader end with the same Buy Me a Coffee link", () => {
  const { LetterBody } = load("src/components/scroll/markup/LetterBody.tsx")
  const html = renderToStaticMarkup(
    React.createElement(LetterBody, {
      blocks: [
        {
          kind: "paragraph",
          parts: [{ kind: "text", text: "The original letter." }],
        },
      ],
    }),
  )
  assert.ok(
    html.startsWith(
      "<p>The original letter.</p>" +
        coffee +
        '<div class="letter-signup letter-signup-end">',
    ),
    html,
  )
})

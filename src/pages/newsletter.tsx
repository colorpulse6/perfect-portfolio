import React from "react"
import { graphql } from "gatsby"
import TransitionLink from "gatsby-plugin-transition-link"
import SEO from "../components/seo"
import SideBarCollapsed from "../components/SideBarCollapsed"
import { GatsbyLocation } from "../types/gatsby"
import { usePageTransition } from "../helpers/usePageTransition"
import { blogPostingId, collectionPage, SITE_URL } from "../helpers/structuredData"
import "./newsletter.css"

interface NewsletterNode {
  fields: {
    slug: string
  }
  frontmatter: {
    title: string
    date: string
    issue: number
    deck: string
    hero: string | null
  }
}

interface NewsletterPageProps {
  transitionStatus?: string
  location: GatsbyLocation
  data: {
    allMarkdownRemark: {
      nodes: NewsletterNode[]
    }
  }
}

function formatDate(dateStr: string): string {
  const d = new Date(`${dateStr}T00:00:00`)
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  })
}

const NewsletterPage: React.FC<NewsletterPageProps> = ({
  transitionStatus,
  location,
  data,
}) => {
  usePageTransition(transitionStatus, ".newsletter-index", { enter: 1, exit: 0.3, mount: 1 })

  const issues = data?.allMarkdownRemark?.nodes || []
  const newsletterSchema = [collectionPage({
    url: `${SITE_URL}/newsletter/`,
    name: "Newsletter by Nichalas Barnes",
    description: "A weekly builder's notebook by Nichalas Barnes covering AI tools, web apps, creative engineering, and shipped project notes.",
    items: issues.map(node => {
      const url = `${SITE_URL}/newsletter/${node.fields.slug}/`
      return { "@id": blogPostingId(url), "@type": "BlogPosting", name: node.frontmatter.title, url }
    }),
  })]

  return (
    <>
      <SideBarCollapsed
        currentWindow={location.pathname}
        transitionStatus={transitionStatus}
        menuLinks={[]}
      />

      <div style={{ position: "relative" }} data-page-fade="" className="newsletter-index">
        <SEO
          title="Newsletter"
          description="A weekly builder's notebook by Nichalas Barnes covering AI tools, web apps, creative engineering, and shipped project notes."
          pathname={location?.pathname}
          schema={newsletterSchema}
        />
        <h1 className="second-title background-video">
          newsletter
        </h1>

        <div className="newsletter-index-content">

          {issues.length === 0 ? (
            <p className="newsletter-empty">First issue coming soon.</p>
          ) : (
            <div className="newsletter-list">
              {issues.map((node) => {
                const fm = node.frontmatter
                return (
                  <article key={node.fields.slug} className="newsletter-row">
                    <div className="newsletter-row-meta">
                      <span>Issue #{fm.issue}</span>
                      <span>{formatDate(fm.date)}</span>
                    </div>
                    <h2 className="newsletter-row-title">
                      <TransitionLink
                        to={`/newsletter/${node.fields.slug}/`}
                        exit={{ length: 0.5 }}
                        entry={{ length: 0.5 }}
                      >
                        {fm.title}
                      </TransitionLink>
                    </h2>
                    <p className="newsletter-row-deck">{fm.deck}</p>
                  </article>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </>
  )
}

export const query = graphql`
  query NewsletterIndex {
    allMarkdownRemark(
      filter: { fields: { sourceInstanceName: { eq: "newsletter" } } }
      sort: [{ frontmatter: { date: DESC } }, { frontmatter: { issue: DESC } }]
    ) {
      nodes {
        fields {
          slug
        }
        frontmatter {
          title
          date
          issue
          deck
          hero
        }
      }
    }
  }
`

export default NewsletterPage

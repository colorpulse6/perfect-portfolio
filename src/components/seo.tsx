/**
 * SEO component (react-helmet). Emits title, description, canonical, Open Graph,
 * and Twitter tags. Pass `pathname` (from the page's `location`) so canonical /
 * og:url are absolute.
 */
import React from "react"
import { Helmet, type HelmetProps } from "react-helmet"
import { useStaticQuery, graphql } from "gatsby"
import { buildGraph, JsonLd, serializeJsonLd } from "../helpers/structuredData"

interface SiteMetadataQuery {
  site: {
    siteMetadata: {
      title: string
      description: string
      author: string
      siteUrl: string
      twitterUsername: string
    }
  }
}

interface SEOProps {
  /** Description for the page meta tag */
  description?: string
  /** Language code for the page */
  lang?: string
  /** Additional meta tags to include */
  meta?: HelmetProps["meta"]
  /** Title for the page */
  title: string
  /** Page pathname (from location) for canonical / og:url */
  pathname?: string
  /** Optional path under siteUrl to a custom social card. */
  image?: string
  imageAlt?: string
  imageWidth?: number
  imageHeight?: number
  /** Publication date when this page is an article. */
  datePublished?: string
  /** Extra JSON-LD @graph nodes for this page (Person + WebSite are always emitted). */
  schema?: JsonLd[]
}

const SEO: React.FC<SEOProps> = ({
  description = "",
  lang = "en",
  meta = [],
  title,
  pathname,
  image,
  imageAlt,
  imageWidth,
  imageHeight,
  datePublished,
  schema,
}) => {
  const { site }: SiteMetadataQuery = useStaticQuery(graphql`
    query {
      site {
        siteMetadata {
          title
          description
          author
          siteUrl
          twitterUsername
        }
      }
    }
  `)

  const metaDescription = description || site.siteMetadata.description
  const defaultTitle = site.siteMetadata?.title
  const siteUrl = (site.siteMetadata?.siteUrl || "").replace(/\/+$/, "")
  const url = pathname ? `${siteUrl}${pathname}` : siteUrl
  const ogImage = `${siteUrl}${image || "/og-card.png"}`
  const ogImageAlt = imageAlt || (image ? title : "Nichalas Barnes. Software engineer and composer. A weekly builder's notebook. nichalasbarnes.com.")
  const ogImageWidth = image ? imageWidth?.toString() : "1200"
  const ogImageHeight = image ? imageHeight?.toString() : "630"
  const twitterUsername = site.siteMetadata?.twitterUsername || ""
  const jsonLd = buildGraph(schema)

  return (
    <Helmet
      htmlAttributes={{ lang }}
      title={title}
      titleTemplate={defaultTitle ? `%s | ${defaultTitle}` : undefined}
      link={[
        { rel: "canonical", href: url },
        {
          rel: "alternate",
          type: "application/rss+xml",
          title: "Nichalas Barnes: Weekly Letters",
          href: `${siteUrl}/newsletter/rss.xml`,
        },
      ]}
      script={[
        { type: "application/ld+json", innerHTML: serializeJsonLd(jsonLd) },
      ]}
      meta={[
        { name: "description", content: metaDescription },
        { property: "og:title", content: title },
        { property: "og:description", content: metaDescription },
        { property: "og:type", content: datePublished ? "article" : "website" },
        ...(datePublished ? [{ property: "article:published_time", content: datePublished }] : []),
        { property: "og:url", content: url },
        { property: "og:image", content: ogImage },
        ...(ogImageWidth && ogImageHeight ? [
          { property: "og:image:width", content: ogImageWidth },
          { property: "og:image:height", content: ogImageHeight },
        ] : []),
        { property: "og:image:alt", content: ogImageAlt },
        { property: "og:site_name", content: defaultTitle },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:site", content: twitterUsername },
        { name: "twitter:creator", content: twitterUsername },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: metaDescription },
        { name: "twitter:image", content: ogImage },
        { name: "twitter:image:alt", content: ogImageAlt },
        ...meta,
      ]}
    />
  )
}

export default SEO

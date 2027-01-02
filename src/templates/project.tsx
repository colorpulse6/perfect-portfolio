import React from "react"
import { graphql } from "gatsby"
import TransitionLink from "gatsby-plugin-transition-link"
import SEO from "../components/seo"
import SideBarCollapsed from "../components/SideBarCollapsed"
import { GatsbyLocation } from "../types/gatsby"
import { usePageTransition } from "../helpers/usePageTransition"
import { softwareApplication, breadcrumb } from "../helpers/structuredData"
import { LOCAL_PRIMARY_IMAGES, resolveProjectMedia, isVideo, projectMediaAlt } from "../helpers/projectImages"

const SITE_URL = "https://nichalasbarnes.com"

const PROJECT_SEO_DESCRIPTIONS: Record<string, string> = {
  galatlas:
    "GalAtlas is an interactive 3D WebGL atlas of known exoplanets, star systems, the Milky Way, and galaxies beyond with real catalog data.",
  "polis-atlas":
    "PolisAtlas is an interactive atlas of political power mapping 50 ideologies and a 3D globe classifying every country with 18 real-world stats.",
  "infinite-atlas":
    "Infinite Atlas is a spoiler-aware Infinite Jest reading guide with a page dial, two timeline orders, progressive character dossiers, and endnotes.",
  "daily-2027":
    "Daily 2027 is a new self-contained website every day of 2027, with the idea and build done by rotating AI agents and each site checked before it ships.",
  "encyclopedia-of-orun":
    "The Encyclopedia of Orun is an hourly fictional encyclopedia of an invented world, built by a Cloudflare Worker on Workers AI and D1 with cross-linked entries and RSS.",
  "brain-atlas":
    "Brain Atlas is an Obsidian community plugin that turns your note vault into an animated 3D anatomical brain of neural pathways and clusters.",
  cerebro:
    "Cerebro is a native macOS mission control workspace for coordinating Claude Code, Codex, and multi-agent coding sessions from one window.",
  "claude-skills":
    "A personal Claude Code skills marketplace automating PR reviews, GraphQL and Prisma checks, review responses, and quality-gated push flows.",
  "mad-science":
    "Mad Science is a browser arcade catching game built with HTML5 Canvas where players fill beakers with ingredients across escalating levels.",
  "bot-battle":
    "BotBattle lets you compare responses from leading AI models side by side with latency, token usage, throughput, and benchmark metrics.",
  regexplain:
    "Regexplain is an interactive JavaScript regex explainer and live match tester with token-by-token breakdowns and practical examples.",
  "fire-store":
    "Fire Store is a React and Firebase book collection web app powered by the Google Books API for browsing, saving, and managing reads.",
}

interface ProjectNode {
  name: string
  slug: string
  description: string
  link: string
  cta?: string | null
  secondaryLink?: string | null
  secondaryCta?: string | null
  github: string | null
  medium: string
  status: string
  tech: string[]
  imgSrc: string
  cluster: string
}

interface ProjectTemplateProps {
  transitionStatus?: string
  location: GatsbyLocation
  data: { project: ProjectNode }
}

const linkStyle: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: 8,
  padding: "12px 22px",
  border: "1px solid rgba(54,230,219,0.35)",
  borderRadius: 999,
  color: "rgba(238,242,255,0.92)",
  fontFamily: "Courier New, monospace",
  fontSize: 12,
  letterSpacing: 2,
  textTransform: "uppercase",
  textDecoration: "none",
}

const ProjectTemplate: React.FC<ProjectTemplateProps> = ({
  transitionStatus,
  location,
  data,
}) => {
  const p = data.project
  usePageTransition(transitionStatus, ".project-detail", { enter: 1, exit: 0.3, mount: 1 })

  const media = resolveProjectMedia(p.name, p.imgSrc)
  const mediaAlt = projectMediaAlt(p.name, media)
  const shareImage = LOCAL_PRIMARY_IMAGES[p.name]
  const shareImageAlt = shareImage ? projectMediaAlt(p.name, shareImage) : undefined
  const isPortraitProject = p.name === "Throttle" || p.name === "Sector Zero"
  const mediaStyle: React.CSSProperties = isPortraitProject
    ? { width: "min(420px, 100%)", display: "block", margin: "0 auto 30px", borderRadius: 12 }
    : { width: "100%", borderRadius: 12, marginBottom: 30 }
  const pageUrl = `${SITE_URL}/projects/${p.slug}/`
  const schema = [
    softwareApplication({
      name: p.name,
      description: p.description,
      link: p.link,
      github: p.github,
      cluster: p.cluster,
      medium: p.medium,
      screenshot: shareImage ? `${SITE_URL}${shareImage}` : undefined,
    }),
    breadcrumb([
      { name: "Home", url: `${SITE_URL}/` },
      { name: "Projects", url: `${SITE_URL}/projects/` },
      { name: p.name, url: pageUrl },
    ]),
  ]

  return (
    <>
      <SideBarCollapsed
        currentWindow={location.pathname}
        transitionStatus={transitionStatus}
        menuLinks={[]}
      />
      <div
        style={{ position: "relative", zIndex: 2 }}
        data-page-fade=""
        className="project-detail"
      >
        <SEO
          title={p.name}
          description={PROJECT_SEO_DESCRIPTIONS[p.slug] || p.description}
          pathname={location?.pathname}
          image={shareImage}
          imageAlt={shareImageAlt}
          schema={schema}
        />
        <div style={{ maxWidth: 760, margin: "0 auto", padding: "120px 24px 90px" }}>
          <TransitionLink
            to="/projects/"
            exit={{ length: 0.5 }}
            entry={{ length: 0.5 }}
            style={{
              color: "rgba(150,165,210,0.8)",
              fontFamily: "Courier New, monospace",
              fontSize: 12,
              letterSpacing: 2,
              textDecoration: "none",
            }}
          >
            ← PROJECTS
          </TransitionLink>

          <h1 style={{ fontSize: 38, margin: "20px 0 8px", color: "rgba(238,242,255,0.95)" }}>
            {p.name}
          </h1>
          <div
            style={{
              fontFamily: "Courier New, monospace",
              fontSize: 12,
              letterSpacing: 2,
              color: "rgba(150,165,210,0.8)",
              textTransform: "uppercase",
              marginBottom: 30,
            }}
          >
            {p.medium} · {p.status}
          </div>

          {media &&
            (isVideo(media) ? (
              <video
                src={media}
                autoPlay
                loop
                muted
                playsInline
                aria-label={mediaAlt}
                style={mediaStyle}
              />
            ) : (
              <img
                src={media}
                alt={mediaAlt}
                loading="lazy"
                style={mediaStyle}
              />
            ))}

          <p style={{ fontSize: 17, lineHeight: 1.7, color: "rgba(210,218,240,0.9)" }}>
            {p.description}
          </p>

          {p.tech && p.tech.length > 0 && (
            <p
              style={{
                fontFamily: "Courier New, monospace",
                fontSize: 13,
                color: "rgba(150,165,210,0.8)",
                marginTop: 24,
              }}
            >
              Built with: {p.tech.join(" · ")}
            </p>
          )}

          <div style={{ display: "flex", flexWrap: "wrap", gap: 16, marginTop: 36 }}>
            {p.link && (
              <a href={p.link} target="_blank" rel="noopener noreferrer" style={linkStyle}>
                {p.cta || "Visit"} ↗
              </a>
            )}
            {p.secondaryLink && (
              <a href={p.secondaryLink} target="_blank" rel="noopener noreferrer" style={linkStyle}>
                {p.secondaryCta || "Site"} ↗
              </a>
            )}
            {p.github && (
              <a href={p.github} target="_blank" rel="noopener noreferrer" style={linkStyle}>
                GitHub ↗
              </a>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

export const query = graphql`
  query ($slug: String!) {
    project(slug: { eq: $slug }) {
      name
      slug
      description
      link
      cta
      secondaryLink
      secondaryCta
      github
      medium
      status
      tech
      imgSrc
      cluster
    }
  }
`

export default ProjectTemplate

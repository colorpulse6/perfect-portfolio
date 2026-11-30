import React, { useState } from "react"
import "../../src/pages/projects.css"
import {
  LOCAL_PRIMARY_IMAGES,
  PRIMARY_VIDEOS,
  HOVER_VIDEOS,
  isVideo,
  projectMediaAlt,
} from "../helpers/projectImages"
import { getTechImageAlt } from "../helpers/techImages"
import { Fade, Flip } from "react-awesome-reveal"
import TransitionLink from "gatsby-plugin-transition-link"

import Spring from "../components/Spring"

// Type for link hover state
interface LinkHoverState {
  active: boolean
  index: string
}

// Define the props interface for the Project component
interface ProjectProps {
  /** Name of the project */
  name: string
  /** URL link to the live project */
  link: string
  /** Label for the live project link */
  cta?: string
  /** Optional secondary project URL */
  secondaryLink?: string
  /** Label for the secondary project URL */
  secondaryCta?: string
  /** Slug for the project's detail page (/projects/<slug>) */
  slug: string
  /** GitHub repository URL (optional) */
  github?: string
  /** Static image for the project */
  image: string
  /** Project description text */
  description: string
  /** Array of technology image paths */
  techArray: string[]
  /** Index position for layout alternation */
  index: number
  /** Whether this is a firestore project (optional) */
  firestore?: boolean
}

/**
 * Project component that displays project information with hover animations
 * @param props - The component props
 * @returns JSX element for the project display
 */
const Project: React.FC<ProjectProps> = ({
  name,
  link,
  cta,
  secondaryLink,
  secondaryCta,
  slug,
  github,
  image,
  description,
  techArray,
  index,
  firestore,
}) => {
  const [linkHover, setLinkHover] = useState<LinkHoverState>({
    active: false,
    index: "",
  })

  const handleLinkMouseEnter = (linkIndex: string): void => {
    setLinkHover({ active: true, index: linkIndex })
  }

  const handleLinkMouseLeave = (): void => {
    setLinkHover({ active: false, index: "" })
  }

  const isPortraitProject = name === "Throttle" || name === "Sector Zero"
  const isContainProject = name === "Cerebro"
  const imageClassName = isPortraitProject
    ? "project-images project-images--portrait"
    : isContainProject
      ? "project-images project-images--contain"
    : "project-images"

  // Animated previews ship as small MP4 clips and play on hover (matching the
  // original GIF-on-hover behavior). Hover clips use the Cloudinary screenshot as
  // the resting poster; primary clips rest on their own first frame.
  const renderMedia = () => {
    const video = PRIMARY_VIDEOS[name] || HOVER_VIDEOS[name]
    if (video) {
      return (
        <video
          className={imageClassName}
          src={video}
          poster={HOVER_VIDEOS[name] && !isVideo(image) ? image : undefined}
          muted
          loop
          playsInline
          preload="metadata"
          aria-label={projectMediaAlt(name, video)}
          onMouseEnter={e => {
            e.currentTarget.play().catch(() => {})
          }}
          onMouseLeave={e => {
            e.currentTarget.pause()
            e.currentTarget.currentTime = 0
          }}
        />
      )
    }
    const screenshot = LOCAL_PRIMARY_IMAGES[name] || image
    return (
      <img
        className={imageClassName}
        src={screenshot}
        alt={projectMediaAlt(name, screenshot)}
        loading="lazy"
      />
    )
  }

  return (
    <>
      <div
        className={
          index % 2 === 0
            ? "project-container flex"
            : "project-container flex-reverse"
        }
      >
        <Fade className="project-reveal">{renderMedia()}</Fade>
        <div className="description-container">
          <Fade className="project-reveal">
            <div className="project-copy-reveal">
              <Spring isTitle={false}>
                <TransitionLink
                  to={`/projects/${slug}`}
                  exit={{ length: 0.5 }}
                  entry={{ length: 0.5 }}
                  onMouseEnter={() => handleLinkMouseEnter(name)}
                  onMouseLeave={handleLinkMouseLeave}
                >
                  <h3
                    className={
                      linkHover.active && linkHover.index === name
                        ? "background-video project-title"
                        : "project-title"
                    }
                  >
                    {name}
                  </h3>
                </TransitionLink>
              </Spring>
              <p>{description}</p>
            </div>
          </Fade>
          <Flip className="project-reveal" direction="horizontal" cascade duration={500}>
            <div>
              <a
                href={link}
                target="_blank"
                rel="noopener noreferrer"
                onMouseEnter={() => handleLinkMouseEnter("link")}
                onMouseLeave={handleLinkMouseLeave}
              >
                <Spring isTitle={true}>
                  <h2
                    className={
                      linkHover.active && linkHover.index === "link"
                        ? "background-video"
                        : ""
                    }
                  >
                    {cta || "URL"}
                  </h2>
                </Spring>
              </a>

              {secondaryLink && (
                <a
                  href={secondaryLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  onMouseEnter={() => handleLinkMouseEnter("secondary")}
                  onMouseLeave={handleLinkMouseLeave}
                >
                  <Spring isTitle={true}>
                    <h2
                      className={
                        linkHover.active && linkHover.index === "secondary"
                          ? "background-video"
                          : ""
                      }
                    >
                      {secondaryCta || "Site"}
                    </h2>
                  </Spring>
                </a>
              )}

              {github && (
                <a
                  href={github}
                  target="_blank"
                  rel="noopener noreferrer"
                  onMouseEnter={() => handleLinkMouseEnter("github")}
                  onMouseLeave={handleLinkMouseLeave}
                >
                  <Spring isTitle={true}>
                    <h2
                      className={
                        linkHover.active && linkHover.index === "github"
                          ? "background-video"
                          : ""
                      }
                    >
                      Github
                    </h2>
                  </Spring>
                </a>
              )}
            </div>
          </Flip>
        </div>
      </div>

      <div className="tech-container">
        {techArray.map((imageSource: string) => (
          <img
            key={imageSource}
            className="tech-image"
            src={imageSource}
            alt={getTechImageAlt(imageSource)}
          />
        ))}
      </div>

      {index !== 4 ? <hr /> : null}
    </>
  )
}

export default Project

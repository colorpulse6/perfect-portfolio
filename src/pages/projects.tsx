import React from "react"
import SEO from "../components/seo"
import Project from "../components/Project"
import { getImages } from "../helpers/techImages"
import { useStaticQuery, graphql } from "gatsby"
import SideBarCollapsed from "../components/SideBarCollapsed"
import { GatsbyLocation } from "../types/gatsby"
import { usePageTransition } from "../helpers/usePageTransition"
import { SITE_URL, collectionPage, softwareApplication } from "../helpers/structuredData"

// Type for GraphQL query result
interface ProjectQueryData {
  allProject: {
    nodes: Array<{
      name: string
      techArray: number[]
      ref: string
      description: string
      link: string
      cta?: string
      secondaryLink?: string
      secondaryCta?: string
      github?: string
      imgSrc: string
      id: string
      cluster?: string
      medium?: string
      slug: string
    }>
  }
}

// Define the props interface for the Projects page
interface ProjectsProps {
  /** Transition status from gatsby-plugin-transition-link */
  transitionStatus?: string
  /** Location object from Gatsby router */
  location: GatsbyLocation
}

/**
 * Projects page component that displays a list of portfolio projects
 * @param props - The component props
 * @returns JSX element for the projects page
 */
const Projects: React.FC<ProjectsProps> = ({ transitionStatus, location }) => {
  const data: ProjectQueryData = useStaticQuery(graphql`
    query MyProjectQuery {
      allProject {
        nodes {
          name
          techArray
          ref
          description
          link
          cta
          secondaryLink
          secondaryCta
          github
          imgSrc
          id
          cluster
          medium
          slug
        }
      }
    }
  `)

  usePageTransition(transitionStatus, ".projects", { enter: 1, exit: 0.3, mount: 1 })

  const description =
    "Selected projects by Nichalas Barnes: developer tools, web apps, games, and Obsidian plugins."
  const projectSchema = [
    collectionPage({
      url: `${SITE_URL}/projects/`,
      name: "Projects",
      description,
      items: data.allProject.nodes.map(p =>
        softwareApplication({
          name: p.name,
          description: p.description,
          link: p.link,
          github: p.github,
          cluster: p.cluster,
          medium: p.medium,
        })
      ),
    }),
  ]

  return (
    <>
      <SideBarCollapsed
        currentWindow={location.pathname}
        transitionStatus={transitionStatus}
        menuLinks={[]}
      />
      <div style={{ position: "relative" }} data-page-fade="" className="projects">
        <SEO title="Projects" description={description} pathname={location?.pathname} schema={projectSchema} />
        <h1 className="second-title background-video">
          {location.pathname.substring(1).replace(/\/$/, "")}
        </h1>
        {data &&
          data.allProject.nodes.map((project, i) => {
            return (
              <Project
                image={project.imgSrc}
                description={project.description}
                name={project.name}
                techArray={getImages(project.techArray)}
                index={i}
                link={project.link}
                cta={project.cta}
                secondaryLink={project.secondaryLink}
                secondaryCta={project.secondaryCta}
                slug={project.slug}
                github={project.github}
                key={project.id}
                firestore={project.name === "Fire Store"}
              />
            )
          })}
      </div>
    </>
  )
}

export default Projects

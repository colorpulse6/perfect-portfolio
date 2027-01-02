import { useMemo } from "react"
import { graphql, useStaticQuery } from "gatsby"
import { buildScrollData, type ScrollQueryData } from "./buildScrollData.ts"
import type { ScrollData } from "./types.ts"

import image0 from "../images/bot-battle.jpg"
import image1 from "../images/brain-atlas.jpg"
import image2 from "../images/cerebro.jpg"
import image3 from "../images/chimera.jpg"
import image4 from "../images/claude-skills.jpg"
import image5 from "../images/codex-eye.jpg"
import image6 from "../images/el-form.jpg"
import image7 from "../images/essay-agile-anarchy.jpg"
import image8 from "../images/galatlas.jpg"
import image9 from "../images/job-toast.jpg"
import image10 from "../images/knicks-knacks.jpg"
import image11 from "../images/polis-atlas.jpg"
import image12 from "../images/regexplain.jpg"
import image13 from "../images/sector-zero.jpg"
import image14 from "../images/infinite-atlas.jpg"
import image15 from "../images/daily-2027.jpg"
import image16 from "../images/encyclopedia-of-orun.jpg"
import video1 from "../../../images/brain-atlas-spin.mp4"
import video2 from "../../../images/galatlas.mp4"
import video3 from "../../../images/polis-atlas.mp4"
import video4 from "../../../images/elform-docs-dark.mp4"
import video5 from "../../../images/chimera-walk.mp4"

const IMAGE_URLS: Record<string, string> = {
  "bot-battle.jpg": image0,
  "brain-atlas.jpg": image1,
  "cerebro.jpg": image2,
  "chimera.jpg": image3,
  "claude-skills.jpg": image4,
  "codex-eye.jpg": image5,
  "el-form.jpg": image6,
  "essay-agile-anarchy.jpg": image7,
  "galatlas.jpg": image8,
  "job-toast.jpg": image9,
  "knicks-knacks.jpg": image10,
  "polis-atlas.jpg": image11,
  "regexplain.jpg": image12,
  "sector-zero.jpg": image13,
  "infinite-atlas.jpg": image14,
  "daily-2027.jpg": image15,
  "encyclopedia-of-orun.jpg": image16,
  "brain-atlas-spin.mp4": video1,
  "galatlas.mp4": video2,
  "polis-atlas.mp4": video3,
  "elform-docs-dark.mp4": video4,
  "chimera-walk.mp4": video5,
}

export function useScrollData(): ScrollData {
  const query = useStaticQuery<ScrollQueryData>(graphql`
    query ScrollScenesData {
      allProject { nodes { name slug medium status link github tech description } }
      allWriting { nodes { title content } }
      changelog: allMarkdownRemark(
        filter: { fields: { sourceInstanceName: { eq: "changelog" } } }
        sort: { frontmatter: { date: DESC } }
      ) {
        nodes {
          frontmatter { title date type project status link cta }
          rawMarkdownBody
          parent { ... on File { name } }
        }
      }
      newsletter: allMarkdownRemark(
        filter: { fields: { sourceInstanceName: { eq: "newsletter" } } }
        sort: { frontmatter: { date: DESC } }
      ) {
        nodes { fields { slug } frontmatter { title date issue deck } publicMarkdownBody }
      }
      allFile(filter: { sourceInstanceName: { eq: "newsletter" }, extension: { in: ["jpg", "png"] } }) {
        nodes { relativePath childImageSharp { resize(width: 720, quality: 72, toFormat: JPG) { src width height } } }
      }
    }
  `)
  // one object per query result, so ScrollScenes (memo) never re-renders over the engine or reboots it
  return useMemo(() => buildScrollData(query, IMAGE_URLS), [query])
}

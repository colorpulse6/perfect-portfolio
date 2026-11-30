import bootstrap from "../images/bootstrap-plain-wordmark.svg"
import css from "../images/css3-original-wordmark.svg"
import express from "../images/express-original-wordmark.svg"
import firebase from "../images/firebase.svg"
import gatsby from "../images/gatsby.svg"
import handlebars from "../images/handlebars-original.svg"
import heroku from "../images/heroku-plain-wordmark.svg"
import html from "../images/html5-original-wordmark.svg"
import javascript from "../images/javascript-original.svg"
import mongodb from "../images/mongodb-original-wordmark.svg"
import nodejs from "../images/nodejs-original-wordmark.svg"
import npm from "../images/npm-original-wordmark.svg"
import postgres from "../images/postgresql.svg"
import react from "../images/react-original-wordmark.svg"
import typescript from "../images/typescript.svg"
import vscode from "../images/visualstudio-plain-wordmark.svg"
import graphql from "../images/graph-ql.png"
import gpt from "../images/gpt.jpg"
import python from "../images/python.webp"
import tailwind from "../images/tailwind.png"
import railway from "../images/railway.webp"
import vercel from "../images/vercel.webp"
import vite from "../images/vite.jpeg"
import turborepo from "../images/turborepo.png"
import prisma from "../images/prisma.png"
import tanstack from "../images/tanstack.png"
import regex from "../images/regex.png"
import next from "../images/nextjs.png"
import cursor from "../images/cursor.png"
import AI from "../images/AI.jpg"
import Github from "../images/github.png"
import claude from "../images/claude.png"

// Type for image file paths (what Gatsby/Webpack returns for static imports)
type ImagePath = string

// Keep each mark with its name. Project records refer to these entries by index.
const techMarks = [
  { src: bootstrap, name: "Bootstrap" },
  { src: css, name: "CSS3" },
  { src: express, name: "Express.js" },
  { src: firebase, name: "Firebase" },
  { src: gatsby, name: "Gatsby" },
  { src: handlebars, name: "Handlebars" },
  { src: heroku, name: "Heroku" },
  { src: html, name: "HTML5" },
  { src: javascript, name: "JavaScript" },
  { src: mongodb, name: "MongoDB" },
  { src: nodejs, name: "Node.js" },
  { src: npm, name: "npm" },
  { src: postgres, name: "PostgreSQL" },
  { src: react, name: "React" },
  { src: typescript, name: "TypeScript" },
  { src: vscode, name: "VS Code" },
  { src: graphql, name: "GraphQL" },
  { src: gpt, name: "GPT" },
  { src: python, name: "Python" },
  { src: tailwind, name: "Tailwind CSS" },
  { src: railway, name: "Railway" },
  { src: vite, name: "Vite" },
  { src: turborepo, name: "Turborepo" },
  { src: prisma, name: "Prisma" },
  { src: tanstack, name: "TanStack" },
  { src: vercel, name: "Vercel" },
  { src: regex, name: "Regular Expressions" },
  { src: next, name: "Next.js" },
  { src: cursor, name: "Cursor" },
  { src: AI, name: "AI and machine learning" },
  { src: Github, name: "GitHub" },
  { src: claude, name: "Claude" },
] as const

export const techImages: readonly ImagePath[] = techMarks.map(mark => mark.src)

// Type for valid tech image indices
export type TechImageIndex = number

/**
 * Maps an array of indices to their corresponding technology images
 * @param indices - Array of indices corresponding to techImages array
 * @returns Array of image paths
 */
export const getImages = (indices: TechImageIndex[]): ImagePath[] => {
  return indices.map(index => {
    if (index < 0 || index >= techImages.length) {
      console.warn(
        `Invalid tech image index: ${index}. Available indices: 0-${techImages.length - 1}`,
      )
      return ""
    }
    return techImages[index]
  })
}

/**
 * Gets a single tech image by index
 * @param index - Index of the desired tech image
 * @returns Image path or empty string if invalid index
 */
export const getTechImage = (index: TechImageIndex): ImagePath => {
  if (index < 0 || index >= techImages.length) {
    console.warn(
      `Invalid tech image index: ${index}. Available indices: 0-${techImages.length - 1}`,
    )
    return ""
  }
  return techImages[index]
}

/** Accessible name for a technology mark returned by getImages. */
export const getTechImageAlt = (image: ImagePath): string => {
  const index = techImages.indexOf(image)
  return techMarks[index]?.name ?? ""
}

/**
 * Gets the total number of available tech images
 * @returns Number of available tech images
 */
export const getTechImageCount = (): number => techImages.length

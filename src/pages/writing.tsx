import React, { useEffect, useState, useRef, useCallback } from "react"
import "./writing.css"
import { graphql, useStaticQuery } from "gatsby"
import gsap from "gsap"
import SEO from "../components/seo"
import {
  formatTextContent,
  wrapWordsInSpans,
  revealDelay,
} from "../helpers/wordReveal"
import { GatsbyLocation } from "../types/gatsby"
import { usePageTransition } from "../helpers/usePageTransition"
import { collectionPage, creativeWork, type JsonLd, SITE_URL } from "../helpers/structuredData"
import { storyFromHash, storySlug } from "../helpers/storySlug"
import { ESSAYS } from "../components/scroll/data/content"

interface WritingItem {
  title: string
  content: string
}

interface WritingQueryData {
  allWriting: {
    nodes: WritingItem[]
  }
}

interface WritingProps {
  transitionStatus?: string
  location?: GatsbyLocation
}

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

// Reveal mechanics (formatter, tree-walker, per-word timing) live in
// helpers/wordReveal.ts and are shared with the atlas fiction reader.

const Writing: React.FC<WritingProps> = ({ transitionStatus, location }) => {
  const data: WritingQueryData = useStaticQuery(graphql`
    query MyWritingQuery {
      allWriting {
        nodes {
          title
          content
        }
      }
    }
  `)

  const [activeStory, setActiveStory] = useState<string | null>(null)
  const [readerMode, setReaderMode] = useState(false)
  const [scrollProgress, setScrollProgress] = useState(0)
  const readerRef = useRef<HTMLDivElement>(null)
  const readerTitleRef = useRef<HTMLHeadingElement>(null)
  const revealTimer = useRef<number>(0)
  const revealVersion = useRef(0)
  const activeStoryRef = useRef<string | null>(null)
  const storiesData = data.allWriting.nodes
  const writingWorks = storiesData.map(story =>
    creativeWork({
      title: story.title,
      excerpt: (story.content || "").slice(0, 160),
      url: `${SITE_URL}/writing/#${storySlug(story.title)}`,
    })
  )
  const essayWorks: JsonLd[] = ESSAYS.map(essay => ({
    "@type": "Article",
    headline: essay.title,
    description: essay.excerpt,
    url: essay.link,
  }))
  const writingSchema = [collectionPage({
    url: `${SITE_URL}/writing/`,
    name: "Writing by Nichalas Barnes",
    description: "Short fiction stories and technical essays by Nichalas Barnes, exploring memory, software systems, and creative technology.",
    items: [...writingWorks, ...essayWorks],
  })]

  usePageTransition(transitionStatus, ".writings", { enter: 1, exit: 0.03, mount: 0.5 })

  const revealFrame = useRef(0)
  const stopReveal = useCallback(() => {
    revealVersion.current += 1
    cancelAnimationFrame(revealFrame.current)
    gsap.killTweensOf(readerRef.current)
    if (revealTimer.current) {
      clearTimeout(revealTimer.current)
      revealTimer.current = 0
    }
  }, [])

  const focusStoryCard = useCallback((title: string | null) => {
    if (!title) return
    requestAnimationFrame(() => {
      document.querySelector<HTMLElement>(`[data-story-slug="${storySlug(title)}"]`)?.focus({ preventScroll: true })
    })
  }, [])

  const returnToIndex = useCallback((title: string | null) => {
    activeStoryRef.current = null
    setReaderMode(false)
    setActiveStory(null)
    setScrollProgress(0)
    focusStoryCard(title)
  }, [focusStoryCard])

  const openStory = useCallback((title: string) => {
    stopReveal()
    const version = revealVersion.current
    activeStoryRef.current = title
    setActiveStory(title)
    setReaderMode(true)
    setScrollProgress(0)

    // The reader mounts on the next render. A click renders it before the next
    // frame; an open from the URL hash on load (the page still hydrating) can
    // take a few frames more, so the reveal waits for it, half a second at most.
    const reveal = (frames = 0): void => {
      if (version !== revealVersion.current) return
      if (readerTitleRef.current?.id !== storySlug(title)) {
        if (frames < 30) revealFrame.current = requestAnimationFrame(() => reveal(frames + 1))
        return
      }
      // A previous close animation can leave this same reader translated. Keep
      // its heading visible to the keyboard throughout the next opacity fade.
      gsap.set(readerRef.current, { clearProps: "opacity,visibility,transform" })
      window.scrollTo({ top: 0, behavior: "auto" })
      readerTitleRef.current?.focus({ preventScroll: true })
      if (prefersReducedMotion()) return
      gsap.fromTo(
        readerRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.8, ease: "power1.out" }
      )

      // Wrap title words and reveal them
      const titleEl = readerTitleRef.current
      if (titleEl) {
        const titleWords = wrapWordsInSpans(titleEl)
        let ti = 0
        const revealTitle = () => {
          if (version !== revealVersion.current) return
          if (ti >= titleWords.length) return
          titleWords[ti].classList.add("visible")
          ti++
          const delay = 80 + Math.random() * 40
          revealTimer.current = window.setTimeout(revealTitle, delay)
        }
        revealTimer.current = window.setTimeout(revealTitle, 400)
      }

      // Wrap content words and reveal them
      const contentEl = readerRef.current?.querySelector<HTMLElement>(".reader-content")
      if (contentEl) {
        const paragraphs = contentEl.querySelectorAll(".story-paragraph")
        const allWords: { span: HTMLElement; isParaEnd: boolean }[] = []

        paragraphs.forEach((p) => {
          const words = wrapWordsInSpans(p as HTMLElement)
          words.forEach((span, i) => {
            allWords.push({ span, isParaEnd: i === words.length - 1 })
          })
        })

        let wi = 0
        const revealContent = () => {
          if (version !== revealVersion.current) return
          if (wi >= allWords.length) return
          const { span, isParaEnd } = allWords[wi]
          span.classList.add("visible")
          wi++

          const word = span.textContent || ""
          const delay = revealDelay(word, isParaEnd)

          revealTimer.current = window.setTimeout(revealContent, delay)
        }
        // Start content reveal after title has time to begin
        revealTimer.current = window.setTimeout(revealContent, 1200)
      }
    }
    revealFrame.current = requestAnimationFrame(() => reveal())
  }, [stopReveal])

  const closeReader = useCallback(() => {
    const openedStory = activeStoryRef.current
    // Keep a real index entry. Back restores the story and Forward returns here.
    window.history.pushState(window.history.state, "", window.location.pathname + window.location.search)
    stopReveal()
    const finish = () => returnToIndex(openedStory)
    if (prefersReducedMotion()) {
      finish()
      return
    }
    gsap.to(readerRef.current, {
      autoAlpha: 0,
      y: -20,
      duration: 0.3,
      ease: "power2.in",
      onComplete: finish,
    })
  }, [returnToIndex, stopReveal])

  useEffect(() => {
    const openFromHash = () => {
      const title = storyFromHash(window.location.hash, storiesData.map(story => story.title))
      if (title) {
        openStory(title)
      } else {
        stopReveal()
        returnToIndex(activeStoryRef.current)
      }
    }
    openFromHash()
    window.addEventListener("hashchange", openFromHash)
    return () => window.removeEventListener("hashchange", openFromHash)
  }, [openStory, returnToIndex, stopReveal, storiesData])

  useEffect(() => {
    return () => stopReveal()
  }, [stopReveal])

  useEffect(() => {
    if (!readerMode) return

    const handleScroll = () => {
      const scrollTop = window.scrollY
      const docHeight = document.documentElement.scrollHeight - window.innerHeight
      if (docHeight > 0) {
        setScrollProgress(Math.min(1, scrollTop / docHeight))
      }
    }

    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [readerMode])

  const currentStory = storiesData.find(s => s.title === activeStory)

  return (
    <div style={{ position: "relative" }} data-page-fade="" className="writings">
      <SEO title="Writing" description="Short fiction stories and technical essays by Nichalas Barnes, exploring memory, software systems, and creative technology." pathname={location?.pathname} schema={writingSchema} />

      {readerMode && currentStory ? (
        <div className="reader-container" ref={readerRef}>
          <div
            className="reader-progress"
            style={{ transform: `scaleY(${scrollProgress})` }}
          />

          <nav className="reader-nav">
            <button className="reader-back" onClick={closeReader}>
              &larr; Stories
            </button>
            <div className="reader-nav-titles">
              {storiesData.map(s => (
                <a
                  key={s.title}
                  href={`#${storySlug(s.title)}`}
                  className={`reader-nav-title${s.title === activeStory ? " active" : ""}`}
                  aria-current={s.title === activeStory ? "location" : undefined}
                >
                  {s.title}
                </a>
              ))}
            </div>
          </nav>

          <article className="reader-body" key={currentStory.title}>
            <h1 className="reader-title" id={storySlug(currentStory.title)} ref={readerTitleRef} tabIndex={-1}>{currentStory.title}</h1>
            <div
              className="reader-content"
              dangerouslySetInnerHTML={{
                __html: formatTextContent(currentStory.content),
              }}
            />
          </article>
        </div>
      ) : (
        <>
          <div className="writing">
            <h1>The ruptured adventures of a crafted coil</h1>
          </div>

          <div className="title-container" id="examples">
            {storiesData.map((storyItem, index) => (
              <a
                key={index}
                className="story-card"
                href={`#${storySlug(storyItem.title)}`}
                data-story-slug={storySlug(storyItem.title)}
              >
                <div className="example">
                  <span className="hover hover-1 story-item">
                    {storyItem.title}
                  </span>
                </div>
              </a>
            ))}
          </div>

          <section className="writing-essays" aria-labelledby="writing-essays-heading">
            <h2 id="writing-essays-heading">Essays on Medium</h2>
            <ul>
              {ESSAYS.map(essay => (
                <li key={essay.link}>
                  <a href={essay.link}>{essay.title}</a>
                </li>
              ))}
            </ul>
          </section>

          <section className="writing-static" aria-label="Stories">
            {storiesData.map(storyItem => (
              <article className="writing-piece" id={storySlug(storyItem.title)} key={storyItem.title}>
                <h2>{storyItem.title}</h2>
                <div
                  className="reader-content"
                  dangerouslySetInnerHTML={{ __html: formatTextContent(storyItem.content) }}
                />
              </article>
            ))}
          </section>
        </>
      )}
    </div>
  )
}

export default Writing

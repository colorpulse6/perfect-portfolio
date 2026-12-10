/**
 * Layout component that queries for data
 * with Gatsby's useStaticQuery component
 *
 * See: https://www.gatsbyjs.com/docs/use-static-query/
 */

import React, { useMemo, useRef, useEffect } from "react"
import { motion, useMotionValue, useSpring } from "framer-motion"
import Header from "./header"
import ParticleBackground from "./nebula/ParticleBackground"
import TerminalConsole from "./nebula/TerminalConsole"
import CosmosStage from "./cosmos/CosmosStage"
import MusicBar from "./music/MusicBar"
import { useCosmos } from "./cosmos/cosmosStore"
import { resolveTheme } from "./nebula/particleThemes"
import { AmbientAudioProvider, useAmbientAudio } from "./audio/AmbientAudioProvider"
import { useInteractionSounds } from "./audio/useInteractionSounds"
import { GatsbyLocation } from "../types/gatsby"
import { isScrollPath } from "../helpers/routes"
import { initAnalytics, trackPageView } from "../helpers/analytics"
import "./layout.css"

// Define the props interface for the Layout component
interface LayoutProps {
  /** Child elements to be rendered in the layout */
  children: React.ReactNode
  /** Transition status from gatsby-plugin-transition-link */
  transitionStatus?: any
  /** Location object from Gatsby router */
  location?: GatsbyLocation
}

const TransitionSound: React.FC<{ transitionStatus?: string }> = ({ transitionStatus }) => {
  const playSound = useInteractionSounds()
  const prevStatus = useRef(transitionStatus)

  useEffect(() => {
    if (prevStatus.current !== "exiting" && transitionStatus === "exiting") {
      playSound("whoosh")
    }
    prevStatus.current = transitionStatus
  }, [transitionStatus, playSound])

  return null
}

const AudioToggle: React.FC = () => {
  const audio = useAmbientAudio()
  if (!audio) return null

  return (
    <button
      className="audio-toggle"
      data-cosmos-snapshot="20"
      onClick={audio.toggle}
      aria-label={audio.muted ? "Unmute ambient audio" : "Mute ambient audio"}
      title={audio.muted ? "Sound off" : "Sound on"}
    >
      {audio.muted ? (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M11 5L6 9H2v6h4l5 4V5z" />
          <line x1="23" y1="9" x2="17" y2="15" />
          <line x1="17" y1="9" x2="23" y2="15" />
        </svg>
      ) : (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M11 5L6 9H2v6h4l5 4V5z" />
          <path d="M19.07 4.93a10 10 0 010 14.14" />
          <path d="M15.54 8.46a5 5 0 010 7.07" />
        </svg>
      )}
    </button>
  )
}

const Layout: React.FC<LayoutProps> = ({
  children,
  transitionStatus,
  location,
}) => {
  const [cursorAllowed, setCursorAllowed] = React.useState(false)
  const cursorX = useMotionValue(-100)
  const cursorY = useMotionValue(-100)
  const springConfig = { damping: 25, stiffness: 700 }
  const trailConfig = { damping: 40, stiffness: 200 }
  const cursorXSpring = useSpring(cursorX, springConfig)
  const cursorYSpring = useSpring(cursorY, springConfig)
  const trailXSpring = useSpring(cursorX, trailConfig)
  const trailYSpring = useSpring(cursorY, trailConfig)

  const hudVisible = useCosmos((s) => s.hudVisible)

  const cursorTheme = useMemo(() => {
    const theme = resolveTheme(location?.pathname || "/")
    const c = theme.colors[0]
    return `rgba(${Math.round(c[0] * 255)}, ${Math.round(c[1] * 255)}, ${Math.round(c[2] * 255)}, 0.9)`
  }, [location?.pathname])

  const pagePath = location?.pathname || "/"
  // The atlas is a full-bleed standalone view: suppress all global chrome on it.
  const isAtlas = pagePath === "/atlas" || pagePath === "/atlas/"
  const isScroll = isScrollPath(pagePath)

  useEffect(() => {
    void initAnalytics()
  }, [])

  useEffect(() => {
    trackPageView(pagePath)
  }, [pagePath])

  // The server and the first client render use the native cursor. Only the
  // browser can determine whether this visitor wants the animated one.
  React.useEffect(() => {
    if ("ontouchstart" in window || navigator.maxTouchPoints > 0) return
    const preference = window.matchMedia("(min-width: 551px) and (prefers-reduced-motion: no-preference)")
    const update = () => setCursorAllowed(preference.matches)
    update()
    preference.addEventListener("change", update)
    return () => preference.removeEventListener("change", update)
  }, [])

  const showCursor = cursorAllowed && !isAtlas && !isScroll
  React.useEffect(() => {
    if (!showCursor) return
    const moveCursor = (event: MouseEvent) => {
      cursorX.set(event.clientX - 7)
      cursorY.set(event.clientY - 7)
    }
    document.body.classList.add("custom-cursor")
    window.addEventListener("mousemove", moveCursor)
    return () => {
      document.body.classList.remove("custom-cursor")
      window.removeEventListener("mousemove", moveCursor)
    }
  }, [showCursor, cursorX, cursorY])

  if (isScroll) {
    return (
      <AmbientAudioProvider pagePath={pagePath}>
        <div className="layout-container">
          <CosmosStage key="cosmos-stage" path={pagePath} />
          {children}
          <MusicBar />
        </div>
      </AmbientAudioProvider>
    )
  }

  if (isAtlas) {
    // Full-bleed atlas: keep the global header + sidebar nav (so the social
    // links and navigation stay available), but skip the nebula, footer,
    // cursor, audio toggle, and terminal so the 3D galaxy stays the focus.
    return (
      <AmbientAudioProvider pagePath={pagePath}>
        <div className="layout-container">
          <CosmosStage key="cosmos-stage" path={pagePath} />
          <div className="atlas-chrome" data-hidden={hudVisible ? "false" : "true"}>
            <Header atlas />
          </div>
          <main>{children}</main>
          <MusicBar />
          <TransitionSound transitionStatus={transitionStatus} />
        </div>
      </AmbientAudioProvider>
    )
  }

  return (
    <AmbientAudioProvider pagePath={pagePath}>
      <div className="layout-container">
        <CosmosStage key="cosmos-stage" path={pagePath} />
        <ParticleBackground pagePath={pagePath} />
        {showCursor && (
          <>
            <motion.div
              className="cursor-trail"
              style={{
                translateX: trailXSpring,
                translateY: trailYSpring,
                background: `radial-gradient(circle, ${cursorTheme} 0%, transparent 70%)`,
              }}
            />
            <motion.div
              className="cursor-dot"
              style={{
                translateX: cursorXSpring,
                translateY: cursorYSpring,
                background: cursorTheme,
              }}
            />
          </>
        )}
        <Header />

        <div
          style={{
            margin: "0 auto",
            padding: "0 1.0875rem 1.45rem",
          }}
        >
          <main>{children}</main>
          <footer className="site-footer" data-cosmos-snapshot="15">
            &copy; Nichalas Barnes {new Date().getFullYear()}{" · "}
            <a href="/copyright.html">Copyright and licensing</a>
          </footer>
        </div>
        <AudioToggle />
        <TransitionSound transitionStatus={transitionStatus} />
        {pagePath !== "/writing/" && pagePath !== "/writing" && (
          <TerminalConsole pagePath={pagePath} />
        )}
      </div>
    </AmbientAudioProvider>
  )
}

export default Layout

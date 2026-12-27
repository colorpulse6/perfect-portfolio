import React from "react"
import { SOCIAL } from "../data/content"
import type { SceneItem } from "../data/types"
import { TechMark } from "./TechMark"

export function Hud({ scenes }: { scenes: SceneItem[] }) {
  return <>
    <header className="hud hud-top">
      <span className="hud-brand"><span className="dot" aria-hidden="true" />Nichalas Barnes <span className="sub">scroll scenes</span></span>
      <button type="button" className="hud-motion" data-motion-toggle role="switch" aria-checked="false">
        <span className="hud-motion-dot" aria-hidden="true" />
        <span>Reduce motion</span>
      </button>
    </header>
    <div className="hud hud-right">
      <a className="hud-contact" href="#contact" data-fly-scene="contact">Contact</a>
      <nav className="hud-social" aria-label="Elsewhere">{SOCIAL.map(item =>
        <a key={item.label} className={item.label === "Support" ? "support" : undefined} href={item.href} target="_blank" rel="noopener noreferrer" aria-label={item.label} title={item.label}><TechMark name={item.label} icon={item.icon} decorative />{item.label === "Support" && <span>Support</span>}</a>
      )}</nav>
    </div>
    <nav className="hud hud-nav" aria-label="Scenes">{scenes.map(scene => <a key={scene.id} href={`#${scene.id}`}>{scene.label}</a>)}</nav>
    <div className="hud hud-meter" id="hud-meter" aria-hidden="true">{`01 / ${String(scenes.length).padStart(2, "0")} · ${scenes[0]?.label ?? "Intro"}`}</div>
  </>
}

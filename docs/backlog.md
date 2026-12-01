# Backlog

## Roadmap

| Phase | Feature | Status | Priority |
|-------|---------|--------|----------|
| 2 | Page-specific particle themes with lerp transitions | Implemented on legacy routes. About to Projects keeps the same canvas. | high |
| 3 | Custom cursor with trailing glow and page-aware tint | Implemented on eligible desktop routes. Respects touch and reduced motion. | high |
| 4 | Context-aware terminal persisted across all pages | planned | high |
| 5 | Atmospheric writing reader mode | Implemented on the writing page and in the homepage Creative scene. | high |
| 6 | Generative ambient audio engine | Planned. The current soundtrack is an authored loop with a saved mute preference. | medium |
| 7 | Interaction sounds (hover, click, glitch, transition) | Implemented on legacy controls and transitions. Effects follow the listener's audio preference. | medium |

## Completed

| Feature | Date |
|---------|------|
| Changelog feature (floating cards + /changelog page) | 2026-04-06 |
| Particle background persisted across all pages | 2026-04-06 |
| Waveform glitch screen effect | 2026-04-06 |
| Randomized cycling quotes (30 quotes, shuffled per session) | 2026-04-06 |
| Sidebar navigation updated with Changelog | 2026-04-06 |
| Terminal changelog command | 2026-04-06 |
| Artifact icon destinations (music, code, terminal, gamepad) | 2026-04-06 |

## Ideas (Unprioritized)

- Hidden terminal commands triggering screen effects (matrix, rickroll, b-side)
- Konami code easter egg
- Hidden /b-side page with unreleased writing or music
- Bandcamp embed persistent player
- Project detail pages (individual routes per project)
- Scroll-to-project from terminal command
- Contact form success page (formSuccess.tsx)
- Cleanup: remove using-typescript.tsx starter cruft
- Cleanup: remove dead scrollToDiv / console.log in projects
- Cleanup: remove stale menuLinks from gatsby-config
- Cleanup: remove unused ArtifactManager.tsx / FloatingArtifact.tsx

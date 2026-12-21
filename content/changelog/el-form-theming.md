---
title: "El Form: Themeable, Tailwind-Free AutoForm"
date: "2026-06-13"
type: "update"
link: "https://elform.dev/docs/guides/styling-and-themes"
cta: "See the themes"
status: "released"
featured: false
project: "Library"
---

Gave El Form's AutoForm a real theming system. The shipped styles are now hand-authored, tokenized with CSS variables, and wrapped in a cascade layer: completely Tailwind-free, so the components style themselves in any project with no Tailwind required. Added a `theme` prop (`default` / `minimal` / `dark`), a `classNames` slots API for bring-your-own styling that always wins the cascade, and live, interactive theme previews in the docs.

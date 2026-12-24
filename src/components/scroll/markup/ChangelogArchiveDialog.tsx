import React, { useEffect, useMemo, useRef, useState } from "react"
import { countByType, filterChangelogEntries } from "../data/changelogItems"
import type { ChangelogArchiveItem } from "../data/types"

const TYPE_FILTERS = [
  { key: "all", label: "All" },
  { key: "project", label: "Projects" },
  { key: "update", label: "Updates" },
  { key: "writing", label: "Writing" },
] as const

const STATUS_LABELS: Record<string, string> = {
  "in-progress": "In Progress",
  live: "Live",
  released: "Released",
  published: "Published",
}

interface ChangelogArchiveDialogProps {
  items: ChangelogArchiveItem[]
  open: boolean
  onClose: () => void
  rootRef: React.RefObject<HTMLDivElement | null>
}

export function ChangelogArchiveDialog({ items, open, onClose, rootRef }: ChangelogArchiveDialogProps) {
  const [typeFilter, setTypeFilter] = useState<string>("all")
  const [query, setQuery] = useState("")
  const dialogRef = useRef<HTMLElement>(null)
  const pageRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const wasOpenRef = useRef(false)

  const counts = useMemo(() => countByType(items), [items])
  const filtered = useMemo(
    () => filterChangelogEntries(items, { type: typeFilter, query }),
    [items, typeFilter, query]
  )

  useEffect(() => {
    const root = rootRef.current
    if (!open) {
      if (wasOpenRef.current) {
        wasOpenRef.current = false
        root?.classList.remove("reading")
        root?.querySelector<HTMLButtonElement>("[data-changelog-open]")?.focus({ preventScroll: true })
      }
      return
    }
    wasOpenRef.current = true
    root?.classList.add("reading")
    const prevOverflow = document.documentElement.style.overflow
    document.documentElement.style.overflow = "hidden"
    if (pageRef.current) pageRef.current.scrollTop = 0
    searchRef.current?.focus({ preventScroll: true })

    const dialog = dialogRef.current
    const stop = (event: Event) => event.stopPropagation()
    const onWheel = (event: WheelEvent) => {
      event.stopPropagation()
      if (!pageRef.current?.contains(event.target as Node)) event.preventDefault()
    }
    const onTouchMove = (event: TouchEvent) => {
      event.stopPropagation()
      if (!pageRef.current?.contains(event.target as Node)) event.preventDefault()
    }
    const onKeyDown = (event: KeyboardEvent) => {
      event.stopPropagation()
      if (event.key === "Escape") {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key === "Tab" && dialog) {
        const focusables = Array.from(
          dialog.querySelectorAll<HTMLElement>("button:not([disabled]), input:not([disabled]), a[href], [tabindex='0']")
        ).filter(el => el.offsetParent !== null)
        if (!focusables.length) return
        const idx = focusables.indexOf(document.activeElement as HTMLElement)
        const next = event.shiftKey
          ? (idx <= 0 ? focusables.length - 1 : idx - 1)
          : (idx === focusables.length - 1 ? 0 : idx + 1)
        const target = focusables[next]
        event.preventDefault()
        if (pageRef.current?.contains(target)) {
          target.focus()
          target.scrollIntoView({ block: "nearest" })
        } else {
          target.focus({ preventScroll: true })
        }
      }
    }

    const passiveTypes = ["pointermove", "touchstart", "touchend"] as const
    passiveTypes.forEach(t => dialog?.addEventListener(t, stop, { passive: true }))
    dialog?.addEventListener("touchmove", onTouchMove, { passive: false })
    dialog?.addEventListener("wheel", onWheel, { passive: false })
    document.addEventListener("keydown", onKeyDown, true)

    return () => {
      document.documentElement.style.overflow = prevOverflow
      passiveTypes.forEach(t => dialog?.removeEventListener(t, stop))
      dialog?.removeEventListener("touchmove", onTouchMove)
      dialog?.removeEventListener("wheel", onWheel)
      document.removeEventListener("keydown", onKeyDown, true)
    }
  }, [open, onClose, rootRef])

  useEffect(() => {
    if (open && pageRef.current) pageRef.current.scrollTop = 0
  }, [open, typeFilter, query])

  return (
    <section
      ref={dialogRef}
      id="changelog-archive"
      className={`changelog-archive${open ? " on" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="changelog-archive-title"
      hidden={!open}
      onClick={event => event.nativeEvent.stopPropagation()}
    >
      {open && (
        <>
          <div className="changelog-archive-bar">
            <div className="changelog-archive-head">
              <span className="lab">Ship log · All {items.length} entries</span>
              <h2 id="changelog-archive-title">Full changelog</h2>
            </div>
            <button
              type="button"
              id="changelog-archive-close"
              className="changelog-archive-close"
              onClick={onClose}
            >
              Close
            </button>
          </div>

          <div className="changelog-archive-controls">
            <div className="changelog-archive-filters" role="group" aria-label="Filter by type">
              {TYPE_FILTERS.map(opt => {
                const count = counts[opt.key]
                const active = typeFilter === opt.key
                return (
                  <button
                    key={opt.key}
                    type="button"
                    className={`changelog-filter-btn${active ? " active" : ""}`}
                    aria-pressed={active}
                    onClick={() => setTypeFilter(opt.key)}
                  >
                    {opt.label} <span>{count}</span>
                  </button>
                )
              })}
            </div>
            <div className="changelog-archive-search-wrap">
              <input
                ref={searchRef}
                type="search"
                className="changelog-archive-search"
                aria-label="Search changelog entries"
                placeholder="Search title, project, or text..."
                value={query}
                onChange={e => setQuery(e.target.value)}
              />
              <span className="changelog-archive-count" role="status" aria-live="polite">
                {filtered.length} of {items.length}
              </span>
            </div>
          </div>

          <div ref={pageRef} className="changelog-archive-page" id="changelog-archive-page" tabIndex={0}>
            <div className="changelog-archive-column">
              {filtered.length === 0 ? (
                <p className="changelog-archive-empty">No entries match that filter.</p>
              ) : (
                filtered.map(entry => {
                  const external = /^https?:\/\//.test(entry.link)
                  return (
                    <article key={entry.id} className="changelog-archive-entry">
                      <header className="changelog-archive-meta">
                        <time dateTime={entry.date}>{entry.formattedDate}</time>
                        <span className={`changelog-badge type-${entry.type}`}>{entry.type}</span>
                        {entry.project && <span className="changelog-badge project">{entry.project}</span>}
                        {entry.status && (
                          <span className="changelog-badge status">
                            {STATUS_LABELS[entry.status] || entry.status}
                          </span>
                        )}
                      </header>
                      <h3>{entry.title}</h3>
                      <div className="changelog-archive-body">
                        {entry.paragraphs.map((paragraph, index) => (
                          <p key={index}>{paragraph}</p>
                        ))}
                      </div>
                      {entry.link && (
                        <p className="changelog-archive-link">
                          <a
                            href={entry.link}
                            {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                          >
                            {entry.cta || "Open"} <span aria-hidden="true">↗</span>
                          </a>
                        </p>
                      )}
                    </article>
                  )
                })
              )}
            </div>
          </div>
        </>
      )}
    </section>
  )
}

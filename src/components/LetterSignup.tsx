import React, { useEffect, useId, useRef, useState } from "react"
import "./letter-signup.css"

// Shared with projectchimera.dev. The Worker must support a separate
// portfolio-letters list before this form can accept subscriptions.
export const LETTER_SIGNUP_ENDPOINT =
  "https://chimera-newsletter.colorpulse.workers.dev/subscribe"
export const LETTER_SIGNUP_SOURCE = "portfolio-letters"
export const LETTER_SIGNUP_CONSENT = "portfolio-letters-v1"
export const LETTER_RSS_PATH = "/newsletter/rss.xml"

type Status = "idle" | "sending" | "success" | "error"

const SUCCESS =
  "Check your inbox. If this address can join the list, a confirmation email will arrive shortly. Follow its link to finish signing up."
const RETRY =
  "Email signup is unavailable right now. Please try again later, or follow the letters by RSS."

export async function requestLetterSubscription(
  email: string,
  website: string,
  fetchImpl: typeof fetch = fetch,
): Promise<{ ok: boolean; message: string }> {
  const address = email.trim().toLowerCase()
  if (
    !address ||
    address.length > 254 ||
    !/^[^\s@<>\r\n]+@[^\s@<>\r\n]+\.[^\s@<>\r\n]+$/.test(address)
  ) {
    return { ok: false, message: "Enter a valid email address." }
  }
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 20000)
  try {
    const response = await fetchImpl(LETTER_SIGNUP_ENDPOINT, {
      method: "POST",
      credentials: "omit",
      referrerPolicy: "strict-origin",
      body: new URLSearchParams({
        email: address,
        consent: LETTER_SIGNUP_CONSENT,
        source: LETTER_SIGNUP_SOURCE,
        website,
        response: "json",
      }),
      signal: controller.signal,
    })
    if (response.status === 429) {
      return {
        ok: false,
        message:
          "There have been several signup attempts. Please try again in a few minutes.",
      }
    }
    if (!response.ok) return { ok: false, message: RETRY }
    const data: unknown = await response.json()
    if (
      data &&
      typeof data === "object" &&
      (data as Record<string, unknown>).ok === true &&
      (data as Record<string, unknown>).source === LETTER_SIGNUP_SOURCE
    ) {
      return { ok: true, message: SUCCESS }
    }
    return { ok: false, message: RETRY }
  } catch {
    return { ok: false, message: RETRY }
  } finally {
    clearTimeout(timer)
  }
}

function RssLink() {
  return (
    <a
      className="letter-signup-rss"
      href={LETTER_RSS_PATH}
      type="application/rss+xml"
    >
      RSS feed
    </a>
  )
}

function SignupForm() {
  const id = useId()
  const [email, setEmail] = useState("")
  const [status, setStatus] = useState<Status>("idle")
  const [message, setMessage] = useState("")
  const sending = useRef(false)

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sending.current) return
    const data = new FormData(event.currentTarget)
    sending.current = true
    setStatus("sending")
    setMessage("")
    const result = await requestLetterSubscription(
      email,
      String(data.get("website") || ""),
    )
    sending.current = false
    setStatus(result.ok ? "success" : "error")
    setMessage(result.message)
    if (result.ok) setEmail("")
  }

  return (
    <form
      className="letter-signup-form"
      action={LETTER_SIGNUP_ENDPOINT}
      method="post"
      aria-label="Weekly letters by email"
      aria-describedby={`${id}-note`}
      data-netlify="false"
      data-home-snapshot=""
      onSubmit={onSubmit}
    >
      <label className="letter-signup-label" htmlFor={`${id}-email`}>
        Your email address
      </label>
      <div className="letter-signup-row">
        <input
          id={`${id}-email`}
          className="letter-signup-input"
          type="email"
          name="email"
          placeholder="you@example.com"
          autoComplete="email"
          inputMode="email"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={254}
          required
          value={email}
          onChange={event => setEmail(event.target.value)}
          readOnly={status === "sending"}
        />
        <input type="hidden" name="consent" value={LETTER_SIGNUP_CONSENT} />
        <input type="hidden" name="source" value={LETTER_SIGNUP_SOURCE} />
        <button
          className="letter-signup-button"
          type="submit"
          disabled={status === "sending"}
        >
          {status === "sending" ? "Sending..." : "Subscribe"}
        </button>
      </div>
      <div className="letter-signup-trap" aria-hidden="true">
        <label htmlFor={`${id}-website`}>Leave this field empty</label>
        <input
          id={`${id}-website`}
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          defaultValue=""
        />
      </div>
      <p className="letter-signup-note" id={`${id}-note`}>
        Weekly letters only. Confirm by email, and unsubscribe from any message.
        Cloudflare stores your address and Resend delivers the emails.
      </p>
      <p
        className={`letter-signup-status${status === "error" ? " is-error" : ""}`}
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {message}
      </p>
    </form>
  )
}

export default function LetterSignup({
  variant = "end",
}: {
  variant?: "end" | "section"
}) {
  const details = useRef<HTMLDetailsElement>(null)

  useEffect(() => {
    if (variant !== "section") return
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    let wasPlain = false
    const openInPlainMode = () => {
      const plain =
        media.matches || document.documentElement.classList.contains("ss-plain")
      if (details.current && plain && !wasPlain) details.current.open = true
      wasPlain = plain
    }
    openInPlainMode()
    const observer = new MutationObserver(openInPlainMode)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    })
    media.addEventListener?.("change", openInPlainMode)
    return () => {
      observer.disconnect()
      media.removeEventListener?.("change", openInPlainMode)
    }
  }, [variant])

  if (variant === "section") {
    return (
      <div className="letter-signup letter-signup-section">
        <details ref={details} className="letter-signup-details">
          <summary>Get the weekly letters by email</summary>
          <SignupForm />
        </details>
        <span className="letter-signup-section-rss">
          <RssLink />
        </span>
      </div>
    )
  }

  return (
    <div className="letter-signup letter-signup-end">
      <p className="letter-signup-title">Get the weekly letters by email</p>
      <SignupForm />
      <p className="letter-signup-follow">
        Prefer a feed reader? <RssLink />
      </p>
    </div>
  )
}

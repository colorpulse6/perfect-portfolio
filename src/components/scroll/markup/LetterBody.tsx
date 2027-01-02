import React from "react"
import type { LetterBlock } from "../data/types"
import LetterSignup from "../../LetterSignup"

export function LetterBody({ blocks }: { blocks: LetterBlock[] }) {
  return <>{blocks.map((block, index) => {
    if (block.kind === "heading") return <h4 key={index}>{block.text}</h4>
    // data-source-file names the source file behind the hashed src without
    // triggering crawler lazy-image fetches (such as Ahrefs on img[data-src]).
    // The supplied Markdown description belongs to the image. The visible
    // caption repeats it visually, so assistive technology receives the
    // description once.
    if (block.kind === "image") return <figure key={index}><img src={block.src} data-source-file={block.file} alt={block.alt} loading="lazy" decoding="async" /><figcaption aria-hidden={Boolean(block.alt)}>{block.alt}</figcaption></figure>
    return <p key={index}>{block.parts.map((part, i) => part.kind === "link" ? <a key={i} href={part.href} target="_blank" rel="noopener">{part.text}</a> : part.kind === "code" ? <code key={i}>{part.text}</code> : <React.Fragment key={i}>{part.text}</React.Fragment>)}</p>
  })}
    <p>If this was useful, you can{" "}<a href="https://buymeacoffee.com/nicbarnes">buy me a coffee</a>.</p>
    <LetterSignup />
  </>
}

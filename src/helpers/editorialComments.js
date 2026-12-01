function stripEditorialComments(source, { markdown = true, omitCode = false } = {}) {
  const lines = source.split("\n")
  const visibleLines = []
  let fence = null
  let nextCommentEnd = 0

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index]
    const fenceMatch = markdown ? line.match(/^ {0,3}(`{3,}|~{3,})/) : null

    if (fence) {
      visibleLines.push(omitCode ? "" : line)
      if (
        fenceMatch &&
        fenceMatch[1][0] === fence.character &&
        fenceMatch[1].length >= fence.length &&
        /^[ \t]*\r?$/.test(line.slice(fenceMatch[0].length))
      ) {
        fence = null
      }
      continue
    }

    if (fenceMatch) {
      fence = { character: fenceMatch[1][0], length: fenceMatch[1].length }
      visibleLines.push(omitCode ? "" : line)
      continue
    }

    if (markdown && /^(?: {4}|\t)/.test(line)) {
      visibleLines.push(omitCode ? "" : line)
      continue
    }

    if (!/^\s*<!--/.test(line)) {
      visibleLines.push(line)
      continue
    }

    // Reuse the next terminator when consecutive candidate lines are ordinary
    // text. Even an unfinished comment needs only one scan to the end.
    nextCommentEnd = Math.max(index, nextCommentEnd)
    while (nextCommentEnd < lines.length && !lines[nextCommentEnd].includes("-->")) nextCommentEnd += 1
    const endLine = lines[nextCommentEnd]
    if (endLine === undefined || endLine.slice(endLine.indexOf("-->") + 3).trim()) {
      visibleLines.push(line)
      continue
    }
    index = nextCommentEnd
  }

  return visibleLines.join("\n")
}

module.exports = { stripEditorialComments }

function stripEditorialComments(source) {
  const lines = source.split("\n")
  const visibleLines = []

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index]
    if (!/^\s*<!--/.test(line)) {
      visibleLines.push(line)
      continue
    }

    let end = index
    while (end < lines.length && !lines[end].includes("-->")) end += 1
    if (end === lines.length || lines[end].slice(lines[end].indexOf("-->") + 3).trim()) {
      visibleLines.push(line)
      continue
    }
    index = end
  }

  return visibleLines.join("\n")
}

module.exports = { stripEditorialComments }

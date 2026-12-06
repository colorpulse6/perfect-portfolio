#!/usr/bin/env node
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const VALID_TYPES = new Set(["project", "update", "writing"])
const VALID_STATUSES = new Set(["live", "released", "published", "in-progress"])
const EXEMPT_COMMIT_PREFIX = /^(chore|refactor|test|docs|ci|style|build)(\([^)]*\))?:/i
const CHANGELOG_SKIP_TRAILER = /^Changelog:\s*skip\b(.*)$/im

const VISITOR_FACING_PATTERNS = [
  /^src\/pages\//,
  /^src\/components\//,
  /^src\/templates\//,
  /^src\/helpers\//,
  /^src\/styles\//,
  /^src\/images\//,
  /^gatsby-node\.js$/,
  /^gatsby-config\.js$/,
]

export function parseFrontmatter(markdown) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/.exec(markdown)
  if (!match) {
    return null
  }
  const fields = {}
  for (const line of match[1].split(/\r?\n/)) {
    if (!line.trim()) continue
    const at = line.indexOf(":")
    if (at <= 0) return null
    const key = line.slice(0, at).trim()
    const value = line.slice(at + 1).trim().replace(/^"|"$/g, "")
    fields[key] = value
  }
  return { fields, body: match[2] }
}

export function isValidIsoDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [year, month, day] = value.split("-").map(Number)
  const parsed = new Date(Date.UTC(year, month - 1, day))
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value
}

export function validateChangelogEntry(filePath, markdown, options = {}) {
  const errors = []
  const warnings = []
  const parsed = parseFrontmatter(markdown)
  if (!parsed) {
    return { errors: [`${filePath}: missing or malformed YAML frontmatter`], warnings }
  }

  const { fields, body } = parsed
  if (!fields.title) errors.push(`${filePath}: missing required frontmatter field "title"`)
  if (!fields.date) {
    errors.push(`${filePath}: missing required frontmatter field "date"`)
  } else if (!isValidIsoDate(fields.date)) {
    errors.push(`${filePath}: invalid ISO date "${fields.date}" (expected valid YYYY-MM-DD)`)
  }

  if (!fields.type || !VALID_TYPES.has(fields.type)) {
    errors.push(`${filePath}: invalid or missing type "${fields.type ?? ""}" (expected project, update, or writing)`)
  }

  if (fields.status && !VALID_STATUSES.has(fields.status)) {
    errors.push(`${filePath}: invalid status "${fields.status}" (expected live, released, published, or in-progress)`)
  }

  if (markdown.includes("\u2014")) {
    errors.push(`${filePath}: em-dashes are not allowed in site copy or changelog entries`)
  }

  const firstParagraph = body.trim().split(/\r?\n\s*\r?\n/, 1)[0]?.replace(/\s+/g, " ").trim() ?? ""
  if (!firstParagraph) {
    errors.push(`${filePath}: body must include a non-empty first paragraph`)
  } else if (firstParagraph.length > 420) {
    warnings.push(`${filePath}: first paragraph is ${firstParagraph.length} chars (keep under ~420 for home scroll cards)`)
  }

  if (fields.featured === "true") {
    if (!fields.media) {
      errors.push(`${filePath}: featured entry must specify a "media" file in src/images/`)
    } else if (options.rootDir) {
      const mediaPath = path.join(options.rootDir, "src", "images", fields.media)
      if (!fs.existsSync(mediaPath)) {
        errors.push(`${filePath}: featured media "src/images/${fields.media}" does not exist`)
      }
      const cardPath = path.join(options.rootDir, "src", "components", "nebula", "cardRendering.ts")
      if (fs.existsSync(cardPath)) {
        const cardSource = fs.readFileSync(cardPath, "utf8")
        const assetsMatch = cardSource.match(/MEDIA_ASSETS[^{]*\{([^}]*)\}/)
        if (!assetsMatch || !assetsMatch[1].includes(`"${fields.media}"`)) {
          errors.push(`${filePath}: featured media "${fields.media}" is not mapped in MEDIA_ASSETS`)
        }
      }
    }
  }

  return { errors, warnings }
}

export function isVisitorFacingPath(filePath) {
  return VISITOR_FACING_PATTERNS.some(pattern => pattern.test(filePath))
}

export function evaluateReleaseGate({
  changedFiles,
  addedFiles = [],
  deletedFiles = [],
  commitMessages = [],
  entryContents = {},
  rootDir,
}) {
  const errors = []
  const warnings = []
  const deletedSet = new Set(deletedFiles)

  const touchedChangelogFiles = changedFiles.filter(
    f => /^content\/changelog\/.+\.md$/.test(f) && !deletedSet.has(f)
  )
  const validatedChangelogFiles = []
  for (const file of touchedChangelogFiles) {
    const content = entryContents[file]
    if (typeof content !== "string") {
      errors.push(`${file}: changelog entry content could not be read from the target snapshot`)
      continue
    }
    const result = validateChangelogEntry(file, content, { rootDir })
    errors.push(...result.errors)
    warnings.push(...result.warnings)
    if (result.errors.length === 0) {
      validatedChangelogFiles.push(file)
    }
  }

  if (errors.length > 0) {
    return { status: "fail", reason: "invalid-changelog-entry", errors, warnings }
  }

  if (validatedChangelogFiles.length > 0) {
    return {
      status: "pass",
      reason: `changelog updated (${validatedChangelogFiles.join(", ")})`,
      errors,
      warnings,
    }
  }

  const skipMessage = commitMessages.find(msg => CHANGELOG_SKIP_TRAILER.test(msg))
  if (skipMessage) {
    const detail = skipMessage.match(CHANGELOG_SKIP_TRAILER)?.[1]?.trim()
    return {
      status: "pass",
      reason: `changelog explicitly skipped${detail ? ` ${detail}` : ""}`,
      errors,
      warnings,
    }
  }

  const visitorFiles = changedFiles.filter(isVisitorFacingPath)
  if (visitorFiles.length === 0) {
    return {
      status: "pass",
      reason: "no visitor-facing site files changed",
      errors,
      warnings,
    }
  }

  const subjects = commitMessages
    .map(msg => msg.split(/\r?\n/, 1)[0]?.trim() ?? "")
    .filter(Boolean)

  const addedRouteOrComponent = addedFiles.some(
    f => /^src\/(pages|components|templates)\//.test(f)
  )

  const allExemptCommits =
    subjects.length > 0 &&
    subjects.every(subject => EXEMPT_COMMIT_PREFIX.test(subject))

  if (allExemptCommits && !addedRouteOrComponent) {
    return {
      status: "pass",
      reason: "only non-feature maintenance commits touched site files",
      errors,
      warnings,
    }
  }

  errors.push(
    `Visitor-facing changes detected (${visitorFiles.slice(0, 5).join(", ")}${visitorFiles.length > 5 ? `, +${visitorFiles.length - 5} more` : ""}) without a changelog entry in content/changelog/.`,
    `Run the changelog skill to add a dated entry, or include a "Changelog: skip (<reason>)" trailer in your commit message if this change is not changelog-worthy.`
  )
  return { status: "fail", reason: "missing-changelog-entry", errors, warnings }
}

function git(cwd, args) {
  return execFileSync("git", args, { cwd, encoding: "utf8" }).trim()
}

function parseCliArgs(argv) {
  const opts = { base: null, head: "HEAD", staged: false, warnCrossProject: false }
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === "--base" && argv[i + 1]) opts.base = argv[++i]
    else if (arg === "--head" && argv[i + 1]) opts.head = argv[++i]
    else if (arg === "--staged") opts.staged = true
    else if (arg === "--warn-cross-project") opts.warnCrossProject = true
  }
  return opts
}

function readSnapshotFile(rootDir, filePath, { staged, head }) {
  const spec = staged ? `:${filePath}` : `${head}:${filePath}`
  try {
    return execFileSync("git", ["show", spec], {
      cwd: rootDir,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    })
  } catch {
    return null
  }
}

function runCli() {
  const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
  const opts = parseCliArgs(process.argv.slice(2))

  let changedFiles = []
  let addedFiles = []
  let deletedFiles = []
  let commitMessages = []

  if (opts.staged) {
    const out = git(rootDir, ["diff", "--cached", "--name-status"])
    for (const line of out.split(/\r?\n/).filter(Boolean)) {
      const parts = line.split("\t")
      const status = parts[0]
      const file = parts[parts.length - 1]
      if (!file) continue
      changedFiles.push(file)
      if (status.startsWith("A")) addedFiles.push(file)
      if (status.startsWith("D")) deletedFiles.push(file)
    }
  } else {
    let base = opts.base
    if (!base) {
      try {
        base = git(rootDir, ["merge-base", "origin/master", opts.head])
      } catch {
        base = git(rootDir, ["rev-list", "--max-parents=0", opts.head]).split(/\r?\n/)[0]
      }
    }
    const zeroSha = /^0+$/
    const range = zeroSha.test(base) ? opts.head : `${base}..${opts.head}`
    const diffArgs = zeroSha.test(base)
      ? ["diff-tree", "--no-commit-id", "--name-status", "-r", opts.head]
      : ["diff", "--name-status", `${base}...${opts.head}`]
    const out = git(rootDir, diffArgs)
    for (const line of out.split(/\r?\n/).filter(Boolean)) {
      const parts = line.split("\t")
      const status = parts[0]
      const file = parts[parts.length - 1]
      if (!file) continue
      changedFiles.push(file)
      if (status.startsWith("A")) addedFiles.push(file)
      if (status.startsWith("D")) deletedFiles.push(file)
    }
    const rawLog = git(rootDir, ["log", "--format=%B%x1e", range])
    commitMessages = rawLog
      .split("\x1e")
      .map(s => s.trim())
      .filter(Boolean)
  }

  const deletedSet = new Set(deletedFiles)
  const entryContents = {}
  for (const file of changedFiles) {
    if (!/^content\/changelog\/.+\.md$/.test(file) || deletedSet.has(file)) continue
    const content = readSnapshotFile(rootDir, file, opts)
    if (typeof content === "string") {
      entryContents[file] = content
    }
  }

  const result = evaluateReleaseGate({
    changedFiles,
    addedFiles,
    deletedFiles,
    commitMessages,
    entryContents,
    rootDir,
  })

  for (const warning of result.warnings) {
    console.warn(`WARN: ${warning}`)
  }

  if (result.status === "pass") {
    console.log(`PASS [changelog-gate]: ${result.reason}`)
  } else {
    for (const error of result.errors) {
      console.error(`FAIL [changelog-gate]: ${error}`)
    }
    process.exitCode = 1
  }

  if (opts.warnCrossProject) {
    const auditScript = path.join(rootDir, "scripts", "audit-changelog-freshness.mjs")
    if (fs.existsSync(auditScript)) {
      try {
        execFileSync(process.execPath, [auditScript, "--advisory"], { cwd: rootDir, stdio: "inherit" })
      } catch {
        // Advisory only: never fail the portfolio push on an external repo check.
      }
    }
  }
}

if (
  process.argv[1] &&
  fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))
) {
  runCli()
}

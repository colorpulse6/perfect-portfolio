#!/usr/bin/env node
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { parseFrontmatter } from "./check-changelog-gate.mjs"

function expandHome(targetPath) {
  if (targetPath.startsWith("~/")) {
    return path.join(os.homedir(), targetPath.slice(2))
  }
  return targetPath
}

function readLatestDatesByPrefix(changelogDir) {
  const entries = []
  for (const file of fs.readdirSync(changelogDir)) {
    if (!file.endsWith(".md")) continue
    const raw = fs.readFileSync(path.join(changelogDir, file), "utf8")
    const parsed = parseFrontmatter(raw)
    if (!parsed?.fields?.title || !parsed?.fields?.date) continue
    entries.push({
      file,
      title: parsed.fields.title,
      date: parsed.fields.date,
    })
  }
  return entries
}

function latestEntryForProject(entries, prefixes) {
  const matches = entries
    .filter(entry => prefixes.some(prefix => entry.title.startsWith(prefix)))
    .sort((a, b) => b.date.localeCompare(a.date) || a.file.localeCompare(b.file))
  return matches[0] ?? null
}

function git(repo, args) {
  return execFileSync("git", ["-C", repo, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim()
}

function auditProject(project, entries) {
  const repo = expandHome(project.repo)
  const latest = latestEntryForProject(entries, project.titlePrefixes)
  const sinceDate = latest?.date ?? "2026-01-01"

  if (!fs.existsSync(path.join(repo, ".git"))) {
    return {
      name: project.name,
      status: "missing-repo",
      latestEntryDate: latest?.date ?? null,
      latestEntryTitle: latest?.title ?? null,
      unlogged: [],
    }
  }

  if (project.mode === "tags") {
    const patterns = (project.tagPatterns ?? []).map(p => new RegExp(p))
    const rawTags = git(repo, [
      "tag",
      "--sort=-creatordate",
      "--format=%(creatordate:short)%x09%(refname:short)%x09%(subject)",
    ])
    const unlogged = []
    for (const line of rawTags.split(/\r?\n/).filter(Boolean)) {
      const [date, tag, subject] = line.split("\t")
      if (!date || date <= sinceDate) continue
      if (patterns.length > 0 && !patterns.some(re => re.test(tag))) continue
      unlogged.push({ date, ref: tag, summary: subject || tag })
    }
    return {
      name: project.name,
      status: unlogged.length > 0 ? "needs-review" : "current",
      latestEntryDate: latest?.date ?? null,
      latestEntryTitle: latest?.title ?? null,
      unlogged,
    }
  }

  const ignorePatterns = (project.ignoreSubjectPatterns ?? []).map(p => new RegExp(p, "i"))
  let ref = project.ref || "HEAD"
  try {
    git(repo, ["rev-parse", "--verify", ref])
  } catch {
    ref = "HEAD"
  }

  const rawLog = git(repo, [
    "log",
    "--first-parent",
    `--after=${sinceDate}T23:59:59Z`,
    "--format=%ad%x09%h%x09%s",
    "--date=short",
    ref,
  ])

  const unlogged = []
  for (const line of rawLog.split(/\r?\n/).filter(Boolean)) {
    const [date, sha, subject] = line.split("\t")
    if (!date || date <= sinceDate) continue
    if (ignorePatterns.some(re => re.test(subject))) continue
    unlogged.push({ date, ref: sha, summary: subject })
  }

  return {
    name: project.name,
    status: unlogged.length > 0 ? "needs-review" : "current",
    latestEntryDate: latest?.date ?? null,
    latestEntryTitle: latest?.title ?? null,
    unlogged,
  }
}

function main() {
  const args = new Set(process.argv.slice(2))
  const jsonOutput = args.has("--json")
  const advisory = args.has("--advisory")
  const strict = args.has("--strict")

  const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
  const configPath = path.join(rootDir, "scripts", "changelog-sources.json")
  const changelogDir = path.join(rootDir, "content", "changelog")

  const config = JSON.parse(fs.readFileSync(configPath, "utf8"))
  const entries = readLatestDatesByPrefix(changelogDir)
  const results = config.projects.map(project => auditProject(project, entries))
  const flagged = results.filter(r => r.status === "needs-review")

  if (jsonOutput) {
    console.log(JSON.stringify({ generatedAt: new Date().toISOString(), flaggedCount: flagged.length, results }, null, 2))
  } else {
    console.log("Cross-project changelog freshness audit:")
    for (const r of results) {
      const last = r.latestEntryDate ?? "none"
      if (r.status === "current") {
        console.log(`  OK      ${r.name.padEnd(20)} last entry ${last}`)
      } else if (r.status === "missing-repo") {
        console.log(`  SKIP    ${r.name.padEnd(20)} repo not found locally`)
      } else {
        console.log(`  REVIEW  ${r.name.padEnd(20)} last entry ${last} (${r.unlogged.length} newer item(s))`)
        for (const item of r.unlogged.slice(0, 5)) {
          console.log(`          - ${item.date} ${item.ref}: ${item.summary}`)
        }
        if (r.unlogged.length > 5) {
          console.log(`          - ...and ${r.unlogged.length - 5} more`)
        }
      }
    }
    if (flagged.length === 0) {
      console.log("All tracked projects are current with content/changelog/.")
    } else if (advisory) {
      console.log(`Advisory: ${flagged.length} project(s) have newer releases since their last changelog entry. Run the changelog skill if any are visitor-visible.`)
    }
  }

  if (strict && flagged.length > 0) {
    process.exitCode = 1
  }
}

main()

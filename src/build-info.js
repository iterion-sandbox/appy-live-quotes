import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

/** Written by `npm run build`; gitignored, so it can never drift in the tree. */
export const BUILD_INFO_PATH = new URL('../build-info.json', import.meta.url)

const REPO_ROOT = new URL('../', import.meta.url)

/**
 * Coerce a candidate to a canonical ISO-8601 timestamp, or null if it is
 * absent/unparseable — callers treat null as "try the next source".
 */
export function normalizeBuildDate(value) {
  if (typeof value !== 'string' || value.trim() === '') return null
  const date = new Date(value.trim())
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

/** The date stamped into build-info.json at build time, if the file is there. */
export function readStampedBuildDate() {
  try {
    return JSON.parse(readFileSync(BUILD_INFO_PATH, 'utf8')).buildDate
  } catch {
    // Absent (running from source) or malformed — both mean "no stamp".
    return null
  }
}

/** The committer date of HEAD — the dev-checkout fallback. */
export function readGitCommitDate() {
  try {
    return execFileSync('git', ['log', '-1', '--format=%cI'], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    })
  } catch {
    // No git, no repo, or no commits — all mean "no date from here".
    return null
  }
}

/**
 * Resolve the build date from the first source that yields a usable value:
 * the BUILD_DATE env var, then the stamp written by `npm run build`, then the
 * HEAD commit date. Returns null when the date is genuinely unknown rather
 * than inventing one — callers render that honestly.
 *
 * Sources are evaluated lazily, so the git subprocess only runs if the two
 * cheap sources came up empty.
 */
export function resolveBuildDate({
  env = process.env,
  readStamped = readStampedBuildDate,
  readGit = readGitCommitDate,
} = {}) {
  for (const source of [() => env.BUILD_DATE, readStamped, readGit]) {
    const normalized = normalizeBuildDate(source())
    if (normalized) return normalized
  }
  return null
}

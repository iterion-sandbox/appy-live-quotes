import { readFileSync } from 'node:fs'

/**
 * The app's own identity, read from package.json so the manifest stays the
 * single source of truth for name and version.
 */
const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))

export const APP_NAME = pkg.name
export const APP_VERSION = pkg.version

/**
 * The one-paragraph description shown on the about page. Kept here rather than
 * in package.json's `description` field, which npm expects to stay short.
 */
export const APP_DESCRIPTION =
  'appy-live-quotes is a deliberately small web app that serves live quotes over ' +
  'plain HTTP. It runs on the Node.js standard library alone — no frameworks, no ' +
  'runtime dependencies, no build step beyond stamping the build date — so the ' +
  'whole thing stays readable in a single sitting and starts in milliseconds.'

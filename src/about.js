import { APP_DESCRIPTION, APP_NAME, APP_VERSION } from './app-info.js'
import { escapeHtml, page } from './html.js'

/** Shown when no build-date source yielded a value (see resolveBuildDate). */
export const UNKNOWN_BUILD_DATE = 'unknown'

/**
 * The about page's data, in one place so the HTML and JSON views can never
 * disagree about what the app says of itself.
 */
export function aboutPayload({ buildDate = null } = {}) {
  return {
    name: APP_NAME,
    version: APP_VERSION,
    description: APP_DESCRIPTION,
    buildDate,
  }
}

/** Render an ISO build date for humans, keeping the machine form in @datetime. */
function renderBuildDate(buildDate) {
  if (!buildDate) return escapeHtml(UNKNOWN_BUILD_DATE)
  return `<time datetime="${escapeHtml(buildDate)}">${escapeHtml(new Date(buildDate).toUTCString())}</time>`
}

export function renderAboutHtml(about) {
  return page({
    title: `About ${about.name}`,
    body: `<h1>About ${escapeHtml(about.name)}</h1>
<p>${escapeHtml(about.description)}</p>
<dl>
<dt>Name</dt><dd>${escapeHtml(about.name)}</dd>
<dt>Version</dt><dd>${escapeHtml(about.version)}</dd>
<dt>Build date</dt><dd>${renderBuildDate(about.buildDate)}</dd>
</dl>
<p><a href="/">Back home</a></p>`,
  })
}

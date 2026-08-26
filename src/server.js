import { createServer as createHttpServer } from 'node:http'

import { aboutPayload, renderAboutHtml } from './about.js'
import { APP_NAME } from './app-info.js'
import { resolveBuildDate } from './build-info.js'
import { escapeHtml, page } from './html.js'

const HTML = 'text/html; charset=utf-8'
const JSON_TYPE = 'application/json; charset=utf-8'
const TEXT = 'text/plain; charset=utf-8'

// Resolved once at startup: the build date cannot change while we run, and the
// git fallback would otherwise spawn a subprocess on every request.
const buildDate = resolveBuildDate()

function html(status, body) {
  return { status, headers: { 'content-type': HTML }, body }
}

function index() {
  return html(
    200,
    page({
      title: APP_NAME,
      body: `<h1>${escapeHtml(APP_NAME)}</h1>
<p>Live quotes, served by the Node.js standard library.</p>
<p><a href="/about">About this app</a></p>`,
    }),
  )
}

function about() {
  return html(200, renderAboutHtml(aboutPayload({ buildDate })))
}

function aboutJson() {
  return {
    status: 200,
    headers: { 'content-type': JSON_TYPE },
    body: `${JSON.stringify(aboutPayload({ buildDate }), null, 2)}\n`,
  }
}

/** path -> handler. Handlers return { status, headers, body }. */
export const routes = {
  '/': index,
  '/about': about,
  '/about.json': aboutJson,
}

/**
 * Resolve a request to a response, independent of any socket — this is the
 * seam the unit tests drive, so no test needs to bind a port.
 */
export function handleRequest({ method = 'GET', url = '/' } = {}) {
  const path = normalizePath(url)

  // An unparseable request target must not escape as an exception: inside the
  // node:http callback that would be an uncaught throw and kill the process.
  if (path === null) {
    return { status: 400, headers: { 'content-type': TEXT }, body: 'Bad request target\n' }
  }

  const handler = routes[path]

  if (!handler) {
    return { status: 404, headers: { 'content-type': TEXT }, body: `Not found: ${path}\n` }
  }
  if (method !== 'GET' && method !== 'HEAD') {
    return {
      status: 405,
      headers: { 'content-type': TEXT, allow: 'GET, HEAD' },
      body: `Method not allowed: ${method}\n`,
    }
  }
  return handler()
}

/**
 * Strip the query/hash and collapse a trailing slash, so `/about?x=1` routes.
 * Returns null for a target that is not a URL at all — clients may legally send
 * an absolute-form target, and a broken one must not throw.
 */
export function normalizePath(url) {
  let pathname
  try {
    ;({ pathname } = new URL(url, 'http://localhost'))
  } catch {
    return null
  }
  return pathname.length > 1 ? pathname.replace(/\/+$/, '') || '/' : pathname
}

/** Adapt `handleRequest` to a real `node:http` server. */
export function createServer() {
  return createHttpServer((req, res) => {
    const { status, headers, body } = handleRequest(req)
    res.writeHead(status, { ...headers, 'content-length': Buffer.byteLength(body) })
    // HEAD must carry the headers of the GET response but no body.
    res.end(req.method === 'HEAD' ? undefined : body)
  })
}

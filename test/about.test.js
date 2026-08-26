import assert from 'node:assert/strict'
import { after, before, describe, it } from 'node:test'

import { UNKNOWN_BUILD_DATE, aboutPayload, renderAboutHtml } from '../src/about.js'
import { APP_DESCRIPTION, APP_NAME, APP_VERSION } from '../src/app-info.js'
import { createServer, handleRequest } from '../src/server.js'

const BUILD_DATE = '2026-08-26T10:04:15.000Z'

describe('aboutPayload', () => {
  it('reports the app name, description and build date', () => {
    const about = aboutPayload({ buildDate: BUILD_DATE })
    assert.equal(about.name, APP_NAME)
    assert.equal(about.version, APP_VERSION)
    assert.equal(about.description, APP_DESCRIPTION)
    assert.equal(about.buildDate, BUILD_DATE)
  })

  it('describes the app in a single paragraph', () => {
    assert.ok(APP_DESCRIPTION.length > 80, 'description should be a real paragraph')
    assert.ok(!APP_DESCRIPTION.includes('\n'), 'description should be one paragraph, not several')
  })

  it('reports a null build date when none was resolved', () => {
    assert.equal(aboutPayload().buildDate, null)
  })
})

describe('renderAboutHtml', () => {
  it('renders the name, description and build date', () => {
    const html = renderAboutHtml(aboutPayload({ buildDate: BUILD_DATE }))
    assert.match(html, /^<!doctype html>/)
    assert.ok(html.includes(APP_NAME), 'name missing')
    assert.ok(html.includes(APP_DESCRIPTION), 'description missing')
    assert.ok(html.includes(`datetime="${BUILD_DATE}"`), 'machine-readable build date missing')
    assert.ok(html.includes('26 Aug 2026 10:04:15 GMT'), 'human-readable build date missing')
  })

  it('says so plainly when the build date is unknown', () => {
    const html = renderAboutHtml(aboutPayload())
    assert.ok(html.includes(UNKNOWN_BUILD_DATE), 'should admit an unknown build date')
    assert.ok(!html.includes('<time'), 'should not emit a <time> element without a date')
  })

  it('escapes values instead of injecting them raw', () => {
    const html = renderAboutHtml({
      name: '<script>alert(1)</script>',
      version: '0.0.0',
      description: 'a & b',
      buildDate: null,
    })
    assert.ok(!html.includes('<script>'), 'name was not escaped')
    assert.ok(html.includes('&lt;script&gt;'))
    assert.ok(html.includes('a &amp; b'))
  })
})

describe('the /about route', () => {
  it('serves HTML', () => {
    const res = handleRequest({ method: 'GET', url: '/about' })
    assert.equal(res.status, 200)
    assert.match(res.headers['content-type'], /text\/html/)
    assert.ok(res.body.includes(APP_DESCRIPTION))
  })

  it('is reachable with a query string', () => {
    assert.equal(handleRequest({ method: 'GET', url: '/about?ref=nav' }).status, 200)
  })

  it('rejects a write method', () => {
    assert.equal(handleRequest({ method: 'POST', url: '/about' }).status, 405)
  })

  it('serves the same facts as JSON at /about.json', () => {
    const res = handleRequest({ method: 'GET', url: '/about.json' })
    assert.equal(res.status, 200)
    assert.match(res.headers['content-type'], /application\/json/)

    const body = JSON.parse(res.body)
    assert.equal(body.name, APP_NAME)
    assert.equal(body.description, APP_DESCRIPTION)
    assert.ok('buildDate' in body, 'buildDate should always be present, even if null')
  })

  it('resolves a real build date in this checkout', () => {
    // git is available here, so the fallback chain must produce a usable date.
    const { buildDate } = JSON.parse(handleRequest({ method: 'GET', url: '/about.json' }).body)
    assert.ok(buildDate, 'expected a build date from the env/stamp/git chain')
    assert.ok(!Number.isNaN(new Date(buildDate).getTime()), 'build date should be parseable')
  })

  it('is linked from the index page', () => {
    assert.ok(handleRequest({ method: 'GET', url: '/' }).body.includes('href="/about"'))
  })
})

describe('the /about route over HTTP', () => {
  let server

  before(async () => {
    server = createServer()
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  })
  after(() => server.close())

  it('answers a real GET /about', async () => {
    const res = await fetch(`http://127.0.0.1:${server.address().port}/about`)
    assert.equal(res.status, 200)
    assert.ok((await res.text()).includes(APP_NAME))
  })
})

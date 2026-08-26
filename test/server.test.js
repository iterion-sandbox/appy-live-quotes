import assert from 'node:assert/strict'
import { after, before, describe, it } from 'node:test'

import { APP_NAME } from '../src/app-info.js'
import { createServer, handleRequest, normalizePath } from '../src/server.js'

describe('handleRequest', () => {
  it('serves the index page', () => {
    const res = handleRequest({ method: 'GET', url: '/' })
    assert.equal(res.status, 200)
    assert.match(res.headers['content-type'], /text\/html/)
    assert.match(res.body, new RegExp(APP_NAME))
  })

  it('404s an unknown path', () => {
    const res = handleRequest({ method: 'GET', url: '/nope' })
    assert.equal(res.status, 404)
  })

  it('405s a non-GET method on a known path, advertising Allow', () => {
    const res = handleRequest({ method: 'POST', url: '/' })
    assert.equal(res.status, 405)
    assert.equal(res.headers.allow, 'GET, HEAD')
  })

  it('allows HEAD', () => {
    assert.equal(handleRequest({ method: 'HEAD', url: '/' }).status, 200)
  })

  it('400s an unparseable request target instead of throwing', () => {
    // A client may send an absolute-form target; a broken one must not escape
    // as an exception, which inside the http callback would crash the process.
    assert.equal(handleRequest({ method: 'GET', url: 'http://[' }).status, 400)
  })

  it('routes an absolute-form request target by its path', () => {
    assert.equal(handleRequest({ method: 'GET', url: 'http://example.com/about' }).status, 200)
  })
})

describe('normalizePath', () => {
  it('drops the query string', () => {
    assert.equal(normalizePath('/?a=1'), '/')
  })

  it('drops a trailing slash but keeps the root', () => {
    assert.equal(normalizePath('/thing/'), '/thing')
    assert.equal(normalizePath('/'), '/')
  })

  it('returns null rather than throwing on an unparseable target', () => {
    assert.equal(normalizePath('http://['), null)
  })
})

describe('createServer', () => {
  let server

  before(async () => {
    server = createServer()
    // Port 0 = let the OS pick a free one, so concurrent runs never collide.
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  })
  after(() => server.close())

  it('answers a real request over HTTP', async () => {
    const res = await fetch(`http://127.0.0.1:${server.address().port}/`)
    assert.equal(res.status, 200)
    assert.match(await res.text(), new RegExp(APP_NAME))
  })
})

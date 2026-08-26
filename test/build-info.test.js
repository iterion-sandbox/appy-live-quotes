import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { normalizeBuildDate, resolveBuildDate } from '../src/build-info.js'

const never = () => assert.fail('a later source was consulted after an earlier one matched')

describe('normalizeBuildDate', () => {
  it('canonicalises a parseable date to ISO-8601', () => {
    assert.equal(normalizeBuildDate('2026-08-26T10:00:00+02:00'), '2026-08-26T08:00:00.000Z')
  })

  it('returns null for absent, blank or unparseable values', () => {
    for (const value of [undefined, null, '', '   ', 'not-a-date', 42, {}]) {
      assert.equal(normalizeBuildDate(value), null, `expected null for ${JSON.stringify(value)}`)
    }
  })
})

describe('resolveBuildDate', () => {
  it('prefers BUILD_DATE and does not consult later sources', () => {
    const resolved = resolveBuildDate({
      env: { BUILD_DATE: '2026-01-02T03:04:05Z' },
      readStamped: never,
      readGit: never,
    })
    assert.equal(resolved, '2026-01-02T03:04:05.000Z')
  })

  it('falls back to the build stamp when BUILD_DATE is unset', () => {
    const resolved = resolveBuildDate({
      env: {},
      readStamped: () => '2026-02-03T00:00:00Z',
      readGit: never,
    })
    assert.equal(resolved, '2026-02-03T00:00:00.000Z')
  })

  it('falls back to the git commit date when there is no stamp', () => {
    const resolved = resolveBuildDate({
      env: {},
      readStamped: () => null,
      readGit: () => '2026-03-04T00:00:00Z\n',
    })
    assert.equal(resolved, '2026-03-04T00:00:00.000Z')
  })

  it('skips a source whose value is unparseable rather than adopting it', () => {
    const resolved = resolveBuildDate({
      env: { BUILD_DATE: 'garbage' },
      readStamped: () => '',
      readGit: () => '2026-04-05T00:00:00Z',
    })
    assert.equal(resolved, '2026-04-05T00:00:00.000Z')
  })

  it('returns null when every source is empty', () => {
    assert.equal(resolveBuildDate({ env: {}, readStamped: () => null, readGit: () => null }), null)
  })
})

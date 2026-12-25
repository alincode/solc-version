const { describe, it, beforeEach } = require('node:test')
const assert = require('node:assert/strict')

const v = require('../src/index')
const { listJSON, mockFetch } = require('./helpers')

const BASE = 'https://binaries.soliditylang.org/bin'

describe('version2url', () => {
  beforeEach(() => v.clearCache())

  it('resolves a full version name', async () => {
    const url = await v.version2url('v0.4.25-stable-2018.09.13', listJSON)
    assert.equal(url, `${BASE}/soljson-v0.4.25+commit.59dbf8f1.js`)
  })

  it('resolves the stable, nightly and latest aliases', async () => {
    assert.equal(
      await v.version2url('stable', listJSON),
      `${BASE}/soljson-v0.8.39+commit.ce47f2c8.js`
    )
    assert.equal(
      await v.version2url('nightly', listJSON),
      `${BASE}/soljson-v0.9.0-nightly.2026.12.7+commit.389bc56e.js`
    )
    assert.equal(
      await v.version2url('latest', listJSON),
      `${BASE}/soljson-v0.9.0-pre.1+commit.91c99213.js`
    )
  })

  it('throws for an unknown version', async () => {
    await assert.rejects(v.version2url('v9.9.9-stable-2099.01.01', listJSON), /unknown version/)
  })

  it('throws for names inherited from Object.prototype', async () => {
    for (const name of ['toString', 'constructor', '__proto__']) {
      await assert.rejects(v.version2url(name, listJSON), /unknown version/, name)
    }
  })

  it('uses a custom base URL', async () => {
    const baseURL = 'https://solc-bin.ethereum.org/bin'
    const url = await v.version2url('stable', listJSON, { baseURL })
    assert.equal(url, `${baseURL}/soljson-v0.8.39+commit.ce47f2c8.js`)
  })

  it('downloads the list once and caches it', async () => {
    const fetch = mockFetch()
    await v.version2url('stable', undefined, { fetch })
    await v.versions(undefined, { fetch })
    assert.deepEqual(fetch.calls, [`${BASE}/list.json`])
  })

  it('downloads the list from a custom base URL', async () => {
    const fetch = mockFetch()
    const baseURL = 'https://example.org/bin'
    const url = await v.version2url('stable', undefined, { fetch, baseURL })
    assert.deepEqual(fetch.calls, [`${baseURL}/list.json`])
    assert.ok(url.startsWith(`${baseURL}/`))
  })

  it('accepts a base URL with a trailing slash', async () => {
    const fetch = mockFetch()
    const url = await v.version2url('stable', undefined, {
      fetch,
      baseURL: 'https://example.org/bin/',
    })
    assert.deepEqual(fetch.calls, ['https://example.org/bin/list.json'])
    assert.equal(url, 'https://example.org/bin/soljson-v0.8.39+commit.ce47f2c8.js')
  })

  it('rejects on HTTP errors and does not cache the failure', async () => {
    await assert.rejects(
      v.versions(undefined, { fetch: mockFetch({ ok: false, status: 503 }) }),
      /503/
    )
    const fetch = mockFetch()
    await v.versions(undefined, { fetch })
    assert.equal(fetch.calls.length, 1)
  })
})

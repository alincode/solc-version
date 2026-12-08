const { describe, it } = require('node:test')
const assert = require('node:assert/strict')

const v = require('../src/index')
const { listJSON } = require('./helpers')

describe('versions', () => {
  it('groups releases, nightlies and pre-releases, newest first', async () => {
    const { releases, nightly, prereleases, all } = await v.versions(listJSON)

    assert.equal(releases[0], 'v0.8.39-stable-2026.11.18')
    assert.equal(nightly[0], 'v0.9.0-nightly-2026.12.07')
    assert.deepEqual(prereleases, ['v0.9.0-pre.1', 'v0.8.35-pre.1', 'v0.8.31-pre.1'])
    assert.equal(all[0], 'v0.9.0-pre.1')
    // 0.1.1 and 0.1.2 predate the first nightly in the list, so they have no date.
    assert.ok(releases.every((name) => /^v\d+\.\d+\.\d+-stable-(\d{4}\.\d{2}\.\d{2})?$/.test(name)))
    assert.ok(nightly.every((name) => /^v\d+\.\d+\.\d+-nightly-\d{4}\.\d{2}\.\d{2}$/.test(name)))
  })

  it('accepts the list as an object', async () => {
    const select = await v.versions(JSON.parse(listJSON))
    assert.equal(select.releases[0], 'v0.8.39-stable-2026.11.18')
  })

  it('dates a stable release that follows a pre-release', async () => {
    const { releases } = await v.versions(listJSON)
    assert.ok(releases.includes('v0.8.31-stable-2025.11.05'))
    assert.ok(releases.includes('v0.8.35-stable-2026.04.29'))
  })
})

describe('versionsSkipVersion5', () => {
  it('keeps only 0.4.x and older', async () => {
    const select = await v.versionsSkipVersion5(listJSON)

    assert.equal(select.releases[0], 'v0.4.26-stable-2018.09.25')
    for (const key of ['releases', 'nightly', 'prereleases', 'all']) {
      assert.ok(
        select[key].every((name) => /^v0\.[0-4]\./.test(name)),
        key
      )
    }
  })
})

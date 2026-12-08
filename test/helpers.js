const fs = require('node:fs')
const path = require('node:path')

// Snapshot of https://binaries.soliditylang.org/bin/list.json (2026-12-08).
const listJSON = fs.readFileSync(path.join(__dirname, 'fixtures', 'list.json'), 'utf8')

// Minimal fetch stand-in that serves the fixture and records requested URLs.
function mockFetch({ ok = true, status = 200 } = {}) {
  const calls = []
  const fetch = async (url) => {
    calls.push(url)
    return {
      ok,
      status,
      statusText: ok ? 'OK' : 'Error',
      json: async () => JSON.parse(listJSON),
    }
  }
  fetch.calls = calls
  return fetch
}

module.exports = { listJSON, mockFetch }

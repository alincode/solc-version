// Talks to the real server. Run with: npm run test:online
const { describe, it } = require('node:test')
const assert = require('node:assert/strict')

const v = require('../src/index')

describe(
  'online',
  { skip: !process.env.SOLC_VERSION_ONLINE && 'set SOLC_VERSION_ONLINE=1 to run' },
  () => {
    it('fetches the live list', async () => {
      const { releases } = await v.versions()
      assert.match(releases[0], /^v\d+\.\d+\.\d+-stable-/)
      const url = await v.version2url('stable')
      assert.match(url, /^https:\/\/binaries\.soliditylang\.org\/bin\/soljson-v/)
    })
  }
)

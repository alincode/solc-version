// Official host for solc builds. solc-bin.ethereum.org still works, but
// binaries.soliditylang.org is the recommended URL:
// https://github.com/argotorg/solc-bin
const DEFAULT_BASE_URL = 'https://binaries.soliditylang.org/bin'

function resolveBaseURL({ baseURL = DEFAULT_BASE_URL }) {
  return baseURL.replace(/\/+$/, '')
}

module.exports = { DEFAULT_BASE_URL, resolveBaseURL }

const { DEFAULT_BASE_URL } = require('./config')
const getlist = require('./getlist')
const processList = require('./processList')

module.exports = version2url

async function version2url(version, list, options = {}) {
  const { baseURL = DEFAULT_BASE_URL } = options
  const data = list || (await getlist(options))
  const { all, releases } = processList(data)

  if (version === 'stable' || version === 'latest' || version === 'nightly') {
    version = Object.keys(version === 'stable' ? releases : all).reverse()[0]
  }

  const path = all[version]

  if (!path) {
    throw new Error(`unknown version: ${version}`)
  }

  return `${baseURL}/${path}`
}

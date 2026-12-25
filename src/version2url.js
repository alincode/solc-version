const { DEFAULT_BASE_URL } = require('./config')
const getlist = require('./getlist')
const processList = require('./processList')

module.exports = version2url

async function version2url(version, list, options = {}) {
  const { baseURL = DEFAULT_BASE_URL } = options
  const data = list || (await getlist(options))
  const { all, releases, nightly } = processList(data)

  // Aliases: 'stable' = latest release, 'nightly' = latest nightly build,
  // 'latest' = most recent build of any kind.
  const aliases = { stable: releases, nightly, latest: all }
  if (Object.hasOwn(aliases, version)) {
    version = Object.keys(aliases[version]).pop()
  }

  const path = Object.hasOwn(all, version) ? all[version] : undefined

  if (!path) {
    throw new Error(`unknown version: ${version}`)
  }

  return `${baseURL}/${path}`
}

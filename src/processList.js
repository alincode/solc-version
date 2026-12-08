// Turns solc-bin's list.json into maps of "version name" -> file path, e.g.
//   'v0.4.25-stable-2018.09.13'  -> 'soljson-v0.4.25+commit.59dbf8f1.js'
//   'v0.4.26-nightly-2018.09.25' -> 'soljson-v0.4.26-nightly.2018.9.25+commit.xxxxxxx.js'
//   'v0.9.0-pre.1'               -> 'soljson-v0.9.0-pre.1+commit.91c99213.js'
//
// list.json does not record release dates, so a stable build is labelled with
// the date of the latest nightly built before it.

const formatDate = (dateString) => {
  if (!dateString) return ''
  const [year, month, day] = dateString.split('.')
  return `${year}.${month.padStart(2, '0')}.${day.padStart(2, '0')}`
}

const NIGHTLY_PREFIX = 'nightly.'

const processList = (list) => {
  const data = typeof list === 'string' ? JSON.parse(list) : list
  const builds = Array.isArray(data.builds) ? data.builds : Object.values(data.builds)

  const lists = { releases: {}, nightly: {}, prereleases: {}, all: {} }
  let lastNightlyDate = ''

  for (const { path, version, prerelease } of builds) {
    if (!path || !version) continue

    let name, group
    if (!prerelease) {
      name = `v${version}-stable-${lastNightlyDate}`
      group = 'releases'
    } else if (prerelease.startsWith(NIGHTLY_PREFIX)) {
      lastNightlyDate = formatDate(prerelease.slice(NIGHTLY_PREFIX.length))
      name = `v${version}-nightly-${lastNightlyDate}`
      group = 'nightly'
    } else {
      // Other pre-releases, e.g. "pre.1"
      name = `v${version}-${prerelease}`
      group = 'prereleases'
    }

    lists[group][name] = path
    lists.all[name] = path
  }

  return lists
}

module.exports = processList

module.exports = groupByVersion

// Keep only 0.4.x and older, i.e. skip 0.5.0 and every later version.
function isBeforeVersion5(name) {
  return /^v0\.[0-4]\./.test(name)
}

function groupByVersion(data, skip5 = true) {
  const select = {}
  for (const key of ['nightly', 'all', 'releases', 'prereleases']) {
    select[key] = Object.keys(data[key] || {}).reverse()
    if (skip5) select[key] = select[key].filter(isBeforeVersion5)
  }
  return select
}

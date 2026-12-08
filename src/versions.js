const processList = require('./processList')
const getlist = require('./getlist')
const groupByVersion = require('./groupByVersion')

module.exports = versions

async function versions(list, options) {
  const data = list || (await getlist(options))
  return groupByVersion(processList(data), false)
}

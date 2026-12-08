const processList = require('./processList')
const getlist = require('./getlist')
const groupByVersion = require('./groupByVersion')

module.exports = versionsSkipVersion5

async function versionsSkipVersion5(list, options) {
  const data = list || (await getlist(options))
  return groupByVersion(processList(data), true)
}

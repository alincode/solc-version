const { resolveBaseURL } = require('./config')

module.exports = getlist
getlist.clearCache = clearCache

// One in-flight or finished request per list URL, so repeated calls in the
// same process do not download the (large) list again.
const cache = new Map()

function clearCache() {
  cache.clear()
}

async function getlist(options = {}) {
  const { fetch = globalThis.fetch } = options
  const baseURL = resolveBaseURL(options)
  if (typeof fetch !== 'function') {
    throw new Error('No fetch implementation found. Use Node.js 20+ or pass `options.fetch`.')
  }

  const url = `${baseURL}/list.json`
  if (!cache.has(url)) {
    const request = download(url, fetch).catch((error) => {
      cache.delete(url)
      throw error
    })
    cache.set(url, request)
  }
  return cache.get(url)
}

async function download(url, fetch) {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}: ${response.status} ${response.statusText}`)
  }
  const data = await response.json()
  if (!data || !Array.isArray(data.builds)) {
    throw new Error(`Unexpected list format from ${url}`)
  }
  return data
}

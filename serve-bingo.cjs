const fs = require('node:fs/promises')
const path = require('node:path')
const {gzipSync} = require('node:zlib')
const files = new Map([['/', 'Bingo.html'], ['/layouts-v181.js', 'layouts-v181.js'], ['/bingo-worker.js', 'bingo-worker.js']])
const cache = new Map()

// Reuse compressed bytes until the source changes. No directory serving.
module.exports = async function serveBingo(req, res) {
  const name = files.get(req.url)
  if (!name) return res.writeHead(404).end()
  if (!['GET', 'HEAD'].includes(req.method)) return res.writeHead(405, {Allow:'GET, HEAD'}).end()
  try {
    const file = path.join(__dirname, name)
    const stat = await fs.stat(file)
    const tag = 'W/"' + stat.size + '-' + stat.mtimeMs + '"'
    let entry = cache.get(name)
    if (entry?.tag !== tag) {
      const raw = await fs.readFile(file)
      entry = {tag, raw, gzip:gzipSync(raw)}
      cache.set(name, entry)
    }
    const headers = {
      'Content-Type': name.endsWith('.js') ? 'text/javascript; charset=utf-8' : 'text/html; charset=utf-8',
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
      'X-Bingo-App': '1',
      'Vary': 'Accept-Encoding',
      'ETag': tag
    }
    if (req.headers['if-none-match'] === tag) return res.writeHead(304, headers).end()
    const gzip = (req.headers['accept-encoding'] || '').split(',').some(item => item.trim()==='gzip')
    const body = gzip ? entry.gzip : entry.raw
    if (gzip) headers['Content-Encoding'] = 'gzip'
    headers['Content-Length'] = body.length
    res.writeHead(200, headers).end(req.method === 'HEAD' ? undefined : body)
  } catch {
    res.writeHead(503, {'Cache-Control':'no-store'}).end()
  }
}

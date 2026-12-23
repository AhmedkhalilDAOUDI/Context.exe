// Hosted copy: the same checks as the local server. Live dialogue stays off, so nothing is sent to a provider.
import {Readable} from 'node:stream'
import {gameServer} from '../server.mjs'

const server = gameServer({key:''})
export default function handler(req, res) {
  let body
  try { body = JSON.stringify(req.body ?? {}) } catch { body = '' }
  const local = Readable.from([Buffer.from(body)])
  Object.assign(local, {method:req.method, url:req.url, headers:{host:'localhost', 'content-type':req.headers['content-type']}})
  server.emit('request', local, res)
}

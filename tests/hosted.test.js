import test from 'node:test'
import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import handler from '../api/[path].js'

test('the hosted copy screens names and never goes live', async () => {
  const server = createServer(async (req,res) => {
    const parts = []
    for await (const part of req) parts.push(part)
    if (parts.length) req.body = JSON.parse(Buffer.concat(parts))
    handler(req,res)
  }).listen(0,'127.0.0.1')
  await new Promise(ready => server.once('listening',ready))
  const url = 'http://127.0.0.1:' + server.address().port
  const post = (path,body) => fetch(url + path,{method:'POST', headers:{'Content-Type':'application/json', Origin:'https://example.com'}, body:JSON.stringify(body)})
  assert.deepEqual(await (await fetch(url + '/api/status')).json(),{live:false})
  assert.equal((await post('/api/screen',{name:'Khalil', advice:'Sleep more.'})).status,200)
  assert.equal((await post('/api/screen',{name:'<b>', advice:'Sleep more.'})).status,400)
  assert.deepEqual(await (await post('/api/dialogue',{npc:'sophia', kind:'chat', input:'Hello', record:{}})).json(),{text:null})
  server.close()
})

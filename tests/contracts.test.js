import test from 'node:test'
import assert from 'node:assert/strict'
import {contracts, pay} from '../src/contracts.js'

test('contracts have distinct briefs and selectable evidence and line indices', () => {
  assert.ok(contracts.length >= 12)
  assert.equal(new Set(contracts.map(c => c.question)).size, contracts.length)
  for (const {client,question,chunks,relevant,lines,unsupported} of contracts) {
    assert.ok(client && question && chunks.every(Boolean) && lines.every(Boolean))
    assert.ok([5,6].includes(chunks.length) && [3,4].includes(lines.length))
    assert.ok([2,3].includes(relevant.length))
    assert.ok(unsupported.length > 0 && unsupported.length < lines.length)
    for (const [data, indices] of [[chunks,relevant],[lines,unsupported]]) {
      assert.equal(new Set(indices).size,indices.length)
      assert.ok(indices.every(i => Number.isInteger(i) && i >= 0 && i < data.length))
    }
  }
})

test('freelance pay rewards exact evidence and flags, penalizing omissions and false alarms', () => {
  for (const c of contracts) {
    assert.equal(pay(c,[],[]),60)
    assert.equal(pay(c,c.relevant,[]),105)
    assert.equal(pay(c,[],c.unsupported),105)
    assert.equal(pay(c,c.relevant,c.unsupported),150)
    assert.equal(pay(c,c.relevant.toReversed(),c.unsupported.toReversed()),150)
    const partial = pay(c,c.relevant.slice(1),c.unsupported)
    assert.ok(partial > 105 && partial < 150)
    assert.ok(pay(c,c.relevant,[...c.lines.keys()]) < 150)
    assert.ok(pay(c,[...c.chunks.keys()],c.unsupported) < 150)
    assert.equal(pay(c,[...c.relevant,...c.relevant],c.unsupported),150)
  }
})

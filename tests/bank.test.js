import test from 'node:test'
import assert from 'node:assert/strict'
import { bank } from '../src/bank.js'

test('bank contains 700 uniquely identified and worded questions', () => {
  assert.equal(bank.length, 700)
  assert.equal(new Set(bank.map(q => q.id)).size, bank.length)
  assert.equal(new Set(bank.map(q => q.question)).size, bank.length)
  for (const q of bank) {
    assert.equal(q.options.length, 4, q.id)
    assert.equal(new Set(q.options).size, 4, q.id)
    assert.ok(Number.isInteger(q.correct) && q.correct >= 0 && q.correct < 4, q.id)
    for (const text of [q.question, q.explanation, ...q.options]) {
      assert.ok(typeof text === 'string' && text.trim(), q.id)
      assert.doesNotMatch(text, /undefined|NaN|Infinity/, q.id)
    }
    if (q.level === 'easy') assert.ok(q.explanation.includes(q.options[q.correct]), q.id)
  }
})

for (const [level, count] of [['easy',60], ['hard',60], ['expert',20]]) {
  test(level + ' covers every topic and balances answer positions', () => {
    for (const topic of ['SQL','Python','ML','DL','GenAI']) {
      const rows = bank.filter(q => q.topic === topic && q.level === level)
      assert.equal(rows.length, count, topic)
      for (let i = 0; i < 4; ++i) assert.equal(rows.filter(q => q.correct === i).length, count/4, topic)
    }
  })
}

test('representative interview cases match worked answers', () => {
  const examples = {
    'hard-SQL-01': 11, 'hard-Python-01': 12, 'hard-ML-01': 45, 'hard-DL-01': 32, 'hard-GenAI-01': 3,
    'expert-SQL-01': 110, 'expert-Python-01': 6, 'expert-ML-01': 70, 'expert-DL-01': 1152, 'expert-GenAI-01': 4
  }
  for (const [id, expected] of Object.entries(examples)) {
    const q = bank.find(row => row.id === id)
    assert.equal(q.options[q.correct], String(expected), id)
  }
})

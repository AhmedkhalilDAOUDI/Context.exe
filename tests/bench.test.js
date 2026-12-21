import test from 'node:test'
import assert from 'node:assert/strict'
import {benchState} from '../src/bench.js'

const quiz=(n,misses=[])=>({index:n-1,answers:Array(n).fill(2),misses,server:true})
test('restoring a partial session recovers each bonded contact and the saved layer count',()=>{
  const q=quiz(4,[1])
  const view=benchState(structuredClone(q),8,true)
  assert.equal(view.layers,8)
  assert.equal(view.server,true)
  assert.equal(view.count,4)
  assert.deepEqual(view.joints,['live','fault','live','live',...Array(6).fill('empty')])
  assert.equal(view.failed,false)
})
test('hard mode reveals no correct, incorrect or failed status until the final scan',()=>{
  for(const n of [1,4,10]){
    const mistakes=Array.from({length:n},(_,i)=>i)
    assert.deepEqual(benchState(quiz(n,mistakes),4,false),benchState(quiz(n),4,false))
  }
})
test('the final scan reveals faults and rolls back on three misses',()=>{
  const success=benchState(quiz(10,[1,8]),20,false,true)
  const failure=benchState(quiz(10,[1,8,9]),18,false,true)
  assert.equal(success.failed,false)
  assert.equal(success.layers,20)
  assert.equal(failure.failed,true)
  assert.equal(failure.layers,18)
  assert.equal(failure.joints.filter(s=>s==='fault').length,3)
})

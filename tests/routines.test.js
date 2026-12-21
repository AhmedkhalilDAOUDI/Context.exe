import test from 'node:test'
import assert from 'node:assert/strict'
import {streetPeople,indoors} from '../src/routines.js'
import {walkable} from '../src/city.js'
import {names} from '../src/engine.js'

const state=(day,minute)=>({minutes:(day-1)*1440+minute,phase:'play',flags:{}})
test('all eight neighbors walk, turn and pause, with stable positions on resume',()=>{
  const paths=new Map(names.map(name=>[name,new Set()]))
  for(let t=480;t<540;t+=.1){
    const s=state(2,t)
    const current=streetPeople(s)
    assert.deepEqual(current,streetPeople(structuredClone(s)))
    for(const [name,,,dir,moving] of current){
      if(name!=='cat')paths.get(name).add(moving?dir:'rest')
    }
  }
  for(const [name,steps] of paths){
    assert.ok(steps.has('rest')&&steps.size>=3,name)
  }
})

test('errands stay on the pavement without jumps or overlapping stops through demolition',()=>{
  for(const d of [2,9,13,15,20,25,28]){
    let prev=new Map()
    for(let i=0;i<1200;i++){
      const s=state(d,1020+i/10)
      s.flags.niamaJob='quit'
      const current=streetPeople(s)
      for(const [index,[name,x,y]] of current.entries()){
        assert.ok(walkable(x,y),name)
        if(prev.has(name)){
          const [,u,v]=prev.get(name)
          assert.ok(Math.hypot(x-u,y-v)<=10.2,name+' jumps')
        }
        for(const [other,u,v] of current.slice(index+1))
          assert.ok(Math.hypot(x-u,y-v)>50,name+' overlaps '+other)
      }
      prev=new Map(current.map(person=>[person[0],person]))
    }
  }
})

test('availability respects sleep, shifts, alternate days and endings',()=>{
  const visible=(day,t,cure)=>streetPeople({...state(day,t),cure}).map(p=>p[0])
  assert.ok(!visible(3,479).includes('Sophia'))
  assert.ok(!visible(2,1320).includes('Sophia'))
  assert.ok(!visible(2,720,'lost').includes('Sophia'))
  assert.ok(!visible(3,720).includes('Hassan'))
  assert.ok(visible(4,720).includes('Hassan'))
  assert.ok(!visible(15,720).includes('Ayman'))
  assert.ok(visible(15,1080).includes('Ayman'))
  assert.ok(!visible(15,1080,'darkStay').includes('Ayman'))
  assert.ok(!visible(25,1080).includes('Jawad'))
  assert.ok(visible(25,1080).includes('Hatim'))
})

test('indoor activity stays clear of the opening and preserves cat poses',()=>{
  const s=state(1,480)
  s.at='sophia'
  const actor=['Sophia',278,178],cat=['cat',340,215]
  const x=new Set()
  for(let i=0;i<12;i++){
    s.minutes++
    x.add(indoors(s,actor)[1])
    assert.deepEqual(indoors(s,cat),cat)
    assert.deepEqual(indoors({...s,phase:'opening'},actor),actor)
  }
  assert.ok(x.size>=3)
})

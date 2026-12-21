import test from 'node:test'
import assert from 'node:assert/strict'
import { places, buildings, walkable, plaza, flowers, gone, width, height } from '../src/city.js'
test('doors, market and flower seller are connected',()=>{
  const seen=new Uint8Array(width*height)
  const queue=[plaza.x+plaza.y*width]
  for(let i=0;i<queue.length;i++){
    const p=queue[i]
    for(const next of [p+1,p-1,p+width,p-width]){
      if(!seen[next]&&walkable(next%width,Math.floor(next/width))){
        queue.push(next)
        seen[next]=1
      }
    }
  }
  for(const p of [...buildings,plaza,flowers]){
    assert.ok(seen[p.x+width*p.y],p.id)
  }
})
test('the last open day is playable at every location',()=>{
  assert.deepEqual(places.map(p=>p.day),[3,5,8,10,12,14,16,19,21,24,26,28])
  for(const p of places){
    assert.equal(gone(p.id,p.day),false)
    assert.equal(gone(p.id,p.day+1),true)
  }
})
test('isometric streets and market stairs connect without overlapping door interactions',()=>{
  const all=[...buildings,plaza,flowers]
  for(const p of all)for(const q of all){
    if(p!==q)assert.ok(Math.hypot(p.x-q.x,p.y-q.y)>=84,p.name+' / '+q.name)
  }
  for(const [x,y] of [[230,843],[362,807],[182,844],[767,891],[1060,973],[720,783],[777,783]]) {
    assert.equal(walkable(x,y),true,`expected pavement at ${x},${y}`)
  }
  for(const p of buildings)assert.equal(walkable(p.x,p.y-95),false,p.name)
  for(const [x,y] of [[743,703],[923,710],[990,861],[933,907],[1100,848]])assert.equal(walkable(x,y),false)
})
test('five off-block locations share an exit without adding exterior buildings',()=>{
  assert.equal(buildings.length,7)
  for(const [id,parent] of Object.entries({clinic:'gym',shop:'station',school:'books',childhood:'sophia',roof:'niama'})){
    const p=places.find(p=>p.id===id),host=buildings.find(p=>p.id===parent)
    assert.ok(!buildings.includes(p))
    assert.deepEqual([p.x,p.y],[host.x,host.y])
  }
})

test('every floor and the bridge use a distinct full-width painting',async()=>{
  const {roomArt}=await import('../src/city.js')
  const {readFileSync}=await import('node:fs')
  const paintings=new Set()
  for(const p of [...places,{id:'river',floors:['Bridge']}]){
    assert.equal(roomArt[p.id].length,p.floors.length)
    for(const [name,panel] of roomArt[p.id]){
      assert.ok(panel===0||panel===1)
      const file=readFileSync(new URL('../art/rooms-'+name+'.png',import.meta.url))
      assert.ok(Math.abs(file.readUInt32BE(16)/file.readUInt32BE(20)-8/9)<.01)
      paintings.add(name+panel)
    }
  }
  assert.equal(paintings.size,20)
})

test('daylight, dusk and night follow the clock without a jump at midnight',async()=>{
  const {sky}=await import('../src/city.js')
  assert.deepEqual(sky(720),{day:1,glow:0,night:0})
  assert.deepEqual(sky(1439),{day:0,glow:0,night:1})
  assert.deepEqual(sky(0),{day:0,glow:0,night:1})
  assert.equal(sky(1085).glow,1)
  for(let t=1;t<1440;t++)for(const key of ['day','glow','night'])
    assert.ok(Math.abs(sky(t)[key]-sky(t-1)[key])<.02,key+' '+t)
})

import test from 'node:test'
import assert from 'node:assert/strict'
import {buildings,plaza,flowers,walkable,width,height} from '../src/city.js'
import {route} from '../src/path.js'

const sites=[...buildings,plaza,flowers]
function check(a,b){
  const points=route(a.x,a.y,b.x,b.y)
  assert.deepEqual(points.at(-1),{x:b.x,y:b.y})
  let prev=a
  for(const p of points){
    const dx=p.x-prev.x,dy=p.y-prev.y,n=Math.ceil(Math.hypot(dx,dy)*5)
    for(let k=1;k<=n;k++){
      const x=prev.x+k*dx/n,y=prev.y+k*dy/n
      if(!walkable(x,y))assert.fail(`left street at ${x}, ${y} between ${JSON.stringify(prev)} and ${JSON.stringify(p)}`)
    }
    prev=p
  }
  return points.length
}

test('every pair of exterior destinations connects without crossing buildings',()=>{
  for(const a of sites)for(const b of sites)if(a!==b)assert.ok(check(a,b)<35)
})
test('fractional positions and street edges work in both directions',()=>{
  let count=0
  for(let y=0;y<height;y+=29)for(let x=0;x<width;x+=31){
    if(!walkable(x,y))continue
    const p={x:x+.137,y:y+.993},q=sites[count++%sites.length]
    check(p,q);check(q,p)
  }
  assert.ok(count>100)
})
test('near misses snap to pavement, far taps are ignored, direct routes stay straight',()=>{
  const [p]=route(752,783,753,784)
  assert.deepEqual(p,{x:753,y:784})
  assert.deepEqual(route(752,783,10,12),[])
  const target=route(752,783,756,737).at(-1)
  assert.ok(walkable(target.x,target.y))
  assert.ok(Math.hypot(target.x-756,target.y-737)<=55)
})

test('the house is reached via the central steps and lower street',()=>{
  const home=buildings.find(p=>p.id==='home')
  const path=route(plaza.x,plaza.y,home.x,home.y)
  assert.ok(path.some(p=>p.y>=930))
  check(plaza,home)
})

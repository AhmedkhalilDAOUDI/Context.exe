import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {names} from '../src/engine.js'

test('the three painted sheets have the expected framing for the eyelid anchors',()=>{
  for(const letter of ['a','b','c']){
    const png=readFileSync(new URL('../art/cast-'+letter+'.png',import.meta.url))
    assert.equal(png.readUInt32BE(16),1254)
    assert.equal(png.readUInt32BE(20),1254)
  }
})

test('the cat atlas has four equal square cells',()=>{
  const png=readFileSync(new URL('../art/miso.png',import.meta.url))
  const width=png.readUInt32BE(16),height=png.readUInt32BE(20)
  assert.equal(width,height)
  assert.equal(width%2,0)
})

// Small synthetic cells make keying, palette changes and crop offsets observable
// without a browser or a native canvas dependency.
function fakeCanvas(){
  const canvas={}
  const ctx={
    canvas,save(){},restore(){},beginPath(){},ellipse(){},moveTo(){},stroke(){},
    quadraticCurveTo(){},fill(){canvas.eyesClosed=true},
    drawImage(image){canvas.source=image.src},
    getImageData(x,y,w,h){
      const data=new Uint8ClampedArray(w*h*4)
      for(let i=0;i<data.length;i+=4)data.set([0,255,0,255],i)
      for(let py=1;py<9;py++)for(let px=2;px<7;px++){
        data.set(py<5?[247,190,160,255]:[134,50,62,255],4*(py*w+px))
      }
      return {data,x,y,source:canvas.source}
    },
    putImageData(image,x,y){Object.assign(canvas,{image,x,y,source:image.source})}
  }
  canvas.getContext=()=>ctx
  return canvas
}
test('runtime keys, crops, colors and animates the cast at native and enlarged scales',async t=>{
  const previous={Image:globalThis.Image,document:globalThis.document}
  t.after(()=>Object.assign(globalThis,previous))
  globalThis.Image=class {naturalWidth=50;naturalHeight=50;async decode(){}}
  globalThis.document={createElement:fakeCanvas}
  const {drawActor,skins,outfits,spritesReady}=await import('../src/actors.js')
  await spritesReady
  function pose(who,look={},dir=0,t=0,moving=false,height){
    const calls=[]
    const ctx={save(){},restore(){},translate(){},scale(){},beginPath(){},ellipse(){},fill(){},
      drawImage(...args){calls.push(args)},fillRect(){calls.push(this.fillStyle)}}
    drawActor(ctx,who,look,20,38,dir,t,moving,height)
    return calls
  }
  for(const who of ['player',...names]){
    for(const height of [36,80,90,152]){
      const [[tile,x,y,w,h]]=pose(who,{},0,0,false,height)
      assert.deepEqual([tile.width,tile.height,tile.x,tile.y],[5,8,-2,-1])
      assert.equal(tile.image.data[3],0)
      assert.equal(h,who==='kid'?Math.round(height*.76):height)
      assert.equal(y,-h)
      assert.ok(Math.abs(x+w/2)<=.5)
    }
  }
  const front=pose('Sophia')[0][0]
  assert.equal(front.source,'/art/cast-a.png')
  assert.equal(front.image.y,0)
  assert.equal(pose('Sophia',{changed:true})[0][0].image.y,10)
  assert.equal(pose('Laila')[0][0].source,'/art/cast-b.png')
  assert.equal(pose('Sophia',{},1)[0][0].image.x,20)
  assert.equal(pose('Sophia',{},2,.16,true)[0][0].image.x,30)
  assert.equal(pose('Sophia',{},0,.16,true)[0][0].image.x,40)
  assert.equal(pose('Sophia',{},3,.16,true).length,3)
  const blink=4.3*4-'Sophia'.length*.41-'S'.charCodeAt(0)*.13+.05
  assert.equal(pose('Sophia',{},0,blink)[0][0].eyesClosed,true)
  const catBlink=4.3*4-'cat'.length*.41-'c'.charCodeAt(0)*.13+.05
  for(const [catPose,t,x,y] of [['sit',0,0,0],['sit',catBlink,25,0],['look',catBlink,0,25],['sleep',0,25,25]]){
    const [[tile,left,top,w,h]]=pose('cat',{catPose},0,t,false,80)
    assert.equal(tile.source,'/art/miso.png')
    assert.deepEqual([tile.image.x,tile.image.y],[x,y])
    assert.equal(tile.image.data[3],0)
    assert.equal(top,-h)
    assert.ok(Math.abs(left+w/2)<=.5)
    assert.ok(h<50&&h>20)
    assert.equal(tile,pose('cat',{catPose},0,t,false,43)[0][0])
  }
  for(const hair of [0,1,2,3]){
    const look={hair,skin:skins[4],outfit:outfits[hair]}
    const adult=pose('player',look)[0][0],child=pose('kid',look)[0][0]
    assert.equal(adult.source,'/art/cast-c.png')
    assert.equal(adult.image.y,hair*10)
    assert.deepEqual(adult.image.data,child.image.data)
    assert.equal(adult.image.data[4*22],104)
    assert.equal(adult.image.data[4*62],parseInt(look.outfit.slice(1,3),16))
  }
})

import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {localChat} from '../src/conversation.js'
import {reflection,catMoment} from '../src/moments.js'
import {frameFor,sceneMood,replyMood,moods} from '../src/expressions.js'
import {fresh,names} from '../src/engine.js'
import {skins} from '../src/actors.js'

const state=()=>fresh({look:{hair:0,skin:skins[1]}})

test('opening portraits follow saved branches and the morning conversation',()=>{
  const s=state()
  for(const [beat,mood] of Object.entries({
    window:'neutral',bed:'smile',river:'warm',latch:'quiet','close.years':'startled',
    'close.goodbye':'worried','kitchen.now':'firm','lost.walk':'worried',
    'implant.assistant':'quiet','deadline.call':'hurt','fix.know':'angry','idea.tea':'hopeful'
  })){
    s.beat=beat
    assert.equal(sceneMood(structuredClone(s)),mood,beat)
  }
})

test('the seven neighbors retain their original panel across emotional changes',()=>{
  const s=state()
  assert.equal(frameFor(s,''),null)
  for(const [i,who] of names.slice(0,7).entries()){
    for(const mood of ['neutral','warm','quiet','hurt','firm']){
      assert.deepEqual(frameFor(s,who,mood),{
        sheet:mood==='neutral'?'neighbors':mood,mood,col:i%4,row:Math.floor(i/4),rows:2
      })
    }
  }
})

test('Sophia’s gentle smile and short-haired outfit have separate artwork',()=>{
  const s=state()
  assert.deepEqual(frameFor(s,'Sophia','smile'),{sheet:'neighbors',mood:'smile',col:3,row:1,rows:2})
  s.flags.changed=1
  for(const mood of ['neutral','smile','warm','quiet','hurt','firm']){
    const frame=frameFor(s,'Sophia',mood)
    assert.equal(frame.col,3)
    assert.equal(frame.row,1)
    assert.notEqual(frame.sheet,'neighbors')
  }
  s.minutes+=1440
  assert.equal(frameFor(s,'Sophia').col,0)
})

test('all twenty appearances carry over to each player and child expression',()=>{
  const s=state()
  for(const [row,skin] of skins.entries())for(let hair=0;hair<4;hair++){
    s.look={skin,hair}
    for(const who of ['You','kid'])for(const mood of ['quiet','warm','hurt']){
      const sheet=(who==='kid'?'little-':'player-')+mood
      assert.deepEqual(frameFor(s,who,mood),{sheet,mood,col:hair,row,rows:5})
    }
  }
})

test('each character has fifteen different square portrait cells, including both outfits and every avatar',()=>{
  const s=state(),sizes=new Map()
  assert.equal(moods.length,15)
  function check(who){
    const tiles=new Set()
    for(const mood of moods){
      const f=frameFor(s,who,mood),cols=f.cols??4
      assert.equal(f.mood,mood)
      if(!sizes.has(f.sheet)){
        const png=readFileSync(new URL('../art/'+f.sheet+'.png',import.meta.url))
        sizes.set(f.sheet,[png.readUInt32BE(16),png.readUInt32BE(20)])
      }
      const [w,h]=sizes.get(f.sheet)
      assert.ok(Math.abs(w/cols-h/f.rows)<3,f.sheet+' '+w+' x '+h)
      assert.ok(f.row>=0&&f.row<f.rows&&f.col>=0&&f.col<cols)
      tiles.add([f.sheet,f.col,f.row].join(':'))
    }
    assert.equal(tiles.size,15,who)
  }
  for(const who of [...names,'cat','You'])check(who)
  s.flags.changed=1
  check('Sophia')
  for(const skin of skins)for(let hair=0;hair<4;hair++){
    s.look={skin,hair}
    check('You');check('kid')
  }
})
test('the full range of moods is used in offline conversations for all eight speakers',()=>{
  const inputs=['hello','thank you','goodbye','should I go','remember','guess what','crush',
    'kidding','help me','sleep','proud','your fault','sorry','trust me','tomorrow']
  for(const who of names){
    const messages=inputs.map(input=>localChat(state(),who,input))
    assert.deepEqual(messages.map(r=>r.mood),moods,who)
    assert.equal(new Set(messages.map(r=>r.text)).size,15)
    assert.ok(messages.every(r=>r.text?.length>15))
  }
})
test('incidental word fragments do not override the subject of a conversation',()=>{
  const s=state()
  assert.equal(localChat(s,'Hatim','Remember that restaurant?').mood,'quiet')
  assert.equal(localChat(s,'Jawad','Any updates on the arcade next year?').mood,'hopeful')
  assert.equal(localChat(s,'Sophia','Do you want to go on a date?').mood,'shy')
  assert.equal(localChat(s,'Hassan','Get some rest.').mood,'tired')
})
test('the moment, outcome, time and the speaker’s own words guide their face',()=>{
  const s=state()
  assert.equal(replyMood(s,'Hatim','I’m proud of you.'),'proud')
  assert.equal(replyMood(s,'Jawad','I miss that arcade.'),'hurt')
  assert.equal(replyMood(s,'Sophia','I hope you find me.'),'hopeful')
  s.minutes=1340
  assert.equal(catMoment(s)[0],'tired')
  assert.equal(sceneMood(s,'Laila'),'tired')
  s.minutes=480
  s.flags.refused=true
  assert.equal(localChat(s,'Sophia','love you').mood,'firm')
  delete s.flags.refused
  s.history.push({action:'Chip training failed'})
  assert.equal(reflection(s)[0],'angry')
  s.history.push({action:'Compiled memory layer 2'})
  assert.equal(reflection(s)[0],'proud')
  s.cure='lost'
  assert.equal(localChat(s,'Niama','haha').mood,'hurt')
  assert.equal(catMoment(s)[0],'hurt')
  assert.equal(reflection(s)[0],'hurt')
})

test('every portrait sheet has a cutout for the two-person dialogue',async()=>{
  const {existsSync}=await import('node:fs')
  const {listenerMood}=await import('../src/expressions.js')
  for(const who of ['Sophia','Niama','cat','You','kid'])for(const mood of [...moods,'smile']){
    const s={look:{hair:0,skin:'#e2ac89'},flags:{},people:{},minutes:480}
    const {sheet}=frameFor(s,who,mood)
    assert.ok(existsSync(new URL('../art/cut/'+sheet+'.webp',import.meta.url)),sheet)
    assert.ok(moods.includes(listenerMood(mood)))
  }
})

test('activity pictures match the hour and what Sophia is wearing',async()=>{
  const {pictureFor}=await import('../src/expressions.js')
  const {existsSync}=await import('node:fs')
  const at=(hour,changed)=>({minutes:9*1440+hour*60,flags:{changed}})
  assert.equal(pictureFor(at(20),'Walk'),'walk')
  assert.equal(pictureFor(at(12),'Walk'),undefined)
  assert.equal(pictureFor(at(12),'Music'),'music')
  assert.equal(pictureFor(at(20,10),'Music'),undefined)
  assert.equal(pictureFor(at(20),'Study'),undefined)
  for(const name of ['walk','music'])assert.ok(existsSync(new URL('../art/scene-'+name+'.webp',import.meta.url)))
})

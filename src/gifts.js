import {bond,day,log,names,suspect} from './engine.js'

export const price=40
// One favorite each: item, what they say, and what they say to anything else.
export const favorites={
  Sophia:['Second-hand single','You found the B-side. I wore my first copy smooth.','You didn’t have to. I’m keeping the bag, too.'],
  Niama:['Custard pudding','One spoon? You really were raised in a basement. Sit. We’re sharing.','For me? I keep waiting for you to say it’s for Sophia.'],
  Jawad:['Blank cassette','Ninety minutes. I know exactly which hum to record first.','I’ll put it in the prize case. Nobody wins it but me.'],
  Hatim:['Fresh ginger','Smell that. That’s tomorrow’s broth sorted.','Generous. Sit down, you’re not leaving hungry.'],
  Laila:['Two ripe pears','Two. You were listening, then.','How thoughtful. Put it by the window where I can see it.'],
  Ayman:['Athletic tape','The good kind. My knuckles say thank you.','You came all this way to give me a present? Who are you?'],
  Hassan:['Clay flowerpot','Feel the weight of that. Something will live in here.','Nobody brings the flower man anything. Thank you.'],
  kid:['Melon bread','It’s still warm! Do you want the crunchy half?','Is this a grown-up present? I’ll look after it.']
}
export const items=names.map(who=>favorites[who][0])

// Every second day somebody mentions their favorite. Each entry is around on
// at least one of its two days.
const requests=['Hatim','Hassan','Laila','Jawad','Ayman','kid','Niama','Laila','Hassan','Jawad','kid','Hatim','Niama']
export function request(s){
  const i=Math.floor((day(s)-2)/2),who=requests[i]
  if(!who||s.flags.request===i)return null
  return {i,who,item:favorites[who][0],until:i*2+3}
}
export function buy(s,item){
  if(s.cash<price)return false
  s.cash-=price
  s.bag??={}
  s.bag[item]=(s.bag[item]||0)+1
  return true
}
export const carried=s=>items.filter(item=>s.bag?.[item])
const asked=(s,who,item)=>{
  const r=request(s)
  return !!r&&r.who===who&&r.item===item
}
// One gift every three days each. A request always gets through.
export const canGive=(s,who,item)=>asked(s,who,item)||!(day(s)-s.people[who].gift<3)
export function give(s,who,item){
  if(!s.bag?.[item]||!canGive(s,who,item))return null
  const favorite=favorites[who][0]===item,wanted=asked(s,who,item)
  const gain=wanted?16:who==='Sophia'?(favorite?6:2):favorite?10:4
  s.bag[item]--
  if(wanted)s.flags.request=request(s).i
  s.people[who].gift=day(s)
  bond(s,who,gain)
  suspect(s,who,-5)
  log(s,'Gave '+(who==='kid'?'Little '+s.name:who)+' · '+item)
  return {gain,wanted,favorite,text:favorites[who][favorite?1:2]}
}

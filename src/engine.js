// The clock is stored in game minutes from midnight on the first day.
export const names = ['Sophia','Niama','Jawad','Hatim','Laila','Ayman','Hassan','kid']
export const topics = ['SQL','Python','ML','DL','GenAI']
export const activities = ['Cook','Arcade','Market','Walk','Study','Music']
export const milestones = {
  clinic:'Read the implant notes', school:'Visit the computer lab together', photo:'Find Niama’s photo',
  parts:'Fit the memory board', kid:'Teach Little to code', boxing:'Win a round with Ayman',
  ramen:'Learn Hatim’s forecast', diaries:'Read the diaries with Sophia', letter:'Write with Laila',
  archive:'Restore Jawad’s archive', job:'Finish a retrieval job', flower:'Buy a day from Hassan',
  confessed:'Have your feelings returned', care:'Help Sophia get ready'
}
export const results = {
  lost:'The implant failed', kiss:'Healed without the chip', chip:'Chip installed together', dark:'Chip installed by force',
  darkStay:'Sophia stayed', darkLeave:'Sophia left alone'
}
export const day = s => Math.floor(s.minutes / 1440) + 1
export const time = s => Math.floor(s.minutes % 1440)
export const week = s => Math.ceil(day(s) / 7)
export const bad = (s,d=day(s)) => !s.cure && [15,17,18,20,22,23,24,25].includes(d)
export const slots = s => bad(s) ? 1 : 2
export const awake = s => time(s) >= 480 && time(s) < 1320 && !['lost','darkLeave'].includes(s.cure)
export const pad = n => String(n).padStart(2,'0')
export const clock = t => pad(Math.floor(t / 60) % 24) + ':' + pad(Math.floor(t % 60))
export const length = n => [Math.floor(n / 60) ? Math.floor(n / 60)+'h' : '',n%60 ? n%60+'m' : ''].filter(Boolean).join(' ')
export const clamp = n => Math.max(0, Math.min(n, 100))
export const log = (s,action) => s.history.push({day:day(s),time:clock(time(s)),action})
export const event = (s,who,text,mood,picture) => s.events.push({who,text,mood,picture})
export function fresh({name,advice,look,mode}) {
  const people = Object.fromEntries(names.map(key=>[key,{bond:0,suspicion:0,knows:false,stage:0}]))
  return {name,advice,look,mode,people,minutes:480,woke:480,deadline:21,cash:120,
    at:'home',floor:1,x:240,y:206,inside:true,dir:0,phase:'opening',
    history:[],events:[],flags:{},visits:['home'],memories:[],dates:[],study:{},used:[],
    sessions:0,progress:0,perfect:0,repairs:0,payouts:0,slots:0,quiz:null,job:null,
    cure:null,ending:null,confession:null,plan:null,helper:null}
}
// At 60 a neighbor starts helping in their own way.
export const perks={
  Niama:['Covers for your late sessions','If anyone asks about the light in your basement, you were with me. I’m a very good liar when it’s for her.','teasing'],
  Jawad:['Old customers · +¥30 per job','I told my regulars you find things nobody else can. They’ll pay a little extra.','proud'],
  Hatim:['Free groceries for supper','Stop buying rice. Tell me what the two of you are cooking and take it from my shelf.','warm'],
  Laila:['Sits with Sophia on fading days','On the bad mornings I’ll sit with her until you come. We’ll have the window open. It helps.','quiet'],
  Ayman:['Two more waking hours','You breathe like a man asleep on his feet. Do what I showed you. You’ll get two more hours out of a day.','proud'],
  Hassan:['The iris costs ¥400','For you, four hundred. Don’t argue with a man holding scissors.','teasing'],
  kid:['Your half of the jobs is ¥50','I do two at once now! Your half is ¥50. I made a chart.','proud']
}
export const helps=(s,who)=>s.people[who].bond>=60
export function befriend(s){
  if(s.phase!=='play'||s.cure)return
  for(const [who,[,text,mood]] of Object.entries(perks)){
    const p=s.people[who]
    if(p.friend||!helps(s,who))continue
    p.friend=true
    event(s,who,text,mood)
  }
}
export const bedtime=s=>s.woke+(helps(s,'Ayman')?1200:1080)
export function bond(s,who,n) { s.people[who].bond=clamp(s.people[who].bond+n) }
export function opening(s,choice) {
  if(s.phase!=='opening')return
  s.phase='play'
  log(s,choice)
  if(choice==='Let her in'){
    bond(s,'Sophia',8)
    event(s,'Sophia','You still sleep on the left. I remember the first night I climbed in. I asked if you could just hold me until I felt safe. We woke up like that.','smile')
  } else if(choice==='Climb out'){
    date(s,'Walk','The two of you follow the last train all the way to the river.')
    event(s,'Sophia','Race you to the crossing. We’ll count the lit windows on the last train, like we used to.','warm')
  } else {
    bond(s,'Sophia',-2)
    s.flags.warning=true
    event(s,'Sophia','Which night is it? Wait. Don’t tell me. I can get this one on my own.','quiet')
  }
  event(s,'Niama','She knocked on that window every night you were gone. Do you have any idea how long that was? Yesterday she forgot the walk home.','hurt')
  event(s,'Niama','She let that assistant do all her remembering. Then the clinic sold her those implants. She knows you wrote the software. She’s forgiven you. I’m still working on it.','quiet')
  event(s,'Niama','You built the thing that did this, so fix it.','firm')
  event(s,'You','Twenty-one days before the implant fails. In the basement I draw up a memory chip. A small language model, trained on what’s left of us. I haven’t told anyone.')
  s.phase='play'
}
export function catchChip(s,who) {
  const p=s.people[who]
  if(p.knows)return
  p.knows=true
  if(who==='Sophia'){
    if(p.bond>=55){
      s.flags.joined=true
      event(s,who,'That folder has my name on it. Move over. If you’re going to teach it to be me, I get to choose what goes in.','firm')
    }else{
      s.flags.refused=true
      event(s,who,'You’ve been making a copy of me? I need you to hear this. I don’t want that chip in my head.','angry')
    }
  }else event(s,who,({
    Niama:'You’ve been doing this alone? I can sit up with her. You still have to tell her.',
    Jawad:'I recognize that waveform. If you’re using my tapes, ask her first.',
    Hatim:'She thought you were avoiding her. That’s what secrets cost.',
    Laila:'If my husband had put my voice in a box, I’d have wanted a key.',
    Ayman:'You keep calling this love. What happens if she says no?',
    Hassan:'I sell you hours. I can’t sell you permission.',
    kid:'I know what the little lights mean now. Do you want help?'
  })[who],({kid:'startled',Niama:'worried',Jawad:'startled',Laila:'quiet',Ayman:'angry',Hatim:'hurt',Hassan:'firm'})[who])
}
export function suspect(s,who,n) {
  const p=s.people[who]
  if(p.knows||s.cure)return
  p.suspicion=clamp(p.suspicion+n)
  if(p.suspicion>=100)catchChip(s,who)
}
export function remember(s,item) {
  if(!s.memories.includes(item))s.memories.push(item)
}
// A cover story costs suspicion now and holds until the next morning.
export function lie(s,who){
  s.people[who].cover=day(s)*1440+480
  suspect(s,who,10)
}
// After a refusal the chip is hers. Only she can bring it back.
export function handOver(s){
  s.flags.surrendered=day(s)
  bond(s,'Sophia',5)
  log(s,'Gave Sophia the chip to keep')
}
export const reconsiders=s=>!!s.flags.surrendered&&day(s)>s.flags.surrendered&&s.people.Sophia.bond>=65
export function agree(s){
  if(!reconsiders(s))return
  s.flags.refused=false
  s.flags.surrendered=null
  s.flags.joined=true
  log(s,'Sophia brought the chip back')
}
export function chooseNiama(s){
  s.flags.niamaLove=true
  if(!s.flags.confessed)return
  s.flags.confessed=false
  s.confession=null
  bond(s,'Sophia',-10)
  event(s,'Sophia','Niama told me before you did. I’m glad it’s her. Give me a few days before you ask me how I am.','hurt')
}
export function clearPlan(s) {
  if(!s.plan)return
  const who=s.plan
  s.plan=null
  bond(s,who,-5)
  suspect(s,who,15)
  event(s,who,'I waited until they turned the lights out. Next time, just tell me you can’t make it.  −5 bond','hurt')
  log(s,'Missed a plan with '+who)
}
function nextDay(s,previous) {
  clearPlan(s)
  if(previous===s.deadline&&!s.cure)resolve(s,'lost')
  if(previous===28){s.phase='final';return}
  const d=previous+1
  s.slots=0
  if(d===9)event(s,'kid','The flat’s gone. I brought my keyboard and one bowl. Can I put my sleeping bag by your desk?','hurt')
  if(d===15&&!s.cure)event(s,'Sophia','I know your voice. Could you sit here until the rest comes back?','worried')
  if(bad(s)&&s.confession){
    s.confession=null
    s.flags.confessed=false
    event(s,'Sophia','What were we talking about yesterday? I keep finding this folded letter in my pocket.','doubtful')
  }
  if(!s.cure&&d>6&&d%3===0&&s.dates.at(-1)?.day===previous)
    event(s,'Sophia','We did that yesterday? I thought that was the summer we were fourteen.','startled')
  if(s.flags.kid && d%2===0){
    const half=helps(s,'kid')?50:30
    s.cash+=half
    event(s,'kid','I took an easy search job. Your half is ¥'+half+'. I even checked the citations.','proud')
  }
  if(d===20)event(s,'kid','I tried it. I told my friend how I feel. Remember what you told me? “'+s.advice+'”','shy')
  if(d===22)event(s,'','WEEK FOUR  /  The streets have started to sound empty. The station is still here.')
  if(d===27)event(s,'','The record shop is gone. The last train leaves tomorrow night.')
}
// Time is paused in menus. Actions pay their cost once, even across midnight.
export function advance(s,n) {
  if(s.phase!=='play'||n<=0)return
  const limit=bedtime(s)
  const end=Math.min(s.minutes+n,limit)
  moveClock(s,end)
  if(s.minutes>=limit && s.phase==='play'){
    event(s,'','You can’t keep your eyes open. You sleep for six at home.')
    sleep(s,'home',360)
  }
}
function moveClock(s,end){
  const prev=day(s)
  if(!s.cure && time(s)<1320 && end>=(prev-1)*1440+1320)clearPlan(s)
  s.minutes=Math.min(40320,end)
  if(day(s)>prev)nextDay(s,prev)
}
export function sleep(s,where,n=360){
  if(s.phase!=='play')return
  s.at=where;s.floor=1;s.inside=true;s.x=240;s.y=205
  if(where==='sophia'&&s.cure!=='lost'){
    const close=s.people.Sophia.bond>=60
    if(s.flags.stayed!==day(s))bond(s,'Sophia',close?4:2)
    s.flags.stayed=day(s)
    event(s,'Sophia',close?'The cat stole your pillow again. Come closer.':'There’s a blanket on the couch. It smells like the shop, I know.',close?'smile':'neutral')
  }
  log(s,'Slept at '+(where==='home'?'home':'Sophia’s'))
  moveClock(s,s.minutes+Math.max(360,Math.min(n,1440)))
  s.woke=s.minutes
}
export const untilMorning = s => {
  let n=1440-time(s)+480
  if(n>1440)n-=1440
  return n<360?n+1440:n
}
export function date(s,what,note){
  s.slots++
  s.dates.push({day:day(s),what,place:s.at})
  if(s.plan==='Sophia'){
    s.plan=null
    if(s.minutes-s.planned>=60){
      bond(s,'Sophia',3)
      suspect(s,'Sophia',-10)
      log(s,'Kept a promise to Sophia')
    }
  }
  bond(s,'Sophia',3)
  suspect(s,'Sophia',-5)
  log(s,what+' · '+note)
  s.flags.outing=day(s)
  advance(s,120)
}
export function duration(s){
  return Math.max(60,(s.helper||s.flags.joined?120:180)-20*s.repairs)
}
export function quizSet(s,bank,random=Math.random){
  const studied=s.study[week(s)]||[]
  const level=studied.length?s.mode:s.mode==='easy'?'hard':'expert'
  const used=new Set(s.used)
  let pool=bank.filter(q=>q.level===level)
  const pick=[]
  while(pick.length<10){
    const candidates=pool.filter(q=>!used.has(q.id))
    const focus=candidates.filter(q=>studied.includes(q.topic))
    const options=focus.length?focus:candidates.length?candidates:pool
    const q=options[Math.floor(random()*options.length)]
    pick.push(q.id)
    pool=pool.filter(x=>x!==q)
  }
  s.used.push(...pick)
  return {ids:pick,index:0,misses:[],level,server:s.at==='station',cost:duration(s)}
}
export function finishQuiz(s){
  const covered=who=>s.minutes<s.people[who].cover
  const q=s.quiz
  s.quiz=null
  s.flags.quizDay=day(s)
  if(q.server){
    for(const who of names)if(!covered(who))suspect(s,who,15)
  }
  if((time(s)>=1320||time(s)<480)&&!s.helper&&!helps(s,'Niama')){
    for(const who of ['Sophia','Niama','Ayman','kid'])if(!covered(who))suspect(s,who,5)
  }
  if(q.misses.length)s.flags.everWrong=true
  if(q.misses.length<3){
    s.progress=Math.min(20,s.progress+(q.server?2:1));s.sessions++
    if(!q.misses.length && s.mode==='hard')s.perfect++
    log(s,'Compiled memory layer '+s.progress+' · '+(10-q.misses.length)+'/10')
  }else log(s,'Chip training failed')
  s.helper=null
  advance(s,q.cost)
}
export function kissChecks(s){
  return [
    ['Hard mode',s.mode==='hard'], ['By day 21',day(s)<=21],['Bond 100',s.people.Sophia.bond===100],
    [Math.min(34,s.dates.length)+'/34 shared activities',s.dates.length>=34],
    [s.perfect+'/20 flawless sessions',s.perfect===20&&s.sessions===20&&!s.flags.everWrong],
    ...activities.map(a=>[a,s.dates.some(d=>d.what===a)]),
    ...Object.entries(milestones).map(([k,v])=>[v,!!s.flags[k]])
  ]
}
export const canKiss=s=>!s.cure&&kissChecks(s).every(([,yes])=>yes)
export function confess(s,input) {
  const score=s.people.Sophia.bond+(s.at==='roof'?15:0)+(s.flags.letter?20:0)
  s.confession=score>=70?'together':score>=35?'unsure':'not ready'
  s.flags.confessed=s.confession==='together'
  log(s,'Confession at '+s.at+' · '+input)
  return s.confession
}
export function resolve(s,route){
  if(s.cure)return
  s.cure=route
  s.plan=null
  log(s,'Outcome · '+results[route])
  if(route==='lost'){
    event(s,'','The implant goes quiet at midnight. In the shop, the record keeps turning. There’s a small sound each time the needle finds the scratch.')
  }else if(route==='kiss'){
    event(s,'Sophia','When we were fourteen you held me until morning. I remember the rain. I remember being safe. I remember everything.','relieved')
    event(s,'You','The scan clears. The finished chip stays hidden in my pocket. At the bottom of the schematic I pencil in a second name. Mine.','hopeful')
  }else if(route==='chip'){
    s.saved=[...s.memories]
    event(s,'Sophia','You came back. I can see '+(s.saved.join(', ')||'the light in this room')+'. There are blank places between them. Did I always talk like this?','startled')
    event(s,'You','The model answers in her voice. Then she makes a joke I never taught it. I keep the diagnostic window closed.','doubtful')
  }else{
    event(s,'','You install it after she refuses. The implant flashes an error. Sophia raises a pistol. Ayman steps between you and the shot.')
    event(s,'Sophia','The noise broke something loose. I’m here again. I remember pulling the trigger. And I remember telling you to stop.','hurt')
    s.phase='reckoning'
  }
}
export function outcome(s,place) {
  if(s.cure==='lost')return 'Life without her'
  if(s.cure==='darkLeave')return 'Sophia takes the train alone'
  if(s.cure==='darkStay')return 'A second chance in a new home'
  if(s.flags.trio)return 'Three keys to a new home'
  if(s.flags.niamaLove&&s.cure==='chip')return 'Niama and you · Sophia lives as a friend'
  if(s.cure==='kiss')return 'A kiss · the unopened chip'
  return (s.flags.confessed?'Together':'Friends')+(place==='train'?' on the last train':' in a new home')
}

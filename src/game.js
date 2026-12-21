import {localChat} from './conversation.js'
import {reflection,catMoment} from './moments.js'
import {moods,pictureFor,sceneMood,replyMood} from './expressions.js'
import {prologue} from './prologue.js'
import * as G from './engine.js'
import {names,day,time,week,clock,length,advance,event,bond,log,remember,awake,slots,bad} from './engine.js'
import {places,cityReady,drawCity,width,height,walkable} from './city.js'
import {skins,outfits,hairStyles,drawActor} from './actors.js'
import {$,el,shade,panel,modal,dismiss,menuKey,button,line,scene,finale,list,para,sub,field,toast,titleMenu,icon,meter,playerFace,portrait,speakerHeader} from './interface.js'
import {prefs,savePrefs,tape,toggleSound} from './sound.js'
import {sites,keys,site,open,near,move,draw,weather,enter,leave,people,tap,stopWalking,hoverAt} from './world.js'
import {neighbor,gifts} from './neighbors.js'
import {items,price,buy,request as wish} from './gifts.js'
import {runJob,runQuiz} from './work.js'
import {mini} from './minis.js'
import {bank} from './bank.js'
import {calendar} from './calendar.js'
import {endingFor} from './endings.js'

const saveKey='context-save-1'
let s=null, live=false, lastFrame=0, lastSave=0, hudKey='', appearance=null
const world=$('#world'),title=$('#title'),hud=$('#hud')
const hasSave=()=>!!localStorage.getItem(saveKey)
fetch('/api/status').then(r=>r.json()).then(r=>live=r.live).catch(()=>{})
function save(){
  if(!s)return
  try{localStorage.setItem(saveKey,JSON.stringify(s))}
  catch{toast('Save unavailable. Check browser storage.')}
}
function main(){
  s=null;appearance=null
  stopWalking();dismiss();title.hidden=false
  world.hidden=hud.hidden=true
  titleMenu([['New game',()=>hasSave()?confirmNew():create()],['Continue',hasSave()?load:null],['Settings',settings],['Credits',credits]])
}
function confirmNew(){
  modal('Start again?',main)
  para('Starting a new month will replace the save on this browser.')
  const box=list()
  button(box,'Keep this save',main)
  button(box,'Create a new character',create)
}
function load(){
  try{s=JSON.parse(localStorage.getItem(saveKey));if(!s.people)throw Error();begin()}
  catch{main();toast('This save could not be opened.')}
}
function begin(){
  if(!s.inside&&!walkable(s.x,s.y)){
    const p=site(s.at)||site('home')
    s.x=p.x;s.y=p.y;s.at=p.id
  }
  appearance=null;title.hidden=true;world.hidden=hud.hidden=false
  hudKey='';draw(s,0,false);done()
}
function credits(){
  modal('Context.exe',main)
  sub('Story & game design')
  para('Ahmed Khalil Daoudi  ·  December 2026')
  sub('Soundtrack')
  para('Dofus 2.0 · Menu theme · Ankama')
  para('The Last Light Upstairs · Original indoor score')
  sub('Illustration')
  para('Original portraits, sprites, and neighborhood interiors and exteriors made with AI assistance.')
  button(list(),'Return to title',main)
}
function settings(){
  const back=s?done:main
  modal('Settings',back)
  const volume=field('Music volume','input',3)
  volume.type='range';volume.min=0;volume.max=100;volume.value=prefs.volume
  volume.oninput=()=>{prefs.volume=Number(volume.value);savePrefs()}
  const box=list()
  button(box,'Play / mute music',toggleSound)
  for(const [key,label] of [['meter','Sophia’s bond meter'],['rain','Animated rain']]){
    button(box,label,()=>{prefs[key]=!prefs[key];savePrefs();settings()},prefs[key]?'On':'Off')
  }
  const pace=localStorage.getItem('context-pace')||'Gentle'
  button(box,'Dialogue pace',()=>{
    const speeds=['Gentle','Slow','Instant']
    localStorage.setItem('context-pace',speeds[(speeds.indexOf(pace)+1)%3])
    settings()
  },pace)
  button(box,'Fullscreen',()=>$('#full').click())
  para(live?'Live dialogue uses the server. Your words and game history go to an AI provider.':'Local dialogue · Your save stays in this browser. No live model connected.')
  para('Walk with WASD or arrows. E or Space interacts. M opens the map, J the journal, Esc pauses. Menus stop the clock.')
  if(s)button(box,'Save and return to title',()=>{save();main()})
  button(list(),'Back',back)
}
function create(){
  modal('Coming home',main,'wide')
  appearance={skin:skins[1],hair:0,outfit:outfits[0]}
  const cols=list('appearance')
  const left=el('div','','',cols),right=el('div','','',cols)
  const controls=list('flex',left)
  const portrait=el('div','face','',controls);portrait.id='preview'
  playerFace(portrait,appearance)
  const preview=el('canvas','','',portrait);preview.id='person';preview.width=155;preview.height=170
  const choices=el('div','','',controls)
  const select=el('select','','',choices)
  select.setAttribute('aria-label','Hair')
  hairStyles.forEach((name,i)=>select.add(new Option(name,i)))
  select.onchange=()=>{appearance.hair=Number(select.value);playerFace(portrait,appearance)}
  for(const [key,colors] of [['skin',skins],['outfit',outfits]]){
    el('label','',key[0].toUpperCase()+key.slice(1),choices)
    const row=el('div','','',choices)
    colors.forEach((c,i)=>{
      const b=el('button','swatch'+(appearance[key]===c?' on':''),'',row)
      b.setAttribute('aria-label',key+' '+(i+1))
      b.style.setProperty('--swatch',c)
      b.onclick=()=>{row.querySelector('.on')?.classList.remove('on');b.classList.add('on');appearance[key]=c;playerFace(portrait,appearance)}
    })
  }
  let mode='easy'
  el('h3','','Chip questions',left)
  const diff=list('flex',left)
  const desc=para('',left)
  for(const m of ['easy','hard']){
    const b=button(diff,m==='easy'?'Easy':'Hard',()=>{
      mode=m
      diff.querySelector('.on')?.classList.remove('on');b.classList.add('on')
      desc.textContent=m==='easy'?'Definitions and immediate feedback.':'Interview questions. Review at the end. Unlocks the kiss ending.'
    })
    if(m==='easy')b.click()
  }
  const name=field('Your name','input',24)
  right.append(name.previousSibling,name)
  const advice=field('What’s the thing you would tell your 14-year-old self?','textarea',300)
  right.append(advice.previousSibling,advice)
  if(live)para('Live dialogue shares your answers and choices with an AI provider. Leave out private details.',right)
  const error=el('div','error','',right)
  const start=button(list(),'Begin the month',async()=>{
    const profile={name:name.value.trim(),advice:advice.value.trim()}
    if(!profile.name||!profile.advice){error.textContent='Enter a name and a message for your younger self.';return}
    start.disabled=true
    try{
      await request('screen',profile)
      if(!start.isConnected)return
      s=G.fresh({...profile,mode,look:appearance})
      begin()
    }catch(e){error.textContent=e.message;start.disabled=false}
  },'↵','primary')
  name.onkeydown=e=>{if(e.key==='Enter')advice.focus()}
  advice.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();start.click()}}
  name.focus()
}
async function request(path,payload){
  const response=await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)})
  const value=await response.json()
  if(value.error)throw Error(value.error)
  return value
}
async function dialogue(npc,kind,input,outcome){
  const {name,advice,people,history,visits,memories,flags,at,cure,confession}=s
  const record={name,advice,day:day(s),time:clock(time(s)),place:at,people,history,visits,memories:s.saved??memories,flags,cure,confession,outcome,badDay:bad(s)}
  // Preserve the whole log locally. Keep the current state and the most recent
  // choices in long conversations below the local server's 64 KiB boundary.
  const bytes=new TextEncoder()
  while(bytes.encode(JSON.stringify(record)).length>60000 && record.history.length){
    record.history=record.history.slice(Math.max(1,Math.ceil(record.history.length/8)))
  }
  return (await request('dialogue',{npc,kind,input,record})).text
}
function done(){
  stopWalking();dismiss()
  if(s.inside&&(!open(s.at,day(s))||s.at==='station'&&day(s)>24&&s.floor>0))leave(s)
  if(!awake(s))s.flags.together=false
  G.befriend(s)
  hudKey='';showHud();save()
  if(s.phase==='opening')return prologue(s,save,done)
  if(s.events.length){
    const item=s.events[0]
    return scene(s,item.who,item.text,[['Continue',()=>{s.events.shift();done()}]],item.mood,item.picture)
  }
  if(s.phase==='reckoning')return reckoning()
  if(s.phase==='final')return finalChoice()
  if(s.phase==='ended')return creditsScene()
  if(s.quiz)return runQuiz(s,save,done)
  if(s.job)return runJob(s,save,done)
  if(!s.flags.intro){
    s.flags.intro=true;leave(s);showHud();save()
    toast('Tap a neighbor or a door to walk there. Open the journal for your plans.')
  }
}
function roomName(){
  if(!s.inside)return near(s)?.name||'Kirisame'
  return site(s.at)?.floors?.[s.floor]||site(s.at)?.name
}
function showHud(){
  const key=[day(s),time(s),s.at,s.inside,s.floor,s.cash,s.progress,s.people.Sophia.bond,s.slots,s.cure].join('.')
  if(key===hudKey)return
  hudKey=key
  if(!$('#status')){
    const section=id=>{const n=list('hudbox',hud);n.id=id;return n}
    section('status')
    const nav=section('nav')
    for(const [label,fn] of [['Map',map],['Journal',()=>journal()],['Time',rest],['Menu',settings]]){
      const b=el('button','','',nav);b.onclick=fn
      icon(label.toLowerCase(),b);el('span','',label,b)
    }
    section('side')
    const b=el('button','','',section('spot'));b.onclick=interact
    const touch=list('',hud);touch.id='touch'
    for(const [symbol,k] of [['▲','w'],['◀','a'],['▶','d'],['▼','s']]){
      const b=el('button','',symbol,touch)
      b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(k)}
      b.onlostpointercapture=b.onpointerup=b.onpointercancel=()=>keys.delete(k)
    }
  }
  const bar=$('#status')
  bar.replaceChildren()
  el('strong','','Day '+Math.min(28,day(s)),bar)
  el('span','',clock(time(s)),bar)
  el('span','','¥'+s.cash,bar)
  const gauge=(name,label,value,max)=>{
    const box=el('span','gauge '+name,'',bar)
    box.setAttribute('role','img')
    box.setAttribute('aria-label',label+' '+value+' of '+max)
    box.title=label
    icon(name,box);meter(box,value,max);box.append(String(value))
  }
  if(prefs.meter)gauge('heart','Bond with Sophia',s.people.Sophia.bond,100)
  gauge('chip','Chip layers',s.progress,20)
  $('#side').textContent=s.cure?'Kirisame · '+roomName():!awake(s)?'Sophia sleeps until 08:00':'Sophia · '+(slots(s)-s.slots)+' plans left'
  const b=$('#spot button')
  b.replaceChildren()
  el('b','','E',b)
  b.append(document.createTextNode(s.inside?roomName()+' · Actions':near(s)?roomName():'Open map'))
}
function map(){
  modal('Kirisame  /  霧雨',done,'wide')
  const c=el('canvas','','',panel);c.width=width;c.height=height;c.id='mapview'
  c.style.cursor='pointer'
  function paint(){
    const ctx=c.getContext('2d')
    drawCity(ctx,day(s),time(s),0)
    for(const [i,p] of sites.entries()){
      ctx.fillStyle=s.at===p.id?'#a63452':'#110e1d'
      ctx.strokeStyle=open(p.id,day(s))?'#ffd8ab':'#727582';ctx.lineWidth=3
      ctx.beginPath();ctx.arc(p.x,p.y,24,0,Math.PI*2);ctx.fill();ctx.stroke()
      ctx.fillStyle=ctx.strokeStyle;ctx.font='bold 26px monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(i+1,p.x,p.y)
    }
  }
  cityReady.then(()=>{if(c.isConnected)paint()})
  c.onclick=e=>{
    const r=c.getBoundingClientRect()
    const p=sites.find(p=>Math.hypot((e.clientX-r.left)*width/r.width-p.x,(e.clientY-r.top)*height/r.height-p.y)<52)
    if(p)travel(p)
  }
  para('Tap a number or a destination to travel in ten minutes. The posted day is the last day each building is open.')
  const grid=list('grid')
  for(const [i,p] of sites.entries()){
    const note=!open(p.id,day(s))?'Gone':p.id==='station'&&day(s)>24?'Platform only':p.day?'Day '+G.pad(p.day):p.id==='flowers'?'Even days':'Open'
    button(grid,(i+1)+'  '+p.name,open(p.id,day(s))?()=>travel(p):null,note,'notice'+(s.at===p.id?' on':''))
  }
}
function travel(p){
  if(!open(p.id,day(s)))return toast('This site is closed.')
  if(!enough(10))return
  if(day(s)===p.day&&time(s)>=1430)return toast('The demolition crew is closing this street.')
  stopWalking()
  s.inside=false;s.x=p.x;s.y=p.y;s.at=p.id
  advance(s,10)
  if(s.events.length||s.phase!=='play'||s.inside)return done()
  interact(p)
}
function petCat(){
  const [mood,text]=catMoment(s)
  scene(s,'cat',text,[[mood==='tired'?'Let the cat sleep':s.inside?'Stay here':'Scratch behind its ears',done]],mood)
}
function interact(target){
  stopWalking()
  if(target?.npc&&target.id==='cat')return petCat()
  if(target?.npc&&s.inside)return target.id==='Sophia'?sophia():talk(target.id)
  if(s.inside)return actions()
  if(target?.npc){
    if(target.id==='Sophia'){
      s.at=day(s)>26?'plaza':'sophia'
      enter(s,s.at)
      return sophia()
    }
    return talk(target.id)
  }
  const p=target?.floors?target:near(s)
  if(!p)return map()
  if(!open(p.id,day(s))){done();return toast('Only the foundations remain.')}
  s.at=p.id
  if(p.id==='flowers'){
    if(day(s)%2){done();return toast('Hassan returns on even days.')}
    return talk('Hassan')
  }
  if(p.id==='childhood'&&!s.flags.unlocked){
    if(!awake(s)||s.people.Sophia.bond<45){done();return toast('Come back with Sophia awake and a bond of 45.')}
    return scene(s,'Sophia','He’s gone. It’s just an empty house. Could we leave the door open the whole time?',[
      ['I’ll stand beside you.',()=>{s.flags.unlocked=true;s.flags.together=true;enter(s,p.id);done();actions()}],
      ['We can wait.',done]],'hurt')
  }
  enter(s,p.id);log(s,'Visited '+p.name)
  done();if(shade.hidden)actions()
}
function enough(n){
  if(s.minutes+n>G.bedtime(s)){toast('You need six hours of sleep first. Open Time to rest.');return false}
  if(s.minutes+n>40320){toast('The last train is about to leave.');return false}
  return true
}
function spend(n,fn=()=>{}){
  if(!enough(n))return
  fn();advance(s,n);done()
}
function play(kind,onWin){
  if(!enough(60))return
  modal('')
  mini(kind,panel,won=>spend(60,()=>{
    if(won)onWin()
    else event(s,'','The hour slips by. You can try again.')
  }))
}
function talk(who){
  neighbor(s,who,{done,back:s.inside?actions:done,chat,spend,play})
}
function rest(){
  modal('Time  ·  '+clock(time(s)),done)
  para('You can stay awake for '+length(Math.ceil(G.bedtime(s)-s.minutes))+' more. After that you’ll sleep for six hours at home.')
  const box=list()
  for(const n of [30,60,180]){
    button(box,'Wait '+length(n),()=>spend(n),'→ '+clock(time(s)+n))
  }
  if(time(s)<1080)button(box,'Wait for the market',()=>spend(1080-time(s)),'18:00')
  for(const where of ['home','sophia']){
    if(where==='sophia'&&(day(s)>26||s.cure==='lost'||s.cure==='darkLeave'))continue
    sub(where==='home'?'At home':s.people.Sophia.bond>=60?'Share Sophia’s bed':'Sophia’s couch')
    const box=list()
    const sleep=n=>{s.flags.together=false;G.sleep(s,where,n);done()}
    button(box,'Sleep six hours',()=>sleep(360),'→ '+clock(time(s)+360))
    const n=G.untilMorning(s)
    if(n>360&&n<=1440)button(box,'Sleep until morning',()=>sleep(n),'08:00 · '+length(n))
  }
}
function journal(tab='Today'){
  modal('Day '+Math.min(day(s),28),done,'journal')
  const row=list('tabs')
  for(const label of ['Today','Side trips','People','Memories','Milestones','Log']){
    const b=el('button','tab'+(tab===label?' on':''),label,row)
    b.onclick=()=>journal(label)
  }
  if(tab==='Today'){
    calendar(s,places)
    if(day(s)<=3&&!s.flags.clinic)para('The clinic goes first. Pick up Sophia’s records before the end of day 3. All trips beyond the square are in Side trips.')
    if(!s.flags.parts)para(day(s)<=5?'Kumo 24 has a memory board for ¥100. Fit it and train one layer a day in your basement.':'Order a replacement board at your basement workbench.')
    line('Implant',s.cure?G.results[s.cure]:'See Sophia by 22:00 on day '+s.deadline)
    line('Chip layers',s.progress+' / 20')
    meter(panel,s.progress,20,'chip')
    line('Time for a session',length(G.duration(s)))
    line('Weekly study',s.study[week(s)]?.join(', ')||'Unprepared · harder quiz')
    line('Sophia’s day',!awake(s)?'Away':bad(s)?'Fading':'Clear')
    line('Activities left',String(slots(s)-s.slots))
    if(s.plan)line('Meet before 22:00',s.plan)
    const r=wish(s)
    if(r)line((r.who==='kid'?'Little '+s.name:r.who)+' would love '+r.item.toLowerCase(),'By day '+r.until+' · +16 bond')
    const bag=items.filter(i=>s.bag?.[i])
    if(bag.length)line('In your bag',bag.map(i=>i+(s.bag[i]>1?' ×'+s.bag[i]:'')).join(', '))
    const next=places.find(p=>p.day>=day(s))
    if(next)line('Next demolition',next.name+' · day '+next.day)
    const box=list()
    const link=(id,label)=>button(box,label,()=>travel(site(id)),site(id).name)
    if(!s.flags.clinic&&day(s)<=3)link('clinic','Find her records')
    if(!s.flags.parts&&day(s)<=5)link('shop','Buy a board for ¥100')
    if(!s.cure&&day(s)<=26)link('sophia','Spend time together')
    link('home','Work or sleep')
    button(box,'Take a moment',()=>{
      const [mood,text]=reflection(s)
      scene(s,'You',text,[['Close the journal',done]],mood)
    },'Personal notes')
    if(s.cure&&day(s)>=22)link('station','Find the last train')
    para('Menus pause time. A full day is 30 real minutes. Walking, working and sleeping all spend time.')
  }else if(tab==='Side trips'){
    para('These places are beyond the square. Each trip takes ten minutes. Visit before the end of the day on the notice.')
    const box=list()
    for(const p of places.filter(p=>!p.site)){
      button(box,p.name,open(p.id,day(s))?()=>travel(p):null,open(p.id,day(s))?'Day '+p.day:'Gone','notice')
    }
  }else if(tab==='People'){
    const album=list('album')
    for(const who of [...names,'You','cat']){
      const p=s.people[who]
      const name=who==='kid'?'Little '+s.name:who==='You'?s.name:who==='cat'?'Sophia’s cat':who
      const info=p?(!prefs.meter&&who==='Sophia'?'':'♥ '+p.bond+'  ')+(p.knows?'Knows':'Suspicion '+p.suspicion):who==='cat'?'Record shop':'You'
      const tile=button(album,'',()=>portraits(who,name))
      portrait(tile,s,who,who==='cat'?catMoment(s)[0]:who==='You'?reflection(s)[0]:sceneMood(s,who),'headshot').setAttribute('aria-hidden','true')
      const label=el('span','',name,tile)
      el('small','',info,label)
      if(G.perks[who]&&G.helps(s,who))el('small','',G.perks[who][0],label)
      if(p&&(prefs.meter||who!=='Sophia'))meter(label,p.bond,100)
    }
    para('At bond 60 a neighbor starts helping you. Time together lowers suspicion.')
    para('Sophia sleeps from 22:00 to 08:00. Hassan visits on even days. After the gym closes, find Niama and Ayman at the night market after 18:00.')
  }else if(tab==='Memories'){
    para('The model can only recall what you collect. Training freezes when the chip is installed.')
    for(const title of s.saved||s.memories)line(title,'Saved')
    if(!s.memories.length)para('The archive is empty. Try the school, the arcade and Sophia’s old house.')
    if(s.flags.letter)para('Your letter · '+s.flags.letter)
  }else if(tab==='Milestones'){
    para('The unassisted ending requires a perfect hard run. A single wrong answer closes it. Doubled layers still count as one quiz.')
    for(const [title,ok] of G.kissChecks(s))line(title,ok?'✓':'—')
  }else for(const h of [...s.history].reverse())line('D'+h.day+' '+h.time,h.action)
}
function portraits(who,name){
  const back=()=>journal('People')
  modal(name,back,'wide journal')
  const featured=list('featured')
  const frames=list('frames')
  const select=mood=>{
    featured.replaceChildren()
    portrait(featured,s,who,mood)
    for(const b of frames.children)b.setAttribute('aria-pressed',String(b.dataset.mood===mood))
  }
  for(const mood of moods){
    const button=el('button','','',frames)
    button.dataset.mood=mood
    button.title=mood[0].toUpperCase()+mood.slice(1)
    button.onclick=()=>select(mood)
    portrait(button,s,who,mood)
  }
  select(who==='cat'?catMoment(s)[0]:who==='You'?reflection(s)[0]:sceneMood(s,who))
  const layout=el('div','folio')
  featured.before(layout)
  layout.append(featured,frames)
  button(list(),'Back to people',back)
}
const locations={
  clinic:'A cabinet still hums in the abandoned surgery. The tinted glass has cracked down the middle.',
  shop:'Kumo 24 · Parts, batteries and hot coffee. A handwritten sign says all stock must go.',
  school:'Two chairs, one computer. This is where you wrote your first assistant and taught Sophia her first loop.',
  kid:'An empty flat. A schoolbag half packed, a light left on for parents who work late.',
  childhood:'There’s a new lock on the door and the same scratch on the windowsill.',
  roof:'The city you left lights up on the other side of the tracks.',
  books:'Paperbacks tower over the counter. A well-used kettle is whistling upstairs.',
  gym:'A single ring, a skipping rope, the steady thump of gloves on canvas.',
  niama:'One suitcase open on the floor. A second one waiting behind the door.',
  home:'Rain taps the kitchen vent. The basement door is almost invisible behind the shelves.',
  sophia:'The cat has taken over the new arrivals bin. No one has changed the display in weeks.',
  station:'The trains keep running, even when everything above them is gone.',
  plaza:'Above the fruit stands, lanterns come on one at a time. The stairs on the right lead to the upper stalls.'
}
function actions(){
  const id=s.at,p=site(id),f=s.flags,d=day(s),floor=s.floor
  if(!s.inside)return interact()
  modal(p.name,done,'location')
  if(p.floors)line(p.floors[floor],(id==='station'?'Upper floors · ':'')+'Last day '+p.day)
  if(!floor)para(locations[id])
  const nav=list('tabs')
  for(const [i,label] of (p.floors||[]).entries()){
    if(id==='station'&&d>24&&i>0)continue
    const b=el('button','tab'+(i===floor?' on':''),label,nav)
    b.onclick=()=>{enter(s,id,i);save();actions()}
  }
  const box=list()
  const add=(label,fn,note='',cls='')=>button(box,label,fn,note,cls)
  const find=(label,flag,n,text,who='',memory=null)=>{
    if(f[flag])return
    add(label,()=>spend(n,()=>{
      f[flag]=true;log(s,label);if(memory)remember(s,memory)
      event(s,who,text)
    }),length(n))
  }
  if(id==='clinic')find('Open the implant records','clinic',30,'Fault log 07 · Involuntary synchronization can activate a defensive response. The technician underlined “override” three times.')
  if(id==='shop'&&!f.parts)add('Buy the last memory board',s.cash>=100?()=>spend(10,()=>{
    s.cash-=100;f.parts=true;log(s,'Fitted the memory board')
    event(s,'You','The pins are bent. Ten minutes with a pair of tweezers and the board is ready to train.','warm')
  }):null,'¥100 · 10m')
  if(id==='shop'||id==='plaza')add('Buy a small gift',id==='plaza'&&time(s)<1080?null:stall,id==='plaza'&&time(s)<1080?'Opens 18:00':'¥'+price)
  if(id==='niama')find('Look at the photo by her suitcase','photo',15,'In the photo, you’re asleep on the train. On the back, in Niama’s handwriting, “The one I never told.”','','Niama’s photograph')
  if(id==='books'&&floor===1&&!f.letter){
    add('Write a letter with Laila',()=>{
      scene(s,'Laila','Give her something she can picture. What would a Tuesday with her look like?',[
        ...['I’ll put your record on before the kettle boils.','We’ll miss the train and walk home in the rain.'].map(t=>[t,()=>spend(60,()=>{
          f.letter=t;bond(s,'Laila',12);log(s,'Wrote the letter')
          event(s,'Laila','Fold once, across the middle. Give it to her when you’re ready to say the rest aloud.','warm')
        })]),['Close the notebook',actions]],'quiet')
    },'1h')
  }
  if(id==='home'&&floor===1){
    add('Look out of the window',()=>scene(s,'You','She was fourteen the night she ran from her father. “Can you hold me? Just until I feel safe.” When we woke up my arm was numb. I didn’t move it.',[['Stay a minute',actions]],'hurt'))
  }
  if((id==='home'&&floor===2)||(id==='station'&&floor===3)){
    const rig=id==='station'
    para(rig?'Two layers per quiz. The access logs raise everyone’s suspicion by 15. Skipping a layer this way closes the perfect ending.':'Train the memory model. One quiz each day. Three wrong answers erase the day’s layer.')
    if(!s.cure)para('Leave time to see Sophia before 22:00 on day '+s.deadline+'. On a bad day she’ll need an extra half hour to remember you.')
    if(!f.parts&&d>5&&!s.cure)add('Order a replacement board',s.cash>=250?()=>spend(30,()=>{s.cash-=250;f.parts=true}):null,'¥250 · 30m')
    if(!s.cure&&s.progress<20){
      const blocked=f.surrendered?'Sophia has the chip':!f.parts?'Find a memory board':f.quizDay===d?'Try tomorrow':null
      add('Train layer '+(s.progress+1),blocked?null:()=>{if(enough(G.duration(s)))runQuiz(s,save,done)},blocked||length(G.duration(s))+' · '+(s.study[week(s)]?s.mode:s.mode==='easy'?'hard':'expert'),'primary')
    }else if(s.progress===20)para('The chip is ready. Meet Sophia while she’s awake to decide what to do.')
  }
  if(id==='home'||id==='station'&&floor===3)
    add('Freelance · Retrieve and verify',()=>{if(enough(120))runJob(s,save,done)},'2h · ¥60–150')
  if(id==='sophia'){
    add('Pet the cat',petCat)
    if(awake(s)&&f.changed!==d&&(f.outing===d||d>=8)){
      const change=(n,gain,line)=>spend(n,()=>{
        f.changed=d;f.care=true;bond(s,'Sophia',gain);log(s,line);event(s,'Sophia','My leather jacket. I forgot I still had it. How does it look with my hair this short?','shy')
      })
      add('Remind her to change',()=>change(5,1,'A gentle reminder'),'5m · +1')
      add('Help her pick out clean clothes',()=>change(30,4,'Helped her get ready'),'30m · +4')
    }
  }
  if(id==='home'||id==='sophia'&&s.cure!=='lost')add('Sleep or wait',rest)
  if(id==='station'&&floor===0&&s.cure&&d>=22)add('Take the last train',finalChoice,'End the month')
  for(const [who] of people(s)){
    if(['cat','Sophia'].includes(who))continue
    add('Talk to '+(who==='kid'?'Little '+s.name:who),()=>talk(who))
  }
  if(id==='plaza'&&s.y<110){
    add('Order tea upstairs',()=>spend(15,()=>event(s,'','The last steam rises past the handrail. Every cup bears a different stamp.')),'15m')
  }
  if(awake(s)&&!(id==='home'&&floor===2||id==='station'&&floor===3))
    add('Spend time with Sophia',sophia,(slots(s)-s.slots)+' available','primary')
  else if(!awake(s)&&!s.cure)para('Sophia is asleep. She’ll wake at 08:00.')
  const trip=site(({gym:'clinic',station:'shop',books:'school',sophia:'childhood',niama:'roof'})[id])
  if(trip&&open(trip.id,d))add('Visit '+trip.name,()=>travel(trip),'10m · until day '+trip.day)
  add('Back to the street',()=>{leave(s);done()},'Exit')
}
function stall(){
  modal('Small gifts',actions)
  para('Everyone in Kirisame has a favorite. One gift every three days is plenty.')
  line('Your money','¥'+s.cash)
  const box=list()
  for(const item of items)button(box,item,s.cash>=price?()=>{buy(s,item);save();stall()}:null,'¥'+price+(s.bag?.[item]?' · You have '+s.bag[item]:''))
  button(list(),'Back',actions)
}
function sophia(){
  const f=s.flags,d=day(s),p=s.people.Sophia,id=s.at
  const wait=G.helps(s,'Laila')?10:30
  if(bad(s)&&f.recognized!==d){
    return scene(s,'Sophia','I’m sorry. I know the sound of your shoes on the stairs. Could you tell me your name again?',[
      ...(s.memories.length?[['Tell her about '+s.memories[d%s.memories.length],()=>spend(Math.min(wait,20),()=>{
        f.recognized=d;bond(s,'Sophia',3);G.suspect(s,'Sophia',-5);log(s,'Shared a memory with Sophia')
        event(s,'Sophia','Wait. Don’t finish it. I know how that one ends. Hello, '+s.name+'.','relieved')
      }),length(Math.min(wait,20))+' · +3 bond']]:[]),
      ['Sit with her and start from the window',()=>spend(wait,()=>{
        f.recognized=d;bond(s,'Sophia',1)
        event(s,'Sophia',s.name+'. You used to turn the latch twice. That’s how I knew it was safe.','relieved')
      }),length(wait)],['Give her space',actions]],'worried')
  }
  f.together=true
  modal('Sophia',actions,'location')
  speakerHeader(s,'Sophia',sceneMood(s,'Sophia'))
  line('Activities left',String(slots(s)-s.slots)+' / '+slots(s))
  if(prefs.meter)line('Bond',p.bond+' / 100')
  if(d>7&&!s.cure)para(bad(s)?'She keeps checking the day on her ticket.':'“Are we late for class?” She smiles when she catches herself.')
  const box=list()
  const add=(label,fn,note='',cls='')=>button(box,label,fn,note,cls)
  if(f.refused&&!s.cure){
    if(!f.surrendered)add('Give her the chip to keep',()=>scene(s,'Sophia','You’re just handing it to me? What if I never give it back?',[
      ['Then it stays yours.',()=>spend(15,()=>{G.handOver(s);event(s,'Sophia','Okay. I’m putting it in the till, under the big notes. Don’t ask me about it today.','quiet')})],['Not yet',done]],'startled'),'Training stops until she agrees')
    else if(G.reconsiders(s))add('Ask what she wants to do',()=>scene(s,'Sophia','I took it out last night. You left blank spaces in it. For me? I want to fill those in myself. Then I’ll decide when we switch it on.',[
      ['We’ll do it your way.',()=>{G.agree(s);event(s,'Sophia','Bring a second chair down to that basement. And a better lamp.','hopeful');done()}],['Take more time',done]],'hopeful'),'She has the chip','primary')
    else para('Sophia is keeping the chip. She may bring it up after a night’s sleep, once your bond reaches 65.')
  }
  if(s.progress===20&&!s.cure&&!f.surrendered){
    if(G.canKiss(s))add('Ask her for a kiss',()=>scene(s,'Sophia','I was wondering when you’d ask. Come here.',[['Kiss her',()=>{G.resolve(s,'kiss');done()}],['Hold her hand instead',done]],'smile'),'Leave the chip hidden','primary')
    if(!p.knows)add('Show her the finished chip',()=>{G.catchChip(s,'Sophia');done()})
    else if(f.refused)add('Override her refusal',()=>{
      scene(s,'Sophia','I meant what I said. Put it down.',[
        ['Put it away',done],['Force the installation',()=>{G.resolve(s,'dark');done()},'Irreversible']],'angry')
    },f.clinic?'Warning · defensive response':'Irreversible')
    else add('Install the chip together',()=>scene(s,'Sophia','Let me be the one who presses the switch.',[
      ['Give her the switch',()=>{G.resolve(s,'chip');done()}],['Wait',done]],'hopeful'),'Finish training','primary')
  }
  if(s.cure==='chip'&&p.bond>=75&&s.people.Niama.bond>=75&&!f.trioAsked&&!f.niamaFriends){
    add('Sit down with Niama and Sophia',()=>scene(s,'Niama','Sophia and I have been talking. She wants the three of us to try making a home. So do I. Would you want that too?',[
      ['I’d like to try.',()=>{f.trioAsked=f.trio=true;event(s,'Sophia','Three keys, then. And a very long conversation about the cat.','warm');done()}],
      ['I don’t want that.',()=>{f.trioAsked=true;done()}]],'shy'))
  }
  if(id==='childhood'&&!f.diaries)add('Read the diaries with her',()=>spend(60,()=>{
    f.diaries=true;remember(s,'the night at the window');remember(s,'Sophia’s diaries');log(s,'Read the diaries')
    event(s,'Sophia','The night Dad scared me so badly I ran, I wrote down what your room smelled like. Dust and green apples. I didn’t want to forget.','hurt')
  }),'1h')
  if(id==='school'&&!f.school)add('Boot our old computer',()=>spend(30,()=>{
    f.school=true;remember(s,'our first lines of code');event(s,'Sophia','There’s our loop. Every time it printed my name, I thought you were trying to tell me something.','smile')
  }),'30m')
  if(f.chatDay!==d)add('Ask how she’s feeling',()=>scene(s,'Sophia','What if one day I call you by the wrong name?',[
    ['I’ll introduce myself again.',()=>comfort(4,'Then I’ll try to look pleased to meet you.')],
    ['That won’t happen.',()=>comfort(-1,'Don’t promise things you can’t know.')],
    ...(f.hatimSecret?[['I’ll meet you by the first train.',()=>comfort(6,'Hatim told you where I waited, didn’t he?')]]:[])
  ],'hurt'),'15m')
  function comfort(n,t){
    spend(15,()=>{f.chatDay=d;bond(s,'Sophia',n);log(s,'Talked about forgetting · '+n);event(s,'Sophia',t,n<0?'doubtful':n===6?'shy':'teasing')})
  }
  if(!s.plan&&!s.cure&&f.promised!==d&&s.slots<slots(s)&&time(s)<=1140)add('Promise to meet today',()=>{s.plan='Sophia';s.planned=s.minutes;f.promised=d;log(s,'Made a plan with Sophia');done()},'In an hour or more, before 22:00 · +3 bond')
  if(!p.knows&&!s.cure&&f.lied!==d)add('“I’m just working late.”',()=>spend(10,()=>{f.lied=d;G.lie(s,'Sophia');log(s,'Lied to Sophia');if(!p.knows)event(s,'Sophia','Then why did you close the door when you heard me on the stairs?',p.suspicion>=50?'angry':'doubtful')}),'Lie · +10 suspicion · Covers tonight')
  gifts(s,'Sophia',box,spend)
  add('Talk in your own words',()=>chat('Sophia'))
  if(['school','childhood','home','plaza','roof','sophia','station'].includes(id)&&s.confession!=='together'&&!s.cure&&!f.niamaLove){
    add('Confess your feelings',f.confessDay===d?null:()=>{if(enough(30))chat('Sophia',true)},f.confessDay===d?'Give her until tomorrow':'30m · '+(f.letter?'With your letter':roomName()))
  }
  sub('Two hours together')
  const options=list('sleeves')
  const covers=['Walk','Study','Cook','Music','Arcade','Market']
  const blocked=s.slots>=slots(s)?'No slots left':time(s)>1200?'Too late today':null
  const activity=(type,where,label,fn,reason='')=>{
    const issue=blocked||reason
    const sleeve=button(options,label,issue?null:()=>{if(enough(120))fn()},issue||where,'sleeve')
    sleeve.style.setProperty('--cover',covers.indexOf(type)*20+'%')
  }
  function finish(what,text,mood=what==='Music'?'quiet':'warm'){
    if(what==='Cook'&&!G.helps(s,'Hatim')){if(f.meals)f.meals--;else s.cash-=10}
    if(s.at!=='home'&&s.at!=='sophia'&&what==='Walk')remember(s,'a walk by '+pName())
    event(s,'Sophia',text,mood,pictureFor(s,what));G.date(s,what,text);done()
  }
  function pName(){return site(s.at)?.name||'the station'}
  const choices=(what,question,items)=>scene(s,'Sophia',question,items.map(([label,text,mood])=>[label,()=>finish(what,text,mood)]))
  activity('Walk',pName(),'Take a walk',()=>choices('Walk','Which way home?',[
    ['Follow the old school route.','I used to slow down at every crossing so you’d catch up.','shy'],
    ['Take the alley with the cats.','That one’s been here longer than the two of us put together.','teasing']]))
  activity('Study','Pick a topic','Study together',()=>{
    modal('Choose a subject',sophia)
    para('What you study shapes this week’s chip questions.')
    const box=list()
    for(const topic of G.topics)button(box,topic,()=>{
      const cards=bank.filter(q=>q.level==='easy'&&q.topic===topic)
      const q=cards[(s.dates.length*7+d)%cards.length]
      modal(topic,sophia);para(q.question)
      const a=list()
      q.options.forEach((label,i)=>button(a,label,()=>{
        const topics=s.study[week(s)]??=[]
        if(!topics.includes(topic))topics.push(topic)
        finish('Study',(i===q.correct?'You got it. ':'Let’s look at that again. ')+q.explanation,i===q.correct?'proud':'quiet')
      }))
    })
  })
  if(id==='sophia'){
    activity('Cook',G.helps(s,'Hatim')?'Hatim’s groceries':f.meals?'Free meal':'¥10','Cook supper',()=>{
      choices('Cook','What do you want in the rice balls?',[
        ['Salted plum.','I was hoping you’d say that. I still make them too big.'],
        ['Whatever we can find.','Half a cucumber and a whole tin of tuna. Don’t tell the cat.','teasing']])
    },!f.meals&&!G.helps(s,'Hatim')&&s.cash<10?'Need ¥10':'')
    activity('Music','Record shop','Play a record',()=>choices('Music','Side A or side B?',[
      ['A. Our favorite song.','That little skip is where your sleeve caught the needle. I’d miss it if we ever got a clean copy.'],
      ['B. Something new.','We’ll need a song for the next place too.','hopeful']]))
  }
  if(id==='station'&&s.floor===2)activity('Arcade','Player two','Beat Jawad’s high score',()=>{
    modal('');mini('arcade',panel,won=>{
      if(won)f.highscore=true
      finish('Arcade',won?'Look! We’re on top again. Go tell Jawad before somebody takes our place.':'One more game next time. I’ve almost got the pink ones down.',won?'proud':'hopeful')
    })
  })
  if(id==='plaza')activity('Market','Night market','Share a market snack',()=>choices('Market','We can split one last thing before the stalls close.',[
    ['A bag of roasted chestnuts.','Put them in your pockets. I used to buy them just to keep my hands warm.'],
    ['Two sticks of dango.','You always save the last one for me. I notice.','shy']]),time(s)<1080?'Opens 18:00':'')
  para('Find cooking and music at the record shop, the arcade above the platform, and the market after 18:00.')
}
function chat(who,confession=false){
  modal(confession?'Tell her how you feel':who==='kid'?'Little '+s.name:who,who==='Sophia'?sophia:()=>talk(who))
  speakerHeader(s,who,'quiet')
  if(confession&&s.flags.letter)para('You give her your letter. “'+s.flags.letter+'”')
  const input=field(confession?'Your confession':'What do you say?','textarea',500)
  const err=el('div','error','',panel)
  const submit=button(list(),confession?'Tell Sophia':'Speak',async()=>{
    const text=input.value.trim()
    if(!text){err.textContent='Write a few words first.';return}
    submit.disabled=true;submit.textContent='Listening…'
    const copy=structuredClone(s)
    const result=confession?G.confess(copy,text):null
    try{
      const reply=await dialogue(who,confession?'confession':'chat',text,result)
      if(!submit.isConnected)return
      if(confession){
        G.confess(s,text);s.flags.confessDay=day(s)
        const here={roof:'Up here the city looks small enough to keep.',station:'We’ve missed another train.',school:'I kept the notes you passed me.',home:'I know the shape of this window by heart.',childhood:'I don’t think I could have come back here alone.',plaza:'You have sugar on your sleeve.',sophia:'The cat knew before I did.'}[s.at]
        const answer={together:'I’ve been saving you a place beside me. Take my hand on the way home.',unsure:'Can I carry those words for a little while before I give you mine?','not ready':'I need the friend who sat with me in the dark. That’s all I can hold right now.'}[result]
        event(s,who,reply||here+' '+(bad(s)?'If I lose this moment, tell me again. ':'')+answer,
          {together:'shy',unsure:'worried','not ready':'hurt'}[result])
        advance(s,30)
      }else{
        const p=s.people[who]
        p.lines=(p.lines||0)+1
        log(s,'To '+who+' · '+text)
        const line=reply?{text:reply,mood:replyMood(s,who,reply)}:localChat(s,who,text)
        event(s,who,line.text,line.mood)
      }
      done()
    }catch(e){err.textContent=e.message;submit.disabled=false;submit.textContent='Try again'}
  },'','primary')
  input.focus()
}
function reckoning(){
  if('honest' in s.flags)return second(s.flags.honest)
  scene(s,'Sophia','You heard me refuse. Why did you do it?',[
    ['I was afraid of being left alone.',()=>second(true)],
    ['It was the only way to keep you.',()=>second(false)]
  ],'firm')
  function second(honest){
    s.flags.honest=honest
    save()
    const end=stay=>{
      s.cure=stay?'darkStay':'darkLeave';s.phase='play'
      log(s,'After the shooting · '+G.results[s.cure])
      event(s,'Sophia',stay?'We’ll start with two rooms. I get the keys to both. And tomorrow we go looking for Ayman.':'I need to leave alone. Please don’t follow me to the platform.',stay?'quiet':'hurt')
      done()
    }
    scene(s,'Sophia','If I walk out of here, will you let me go?',[
      ['You decide where you go. I’m sorry.',()=>end(honest)],
      ['After all this, you have to stay.',()=>end(false)]
    ],'hurt')
  }
}
function finalChoice(){
  modal('The last train',s.phase==='play'?done:null)
  para('The station clock is the last one in Kirisame that still works. The next choice closes the month.')
  const box=list()
  if(!s.flags.trio&&s.cure!=='darkStay')button(box,s.cure==='darkLeave'?'Watch her train leave':'Board the train',()=>end('train'))
  if(!['lost','darkLeave'].includes(s.cure))button(box,'Stay in the new home',()=>end('home'))
}
async function end(place){
  s.ending=G.outcome(s,place);s.phase='ended';s.endingPlace=place
  const loss=s.cure==='lost',dark=s.cure.startsWith('dark')
  const fallback=endingFor(s,place).text
  s.epilogue=fallback
  if(dark)s.postscript='After the credits · A hospital calls from Osaka. Ayman is alive. He wants you to bring his gloves.'
  save()
  modal('');para('The platform lights go out one by one.')
  try{
    const reply=await dialogue('narrator','ending','',s.ending+' · '+place)
    if(reply)s.epilogue=loss?reply+' '+fallback:reply
  }catch{}
  save();creditsScene()
}
function creditsScene(){
  const speech=finale(s,s.ending,endingFor(s,s.endingPlace))
  para(s.epilogue,speech)
  if(s.cure==='chip')para('She remembers '+(s.saved.join(', ')||'only the sound of her own voice')+'. Everything else is a question.',speech)
  if(s.cure==='kiss')para('In the desk drawer, a second diagram. At its center, your own name.',speech)
  line('Days together',String(new Set(s.dates.map(a=>a.day)).size),speech)
  line('Flawless sessions',String(s.perfect),speech)
  button(list('actions',speech),'End credits',()=>{
    modal('Context.exe')
    para('A game by Ahmed Khalil Daoudi')
    para('Music · Dofus 2.0 menu theme')
    if(s.postscript)para(s.postscript)
    button(list(),'Return to title',main)
  },'','primary')
}
world.addEventListener('pointermove',e=>{
  if(s&&shade.hidden&&e.pointerType==='mouse')hoverAt(s,e)
})
world.addEventListener('pointerdown',e=>{
  if(!s||!shade.hidden)return
  const target=tap(s,e)
  if(target)interact(target)
})
window.addEventListener('keydown',e=>{
  if(!s||!shade.hidden){
    if(!e.repeat)menuKey(e)
    return
  }
  const k=e.key.toLowerCase()
  if(['arrowleft','arrowright','arrowup','arrowdown','w','a','s','d'].includes(k)){
    e.preventDefault();keys.add(k)
  }else if(!e.repeat){
    const fn={e:interact,' ':interact,m:map,j:()=>journal(),t:rest,escape:settings}[k]
    if(fn){e.preventDefault();keys.clear();fn()}
  }
})
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()))
window.addEventListener('blur',()=>{keys.clear();save()})
window.addEventListener('pagehide',save)
document.addEventListener('visibilitychange',()=>{lastFrame=0;save()})
function frame(ms){
  const t=ms/1000,dt=lastFrame?Math.min(.2,t-lastFrame):0
  lastFrame=t
  weather(t,!s||!s.inside||s.at==='roof')
  tape(t,s&&!s.cure&&day(s)>=15,s)
  if(appearance&&$('#person')){
    const ctx=$('#person').getContext('2d')
    ctx.clearRect(0,0,155,170)
    drawActor(ctx,'player',appearance,78,160,0,t,true,150)
  }
  if(s){
    let moving=false
    if(shade.hidden&&!document.hidden){
      moving=move(s,dt)
      const before=day(s)
      advance(s,dt*.8)
      if(before!==day(s)||s.events.length||s.phase!=='play')done()
      else if(typeof moving==='object')interact(moving)
      else showHud()
      if(t-lastSave>4){lastSave=t;save()}
    }
    draw(s,t,moving)
  }
  requestAnimationFrame(frame)
}
main()
requestAnimationFrame(frame)

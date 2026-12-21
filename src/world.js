import {places,buildings,plaza,flowers,walkable,drawCity,drawRoom,grade,width,height,gone} from './city.js'
import {day,time,awake} from './engine.js'
import {drawActor} from './actors.js'
import {route} from './path.js'
import {streetPeople,indoors} from './routines.js'
import {$,shade} from './interface.js'
import {prefs} from './sound.js'
export const sites=[...buildings,plaza,flowers]
export const site=id=>sites.find(p=>p.id===id)||places.find(p=>p.id===id)
export const near=s=>sites.find(p=>Math.hypot(p.x-s.x,p.y-s.y)<41)
export const open=(id,d)=>id==='station'||!gone(id,d)
const canvas=$('#world'),ctx=canvas.getContext('2d')
const rain=$('#rain'),rc=rain.getContext('2d')
const market=new Image();market.src='/art/lanterns.png'
export const keys=new Set()
let cameraX=0,cameraY=0,trail=[],targetDoor=false,hover=null
export function stopWalking(){
  trail=[];targetDoor=false;keys.clear();hover=null
}
function point(e){
  const rect=canvas.getBoundingClientRect()
  const scale=Math.min(rect.width/canvas.width,rect.height/canvas.height)
  const zoom=canvas.classList.contains('block')?1:3
  const x=((e.clientX-rect.left-rect.width/2)/scale+canvas.width/2)/zoom+cameraX
  const y=((e.clientY-rect.top-rect.height/2)/scale+canvas.height/2)/zoom+cameraY
  return {x,y}
}
function hit(s,x,y){
  const scale=s.inside?.54:1
  const npc=people(s).sort((a,b)=>b[2]-a[2]).find(([name,u,v])=>Math.abs(x-u)<32*scale&&y>v-(name==='cat'?46:83)*scale&&y<v+5)
  if(npc)return {id:npc[0],name:npc[0]==='kid'?'Little '+s.name:npc[0],x:npc[1],y:npc[2],npc:true}
  if(s.inside)return
  const door=sites.find(p=>Math.hypot(p.x-x,p.y-14-y)<44)
  if(door)return door
  for(const p of sites){
    if(!p.site)continue
    let inside=false
    for(let i=0,j=p.site.length-1;i<p.site.length;j=i++){
      const [a,b]=p.site[i],[u,v]=p.site[j]
      if((b>y)!==(v>y)&&x<(u-a)*(y-b)/(v-b)+a)inside=!inside
    }
    if(inside)return p
  }
  if(y>577&&y<747&&x>645&&x<843)return plaza
  if(y>596&&y<749&&x>=847&&x<988)return flowers
}
export function hoverAt(s,e){
  const {x,y}=point(e)
  hover={x,y}
  const target=hit(s,x,y)
  canvas.style.cursor=target?'pointer':'default'
}
export function tap(s,e){
  stopWalking()
  const {x,y}=point(e)
  const target=hit(s,x,y)
  if(!s.inside){
    const tx=target?.x??x,ty=target?.y??y
    trail=route(s.x,s.y,tx,ty)
    targetDoor=target||false
  }else if(target?.npc){
    return target
  }else if(s.at==='plaza'){
    const start=s.y<106?'upper':s.y>225||s.x<305?'lower':'stairs'
    const end=y<115?'upper':y>231||x<300?'lower':'stairs'
    const top={x:450,y:81},bottom={x:328,y:245}
    if(start!==end){
      if(start==='upper')trail.push(top)
      if(start==='lower')trail.push(bottom)
      if(end==='upper')trail.push(top)
      if(end==='lower')trail.push(bottom)
    }
    if(end==='upper')trail.push({x:bound(x,16,460),y:87-.012*x})
    else if(end==='stairs')trail.push({x:510-y*.75,y})
    else trail.push({x:bound(x,18,460),y:bound(y,x>312?252:239-.15*x,262)})
  }else trail=[{x:bound(x,88,392),y:bound(y,145,232)}]
}
function follow(s,dt){
  if(targetDoor?.npc){
    const person=people(s).find(([name])=>name===targetDoor.id)
    // A meeting can end while crossing town, for example at Sophia's bedtime.
    if(!person){stopWalking();return false}
    const [,u,v]=person
    if(Math.hypot(u-targetDoor.x,v-targetDoor.y)>32){
      targetDoor.x=u;targetDoor.y=v
      trail=route(s.x,s.y,u,v)
      if(!trail.length){stopWalking();return false}
    }
    if(Math.hypot(u-s.x,v-s.y)<57){
      const arrived=targetDoor
      stopWalking()
      return arrived
    }
  }
  const {x,y}=trail[0]
  const dx=x-s.x,dy=y-s.y,d=Math.hypot(dx,dy)
  const step=dt*(s.inside?85:165)
  s.dir=Math.abs(dx)>Math.abs(dy)?dx<0?1:2:dy<0?3:0
  if(step>=d){s.x=x;s.y=y;trail.shift()}
  else{s.x+=dx*step/d;s.y+=dy*step/d}
  if(!s.inside)s.at=near(s)?.id||'street'
  if(targetDoor&&!trail.length){
    const arrived=targetDoor
    stopWalking()
    return arrived
  }
  return true
}
const bound=(n,min,max)=>Math.min(Math.max(min,n),max)
export function enter(s,id,floor=0){
  s.at=id;s.floor=floor;s.inside=true;s.x=240;s.y=205;s.dir=0
  if(id==='plaza'){s.x=207;s.y=235}
  if(!s.visits.includes(id))s.visits.push(id)
}
export function leave(s){
  const p=site(s.at)||site('home')
  s.x=p.x;s.y=p.y;s.inside=false;s.dir=0;s.floor=0
}
export function people(s){
  const d=day(s),out=[]
  const absent=s.cure?.startsWith('dark')
  if(!s.inside)return streetPeople(s)
  const npc=({kid:'kid',books:'Laila',gym:'Ayman',niama:'Niama',home:d>8?'kid':null,station:[null,'Hatim','Jawad'][s.floor]})[s.at]
  if(npc&&!(absent&&npc==='Ayman')&&!(s.at==='home'&&s.floor!==0))out.push([npc,198,172])
  if(s.at==='gym'&&time(s)>=1080)out.push(['Niama',335,168])
  if(s.at==='plaza'){
    if(d>12&&(time(s)>=1080||s.flags.niamaJob==='quit'))out.push(['Niama',151,237])
    if(d>14&&time(s)>=1080&&!s.cure?.startsWith('dark'))out.push(['Ayman',265,218])
    if(d>24)out.push(['Hatim',161,85])
  }
  if(awake(s)&&(s.at==='sophia'||s.flags.together)&&!(s.at==='home'&&s.floor===2)&&s.floor!==3)
    out.push(['Sophia',s.at==='plaza'?193:278,s.at==='plaza'?221:178])
  if(s.at==='sophia')out.push(['cat',340,215])
  return out.map(person=>indoors(s,person))
}
export function marketFloor(x,y){
  // The two concourses slope slightly. Stair centerline joins (452,81) to (332,239).
  return (x>9&&x<464&&Math.abs(y-(87-.012*x))<8)||
    (y>=73&&y<=251&&Math.abs(x-(510-.75*y))<19)||
    (x>10&&x<470&&y<265&&(y>234-.15*x&&x<320||y>246))
}
export function move(s,dt){
  let dx=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'))
  let dy=Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'))
  if(!dx&&!dy)return trail.length?follow(s,dt):false
  trail=[];targetDoor=false
  s.dir=dx?(dx>0?2:1):dy>0?0:3
  const bazaar=s.inside&&s.at==='plaza'
  if(bazaar&&dy&&!dx&&s.x>307&&Math.abs(s.x-(510-.75*s.y))<22&&
    ((dy<0&&s.y>81)||(dy>0&&s.y<240)))dx=-dy*.75
  const distance=dt*(s.inside?78:162)/Math.hypot(dx,dy)
  const steps=Math.ceil(distance)
  const ok=s.inside?(bazaar?marketFloor:(x,y)=>x>86&&x<394&&y>143&&y<235):walkable
  for(let i=0;i<steps;i++){
    const x=s.x+dx*distance/steps,y=s.y+dy*distance/steps
    if(ok(x,s.y))s.x=x
    if(ok(s.x,y))s.y=y
  }
  if(!s.inside)s.at=near(s)?.id||'street'
  return true
}
function label(text,x,y){
  ctx.font='600 17px "Avenir Next","Segoe UI",sans-serif'
  const w=ctx.measureText(text).width
  x=bound(x,cameraX+w/2+16,cameraX+canvas.width-w/2-16)
  ctx.fillStyle='#110b19ee';ctx.fillRect(x-w/2-12,y-18,w+24,33)
  ctx.fillStyle='#ffebcd';ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.fillText(text,x,y)
}
export function draw(s,t,moving){
  const ratio=innerWidth/innerHeight
  const scale=s.inside?3:1
  // Tall windows crop the block and follow the player instead of shrinking it.
  const w=s.inside?Math.round(bound(ratio*460,200,480))*scale:Math.round(bound(ratio*height,600,width))
  const h=s.inside?270*scale:height
  if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h}
  canvas.style.objectFit=!shade.hidden&&$('#panel.scene')?'cover':'contain'
  canvas.classList.toggle('block',!s.inside)
  ctx.save()
  cameraX=Math.round(bound(s.x-w/(2*scale),0,(s.inside?480:width)-w/scale))
  cameraY=0
  ctx.scale(scale,scale)
  ctx.translate(-cameraX,0)
  const opening=s.phase==='opening'
  const atWindow=opening&&!s.morning&&(!s.beat||['window','latch'].includes(s.beat))
  const together=opening&&!atWindow&&!['idea','rest','dawn'].includes(s.beat?.split('.')[0])
  // Keep both sets of feet on the floor above the dialogue panel. This shot
  // is purely presentational, so it doesn't move the saved player position.
  if(together){
    ctx.translate(240,270)
    ctx.scale(1.72,1.72)
    ctx.translate(-240,-270)
  }
  if(!s.inside){
    drawCity(ctx,day(s),time(s),t)
    const goal=trail.at(-1)
    if(goal){
      ctx.strokeStyle='#ffe3b1';ctx.lineWidth=2
      ctx.beginPath();ctx.ellipse(goal.x,goal.y,17,7,0,0,Math.PI*2);ctx.stroke()
    }
  }else if(s.at==='plaza'){
    ctx.fillStyle='#151526';ctx.fillRect(0,0,480,270)
    if(market.naturalWidth){
      ctx.drawImage(market,0,0,480,270)
      grade(ctx,480,270,time(s),day(s),.8)
    }
  }else{
    const bridge=s.phase==='opening'&&!s.morning&&!s.beat?.startsWith('rest')&&s.dates.some(a=>a.what==='Walk')
    drawRoom(ctx,bridge?'river':s.at,bridge?0:s.floor,s.phase==='opening'&&!s.morning?1350:time(s),t,day(s))
  }
  // Portraits stand in for the small figures during a conversation.
  const talking=!shade.hidden&&!!$('.cast')
  const actors=talking?[]:people(s)
  if(atWindow&&!talking){
      ctx.save()
      ctx.beginPath();ctx.rect(197,25,97,77);ctx.clip()
      drawActor(ctx,'Sophia',s.look,238,119,0,t,false,53)
      ctx.fillStyle='#6379a421';ctx.fillRect(197,25,97,77)
      ctx.restore()
  }
  if(talking){
    // Leave the room empty behind the portraits.
  }else if(together){
    actors.push([s.morning?'Niama':'Sophia',216,180,2],['player',264,182,1])
  }else actors.push(['player',s.x,s.y,s.dir])
  for(const [who,x,y,dir=0,walking=false] of actors.sort((a,b)=>a[2]-b[2])){
    const look={...s.look,changed:s.flags.changed===day(s)}
    if(who==='cat'){
      const close=Math.hypot(s.x-x,s.y-y)<(s.inside?38:66)
      look.catPose=time(s)>=1320||time(s)<480?'sleep':close?'look':'sit'
    }
    const player=who==='player'
    if(!s.inside&&player){
      ctx.beginPath();ctx.ellipse(x,y-1,25,9,0,0,Math.PI*2)
      ctx.fillStyle='#ffcf753d';ctx.fill()
      ctx.strokeStyle='#ffda96';ctx.lineWidth=2;ctx.stroke()
    }
    drawActor(ctx,who,look,Math.round(x),Math.round(y),dir,t,player?!!moving:walking,s.inside?43:80)
  }
  if(!s.inside&&hover){
    const target=hit(s,hover.x,hover.y)
    canvas.style.cursor=target?'pointer':'default'
    if(target)label(target.name,target.x,target.y-(target.npc?110:55))
  }
  ctx.restore()
}
export function weather(t,enabled){
  const w=Math.floor(innerWidth/2),h=Math.floor(innerHeight/2)
  if(rain.width!==w||rain.height!==h){rain.width=w;rain.height=h}
  rc.clearRect(0,0,w,h)
  if(!enabled||!prefs.rain)return
  rc.fillStyle='rgba(191,200,228,.22)'
  for(let i=0;i<w*h/1600;i++){
    const y=(i*71+t*(210+i%4*36))%(h+8)
    const x=(i*157-y*.11+w)%w
    rc.fillRect(Math.floor(x),Math.floor(y),1,2+i%5)
  }
}

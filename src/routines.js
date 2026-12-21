import {awake,day,time} from './engine.js'
import {route} from './path.js'

// Feet coordinates. Each walk starts and ends at the person's usual spot.
// The two destinations let them alternate errands and change habits at dusk.
const walks=new Map()
function walk(name,start,morning,evening,period,wait,speed,rest){
  const paths=[morning,evening].map(end=>{
    let [x,y]=start,length=0
    const segments=[]
    for(const point of route(x,y,...end)){
      const dx=point.x-x,dy=point.y-y,d=Math.hypot(dx,dy)
      segments.push({x,y,dx,dy,d,length})
      length+=d
      x=point.x;y=point.y
    }
    return {segments,length}
  })
  walks.set(name,{paths,period,wait,speed,rest})
}
walk('Jawad',[229,844],[116,718],[64,601],15,1,67,2)
walk('Hatim',[365,803],[435,743],[306,840],12,3,31,1)
walk('Laila',[568,678],[516,689],[611,648],12,2,23,4.5)
walk('kid',[667,582],[753,547],[648,610],12,.3,74,6)
walk('moved',[1107,946],[861,989],[724,960],20,2,81,5)
walk('Niama',[873,554],[807,559],[811,543],10,1.5,35,0.5)
walk('running',[659,790],[736,800],[731,841],12,1.5,72,3)
walk('Ayman',[999,571],[993,655],[931,622],12,.4,67,4)
walk('training',[499,751],[556,777],[604,797],12,.4,76,1)
walk('Hassan',[952,746],[998,710],[904,757],12,3.9,24,0.6)
walk('Sophia',[1138,633],[1066,646],[1087,600],15,4.5,27,2)
walk('farewell',[845,799],[801,824],[772,896],20,4.5,33,1)
walk('noodles',[561,679],[603,705],[618,738],15,2,49,6)

// All timing uses fractional game minutes. Pausing, saving and reloading
// preserve a walk without storing a second clock or a per-character trail.
function position(s,name,key=name){
  const {period,wait,speed,rest,paths}=walks.get(key)
  const cycle=Math.floor(s.minutes/period)
  const alternate=cycle%3===2
  const path=paths[alternate!==(time(s)>=1080)?1:0]
  const elapsed=s.minutes%period
  const depart=elapsed-wait,untilHome=period-elapsed-rest
  const returning=untilHome<depart
  const distance=Math.min(depart,untilHome)*speed/.8
  const at=Math.max(0,Math.min(path.length,distance))
  const step=path.segments.find(p=>p.length+p.d>=at)
  const f=(at-step.length)/step.d
  const moving=distance>0&&distance<path.length
  const dx=returning?-step.dx:step.dx,dy=returning?-step.dy:step.dy
  const direction=!moving?0:Math.abs(dx)>Math.abs(dy)?dx<0?1:2:dy<0?3:0
  return [name,step.x+step.dx*f,step.y+step.dy*f,direction,moving]
}

export function streetPeople(s){
  const d=day(s),evening=time(s)>=1080,out=[]
  if(d<=24)out.push(position(s,'Jawad'),position(s,'Hatim'))
  else out.push(position(s,'Hatim','noodles'))
  if(d<=19)out.push(position(s,'Laila'))
  if(awake(s))out.push(position(s,'Sophia',d<=26?'Sophia':'farewell'))
  if(d<=26)out.push(['cat',1191,638])
  out.push(position(s,'kid',d<=8?'kid':'moved'))
  if(d<=12)out.push(position(s,'Niama'))
  else if(evening||s.flags.niamaJob==='quit')out.push(position(s,'Niama','running'))
  if(!s.cure?.startsWith('dark')&&(d<=14||evening))out.push(position(s,'Ayman',d<=14?'Ayman':'training'))
  if(d%2===0)out.push(position(s,'Hassan'))
  return out
}

export function indoors(s,[name,x,y]){
  if(name==='cat'||s.phase!=='play')return [name,x,y]
  // Stay on the same side of the furniture, away from the central entrance.
  const market=s.at==='plaza'
  const sign=x<220&&name!=='Sophia'?-1:1
  const stride=market?30:s.at==='gym'&&name==='Sophia'?14:45
  const phase=(s.minutes+name.charCodeAt(0)*5+name.length)%12
  const step=Math.min(phase,12-phase)-1
  const amount=Math.min(1,Math.max(0,step/2))
  const moving=step>0&&step<2
  const left=phase<6?sign<0:sign>0
  return [name,x+stride*amount*sign,y+(market?0:amount*13),moving?left?1:2:0,moving]
}

import {day} from './engine.js'
import {el,list,para} from './interface.js'

// The month at a glance: days spent, what comes down, and Sophia's deadline.
export function calendar(s,places){
  const today=Math.min(28,day(s)),box=list('calendar')
  const falls=new Map(places.map(p=>[p.day,p.name]))
  box.setAttribute('role','img')
  box.setAttribute('aria-label','Day '+today+' of 28.'+(s.cure?'':' Sophia’s deadline is day '+s.deadline+'.'))
  for(let d=1;d<=28;d++){
    const marks=[d<today&&'past',d===today&&'today',falls.has(d)&&'falls',!s.cure&&d===s.deadline&&'deadline']
    const cell=el('span',marks.filter(Boolean).join(' '),String(d),box)
    if(falls.has(d))cell.title='Last day · '+falls.get(d)
  }
  para((s.cure?'':'Red ring: Sophia’s deadline. ')+'Folded corner: the last day for a building.').className='key'
}

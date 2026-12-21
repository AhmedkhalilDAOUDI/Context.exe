import {frameFor,sceneMood,listenerMood} from './expressions.js'
export const $=sel=>document.querySelector(sel)
export function el(tag,cls='',text='',parent=null){
  const item=document.createElement(tag)
  if(cls)item.className=cls
  if(text)item.textContent=text
  if(parent)parent.append(item)
  return item
}
export const panel=$('#panel'),shade=$('#shade')
let back=null
export function modal(title,close=null,cls=''){
  shade.hidden=false;panel.className=cls;panel.replaceChildren()
  back=close
  if(title){
    const h=el('header','','',panel)
    el('h2','',title,h)
    if(close){
      const x=el('button','','×',h)
      x.setAttribute('aria-label','Close')
      x.onclick=close
    }
  }
  panel.scrollTop=0
}
export function dismiss(){shade.hidden=true;panel.replaceChildren();back=null}
export function escape(){back?.()}
export const para=(text,parent=panel)=>el('p','',text,parent)
export const sub=text=>el('h3','',text,panel)
export const list=(cls='actions',parent=panel)=>el('div',cls,'',parent)
export function button(parent,label,fn,note='',cls=''){
  const b=el('button','action '+cls,label,parent)
  b.type='button'
  if(note)el('small','',note,b)
  b.disabled=!fn
  b.onclick=fn
  return b
}
export function line(a,b,parent=panel){
  const row=list('row',parent)
  el('span','',a,row);el('span','',b,row)
}
// One icon set for the whole interface, drawn on a 20 unit grid.
const icons={
  map:'M2 5l5-2 6 2 5-2v12l-5 2-6-2-5 2zM7 3v12M13 5v12',
  journal:'M5 2h11v16H5zM3 6h4M3 10h4M3 14h4M10 6h3',
  time:'M10 2a8 8 0 1 0 .01 0M10 6v4l3 2',
  menu:'M3 5h14M3 10h14M3 15h14',
  heart:'M10 17L3 10a4 4 0 0 1 7-5 4 4 0 0 1 7 5z',
  chip:'M5 5h10v10H5zM8 2v3M12 2v3M8 15v3M12 15v3M2 8h3M2 12h3M15 8h3M15 12h3'
}
export function icon(name,parent){
  const holder=el('span','icon-'+name,'',parent)
  holder.setAttribute('aria-hidden','true')
  holder.innerHTML='<svg viewBox="0 0 20 20"><path d="'+icons[name]+'"/></svg>'
  return holder
}
export function meter(parent,value,max,cls=''){
  const bar=el('i','meter '+cls,'',parent)
  bar.setAttribute('aria-hidden','true')
  bar.style.setProperty('--value',100*value/max+'%')
  return bar
}
export function field(label,tag,limit,value=''){
  const l=el('label','',label,panel)
  const f=el(tag,'','',panel)
  l.htmlFor=f.id='field'+panel.childElementCount
  f.maxLength=limit;f.value=value
  return f
}
let timer
export function toast(text){
  const n=$('#toast')
  n.textContent=text;n.hidden=false
  clearTimeout(timer);timer=setTimeout(()=>n.hidden=true,3000)
}
// The original portraits store all five complexions. The additional poses
// use one base palette, like the walking sprites, so only the skin ramp moves.
const actingSheets=new Map()
async function complexion(face,{col,row,tone},sheet,cut){
  if(!actingSheets.has(sheet)){
    const art=new Image()
    art.src=sheet
    actingSheets.set(sheet,art.decode().then(()=>art))
  }
  const image=await actingSheets.get(sheet)
  if(!face.isConnected)return
  // The full paintings have a seam between cells; the pixel sheets do not.
  const w=image.width/4,h=image.height/4,seam=cut?0:2
  const canvas=el('canvas','complexion')
  canvas.width=Math.floor(w)-2*seam;canvas.height=Math.floor(h)-2*seam
  const ctx=canvas.getContext('2d')
  ctx.drawImage(image,-Math.round(col*w)-seam,-Math.round(row*h)-seam)
  const pixels=ctx.getImageData(0,0,canvas.width,canvas.height)
  const colors=pixels.data
  const [red,green,blue]=[[1.24,1.45,1.63],[1.11,1.18,1.24],[1,1,1],[.79,.74,.76],[.56,.52,.57]][tone]
  for(let i=0;i<colors.length;i+=4){
    const r=colors[i],g=colors[i+1],b=colors[i+2]
    if(r<=g||g<=b||b<14)continue
    const mix=Math.max(0,Math.min(1,(r-56)/56,(r-g)/22,(g-b)/18))
    colors[i]*=1+(red-1)*mix
    colors[i+1]*=1+(green-1)*mix
    colors[i+2]*=1+(blue-1)*mix
  }
  ctx.putImageData(pixels,0,0)
  face.append(canvas)
}
function paintFace(face,frame,name,cut=false){
  const {mood,col,row,rows,cols=4}=frame
  const sheet=cut?'/art/cut/'+frame.sheet+'.webp':'/art/'+frame.sheet+'.png'
  face.setAttribute('role','img')
  face.setAttribute('aria-label',name+' · '+mood)
  face.dataset.mood=mood
  face.style.backgroundImage='url('+sheet+')'
  face.style.backgroundSize=cols*100+'% '+rows*100+'%'
  face.style.backgroundPosition=(col*100/(cols-1))+'% '+(row*100/(rows-1))+'%'
  if(frame.tone!==undefined&&frame.tone!==2)complexion(face,frame,sheet,cut)
  return face
}
export function playerFace(face,look,child=false,mood='quiet'){
  return paintFace(face,frameFor({look},child?'kid':'You',mood),child?'Little':'You')
}
const nameOf=(s,who)=>who==='kid'?'Little '+s.name:who==='You'?s.name:who==='cat'?'Sophia’s cat':who
export function portrait(parent,s,who,mood='neutral',cls='portrait',cut=false){
  const frame=frameFor(s,who,mood)
  if(!frame)return null
  return paintFace(el('div',cls,'',parent),frame,nameOf(s,who),cut)
}
export function speakerHeader(s,who,mood='neutral'){
  const header=panel.querySelector('header')
  const face=portrait(header,s,who,mood,'headshot')
  face.setAttribute('aria-hidden','true')
  header.prepend(face)
}
// Endings share the dialogue layout, with their own backdrop and cast.
export function finale(s,title,{view,light,place,cast}){
  modal('',null,'scene finale')
  el('div','view '+view+' '+light,'',panel)
  const group=list('cast '+light+(cast.length>2?' crowd':''),panel)
  for(const [who,mood,cls] of cast)portrait(group,s,who,mood,'figure '+cls,true)
  const box=list('dialogue',panel)
  el('h2','nameplate',title,box)
  const speech=el('div','speech','',box)
  el('div','eyebrow',place,speech)
  return speech
}
export function scene(s,who,text,options,mood=sceneMood(s,who),picture){
  modal('',null,'scene')
  // Two figures stand behind the text box: the other person on the left, the
  // player on the right. Whoever is listening falls into shadow.
  const alone=who==='You'
  if(picture){
    const view=el('div','picture','',panel)
    view.style.backgroundImage='url(/art/scene-'+picture+'.webp)'
    view.setAttribute('role','img')
    view.setAttribute('aria-label',picture==='walk'?'Sophia looks back from under a red umbrella as a train passes.':'Sophia listens to a record with the cat asleep on her lap.')
  }else if(who){
    const cast=list('cast',panel)
    if(!alone)portrait(cast,s,who,mood,'figure '+(who==='cat'||who==='kid'?who:''),true)
    const you=portrait(cast,s,'You',alone?mood:listenerMood(mood),'figure you'+(alone?'':' listening'),true)
    if(!alone)you.setAttribute('aria-hidden','true')
  }
  const box=list('dialogue'+(alone?' mine':''),panel)
  el('h2','nameplate',nameOf(s,who)||'Kirisame',box)
  const speech=el('div','speech','',box)
  const passage=para('',speech)
  passage.setAttribute('aria-label',text)
  const spoken=el('span','','',passage)
  const rest=el('span','unread',text,passage)
  rest.setAttribute('aria-hidden','true')
  const reveal=el('button','reveal','Show full line  ›',speech)
  const choices=list('actions',speech)
  for(const [label,fn,note] of options)button(choices,label,fn,note)
  const speed=localStorage.getItem('context-pace')||'Gentle'
  let index=0,timer
  const finish=()=>{
    clearTimeout(timer)
    spoken.textContent=text
    rest.remove()
    reveal.remove()
    choices.hidden=false
    passage.onclick=null
  }
  if(speed==='Instant'||matchMedia('(prefers-reduced-motion: reduce)').matches)return finish()
  choices.hidden=true
  passage.onclick=reveal.onclick=finish
  const chars=Array.from(text)
  function next(){
    if(!reveal.isConnected)return
    const ch=chars[index++]
    spoken.textContent+=ch
    rest.textContent=chars.slice(index).join('')
    if(index===chars.length)return finish()
    timer=setTimeout(next,(speed==='Slow'?60:34)+(/[.!?…]/.test(ch)?260:ch===','?110:0))
  }
  next()
}
const letters={
 A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[15,16,16,16,16,16,15],
 D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],
 G:[15,16,16,19,17,17,15],H:[17,17,17,31,17,17,17],I:[14,4,4,4,4,4,14],
 J:[7,2,2,2,2,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],
 M:[17,27,21,21,17,17,17],N:[17,25,25,21,19,19,17],O:[14,17,17,17,17,17,14],
 P:[30,17,17,30,16,16,16],Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],
 S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],
 V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,21,10],X:[17,17,10,4,10,17,17],
 Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31],'.':[0,0,0,0,0,24,24]
}
function lettering(canvas,text,large=false){
  const step=large?13:14
  canvas.width=text.length*step-(large?6:3);canvas.height=large?17:15
  const ctx=canvas.getContext('2d')
  let x=0
  for(const [i,ch] of [...text].entries()){
    const color=i>=7&&large?'#ff657d':'#fff1da'
    for(const [y,row] of (letters[ch]||[]).entries()){
      for(let j=0;j<5;j++){
        if(!(row&(16>>j)))continue
        ctx.fillStyle=large?(i>=7?'#902c4a':'#aa8088'):'#a97479'
        ctx.fillRect(x+j*2,y*2+1,large?3:2,large?3:2)
        ctx.fillStyle=color
        ctx.fillRect(x+j*2,y*2,large?3:2,large?3:2)
      }
    }
    x+=ch==='.'?7:step
  }
}
lettering($('#logo'),'CONTEXT.EXE',true)
export function titleMenu(items){
  const nav=$('#menu');nav.replaceChildren()
  for(const [label,fn] of items){
    const b=el('button','','',nav)
    b.onclick=fn;b.disabled=!fn
    b.setAttribute('aria-label',label)
    lettering(el('canvas','','',b),label.toUpperCase())
    b.onpointerenter=b.onfocus=()=>{
      if(b.disabled)return
      nav.querySelector('.hot')?.classList.remove('hot')
      b.classList.add('hot')
    }
  }
  nav.querySelector('button:enabled').onfocus()
}
export function menuKey(e){
  if(!shade.hidden){
    if(panel.querySelector('.reveal')&&['Enter',' '].includes(e.key)){
      e.preventDefault()
      panel.querySelector('.reveal').click()
      return
    }
    if(e.key==='Escape')escape()
    if(e.target.matches('textarea,input,select'))return
    const choices=[...panel.querySelectorAll('button.action:enabled')]
    if(e.key==='Enter' && !e.target.matches('button')&&choices.length===1)choices[0].click()
    if(['ArrowDown','ArrowUp'].includes(e.key)&&choices.length){
      e.preventDefault()
      choices[(choices.indexOf(document.activeElement)+(e.key==='ArrowDown'?1:-1)+choices.length)%choices.length].focus()
    }
    return
  }
  const menu=[...document.querySelectorAll('#menu button:enabled')]
  const cur=menu.indexOf($('#menu .hot'))
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
    e.preventDefault()
    menu[(cur+menu.length+(e.key==='ArrowUp'?-1:1))%menu.length].onfocus()
  }
  if(e.key==='Enter'||e.key===' '){
    e.preventDefault()
    menu[cur]?.click()
  }
}

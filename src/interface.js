import {frameFor,sceneMood} from './expressions.js'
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
export function line(a,b){
  const row=list('row')
  el('span','',a,row);el('span','',b,row)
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
async function complexion(face,{sheet,col,row,tone}){
  if(!actingSheets.has(sheet)){
    const art=new Image()
    art.src='/art/'+sheet+'.png'
    actingSheets.set(sheet,art.decode().then(()=>art))
  }
  const image=await actingSheets.get(sheet)
  if(!face.isConnected)return
  const w=image.width/4,h=image.height/4
  const canvas=el('canvas','complexion')
  canvas.width=Math.floor(w)-4;canvas.height=Math.floor(h)-4
  const ctx=canvas.getContext('2d')
  ctx.drawImage(image,-Math.round(col*w)-2,-Math.round(row*h)-2)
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
function paintFace(face,frame,name){
  const {sheet,mood,col,row,rows,cols=4}=frame
  face.setAttribute('role','img')
  face.setAttribute('aria-label',name+' · '+mood)
  face.dataset.mood=mood
  face.style.backgroundImage='url(/art/'+sheet+'.png)'
  face.style.backgroundSize=cols*100+'% '+rows*100+'%'
  face.style.backgroundPosition=(col*100/(cols-1))+'% '+(row*100/(rows-1))+'%'
  if(frame.tone!==undefined&&frame.tone!==2)complexion(face,frame)
  return face
}
export function playerFace(face,look,child=false,mood='quiet'){
  return paintFace(face,frameFor({look},child?'kid':'You',mood),child?'Little':'You')
}
export function portrait(parent,s,who,mood='neutral',cls='portrait'){
  const frame=frameFor(s,who,mood)
  if(!frame)return null
  const name=who==='kid'?'Little '+s.name:who==='You'?s.name:who==='cat'?'Sophia’s cat':who
  return paintFace(el('div',cls,'',parent),frame,name)
}
export function speakerHeader(s,who,mood='neutral'){
  const header=panel.querySelector('header')
  const face=portrait(header,s,who,mood,'headshot')
  face.setAttribute('aria-hidden','true')
  header.prepend(face)
}
export function scene(s,who,text,options,mood=sceneMood(s,who)){
  modal('',null,'scene')
  portrait(panel,s,who,mood)
  const speech=el('div','speech','',panel)
  el('h2','',who==='kid'?'Little '+s.name:who==='You'?s.name:who==='cat'?'Sophia’s cat':who||'Kirisame  ·  雨',speech)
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

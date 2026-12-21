import {$,toast} from './interface.js'
import {roomTrack,renderTrack,playAccent} from './score.js'

const audio=$('#theme'),mute=$('#audio')
export const prefs=Object.assign({volume:35,rain:true,meter:true},JSON.parse(localStorage.getItem('context-prefs')||'{}'))
const tracks=new Map()
let ctx,master,street,source,level,enabled=false,location='street',current='street'
let pauseTimer,lastSkip=0

export function savePrefs(){
  localStorage.setItem('context-prefs',JSON.stringify(prefs))
  if(master)master.gain.setTargetAtTime(enabled?prefs.volume/100:0,ctx.currentTime,.02)
  else audio.volume=prefs.volume/100
}
function icon(){
  mute.innerHTML='<svg viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M2 9h5l6-5v16l-6-5H2z"/><path d="'+(!enabled?'M16 9l6 6m0-6l-6 6':'M16 8q5 4 0 8M19 5q8 7 0 14')+'"/></svg>'
  mute.title=enabled?'Mute music':'Play music'
}
function fade(param,target){
  const now=ctx.currentTime
  param.cancelScheduledValues(now)
  param.setValueAtTime(param.value,now)
  param.linearRampToValueAtTime(target,now+1.15)
}
function switchTo(name,buffer){
  if(!enabled||location!==name||current===name)return
  clearTimeout(pauseTimer)
  if(source){
    fade(level.gain,0)
    source.stop(ctx.currentTime+1.2)
    source=null
  }
  current=name
  fade(street.gain,name==='street'?1:0)
  if(name==='street'){
    playTheme()
    return
  }
  pauseTimer=setTimeout(()=>audio.pause(),1250)
  source=ctx.createBufferSource()
  source.buffer=buffer
  source.loop=true
  level=ctx.createGain()
  level.gain.value=0
  source.connect(level).connect(master)
  fade(level.gain,1)
  source.start()
}
function updateTrack(){
  if(!ctx||!enabled||location===current)return
  if(location==='street')return switchTo(location)
  const name=location
  if(!tracks.has(name)){
    tracks.set(name,renderTrack(name).catch(()=>{
      toast('Room music unavailable.')
      return null
    }))
  }
  tracks.get(name).then(buffer=>{if(buffer)switchTo(name,buffer)})
}
function playTheme(){
  audio.play().catch(e=>{
    if(enabled&&current==='street'&&e.name!=='AbortError')toast('Music unavailable. Check the theme file.')
  })
}
function play(){
  enabled=true
  if(!ctx&&window.AudioContext&&window.OfflineAudioContext){
    ctx=new AudioContext()
    master=ctx.createGain()
    master.connect(ctx.destination)
    street=ctx.createGain()
    ctx.createMediaElementSource(audio).connect(street).connect(master)
    audio.volume=1
  }
  if(ctx){
    ctx.resume()
    master.gain.setTargetAtTime(prefs.volume/100,ctx.currentTime,.015)
    street.gain.setValueAtTime(1,ctx.currentTime)
    updateTrack()
  }
  if(current==='street')playTheme()
  icon()
}
export function toggleSound(){
  localStorage.setItem('context-muted',String(enabled))
  if(!enabled)return play()
  enabled=false
  clearTimeout(pauseTimer)
  audio.pause()
  if(ctx){
    master.gain.setTargetAtTime(0,ctx.currentTime,.008)
    if(source){
      source.stop(ctx.currentTime+.06)
      source=null
    }
    current='street'
    street.gain.cancelScheduledValues(ctx.currentTime)
  }
  icon()
}
export function benchSound(event){
  if(enabled&&master)playAccent(master,event)
}
mute.onclick=toggleSound
$('#full').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
  catch{toast('Fullscreen isn’t available in this browser.')}
}
function unlock(e){
  if(!e.target.closest('#audio')&&localStorage.getItem('context-muted')!=='true')play()
  document.removeEventListener('pointerdown',unlock)
  document.removeEventListener('keydown',unlock)
}
document.addEventListener('pointerdown',unlock)
document.addEventListener('keydown',unlock)
icon();savePrefs()

export function tape(t,active,s){
  const next=roomTrack(s)
  if(location!==next){
    location=next
    updateTrack()
  }
  // The original recording stays at its native playback rate.
  if(!source)return
  const rate=source.playbackRate
  if(active){
    rate.setTargetAtTime(.979+.022*Math.sin(t*3)+.009*Math.sin(t*11),ctx.currentTime,.04)
    if(t-lastSkip>17&&level.gain.value>.99){
      level.gain.setTargetAtTime(.12,ctx.currentTime,.012)
      level.gain.setTargetAtTime(1,ctx.currentTime+.11,.034)
      lastSkip=t
    }
  }else if(rate.value!==1)rate.value=1
}

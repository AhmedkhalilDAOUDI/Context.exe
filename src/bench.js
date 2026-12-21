// All visible progress comes from the saved quiz. A hard-mode solder joint
// stays untested until the final scan, even when resuming between questions.
export function benchState(q,layers,easy,finished=false){
  const count=q.answers.length
  const failed=finished&&q.misses.length>=3
  const joints=Array.from({length:10},(_,i)=>{
    if(i>=count)return 'empty'
    if(!easy&&!finished)return 'sealed'
    return q.misses.includes(i)?'fault':'live'
  })
  return {joints,count,failed,finished,layers,server:q.server,index:q.index}
}

const copper='#a66649',gold='#ffca77',aqua='#73e4ce',red='#ff6476',shadow='#080f19'
const clamp=n=>Math.max(0,Math.min(1,n))
const ease=n=>n*n*(3-2*n)
// Alternating sides moves the tool across the die between bonds.
const pads=Array.from({length:10},(_,i)=>{
  const side=i%2?1:-1,y=Math.floor(i/2)-2
  const x=n=>135+side*n
  return [[x(92),105+y*36],[x(80),105+y*36],[x(80-Math.abs(y)*16),105+y*20],[x(43),105+y*20]]
})

function draw(ctx,state,cycle,t,previous){
  const {joints,index,failed,finished,server,layers}=state
  const color=server?'#8cd5ff':aqua
  const entering=cycle==='enter',placing=cycle==='place'||cycle==='miss'
  const hit=placing?clamp((t-.16)/.45):0
  const burn=finished?clamp((t-.32)/.65):0
  const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
  function wire(points,c,w=1){
    ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath()
    for(const [x,y] of points)ctx.lineTo(Math.round(x)+.5,Math.round(y)+.5)
    ctx.stroke()
  }
  function glow(x,y,r,c){
    const g=ctx.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00')
    rect(x-r,y-r,2*r,2*r,g)
  }
  function pin(x,y,c){
    rect(x-2,y-2,5,5,shadow);rect(x-1,y-2,3,5,c);rect(x-2,y-1,5,3,c);rect(x-1,y-1,3,3,'#172430')
  }
  function chip(x,y,w,h,c){
    rect(x-1,y-1,w+2,h+4,shadow)
    rect(x,y,w,h,c);rect(x,y,w,1,'#d0e2e84a');rect(x,y,1,h,'#ecf7f219')
    rect(x,y+h-2,w,2,'#06091487');rect(x+w-2,y,2,h,'#07031847')
  }
  rect(0,0,270,210,server?'#1a243c':'#132f34')
  glow(135,98,150,server?'#6678cc58':'#347e6d55')
  // Etched routing, plated vias and the surface-mount parts at the edges.
  for(let f=0;f<4;f++){
    ctx.save()
    ctx.translate(135,105);ctx.rotate(f*Math.PI/2)
    for(let i=0;i<22;i++){
      const x=i*5-52,k=13+(i*7+f*3)%21
      const route=[[x,-44],[x,-56-i%4*3],[x+Math.sign(x)*k,-56-i%4*3-k],[x+Math.sign(x)*k,-137]]
      wire(route,i%3===1?'#467273':'#0d242c',2)
      if(i%4===0)pin(...route[2],'#ab7854')
    }
    for(let j=-1;j<=1;j+=2){
      for(let i=0;i<6;i++){
        const x=j*(68+i*4),y=-48-i*5
        wire([[x,y],[x,y-9],[x-12*j,y-21],[x-12*j,-128]],'#38605e')
        pin(x,y,copper)
      }
      for(let i=0;i<3;i++){
        const x=j*34+i*6,y=-98
        chip(x,y,4,10,'#875f51')
        rect(x,y,4,2,'#b7b5ac');rect(x,y+7,4,2,'#828b98')
      }
    }
    for(let i=-4;i<5;i++){
      rect(i*4,-97,2,20,'#99745d')
      rect(i*4,-97,1,20,'#ddaa78')
    }
    chip(-19,-94,39,13,'#25333e')
    rect(-16,-91,3,3,'#56636c')
    rect(-9,-89,17,2,'#515660')
    ctx.restore()
  }
  for(const x of [9,260])for(const y of [10,199]){
    rect(x-6,y-6,13,13,shadow)
    rect(x-5,y-5,11,11,'#535b69');rect(x-4,y-5,9,2,'#99a3a2')
    rect(x-3,y-1,7,2,shadow);rect(x-1,y-3,2,7,shadow)
  }
  // Each response seats one component, then conducts a pulse to its own pin.
  for(const [i,route] of pads.entries()){
    const [x,y]=route[0],active=i===index&&!finished
    const status=joints[i],bad=status==='fault',signal=bad?red:status==='sealed'?gold:color
    const set=status!=='empty'&&!(failed&&burn>(10-i)/11)&&(!active||!placing||t>.16)
    wire(route,'#0d151f',5)
    wire(route,set?signal:copper,2)
    wire(route,set?'#ffe6b599':'#e4af7159')
    pin(x<135?24:246,y,copper)
    rect(x-11,y-6,23,13,shadow)
    for(const a of [x-9,x+4])rect(a,y-4,6,9,set?signal:'#97684f')
    if(set){
      chip(x-8,y-4,17,9,'#243243')
      rect(x-8,y-3,3,6,'#d9c1a9');rect(x+6,y-3,3,6,'#d9c1a9')
      rect(x-2,y-1,5,2,signal)
      glow(x,y,14,signal+'4d')
      const p=(t*.68+i*.23)%1*3,j=Math.floor(p),a=route[j],b=route[j+1]
      rect(a[0]+(b[0]-a[0])*(p-j)-1,a[1]+(b[1]-a[1])*(p-j)-1,3,3,'#ffefce')
    }else if(active){
      const k=1+Math.round(1.5+1.5*Math.sin(t*5))
      for(const a of [-1,1])for(const b of [-1,1]){
        rect(x+a*(12+k),y+b*(7+k),1,-b*4,gold);rect(x+a*(12+k),y+b*(7+k),-a*4,1,gold)
      }
      glow(x,y,19,'#ffb35439')
    }
  }
  // Package, inset glass die and its twenty independently retained layers.
  ctx.save()
  ctx.translate(135,105-(entering?Math.round(130*(1-ease(clamp(t/.52)))):0))
  for(let f=0;f<4;f++){
    for(let i=-9;i<=9;i++){
      rect(i*5-2,-56,4,14,shadow)
      rect(i*5-2,-55,3,11,copper)
      rect(i*5-2,-54,3,5,'#dda76e');rect(i*5-2,-53,3,2,'#ffe1a3')
    }
    ctx.rotate(Math.PI/2)
  }
  chip(-46,-46,93,93,'#41475a')
  chip(-43,-43,87,87,'#161829')
  rect(-40,-40,81,81,'#27293b')
  for(let i=0;i<7;i++)rect(-41+i,-41,1,7-i,'#d88d54')
  rect(-33,-29,67,59,'#130f1e');rect(-32,-28,65,57,copper)
  rect(-31,-27,63,55,'#16242c')
  for(let i=0;i<20;i++){
    const x=(i%5)*12-29,y=Math.floor(i/5)*13-25
    const lit=i<(finished&&burn<.55?previous:layers)
    const pending=!failed&&i>=previous&&i<previous+(server?2:1)&&!lit
    rect(x,y,11,12,lit?color:pending?gold:'#455263')
    rect(x+1,y+1,9,10,lit?'#226766':pending?'#834a39':'#2d3246')
    for(let k=0;k<3;k++)rect(x+2,y+2+k*3,7-(i+k)%4,1,lit?'#80edcd':pending?gold:'#485068')
    if(lit||pending)glow(x+5,y+5,11,(lit?color:gold)+'47')
  }
  ctx.font='bold 9px monospace';ctx.textAlign='center';ctx.fillStyle='#dbb780'
  ctx.fillText('CONTEXT',0,-32)
  for(let i=0;i<10;i++)rect(-29+i*6,34,4,3,joints[i]==='empty'||failed&&burn>.75?'#141424':joints[i]==='fault'?red:gold)
  if(finished){
    const seal=failed?red:color
    const y=-43+Math.round(86*burn)
    if(burn<1){rect(-50,y,101,2,seal);glow(0,y,41,seal+'65')}
    else{
      glow(0,0,68,seal+'45')
      rect(-33,-9,67,18,'#12101eeb');ctx.fillStyle=seal
      ctx.font='bold 11px monospace'
      ctx.fillText(failed?'ROLLBACK':layers===20?'COMPLETE':'VERIFIED',0,4)
    }
  }
  ctx.restore()
  // A metal soldering tip travels from the previous component, dips and lifts.
  if(!finished){
    const [x,y]=pads[index][0],from=pads[Math.max(0,index-1)][0]
    const k=placing?1:ease(clamp((t-(entering ? .36 : 0))/.38))
    const lift=placing?1-Math.sin(Math.min(1,t/.4)*Math.PI):1
    const px=x+(from[0]-x)*(1-k),py=y+(from[1]-y)*(1-k)-lift*12-Math.sin(k*Math.PI)*20-(entering?120*(1-k):0)
    const side=x<135?-1:1
    ctx.save();ctx.translate(Math.round(px),Math.round(py));ctx.rotate(side*.47)
    for(let i=0;i<21;i++)rect(-Math.floor(i/6),-i,1+2*Math.floor(i/6),1,i<5?'#fff5b9':'#bec2c5')
    chip(-5,-45,11,26,'#636c7f');rect(-3,-45,3,25,'#c3ced2')
    chip(-8,-290,17,246,'#303146');rect(-5,-288,3,238,'#565773')
    for(let i=0;i<6;i++)rect(-8,-49-i*4,17,2,'#151322')
    rect(-8,-74,17,4,server?color:'#d87051')
    glow(0,0,10,'#ffb54b8c');ctx.restore()
    if(hit>0&&hit<1){
      const flash=cycle==='miss'?red:gold
      glow(x,y,23,flash+'bd')
      for(let i=0;i<16;i++){
        const d=(14+i%5*6)*hit
        rect(x+Math.cos(i*2.4)*d,y+Math.sin(i*2.4)*d-10*hit+15*hit*hit,2,2,i%3?flash:'#fff')
      }
    }
  }
}

export function animateBench(canvas){
  canvas.width=270;canvas.height=210
  const ctx=canvas.getContext('2d')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  let request
  return (state,cycle,previous)=>{
    cancelAnimationFrame(request)
    const start=performance.now()
    let last=-Infinity
    function frame(now){
      if(!canvas.isConnected)return
      const elapsed=(now-start)/1000
      if(now-last>=30){
        draw(ctx,state,cycle,reduced?2:elapsed,previous)
        last=now
      }
      if(!reduced&&!(state.failed&&last-start>=1000))request=requestAnimationFrame(frame)
    }
    frame(start)
  }
}

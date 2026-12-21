// "The last light upstairs" — three arrangements of the same eight-note phrase.
// The outdoor market, rooftop and station platform keep the title theme.
export function roomTrack(s){
  if(!s?.inside || s.at==='roof' || s.at==='plaza' || s.at==='station'&&s.floor===0 ||
    s.phase==='opening'&&!s.morning&&s.dates.some(d=>d.what==='Walk')&&!s.beat?.startsWith('rest'))return 'street'
  if(s.at==='station'&&s.floor===2)return 'arcade'
  if(s.at==='station'&&s.floor===3 || s.at==='home'&&s.floor===2)return 'workshop'
  return 'rooms'
}

// Bass, then the four notes of a close right-hand voicing.
const harmony=[
  [43,54,57,59,62], [42,52,57,61,64], [40,50,54,55,59], [45,55,59,62,64],
  [38,54,57,61,64], [47,54,57,61,62], [40,52,55,59,62], [45,55,58,61,64],
  [43,54,57,59,62], [46,52,56,61,64], [47,54,57,61,62], [42,52,57,61,66],
  [40,54,55,59,62], [45,55,59,61,66], [38,54,57,61,64], [38,52,54,57,59]
]
// [eighth-note offset, MIDI pitch, length in eighths]. Gaps are breaths.
const melody=[
  [[1,71,2],[3,74,1],[4,78,2],[7,76,1]], [[0,73,3],[4,69,2],[6,66,1],[7,69,1]],
  [[0,71,4],[5,69,1],[6,67,2]], [[1,66,1],[2,64,3],[7,61,1]],
  [[0,62,3],[4,66,1],[5,69,1],[6,73,2]], [[0,74,2],[3,76,1],[4,73,3]],
  [[0,71,2],[2,67,2],[5,66,1],[6,64,2]], [[2,61,2],[4,64,2]],
  [[1,71,2],[3,74,1],[4,78,2],[6,81,2]], [[0,80,3],[3,76,1],[4,73,3]],
  [[0,74,3],[3,73,1],[4,71,2],[7,66,1]], [[0,69,4],[5,66,1],[6,64,2]],
  [[0,67,2],[2,71,2],[5,74,1],[6,78,2]], [[0,76,2],[3,73,2],[5,69,2]],
  [[0,66,2],[2,64,2],[4,62,4]], [[4,57,1],[5,62,1],[6,66,2]]
]
const hz=key=>440*2**((key-69)/12)

function note(bus,start,key,len,level,wave='sine',attack=.008,slide=0){
  const ctx=bus.context,osc=ctx.createOscillator(),gain=ctx.createGain()
  if(typeof wave==='string')osc.type=wave
  else osc.setPeriodicWave(wave)
  osc.frequency.setValueAtTime(hz(key),start)
  if(slide)osc.frequency.exponentialRampToValueAtTime(hz(key+slide),start+len*.8)
  gain.gain.setValueAtTime(0,start)
  gain.gain.linearRampToValueAtTime(level,start+attack)
  gain.gain.exponentialRampToValueAtTime(level*.28,start+len*.6)
  gain.gain.exponentialRampToValueAtTime(.00001,start+len)
  osc.connect(gain).connect(bus)
  osc.start(start)
  osc.stop(start+len+.005)
}

// Render once per arrangement, off the realtime audio thread. The extra bar
// captures the last notes and delay tails for wrapping over the downbeat.
export async function renderTrack(name){
  const arcade=name==='arcade',bench=name==='workshop'
  const rate=24000,step=30/(arcade?108:bench?86:72)
  const frames=Math.round(step*128*rate)
  const ctx=new OfflineAudioContext(2,frames+rate*4,rate)
  const left=ctx.createStereoPanner(),right=ctx.createStereoPanner()
  left.pan.value=-.27;right.pan.value=.28
  left.connect(ctx.destination);right.connect(ctx.destination)
  const delay=ctx.createDelay(),tap=ctx.createGain()
  delay.delayTime.value=step*1.5;tap.gain.value=bench?.26:.16
  right.connect(delay).connect(tap).connect(left)
  const piano=ctx.createPeriodicWave(new Float32Array(7),new Float32Array([0,1,.22,.11,.035,.025,.008]))
  const pulse=ctx.createPeriodicWave(new Float32Array(6),new Float32Array([0,1,.12,.27,.03,.12]))
  const brush=ctx.createBuffer(1,rate*.1,rate)
  const samples=brush.getChannelData(0)
  let last=0
  for(let i=0;i<samples.length;i++){
    const x=Math.random()-.5
    samples[i]=(x-last)*Math.exp(-i/330)
    last=x
  }
  function hat(t,volume){
    const source=ctx.createBufferSource(),gain=ctx.createGain()
    gain.gain.value=volume
    source.buffer=brush;source.connect(gain).connect(left);source.start(t)
  }
  for(let bar=0;bar<16;bar++){
    const measure=bench?(bar+8)%16:bar
    const [bass,...keys]=harmony[measure]
    const at=i=>(bar*8+i+(i%2===1&&!arcade?.09:0))*step
    const down=at(0)
    note(ctx.destination,down,bass,step*(arcade?1.4:4.4),.17,piano,.024)
    note(ctx.destination,at(arcade?3:5),bass+7,step*1.65,.09,'sine',.022)
    if(arcade)note(ctx.destination,at(6),bass+12,step*1.2,.125,pulse)
    keys.forEach((key,i)=>{
      if(!arcade)note(left,down+i*.031,key,step*8.8,.07,piano,.06+i*.025)
      else for(const beat of [1,5])note(left,at(beat)+i*.008,key,.38,.045,'triangle')
    })
    if(bench||arcade){
      const order=bench?[0,2,1,3,2,1,3,1]:[0,1,3,2,0,3,1,2]
      for(const [i,index] of order.entries()){
        note(left,at(i),keys[index]+(bench?0:12),step*(bench?1.6:.65),.056,bench?'triangle':piano)
      }
    }
    for(const [offset,key,length] of melody[measure]){
      if(bench&&offset%2===1)continue
      const t=at(offset),pitch=key-(bench?12:0)
      note(right,t,pitch,step*(length+(arcade?-.23:1.6)),arcade?.10:.132,arcade?pulse:piano,.012)
      if(!arcade)note(right,t,pitch+24.05,.21,.016)
    }
    if(arcade||bench||bar>=4&&bar<14){
      for(const i of arcade?[0,3,4,6]:[0,5])note(ctx.destination,at(i),46,.22,arcade?.15:.10,'sine',.004,-21)
      for(const i of [2,6]){
        note(right,at(i),71,.074,.038,'triangle',.002,-9)
        hat(at(i),.064)
      }
      for(const i of [1,3,5,7])hat(at(i),i===3?.025:.014)
    }
  }
  const music=await ctx.startRendering()
  const loop=ctx.createBuffer(2,frames,rate)
  for(let ch=0;ch<2;ch++){
    const data=music.getChannelData(ch),out=loop.getChannelData(ch)
    out.set(data.subarray(0,frames))
    for(let i=frames;i<data.length;i++)out[i-frames]+=data[i]
  }
  return loop
}

const accents={
  enter:[50,57,66,74],place:[78,85],miss:[64,58],
  success:[62,66,69,73,78,81],fail:[62,57,54,45]
}
export function playAccent(bus,event){
  const t=bus.context.currentTime,short=event==='place'||event==='miss'
  const falling=event==='miss'||event==='fail'
  note(bus,t,89,.035,.058,'triangle',.002,-26)
  accents[event]?.forEach((pitch,i)=>{
    note(bus,t+i*(short?.048:.085),pitch,short?.14:.51,.125,'triangle',.003,falling?-2:0)
  })
}

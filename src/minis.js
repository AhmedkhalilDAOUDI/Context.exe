// A cabinet owns its controls, timers, and sound. Nothing listens on the page.
const pick = n => Math.floor(Math.random()*n)
const rose = '#ff7490', gold = '#ffc282', white = '#fff2d9', dark = '#110e1f'
function brush(canvas) {
  const ctx = canvas.getContext('2d')
  return (x,y,w,h,color) => {
    ctx.fillStyle = color
    ctx.fillRect(Math.round(x),Math.round(y),w,h)
  }
}

export function mini(kind, container, done) {
  const [title,rules] = {
    arcade: ['Lantern run', 'Catch gold lanterns in your lane. Sophia flies the pink ship and catches the pink ones. Beat 16 together in ten waves.'],
    boxing: ['Three rounds', 'Watch Ayman’s gloves. Repeat the moves in order once he stops. Block on the side that lights up. Duck when both gloves rise. Two misses end the match.'],
    repair: ['Signal path', 'Turn the tiles clockwise to light all twelve wires from left to right. Each tap costs one turn.']
  }[kind]
  container.innerHTML = `<section class="cabinet">
    <style>
    .cabinet button{touch-action:manipulation}
    .cabinet .screen{display:block;width:100%;background:#100d18;border:1px solid #724259}
    .cabinet output{display:block;color:#ffca99;text-align:center;line-height:1.5;margin:.7rem 0}
    .cabinet .keys{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:6px}
    .cabinet .keys button{justify-content:center;text-align:center;padding:12px 4px;min-height:46px;font-size:.93rem}
    .cabinet .leave{display:block;margin:12px auto 0;color:var(--muted);padding:10px}
    .cabinet .board{display:grid;grid-template-columns:repeat(4,1fr);gap:3px;max-width:340px;margin:auto}
    .cabinet .board button{border:1px solid #513849;background:#271e31}
    .cabinet .board button:hover,.cabinet .board button:focus-visible{border-color:#ffc282}
    .cabinet .board canvas{width:100%;display:block}
    </style>
    <h2>${title}</h2><p>${rules}</p>
    ${kind==='repair' ? '<div class="board"></div>' : '<canvas class="screen" width="180" height="82"></canvas>'}
    <output aria-live="polite"></output><div class="keys"></div>
    <button class="leave" type="button">Retreat</button></section>`
  const get = selector => container.querySelector(selector)
  const buttons = get('.keys'), label = get('output')
  let audio, frame, timer, closed = false
  function tone(hz) {
    if (!window.AudioContext || localStorage.getItem('context-muted')==='true') return
    audio ??= new AudioContext()
    const osc = audio.createOscillator(), gain = audio.createGain(), t = audio.currentTime
    osc.type = 'triangle'
    osc.frequency.value = hz
    gain.gain.setValueAtTime(.06,t)
    gain.gain.exponentialRampToValueAtTime(.0001,t+.14)
    osc.connect(gain).connect(audio.destination)
    osc.start(t)
    osc.stop(t+.15)
  }
  function leave(won) {
    if (closed) return
    closed = true
    cancelAnimationFrame(frame)
    clearTimeout(timer)
    audio?.close()
    container.replaceChildren()
    done(won)
  }
  function keys(names, act) {
    buttons.replaceChildren(...names.map((name,i) => {
      const b = document.createElement('button')
      b.type = 'button'
      b.className = 'action'
      b.textContent = name
      b.onclick = () => act(i)
      return b
    }))
  }
  function end(won, text) {
    tone(won ? 880 : 100)
    label.textContent = text
    get('.leave').hidden = true
    get('.board')?.querySelectorAll('button').forEach(b => b.disabled = true)
    keys([won ? 'Continue' : 'Leave'], () => leave(won))
  }
  get('.leave').onclick = () => leave(false)
  if (kind === 'repair') return repair(get('.board'),label,tone,end)
  const rect = brush(get('.screen'))
  if (kind === 'arcade') {
    let lane = 1, target = 0, side = 2, wave = 0, score = 0, last = 0, progress = 0
    function ship(x,y,color) {
      rect(x-1,y-5,3,8,color)
      rect(x-4,y,9,4,color)
      rect(x-6,y+2,13,2,white)
      rect(x-1,y-2,3,3,dark)
      rect(x,y+4,1,3,gold)
    }
    function draw() {
      rect(0,0,180,82,dark)
      for(let i=0;i<60;i++) rect(i*47%180,(i*23+Math.floor(progress*25))%82,1,1,i%5?'#654361':'#daa296')
      for(let i=0;i<3;i++) {
        const x = i*60
        rect(x+2,79,56,2,i===lane ? gold : '#503144')
        for(let j=0;j<5;j++) {
          const height = 5+(i*17+j*5)%9
          rect(x+j*12,78-height,11,height,'#33243e')
          rect(x+j*12+2,79-height,2,1,'#b86474')
        }
        if(i!==target && i!==side) continue
        const pos = x+(i===target ? 23 : 37), y = 7+progress*52
        rect(pos-2,y-5,5,11,'#9b425b')
        rect(pos-4,y-3,9,7,i===target ? gold : rose)
        rect(pos-2,y-2,2,4,white)
        rect(pos,y+6,1,2,gold)
      }
      ship(23+lane*60,60,gold)
      ship(37+side*60,60,rose)
    }
    function tick(now) {
      progress += Math.min(60,now-last)/(1700-wave*65)
      last = now
      if(progress>=1) {
        const caught = lane===target
        score += caught ? 2 : 1
        tone(caught ? 740 : 146)
        if (++wave===10) return end(score>16,`${score} / 20 · ${score>16 ? 'New high score!' : 'Record still stands.'}`)
        label.textContent = `${caught ? 'Both caught!' : 'Sophia +1'} · ${score} pts · Wave ${wave+1}/10`
        target = (target+1+pick(2))%3
        side = (target+1+pick(2))%3
        progress = 0
      }
      draw()
      frame = requestAnimationFrame(tick)
    }
    draw()
    label.textContent = 'Gold · You     Pink · Sophia'
    keys(['Insert token'], () => {
      tone(440)
      keys(['Left','Middle','Right'], i => { lane=i; tone(280+i*60) })
      label.textContent = '0 pts · Wave 1/10'
      last = performance.now()
      frame = requestAnimationFrame(tick)
    })
    return
  }

  let round = 1, misses = 0, sequence, index
  const moves = ['Left','Duck','Right']
  function boxer(move) {
    rect(0,0,180,82,'#291b32')
    for(let i=0;i<20;i++){
      rect(i*9,18+i%4,8,45,'#1a1424')
      rect(i*9+2,23+i%4,2,4,'#5b3549')
    }
    for(const y of [32,50,68]) rect(0,y,180,2,'#9a435c')
    rect(62,52,56,30,'#5d586e')
    rect(68,48,44,31,'#847c89')
    rect(81,44,18,12,'#cf816c')
    rect(74,15,32,30,'#e9a47f')
    rect(78,41,24,8,'#382235')
    rect(71,12,38,11,dark)
    rect(76,9,27,7,dark)
    rect(74,22,5,6,dark)
    rect(84,32,12,2,dark)
    for (const side of [-1,1]) {
      const raised = move===1 || move===side+1
      const x = 90+side*(raised ? 39 : 28), y = raised ? 25 : 56
      rect(84+side*8,27,13,10,dark)
      rect(86+side*8,28,4,2,'#98758d')
      rect(x-6,y+7,13,24,'#c77965')
      rect(x-8,y+8,17,5,white)
      rect(x-11,y-9,23,18,raised ? rose : '#9b3854')
      rect(x-8,y-12,17,5,raised ? gold : '#c4576c')
      rect(x-7,y-8,7,3,raised ? white : rose)
      if(raised) for(const j of [-1,0,1]) rect(x+side*17,y+j*8,4,2,gold)
    }
  }
  function show() {
    buttons.replaceChildren()
    sequence = Array.from({length:round+2},()=>pick(3))
    index = 0
    function next() {
      if(index===sequence.length) {
        index = 0
        label.textContent = `Your turn · Round ${round}/3 · Misses ${misses}/2`
        keys(moves,block)
        return
      }
      const move = sequence[index++]
      label.textContent = `Watch · ${index}/${sequence.length} · ${moves[move]}`
      boxer(move)
      tone(260+move*90)
      timer = setTimeout(() => {
        boxer()
        label.textContent = '·'
        timer = setTimeout(next,200)
      },650)
    }
    next()
  }
  function block(move) {
    const expected = sequence[index++]
    boxer(move)
    if(move!==expected) {
      if(++misses===2) return end(false,`Needed ${moves[expected]} · Match over`)
      tone(110)
      label.textContent = `Needed ${moves[expected]} · One miss left`
    } else {
      tone(580)
      label.textContent = `Blocked · ${index}/${sequence.length}`
    }
    if(index===sequence.length) {
      if(round===3) return end(true,'Three rounds complete')
      keys(['Round '+(++round)],show)
    }
  }
  boxer()
  label.textContent = 'Round 1 · Watch, then repeat'
  keys(['Gloves up'],show)
}

function repair(board,label,tone,end) {
  // Scramble a continuous path. The plug and socket stay at opposite corners.
  const route = [
    [0,1,2,3,7,6,5,4,8,9,10,11],
    [0,4,8,9,5,1,2,3,7,6,10,11],
    [0,1,5,4,8,9,10,6,2,3,7,11]
  ][pick(3)]
  const delta = [-4,1,4,-1]
  const tiles = []
  let turns = 36
  for(const [i,cell] of route.entries()){
    const rotate = pick(4)
    const previous = route[i-1] ?? -1, next = route[i+1] ?? 12
    tiles[cell] = [previous,next].map(neighbor => (delta.indexOf(neighbor-cell)+rotate)%4)
  }
  const views = tiles.map((_,i) => {
    const button = document.createElement('button')
    button.type = 'button'
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 32
    button.append(canvas)
    board.append(button)
    button.onclick = () => {
      tiles[i] = tiles[i].map(d => (d+1)%4)
      turns--
      draw()
    }
    return {button,rect:brush(canvas)}
  })
  function draw() {
    let cell = 0, from = 3
    const lit = new Set()
    while (tiles[cell]?.includes(from) && !lit.has(cell)) {
      lit.add(cell)
      const to = tiles[cell].find(d=>d!==from)
      if((cell%4===0 && to===3) || (cell%4===3 && to===1)) {
        cell = cell===11 && to===1 ? 12 : -1
        break
      }
      cell += delta[to]
      from = (to+2)%4
    }
    views.forEach(({button,rect},i) => {
      const on = lit.has(i)
      const color = on ? gold : '#946888'
      button.setAttribute('aria-label',`Wire ${i+1}, ${tiles[i].map(d=>['up','right','down','left'][d]).join(' and ')}, ${on?'powered':'off'}`)
      rect(0,0,32,32,on ? '#402537' : '#221b30')
      for(const x of [3,27]) for(const y of [3,27]) rect(x,y,2,2,'#564158')
      for(const d of tiles[i]) {
        const x = d===3 ? 0 : 14, y = d===0 ? 0 : 14
        rect(x,y,d%2 ? 18 : 4,d%2 ? 4 : 18,color)
      }
      rect(11,11,10,10,color)
      rect(13,13,6,6,dark)
      rect(15,15,2,2,on ? white : color)
      if(i===0 || i===11) rect(i===0 ? 0 : 29,11,3,10,i===0 ? gold : rose)
    })
    if(cell===12 && lit.size===12) return end(true,'All twelve live · Signal restored')
    if(!turns) return end(false,'Out of turns · Circuit open')
    if(turns<36) tone(205+lit.size*38)
    label.textContent = `${lit.size}/12 lit · ${turns} turns left`
  }
  draw()
}

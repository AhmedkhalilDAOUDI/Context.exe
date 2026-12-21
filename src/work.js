import {animateBench,benchState} from './bench.js'
import {benchSound} from './sound.js'
import {bank} from './bank.js'
import {contracts,pay} from './contracts.js'
import {advance,finishQuiz,helps,length,log,quizSet} from './engine.js'
import {button,el,line,list,modal,panel,para,sub} from './interface.js'

const questions = new Map(bank.map(q=>[q.id,q]))
const primary = (label,act,note='') => button(list(),label,act,note,'primary')

export function runQuiz(s,save,done){
  const resumed=!!s.quiz
  const q=s.quiz ??= quizSet(s,bank)
  q.answers ??= []
  const easy=s.mode==='easy',before=s.progress
  const question=i=>questions.get(q.ids[i])
  modal('',null,'bench')
  const board=list('board')
  el('h2','',q.server?'Station compute':'Chip workbench',board)
  const canvas=el('canvas','','',board)
  canvas.setAttribute('role','img')
  const animate=animateBench(canvas)
  const label=el('div','bench-status','',board)
  label.setAttribute('aria-live','polite')
  const meter=list('layer-meter',board)
  const count=el('small','','',board)
  const consoleBox=list('bench-console')
  function update(cycle){
    const finished=cycle==='success'||cycle==='fail'
    const state=benchState(q,s.progress,easy,finished)
    const title={
      enter:'Socket ready',place:'Contact bonded',miss:'Fault detected',next:'Probe aligned',
      resume:'Session restored',success:s.progress===20?'Chip complete':s.progress-before===2?'Two layers sealed':'Layer sealed',fail:'Layer rolled back'
    }[cycle]
    label.textContent=finished?title:title+' · '+state.count+' / 10'
    canvas.setAttribute('aria-label',finished?title:title+', '+state.count+' of 10 components placed')
    meter.replaceChildren()
    for(let i=0;i<20;i++){
      const working=!finished&&i>=before&&i<before+(q.server?2:1)
      el('i',i<s.progress?'lit':working?'working':'','',meter)
    }
    count.textContent=s.progress+' / 20 layers sealed'+(q.server&&!finished?' · Parallel rig':'')
    board.dataset.stage=cycle
    consoleBox.replaceChildren()
    panel.scrollTop=0
    animate(state,cycle,before)
    if(!['next','resume'].includes(cycle))benchSound(cycle)
    const screen=list('bench-page',consoleBox)
    return {
      title:t=>el('h2','',t,screen),
      line:(a,b)=>{
        const row=list('row',screen)
        el('span','',a,row);el('span','',b,row)
      },
      para:(text,cls='')=>el('p',cls,text,screen),
      primary:(text,fn)=>button(list('actions',screen),text,fn,'','primary'),
      screen
    }
  }
  function review(i,ui){
    const item=question(i)
    if(q.answers[i]!==item.correct)ui.para('You chose '+item.options[q.answers[i]],'error')
    ui.para('Correct answer · '+item.options[item.correct],'good')
    ui.para(item.explanation)
  }
  function show(cycle){
    save()
    const i=q.index,item=question(i)
    const ui=update(cycle)
    ui.line(`Question ${i+1} / 10`,item.topic+' · '+q.level)
    if(!i&&!q.answers.length){
      if(q.level!==s.mode)ui.para('No study sessions this week. The questions move up one level.')
      ui.para(`Each answer bonds one contact. Three misses erase this session’s progress. ${length(q.cost)} in game · No timer.`,'bench-help')
    }
    ui.para(item.question,'question')
    if(q.answers[i]===undefined){
      const choices=list('actions',ui.screen)
      item.options.forEach((option,j)=>button(choices,option,()=>{
        q.answers[i]=j
        if(j!==item.correct)q.misses.push(i)
        show(easy&&j!==item.correct?'miss':'place')
      },String.fromCharCode(65+j)))
      return
    }
    if(easy){
      review(i,ui)
      ui.line('Misses',q.misses.length+' / 10')
    }else{
      el('h3','','Answer saved',ui.screen)
      ui.para(item.options[q.answers[i]])
    }
    ui.primary(i===9?'Finish session':'Next question',()=>{
      if(++q.index<10)return show('next')
      finishQuiz(s)
      save()
      const failed=q.misses.length>=3
      const result=update(failed?'fail':'success')
      result.title(failed?'Training failed':q.misses.length?'Layer compiled':'Flawless session')
      result.line('Score',(10-q.misses.length)+' / 10')
      result.line('Time spent',length(q.cost))
      result.line('Memory chip',s.progress+' / 20')
      if(failed)result.para('The build rolled back. Your earlier layers are safe.')
      else if(s.progress-before===2)result.para('The station rig trained two layers at once.')
      for(const index of q.misses){
        el('h3','','Question '+(index+1)+' · '+question(index).topic,result.screen)
        result.para(question(index).question)
        review(index,result)
      }
      result.primary('Continue',done)
    })
  }
  show(resumed?'resume':'enter')
}

// For each line, these are the source indices required to verify it.
// A null line is unsupported even with the entire file in hand.
const evidence={
  'Lantern committee':[[1],[3],null],
  'Needle & Thread':[null,[2],[2],null],
  'Platform radio':[[2],null,[2]],
  'Mikan cat circle':[[0],null,null,[4]],
  'Echo cassette club':[[1],null,[3],[4]],
  'Blue Tile baths':[null,[3],[3]],
  'Roof garden co-op':[[4],[1],null,null],
  'Parcel bicycle desk':[[0],[2],null],
  'Rainlight cinema':[[1],null,[4]],
  'Paper Moon press':[null,[3],null,[5]],
  'Tin Roof arcade league':[[2],null,[3],null],
  'Last Stop kitchen':[[0,3],[3],null,[4]]
}
const source=i=>String.fromCharCode(65+i)

export function runJob(s,save,done){
  const job=s.job ??= {index:s.payouts%contracts.length,picks:[],flags:[],review:false}
  const c=contracts[job.index]
  const {picks,flags}=job
  const sources=evidence[c.client]
  function submit(){
    const unsupported=c.lines.flatMap((_,i)=>sources[i]?.every(j=>picks.includes(j))?[]:[i])
    const income=pay({...c,unsupported},picks,flags)+(helps(s,'Jawad')?30:0)
    s.cash+=income
    s.flags.job=true
    s.payouts++
    s.job=null
    log(s,`Freelance · ${c.client} · +¥${income}`)
    advance(s,120)
    save()
    modal('Job delivered')
    line(c.client,'+¥'+income+' · 2h')
    line('Your sources',picks.map(source).join(', '))
    line('Relevant sources',c.relevant.map(source).join(', '))
    c.relevant.forEach(i=>para(source(i)+' · '+c.chunks[i]))
    sub('Review against your selection')
    c.lines.forEach((text,i)=>{
      const flag=flags.includes(i)
      const missing=unsupported.includes(i)
      const reason=!sources[i]?'No source in the file':missing
        ? 'Missing '+sources[i].filter(j=>!picks.includes(j)).map(source).join(', ')
        : 'Supported by '+sources[i].map(source).join(', ')
      const status=flag ? missing?'Correct flag':'False alarm' : missing?'Missed flag':'Correctly kept'
      el('p',flag===missing?'good':'error',status+' · '+reason,panel)
      para(text)
    })
    primary('Continue',done)
  }
  function show(){
    save()
    modal(c.client)
    sub(job.review?'2 / 2 · Check the draft':'1 / 2 · Retrieve evidence')
    para(c.question)
    if(job.review){
      sub('Selected documents')
      for(const i of picks)para(source(i)+' · '+c.chunks[i])
      sub('Generated answer')
      para('Flag each line your selected documents cannot support. Leave supported lines alone.')
    }else para('Choose up to three documents that answer this question. Tap again to remove one.')
    const options=list()
    const selected=job.review?flags:picks
    const rows=job.review?c.lines:c.chunks
    const controls=rows.map((text,i)=>button(options,(job.review?i+1:source(i))+' · '+text,()=>{
      const index=selected.indexOf(i)
      if(index<0)selected.push(i)
      else selected.splice(index,1)
      save()
      refresh()
    }))
    const next=job.review?primary('Submit review',submit,'2h'):primary('Generate draft',()=>{
      job.review=true
      show()
    })
    function refresh(){
      controls.forEach((b,i)=>{
        const on=selected.includes(i)
        b.disabled=!job.review&&!on&&picks.length>=3
        b.classList.toggle('on',on)
        b.setAttribute('aria-pressed',String(on))
        b.querySelector('small')?.remove()
        if(on)el('small','',job.review?'Flagged':'✓ '+(picks.indexOf(i)+1),b)
      })
      next.disabled=!picks.length
      next.textContent=job.review?`Submit review · ${flags.length} flagged`:`Generate draft · ${picks.length}/3`
      if(job.review)el('small','','2h',next)
    }
    refresh()
  }
  show()
}

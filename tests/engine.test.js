import test from 'node:test'
import assert from 'node:assert/strict'
import {
  advance, awake, bad, bond, canKiss, clock, confess, date, day, duration, finishQuiz,
  fresh, kissChecks, opening, outcome, quizSet, remember, resolve, sleep, slots,
  suspect, time, topics, untilMorning, week
} from '../src/engine.js'
import {bank} from '../src/bank.js'
import {contracts, pay} from '../src/contracts.js'

const profile = {name:'Sora', advice:'Tell her while she can hear you.', look:{}, mode:'hard'}
function start(mode = 'hard') {
  const s = fresh({...profile, mode})
  opening(s, 'Let her in')
  return s
}

test('opening is idempotent, and climbing out spends a slot and two hours', () => {
  const s = fresh(profile)
  const before = s.minutes
  opening(s,'Climb out')
  opening(s,'Let her in')
  assert.equal(s.minutes - before,120)
  assert.equal(s.slots,1)
  assert.equal(s.dates[0].what,'Walk')
  assert.equal(s.people.Sophia.bond,3)
})

test('awake window, plan penalties, midnight reset and compulsory rest', () => {
  const s = start()
  assert.equal(clock(time(s)),'08:00')
  assert.ok(awake(s))
  s.plan = 'Sophia'
  advance(s,839)
  assert.ok(awake(s))
  advance(s,1)
  assert.ok(!awake(s))
  assert.equal(s.people.Sophia.bond,3)
  assert.equal(s.people.Sophia.suspicion,15)
  assert.equal(s.plan,null)
  advance(s,120)
  assert.equal(day(s),2)
  assert.equal(time(s),0)
  assert.equal(s.people.Sophia.suspicion,15)
  advance(s,120)
  assert.equal(day(s),2)
  assert.equal(time(s),480)
  assert.equal(s.woke,s.minutes)
  assert.ok(awake(s))
  const before = s.minutes
  sleep(s,'sophia',1)
  assert.equal(s.minutes-before,360)
  assert.equal(s.people.Sophia.bond,5)
})

test('discovery is individual and permanent, with refusal below 55 and participation at 55', () => {
  for (const score of [54,55]) {
    const s = start()
    bond(s,'Sophia',score - s.people.Sophia.bond)
    suspect(s,'Sophia',99)
    assert.equal(s.people.Sophia.knows,false)
    suspect(s,'Sophia',15)
    assert.equal(s.people.Sophia.knows,true)
    assert.equal(s.people.Sophia.suspicion,100)
    assert.equal(s.people.Niama.suspicion,0)
    assert.equal(!!s.flags.refused,score<55)
    assert.equal(!!s.flags.joined,score>=55)
    const count = s.events.length
    suspect(s,'Sophia',10)
    assert.equal(s.events.length,count)
    assert.equal(duration(s),score>=55 ? 120 : 180)
  }
})

test('saved quiz restores exact questions and mistakes, fails on third miss and preserves earlier work', () => {
  let s = start('easy')
  s.study[1] = ['SQL']
  s.quiz = quizSet(s,bank,()=>0)
  assert.equal(s.quiz.level,'easy')
  assert.ok(s.quiz.ids.every(id=>bank.find(q=>q.id===id).topic==='SQL'))
  s.quiz.index = 10
  s.quiz.misses = [2,5]
  finishQuiz(s)
  assert.equal(s.progress,1)
  sleep(s,'home',untilMorning(s))
  s.repairs = 2
  s.helper = 'kid'
  s.quiz = quizSet(s,bank,()=>0)
  s.quiz.misses = [0,1]
  s.quiz.index = 2
  const restored = JSON.parse(JSON.stringify(s))
  assert.deepEqual(restored.quiz,s.quiz)
  s = restored
  assert.equal(s.quiz.cost,80)
  const before = s.minutes
  s.quiz.misses.push(2)
  finishQuiz(s)
  assert.equal(s.minutes-before,80)
  assert.equal(s.quiz,null)
  assert.equal(s.helper,null)
  assert.equal(s.flags.quizDay,2)
  assert.equal(s.progress,1)
  assert.equal(s.sessions,1)
  assert.equal(s.perfect,0)
  assert.equal(new Set(s.used).size,20)
})

test('skipped study raises difficulty and a server session doubles progress, not perfect session count', () => {
  for (const mode of ['easy','hard']) {
    const s = start(mode)
    s.at = 'station'
    s.quiz = quizSet(s,bank,()=>0.25)
    assert.equal(s.quiz.level,mode==='easy'?'hard':'expert')
    s.quiz.index = 10
    finishQuiz(s)
    assert.equal(s.progress,2)
    assert.equal(s.sessions,1)
    assert.equal(s.perfect,mode==='hard'?1:0)
    for (const person of Object.values(s.people)) assert.equal(person.suspicion,15)
  }
})

test('a bad day can erase a successful confession and the player can try again', () => {
  const s = start()
  bond(s,'Sophia',27)
  assert.equal(confess(s,'I love you.'),'unsure')
  s.at = 'roof'
  s.flags.letter = true
  assert.equal(confess(s,'I still love you.'),'together')
  while (day(s)<15) sleep(s,'home',1440)
  assert.equal(s.confession,null)
  assert.equal(s.flags.confessed,false)
  assert.equal(slots(s),1)
  s.at = 'roof'
  assert.equal(confess(s,'I meant it.'),'together')
})

test('the last minute matters, flowers extend the deadline, and the last week remains playable', () => {
  for (const deadline of [21,22]) {
    const s = start()
    s.deadline = deadline
    while(day(s)<deadline) sleep(s,'home',1440)
    advance(s,959)
    assert.equal(clock(time(s)),'23:59')
    assert.equal(s.cure,null)
    advance(s,1)
    assert.equal(s.cure,'lost')
    assert.equal(s.phase,'play')
    assert.ok(!awake(s))
    resolve(s,'chip')
    assert.equal(outcome(s,'train'),'Life without her')
    while(day(s)<=28) sleep(s,'home',1440)
    assert.equal(s.phase,'final')
  }
})

test('chip saves only the distinct memories present at installation, even after a save and reload', () => {
  const s = start()
  remember(s,'diaries')
  remember(s,'diaries')
  remember(s,'arcade tapes')
  resolve(s,'chip')
  remember(s,'late photograph')
  const restored = JSON.parse(JSON.stringify(s))
  assert.deepEqual(restored.saved,['diaries','arcade tapes'])
  assert.equal(restored.cure,'chip')
  assert.ok(!bad(restored,15))
  assert.equal(outcome(restored,'train'),'Friends on the last train')
  restored.flags.niamaLove = true
  assert.match(outcome(restored,'train'),/Niama/)
  restored.flags.trio = true
  assert.match(outcome(restored,'home'),/Three keys/)
})

test('a forced install reaches the reckoning and both final talk outcomes are distinct', () => {
  const s = start()
  suspect(s,'Sophia',100)
  assert.ok(s.flags.refused)
  resolve(s,'dark')
  assert.equal(s.phase,'reckoning')
  assert.ok(s.events.some(e=>e.text.includes('Ayman')))
  assert.match(outcome({...s,cure:'darkLeave'},'train'),/alone/)
  assert.match(outcome({...s,cure:'darkStay'},'home'),/second chance/)
})

// This is an engine feasibility simulation. UI-only minigame wins are represented by
// explicit flags and charged time. No clock, bond, date count or quiz score is forged.
test('a hard route fits 34 dates and 200 correct answers with six hours of nightly sleep before day 21 ends', () => {
  const s = start()
  const tasks = {
    1:['clinic','parts'], 2:['photo','kid'], 3:['boxing','ramen'], 4:['school','care'],
    5:['repair'], 6:['repair'], 7:['archive'], 8:['letter'], 12:['diaries'], 14:['flower']
  }
  const lookup = new Map(bank.map(q=>[q.id,q]))
  let hoursSlept = 0
  let available = 0
  for (let d=1; d<=21; d++) {
    assert.equal(day(s),d)
    assert.equal(time(s),480)
    available += slots(s)
    const shared = what => {
      assert.ok(awake(s) && time(s)+120<=1320 && s.slots<slots(s))
      if (what==='Study') s.study[week(s)] = [topics[week(s)-1]]
      date(s,what,'A shared afternoon')
    }
    if (d===1 || d===8 || d===15) shared('Study')
    else if (d===7) shared('Arcade')
    else if (d===4 || d===12) shared('Walk')
    else shared(d%2===0?'Cook':'Music')
    if (d!==2 && d!==3 && d!==5 && d!==6 && d!==9 && s.slots<slots(s)) shared('Walk')
    for (const key of tasks[d] || []) {
      if (key==='repair') s.repairs++
      else if (key==='parts') s.cash-=100
      else if (key==='flower') {
        assert.ok(s.cash>=500)
        s.cash-=500
        s.deadline++
      }
      if (key==='diaries') assert.ok(s.people.Sophia.bond>=60)
      advance(s,120)
      s.flags[key]=true
    }
    if (d>=5 && d<=8) {
      const c = contracts[d-5]
      s.cash+=pay(c,c.relevant,c.unsupported)
      advance(s,120)
      s.flags.job=true
    }
    if (d<=20) {
      s.at='home'
      s.quiz=quizSet(s,bank,()=>0.3)
      for (const id of s.quiz.ids) {
        const question = lookup.get(id)
        assert.ok(question.options[question.correct])
        s.quiz.index++
      }
      finishQuiz(s)
    }
    if (d===2) {
      advance(s,1080-time(s))
      shared('Market')
    }
    if (d===21) {
      s.at='roof'
      assert.equal(confess(s,'I love you.'),'together')
      break
    }
    assert.equal(day(s),d)
    assert.ok(time(s)<=1320)
    // Let exhaustion trigger the mandatory six hours from 02:00 to 08:00.
    const before = s.minutes
    const remaining = 1080 - (s.minutes-s.woke)
    advance(s,remaining)
    assert.equal(s.minutes-before-remaining,360)
    hoursSlept+=(s.minutes-before-remaining)/60
  }
  assert.equal(hoursSlept,120)
  assert.equal(available,38)
  assert.equal(s.dates.length,34)
  assert.equal(new Set(s.used).size,200)
  assert.equal(s.progress,20)
  assert.deepEqual(kissChecks(s).filter(([,ok])=>!ok),[])
  assert.ok(canKiss(s))
  assert.ok(!canKiss({...s,flags:{...s.flags,everWrong:true}}))
  assert.ok(!canKiss({...s,dates:s.dates.slice(1)}))
  resolve(s,'kiss')
  assert.equal(s.cure,'kiss')
  assert.ok(!canKiss(s))
  assert.ok(s.events.some(e=>e.text.includes(profile.advice)))
})

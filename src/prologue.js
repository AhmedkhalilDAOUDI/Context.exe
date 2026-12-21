import {opening,log} from './engine.js'
import {scene,el,panel} from './interface.js'

// A beat names the next passage to read. Nothing advances on a timer.
export function prologue(s,save,done){
  function show(beat){
    s.beat=beat
    const [part,reply]=beat.split('.')
    if(part==='dawn')s.morning=true
    if(part==='kitchen')s.floor=0
    save()

    function say(who,text,choices,setting){
      scene(s,who,text,choices.map(([label,next])=>[label,()=>{
        if(part==='window'){
          const queued=s.events.length
          opening(s,label)
          s.events.splice(queued)
          s.phase='opening'
        }else log(s,label)
        if(next)return show(next)
        delete s.beat
        s.phase='play'
        save()
        done()
      }]))
      if(setting)panel.querySelector('p').before(el('div','eyebrow',setting))
    }

    switch(part){
      case 'window':
        return say('Sophia','“You came back.”',[
          ['Let her in','bed'],
          ['Climb out','river'],
          ['Ask what she means','latch']
        ],'Three taps on your childhood window. Rain on the glass.')

      case 'bed':
        return say('Sophia','Your bed still squeaks. Here, if I sit right on the edge like this… There. Can you hear the rain again?',[
          ['Slide over and make room.','close.warm'],
          ['“You’re sitting on my sleeve.”','close.sleeve']
        ],'She leaves her shoes on the sill, heels together.')
      case 'river':
        return say('Sophia','There goes the last train. Come on, we can beat it to the river if we cut through the laundry.',[
          ['Take her hand and run.','close.run'],
          ['“Let’s watch it from the bridge.”','close.bridge']
        ],'The drainpipe holds. Your socks are already wet.')
      case 'latch':
        return say('Sophia','You were going away in the morning. I came to say goodbye. I had it all worked out on the way here.',[
          ['“That train left years ago, Soph.”','close.years'],
          ['“Do you want to tell me now?”','close.goodbye']
        ],'She takes her hand off the latch.')

      case 'close':
        return say('Sophia',({
          warm:'That first night I came here, I was so scared of Dad. I asked you to hold me. In the morning you were still holding on.',
          sleeve:'Oh! Sorry. Last time it was your whole arm. You let me sleep on it till morning. How long did it take to get the feeling back?',
          run:'You used to let go when we got to the crossing. In case somebody from school saw us. We’re past the crossing now.',
          bridge:'One, two… six people awake in the last car. I used to count them when I couldn’t sleep. I’d make up a story for each one.',
          years:'Years. Right. Could we just stand here for a minute? It’s awful when you look at me like you’re waiting for the right answer.',
          goodbye:'I was going to ask if you’d miss me. Then I saw you through the glass and I couldn’t remember which one of us was leaving.'
        })[reply],[
          ['“I missed you, Soph.”','month.missed'],
          ['Wait with her until the rain lets up.','month.wait']
        ])
      case 'month':
        return say('Sophia',reply==='missed'
          ?'I missed you too. I still reach for the other earphone to give you. We have a month before they take these houses down. Spend it with me?'
          :'You’re still the only person I can be quiet with. We have a month before they take these houses down. Will you spend it with me?',[
          ['“The whole month. I promise.”','rest.promise'],
          ['“Let’s play records at yours tomorrow.”','rest.music']
        ])
      case 'rest':
        return say('',reply==='promise'
          ?'She holds up her little finger. You hold up yours. Later, alone in bed, you listen to the rain start up again.'
          :'She hums the first few bars of a song on her way home. By the time you get back into bed you’ve found the next few.',[
          ['Lie awake a little longer.','dawn.awake'],
          ['Pull the quilt up and sleep.','dawn.sleep']
        ],'Kirisame · After the last train')

      case 'dawn':
        return say('',reply==='awake'
          ?'You wake with one hand on the sill. Downstairs, a key catches twice in the front door. Your phone lights up.'
          :'A scooter rattles past with the morning papers. You open one eye. There’s a message from Niama.',[
          ['Go down to meet her.','kitchen.now'],
          ['Wash your face, then join her downstairs.','kitchen.later']
        ],'Niama · “I’m downstairs. Can we talk?”')
      case 'kitchen':
        return say('Niama',reply==='now'
          ?'I spent the whole train ride thinking how good it’d feel to yell at you. Do you know she knocked on that window every night you were gone?'
          :'Your tea went cold. I nearly poured it out. Then I thought about how long Sophia waited. Every night since you left, she came here and knocked on that window.',[
          ['“You walked her home, didn’t you?”','lost.walk'],
          ['“Was she hoping I’d answer?”','lost.answer']
        ],'Morning · Two cups on the kitchen table')
      case 'lost':
        return say('Niama',reply==='walk'
          ?'Since spring. She called me from outside the record shop one night. She wanted directions home. She was standing under her own sign.'
          :'Sometimes. Other nights she’d forget why we were there. Yesterday she asked me the way home while we were standing at her front door.',[
          ['“She used to ask the assistant for directions.”','implant.assistant'],
          ['“I thought the implants were helping.”','implant.clinic']
        ])
      case 'implant':
        return say('Niama',reply==='assistant'
          ?'Directions, birthdays, what she’d had for lunch. She let that thing remember everything for her. When her own memory started going, the clinic put in those implants.'
          :'For a while. After years of leaning on that assistant, she could barely remember a day on her own. The first week with the implants, she called to sing me happy birthday.',[
          ['“What changed?”','deadline.what'],
          ['“Did the clinic call you back?”','deadline.call']
        ])
      case 'deadline':
        return say('Niama',reply==='what'
          ?'One of the implants is faulty. It’s taking the others down with it. The doctor gave her three weeks before her brain stops working.'
          :'Yesterday. They found a fault in the implants. In three weeks her brain will stop working. I made him say it twice.',[
          ['“Does she know I helped build the assistant?”','fix.know'],
          ['“I don’t know how to make this right.”','fix.right']
        ],'She sets her cup down with both hands.')
      case 'fix':
        return say('Niama',reply==='know'
          ?'She knows. She forgave you a long time ago. I’m still angry. You built the thing that did this, so fix it.'
          :'She’s forgiven you, you know. I keep telling myself I have too. Then I see you and all I can think is, you built the thing that did this, so fix it.',[
          ['“I’ll go see her today.”','idea.visit'],
          ['Stay and finish the tea with Niama.','idea.tea']
        ])
      case 'idea':
        return say('You',reply==='visit'
          ?'Before I go, I sketch a square on the back of the shopping list. A language model small enough to fit on a chip. If I trained it on her diaries, her tapes… would she remember?'
          :'After Niama leaves, I draw a chip in a ring of tea on the table. A tiny language model, trained on whatever memories of Sophia I can find. I could build it downstairs.',[
          ['Fold the sketch into my pocket.'],
          ['Hide the sketch under the loose floorboard.']
        ],'Alone in the kitchen')
    }
  }
  show(s.beat||'window')
}

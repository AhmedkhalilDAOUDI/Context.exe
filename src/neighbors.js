import {bad, bond, catchChip, chooseNiama, day, event, helps, length, lie, log, perks, remember, suspect} from './engine.js'
import {canGive, carried, give, request} from './gifts.js'
import {sceneMood} from './expressions.js'
import {button, line, list, modal, para, scene, speakerHeader} from './interface.js'

export function neighbor(s, who, {back, chat, spend, play}) {
  const p = s.people[who], f = s.flags, d = day(s)
  const name = who === 'kid' ? 'Little ' + s.name : who
  const after = !!s.cure
  modal(name, back)
  speakerHeader(s,who,sceneMood(s,who))
  line('Bond ' + p.bond + ' / 100', p.knows ? 'Knows about the chip' : 'Suspicion ' + p.suspicion + ' / 100')
  if (perks[who]) line(helps(s,who)?'Helping you':'At bond 60',perks[who][0])
  const wanted = request(s)
  if (wanted?.who===who) para('Hoping for '+wanted.item.toLowerCase()+' by the end of day '+wanted.until+'. The night market sells it.')
  const say = (text,mood='warm') => event(s,who,text,mood)
  const options = list()
  function interact(label, minutes, gain, result, note='', enabled=true) {
    button(options,label,enabled ? () => spend(minutes,() => {
      if (s.plan===who) s.plan=null
      log(s,name+' · '+label)
      bond(s,who,gain)
      if (gain>0) suspect(s,who,-5)
      result()
    }) : null,[length(minutes),note].filter(Boolean).join(' · '))
  }
  function story(label,question,answers,{ask='quiet',replies=[],advanceStory=true}={}) {
    button(options,label,() => {
      const choices = answers.map(([reply,response,gain,apply],i) => [
        reply, () => spend(60,() => {
          if (s.plan===who) s.plan=null
          log(s,name+' · '+reply)
          bond(s,who,gain)
          suspect(s,who,-5)
          if(advanceStory) p.stage++
          apply?.()
          say(response,replies[i])
        })
      ])
      scene(s,who,question,[...choices,['Give me a moment',() => neighbor(s,who,{back,chat,spend,play})]],ask)
    },'1h')
  }
  function helper(label,reply) {
    if (after || s.helper || f.joined || s.progress>=20) return
    interact(label,15,4,() => {
      if (!p.knows) catchChip(s,who)
      s.helper=who
      say(reply)
    },(p.knows?'':'Reveal the chip · ')+'Save 1h next session')
  }

  if (who==='Niama') {
    if (!p.stage) story('Walk her to the station','Three cities this week. I keep checking my phone under the meeting table. Should I quit and stay here?',[
      ['What would you miss if you left?', 'The night trains. My team. Even that terrible coffee. I’ll ask for a local posting before I hand in my notice.',18,()=>{f.niamaJob='local'}],
      ['I could help you pack up your desk.', 'I’ve had the resignation letter in my bag since June. I think I needed someone to offer to carry the plant.',15,()=>{f.niamaJob='quit'}]
    ],{ask:'worried',replies:['quiet','relieved']})
    else if (p.stage===1) story(f.niamaJob==='local'?'Bring coffee to her new office':'Find a windowsill for her plant','My mother keeps asking about my love life. I keep telling her about Sophia. I didn’t realize I did that.',[
      ['Then tonight we talk about you.', 'I once waited three hours at the station to wave to someone. I was too shy to go up to the train.',20],
      ['You always put her first.', 'It was easy. Everyone noticed what Sophia needed. Nobody thought to ask me.',10]
    ],{ask:'startled',replies:['shy','hurt']})
    else if (p.stage===2 && !after) story('Join her evening run','You still look for Sophia first when you walk into a room. You did that even at school.',[
      ['I was scared to tell her.', 'She used to save you the seat by the heater. Stop making her do all the brave things.',18],
      ['Who did you look for?', 'You’re quick on the track and slow everywhere else. Race you back.',22]
    ],{ask:'teasing',replies:['firm','teasing']})
    if (f.photo && !f.niamaLove && !f.niamaFriends && !f.trio && (!after || s.cure==='chip')) {
      story('Ask about the photograph','I cut the others out of the frame. I loved you. I thought if I stepped aside it would go away. It didn’t.',[
        ['I want a life with you, Niama.', 'Then walk me home in daylight. And let’s tell Sophia together. She deserves to hear it from us.',25,()=>chooseNiama(s)],
        ['I want us to stay friends.', 'Let me be sad about that for a little while. Then you can buy me breakfast.',8,()=>{f.niamaFriends=true}]
      ],{advanceStory:false,ask:'shy',replies:['hopeful','hurt']})
    }
    if (f.niamaLove && !f.niamaDate) interact('Take Niama to breakfast',90,18,()=>{
      f.niamaDate=true
      say('Two spoons and one pudding. I always wondered what we’d order on our first date. I got it exactly right.','shy')
    })
    if (p.lastRun!==d) interact('Train together on the stairs',60,12,()=>{
      p.lastRun=d
      say(d>14?'Ayman measured the whole plaza in strides before they took the ring. I know every loose tile now.':'One more flight. When I get to the top I can see the light in my kitchen.',d>14?'tired':'proud')
    })
    if (!after && !p.knows) interact('Tell her what you’re building',30,12,()=>catchChip(s,who))
    helper('Ask her to cover tonight','I’ll stay with her. Do the questions yourself. I’m hopeless with databases.')
  }

  if (who==='Jawad') {
    if (s.repairs<2) button(options,'Repair '+(s.repairs?'Twin Comet':'Rain Racer'),()=>play('repair',()=>{
      s.repairs++
      bond(s,who,15)
      log(s,'Repaired cabinet '+s.repairs)
      say(s.repairs===1?'There! Hear that little chord? That’s the first sound this room made in 1998. The spare board is yours.':'Both screens lit. I’d forgotten how warm it gets between these two machines. Take the other board, too.',s.repairs===1?'startled':'proud')
    }),'1h · Save 20m each session')
    if (!f.archive) interact('Collect the old photos and tapes',30,14,()=>{
      f.archive=true
      remember(s,'arcade tapes')
      remember(s,'old photos')
      say('Look at frame twelve. She’s holding your sleeve with one hand and beating my best time with the other. I made you two a copy.','quiet')
    },s.repairs+'/2 repairs · '+(f.highscore?'High score beaten':'Beat my high score with Sophia'),s.repairs===2 && f.highscore)
    if (!p.stage) story('Help sort the lost property','A red mitten, a bus pass, a packet of birthday candles. Twenty years of things nobody came back for. What do I save?',[
      ['Let’s photograph them for the wall.', 'I’ll hang the mitten photo by the coin slot. Someone might recognize the embroidery.',12],
      ['Keep the candles. When’s your birthday?', 'Thursday. I’ll be forty. That packet’s going to be a few short.',16]
    ],{ask:'quiet',replies:['hopeful','teasing']})
    else if (p.stage===1) story('Label the last cabinet','A collector offered to buy the machines if I wipe every score. The youth club can take one for free.',[
      ['Give the kids a score to beat.', 'Good. I’ll leave a roll of coins in the return slot.',18],
      ['Take the money and print out the scores.', 'Rent on the next place is steep. I’ll put the names on the new sign.',14]
    ],{ask:'doubtful',replies:['proud','relieved']})
  }

  if (who==='Hatim') {
    if (!f.ramen) interact('Ask about Sophia’s good days',30,12,()=>{
      f.ramen=true
      say('On clear mornings she orders extra ginger. On the others she asks what she usually gets. I wrote the pattern down. Come back and I’ll show you.','worried')
    })
    if (f.ramen && !after) {
      const clear = []
      for(let date=d;date<=s.deadline;date++) if(!bad(s,date)) clear.push(date)
      para(clear.length?'Hatim’s clear days · '+clear.join(', '):'No clear days left on Hatim’s calendar.')
    }
    if (p.mealDay!==d) interact('Help close the kitchen',30,8,()=>{
      p.mealDay=d
      f.meals=(f.meals||0)+1
      say('Here. One meal on the house. Keep the tin upright or everything you own will smell like sesame oil.','teasing')
    },'Free meal')
    if (!p.stage) story('Ask why she always sat by the door','She said she liked the breeze. Every winter, in a draft strong enough to blow the menus off the counter.',[
      ['Was she watching the trains?', 'Every arrival. She said the first thing she wanted to hear was you complaining about my prices.',14,()=>{f.hatimSecret=true}],
      ['I’ll let her keep that secret.', 'Fair enough. I’ll put the stool back where she liked it.',12]
    ],{ask:'teasing',replies:['warm','quiet']})
    else if (p.stage===1) story('Taste the last batch','My son wants to open a stall with me. He thinks I’ve got a recipe. I’ve been guessing for thirty years.',[
      ['I’ll measure while you cook.', 'Two spoons of salt. Wait, write down which spoon. It matters.',18],
      ['Let him make the next pot.', 'He puts apple in his. I used to laugh at that. Now I buy an extra one every day.',15]
    ],{ask:'shy',replies:['startled','proud']})
  }

  if (who==='Laila') {
    if (!p.stage) story('Read a page from her husband’s letters','“I have bought two pears. One will be ripe by Tuesday.” That was his proposal. I still cry at the fruit stand.',[
      ['How did you know what he meant?', 'We’d talked about sharing a kitchen. When you write to her, put one ordinary thing in the future.',16],
      ['What did you write back?', '“I have a knife.” He kept it in his wallet for forty-three years.',14]
    ],{ask:'hurt',replies:['hopeful','teasing']})
    else if (p.stage===1) story('Pack the books beside her bed','I snapped at him once when he couldn’t hold his cup. I’d been awake three nights. I remember that more clearly than our wedding.',[
      ['Who helped you rest?', 'The woman next door sat with him. Ask someone before you think you need to.',16],
      ['Did he forgive you?', 'Yes. Forgiving myself took longer. I bought us both cups with two handles.',15]
    ],{ask:'tired',replies:['firm','relieved']})
    if (!f.letter && !after) para('Laila keeps his writing desk in the upstairs study. Go there to write your letter.')
  }

  if (who==='Ayman') {
    if (!f.boxing) button(options,'Spar with Ayman',()=>play('boxing',()=>{
      f.boxing=true
      bond(s,who,20)
      log(s,'Won a round with Ayman')
      say('You kept swinging after the bell. That’s what scares me. If she asks you to stop, will you hear her?','angry')
    }),'1h · Three rounds')
    if (f.boxing && !p.stage) story('Stay after the bell','I came looking for you last night. Saw light under the basement door. When’s the last time you let somebody take your place?',[
      ['I don’t know who I’ll be if I lose her.', 'Then remember this. You’re the idiot who walked ten blocks barefoot because I’d lost my shoes. I’m still here.',20],
      ['I need to finish this alone.', 'I’ll wait on the steps. You don’t get to decide when I stop being your friend.',8]
    ],{ask:'worried',replies:['teasing','firm']})
    else if (p.stage===1) story('Wind up the hand wraps','The kids asked where training is moving. All I’ve got is a stopwatch and a bag of chalk.',[
      ['Draw the ring in the plaza.', 'Four lines, same rules. We’ll make a new one every time it rains.',16],
      ['I’ll carry the bag. Let’s ask around.', 'There’s a covered walkway by the station. We might even stay dry.',14]
    ],{ask:'worried',replies:['proud','hopeful']})
    if (f.boxing) helper('Ask him to guard the build','I’ll take the first shift. You take the part with all the little brackets.')
  }

  if (who==='Hassan') {
    const available=!after && d%2===0 && f.flowerDay!==d && s.deadline<25, cost=helps(s,who)?400:500
    const note=after?'The deadline has passed':s.deadline>=25?'Day 25 is the limit':d%2?'Even days only':f.flowerDay===d?'One per visit':'¥'+cost+' · Deadline moves to day '+(s.deadline+1)
    interact('Buy a night-blooming iris',15,10,()=>{
      s.cash-=cost
      s.deadline++
      f.flower=true
      f.flowerDay=d
      say('Keep the stem under water when you cut it. You have until the end of day '+s.deadline+'. The demolition crews will keep their own schedule.','hopeful')
    },note,available && s.cash>=cost)
    if (!p.stage) story('Help tie the paper around the stems','My daughter says I should sell plastic flowers. No waste. No dawn trip to the wholesale market.',[
      ['What would you do with your mornings?', 'Sleep in, I suppose. I’d miss hearing the birds try to sing over the first train.',14],
      ['Can we plant the leftovers?', 'I keep the bulbs in my cap. Here, feel the weight of next April.',16]
    ],{ask:'doubtful',replies:['tired','proud']})
  }

  if (who==='kid') {
    if (!f.kid) interact('Teach a first coding lesson',120,20,()=>{
      f.kid=true
      say('I made the search box find every story about cats. I can take the little jobs now. We split the money, okay?','proud')
    },'Earn ¥30 every even day')
    if (!p.stage && d<20) story('Look at the unfinished message','When I type my friend’s name the cursor just sits there blinking. Can you make it send the message for me?',[
      ['I’ll sit here while you type it.', 'Okay. Don’t look at the screen. Actually, can you check how I spelled “tomorrow”?',15],
      ['Start with something you want to share.', 'I have two tickets for the lantern boats. I’ve been carrying them around all week.',15]
    ],{ask:'shy',replies:['worried','hopeful']})
    else if (p.stage<2 && d>=20) interact('Ask how it went',30,14,()=>{
      p.stage=2
      say('We missed the boats. We sat on the steps and talked until our socks dried. I kept thinking about what you said. “'+s.advice+'”','relieved')
    })
    if (f.kid) helper('Ask for help sorting memories','I’ll label the folders. You still have to do all ten questions. That’s the deal.')
  }

  if (!after && !p.knows && p.lastLie!==d) interact('“It’s just freelance work.”',15,0,()=>{
    p.lastLie=d
    say('You keep saying that.',p.suspicion>=50?'angry':'doubtful')
    lie(s,who)
  },'Lie · +10 suspicion · Covers tonight')
  gifts(s,who,options,spend)
  button(options,'Talk to '+name,()=>chat(who))
}

export function gifts(s,who,options,spend){
  for(const item of carried(s))button(options,'Give '+item.toLowerCase(),canGive(s,who,item)?()=>spend(10,()=>{
    const gift=give(s,who,item)
    event(s,who,gift.text+'  +'+gift.gain+' bond',gift.favorite?'relieved':'warm')
  }):null,canGive(s,who,item)?'10m':'One gift every three days')
}

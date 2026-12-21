import {sceneMood} from './expressions.js'
import {bad,day,time,names} from './engine.js'

// Each row follows the cast list (Sophia, Niama, Jawad, Hatim, Laila,
// Ayman, Hassan, Little). The reply and face are saved as one event.
const replies={
  neutral:[
    'I’m sorting the singles by color. You can do the blue ones.',
    'I’ve got ten minutes before my train. Walk with me?',
    'Got a coin? Listen to the sound it makes when it lands.',
    'I keep a stool by the door. You can sit there as long as you like.',
    'Come hold this end of the string. I’m tying up the mysteries.',
    'I’m on my way to pick up the gloves. You coming?',
    'Hold these for me while I find the scissors, will you?',
    'I’m counting all the windows with their lights on.'
  ],
  warm:[
    'Stay until the rain lets up. It never does, this time of year.',
    'I kept the good umbrella for you. The one that stays open.',
    'You can keep the change. Buy your player two something nice.',
    'I’ll put an extra egg in yours. Don’t tell anyone.',
    'You still say that the way you did when you were small.',
    'Come here. You’re getting a hug whether I’ve showered or not.',
    'Take an iris for the windowsill. The blue one.',
    'I saved you the seat with the plug next to it.'
  ],
  hurt:[
    'Sometimes I know the whole song and can’t find the first note.',
    'I used to get two calls a day from her. I still look at my phone at six.',
    'Every name on that scoreboard belonged to somebody who used to come in here.',
    'I keep setting out one more bowl than I need.',
    'For a year I bought the newspaper for a man who couldn’t read it anymore.',
    'I hate how empty the street sounds after they take a building down.',
    'I used to sell roses to the same man every Friday. Then his daughter came instead.',
    'If I shut my eyes I can still draw every room in our flat.'
  ],
  firm:[
    'Ask me first. Even if I gave you an answer yesterday.',
    'Talk to her while you’re both in the same room. Leave the phone in your pocket.',
    'You can borrow the tapes. You can’t make that decision for her.',
    'If she tells you something over dinner, let it stay between you.',
    'You can take care of her and still let her choose.',
    'When someone taps out, you let go. Right then.',
    'You choose what to do with the time. I only grow the flowers.',
    'You have to let me type it if you want me to learn.'
  ],
  quiet:[
    'Do you remember the two of us trying to share a pair of headphones on the train?',
    'We took the long way home after school. I’d listen to her talk about you.',
    'I keep the first ticket each cabinet prints. A little birth certificate.',
    'She used to stir the soup until the spring onions all went round together.',
    'There’s a whole summer pressed between pages forty and forty-one.',
    'When we were kids I thought you’d grow up to fix radios.',
    'The roots go further than you’d think.',
    'I wish I could save a whole afternoon like I save a file.'
  ],
  startled:[
    'Wait. Did I tell you that already?',
    'Hold on. You knew? How long have you known?',
    'Hang on. Say that again. I nearly dropped the whole tray of tokens.',
    'Give me a second. I just put the lid on upside down.',
    'Well. I’m going to need my glasses for this.',
    'You waited until now to tell me that?',
    'Oh! You made me lose count. How many stems did I have?',
    'Wait, for real? I thought that only happened in games.'
  ],
  shy:[
    'I keep a list of things I want to tell you. Some of them are very embarrassing.',
    'I was trying to work up the nerve to say something like that.',
    'I practiced saying it once. The machine behind me yelled “Game over.”',
    'I wrote a name in the steam on the window once. She saw.',
    'He could make me blush just by asking what time I closed.',
    'Look, if I knew how to talk about feelings, I wouldn’t own so many punching bags.',
    'I gave her the whole bucket. Forgot to take the price tags off.',
    'There’s someone I want to sit next to on the train. That’s all I’m saying.'
  ],
  teasing:[
    'Keep talking. I’m deciding which part to put on the back of your album.',
    'That sounded much smoother in your head, didn’t it?',
    'Do I look like a man who gives out free continues?',
    'Careful. I charge double for bad jokes.',
    'I’ve shelved better excuses under fiction.',
    'Is that your idea of a warm-up? Give me ten more.',
    'I have a flower for that. Very rare. Very expensive.',
    'I’m going to put that in a comment so the computer can laugh too.'
  ],
  worried:[
    'If I forget the way home, will you walk beside me for a bit?',
    'Is she eating? There were three unopened dinners in the fridge.',
    'You’ve been here a long time without putting a coin in. Everything all right?',
    'Let me turn the heat down. Tell me what’s going on.',
    'Have you told anybody else how hard this is getting?',
    'Your hands are shaking. When did you last sleep?',
    'Here, sit on the crate for a minute. Let me get you some water.',
    'Can we leave the light on by the stairs tonight?'
  ],
  tired:[
    'I tried to finish side B three times. I fall asleep in the same song.',
    'I woke up at the end of the line again. The conductor knows me now.',
    'My eyes are still seeing little squares when I close them.',
    'The stock goes on at four in the morning. Sometimes I just stay up.',
    'I’ve read the same sentence four times. Time to put the kettle on.',
    'I counted the same set twice. I think I’m done for today.',
    'I’ve been up since the flower auction. Even the birds were asleep.',
    'My eyes keep shutting before the computer does.'
  ],
  proud:[
    'I fixed a turntable today. The little belt had slipped. I remembered how to put it back.',
    'I made it up the steps without stopping once. Even Ayman had to catch his breath.',
    'You should have seen the old board light up. Still perfect after all those years.',
    'My son made the broth today. Nobody asked for more salt.',
    'I managed a whole shelf without help. Even the big dictionaries.',
    'There you go. Look how steady your hands are now.',
    'I grew that one from a bulb everybody told me to throw away.',
    'I got it to run. And I know why it runs this time!'
  ],
  angry:[
    'Don’t talk about me like I’m already gone.',
    'She’s my best friend. You don’t get to shut me out when it gets difficult.',
    'Stop. Those are people on the tapes. They trusted me with them.',
    'Enough. You can be upset without taking it out on the people who showed up.',
    'You know better than to put words in someone else’s mouth.',
    'I’m right here. If you’re angry with me, say it to my face.',
    'Don’t take it out on the flowers. They haven’t done anything to you.',
    'You said you’d listen. You’re doing all the talking again!'
  ],
  relieved:[
    'There you are. For a second I thought I’d got the day wrong.',
    'Good. I can stop checking my phone every ten seconds.',
    'Oh, thank goodness. I thought I’d have to start the whole thing over.',
    'I’m glad you told me. I was going to be up all night wondering.',
    'There. That was the hard part. Have a little tea.',
    'Okay. I can unclench my jaw now.',
    'That’s good to hear. I’ll stop holding my breath.',
    'Oh, good. I thought I’d broken something.'
  ],
  doubtful:[
    'You keep looking over my shoulder at the clock. What aren’t you telling me?',
    'That’s the second version I’ve heard today. Which one am I taking home?',
    'I can hear a stuck switch from across the room. Try that again.',
    'You’ve been stirring an empty bowl for five minutes.',
    'Would you believe that if I told it to you?',
    'You always rub your thumb like that when you’re holding something back.',
    'You don’t sound very sure of that yourself.',
    'But yesterday you said something different.'
  ],
  hopeful:[
    'The next place ought to have a big window. I want to grow basil.',
    'There’s a train that leaves after breakfast. Imagine having breakfast at home every day.',
    'Maybe the next place will have room for a second dance machine.',
    'My son found a place with a little kitchen in the back. We’re going to see it on Sunday.',
    'I’ve kept one box empty. There will be new books wherever we go.',
    'Give me a patch of dry ground and I can teach a whole class out there.',
    'Come back in spring. You’ll see what we planted.',
    'Do you think my friend would like a game where we both get to win?'
  ]
}

const subjects=[
  ['angry',/shut up|hate you|your fault|leave me alone|don.t care about/],
  ['hurt',/grief|miss (you|her|him|them)|losing|lost (her|him)|sad|goodbye|demolish/],
  ['firm',/permission|should i|consent|what do i do/],
  ['worried',/afraid|scared|worr|help me|panic|are you okay/],
  ['relieved',/sorry|safe now|i.m okay|it worked|made it back/],
  ['startled',/surprise|guess what|did you know|secret/],
  ['doubtful',/trust me|believe me|just work|nothing.s wrong/],
  ['shy',/\b(crush|love|dates?|dating|cute|beautiful)\b/],
  ['proud',/well done|nice work|proud|congrat|how did it go/],
  ['tired',/sleep|\brest(ing)?\b|tired|exhaust/],
  ['hopeful',/tomorrow|hope|next year|future|next place|spring/],
  ['teasing',/haha|joke|funny|tease|kidding/],
  ['quiet',/remember|memories|used to|childhood|years ago/],
  ['warm',/thank|glad|kind|good to see/],
  ['neutral',/^(hi|hello|hey|morning)\b/]
]
export function localChat(s,who,input){
  const speaker=names.indexOf(who),p=s.people[who]
  let mood=subjects.find(([,pattern])=>pattern.test(input.toLowerCase()))?.[0]
  if(!mood){
    mood=sceneMood(s,who)
    if(mood==='neutral'){
      const ordinary=['neutral','quiet','warm','teasing','hopeful','proud']
      mood=ordinary[((p.lines||1)-1+Math.floor(time(s)/360)+day(s))%ordinary.length]
    }
  }
  if(s.cure==='lost'&&['neutral','teasing','proud','shy'].includes(mood))mood='hurt'
  if(who==='Sophia'&&bad(s)&&mood==='neutral')mood='worried'
  if(who==='Sophia'&&s.flags.refused&&!s.cure&&['warm','shy','teasing'].includes(mood))mood='firm'
  return {mood,text:replies[mood][speaker]}
}

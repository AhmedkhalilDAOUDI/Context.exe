import {skins} from './actors.js'
import {day,names,bad,time} from './engine.js'

// The order doubles as the cat portrait sheet's reading order.
export const moods=['neutral','warm','hurt','firm','quiet','startled','shy','teasing',
  'worried','tired','proud','angry','relieved','doubtful','hopeful']
const customRows=['neutral','firm',...moods.slice(5)]
const opening={
  window:'neutral',bed:'smile',river:'warm',latch:'quiet',
  'close.warm':'hurt','close.sleeve':'teasing','close.run':'shy',
  'close.bridge':'quiet','close.years':'startled','close.goodbye':'worried',
  month:'hopeful',kitchen:'firm',lost:'worried',implant:'quiet',deadline:'hurt',
  fix:'angry',idea:'hopeful'
}

// Resolve story direction before falling back to the speaker's current state.
// The same saved beat always opens on the same face.
export function sceneMood(s,who){
  if(s.beat)return opening[s.beat]||opening[s.beat.split('.')[0]]||'neutral'
  const p=s.people[who]
  if(who==='Sophia'&&s.flags.refused&&!s.cure)return 'firm'
  if(s.cure==='lost'||s.cure?.startsWith('dark'))return 'hurt'
  if(p&&!p.knows&&p.suspicion>=70)return 'doubtful'
  if(who==='Sophia'&&bad(s))return s.flags.recognized===day(s)?'tired':'worried'
  if(time(s)<420||time(s)>=1260)return 'tired'
  if(p?.bond>=55)return 'warm'
  return 'neutral'
}

// Only free-form dialogue needs text cues. Handwritten scenes supply mood
// explicitly. The speaker's reply, never player input, drives the expression.
const cues=[
  ['angry',/how dare|furious|stop it|leave me alone|i’m angry|i'm angry/i],
  ['hurt',/grief|it hurts|i miss |lost (her|him)|heartbrok|i cried|i failed/i],
  ['tired',/exhausted|barely slept|tired|yawn|couldn.t sleep/i],
  ['worried',/worr(y|ied)|afraid|scared|what if |be careful|are you (okay|all right)/i],
  ['relieved',/thank goodness|relief|relieved|safe now|glad you.re (back|safe)/i],
  ['proud',/proud|well done|you did it|we did it|we won|you made it/i],
  ['doubtful',/you sure|don.t believe|i doubt|doesn.t add up|you expect me/i],
  ['startled',/no way|wait, what|really\?|can.t believe|you did what/i],
  ['teasing',/kidding|teas(e|ing)|you dork|just joking|nice try/i],
  ['shy',/blush|shy|embarrass|don.t look at me|i like you/i],
  ['firm',/i refuse|i won.t|i mean it|you need to|listen to me/i],
  ['hopeful',/i hope|one day|someday|next spring|maybe tomorrow/i],
  ['warm',/love you|laugh|thank you|glad to see|happy|smile/i],
  ['quiet',/i remember|wonder|thinking|long ago|used to/i]
]
export function replyMood(s,who,text){
  return cues.find(([,pattern])=>pattern.test(text))?.[0]||sceneMood(s,who)
}

// The player's face while someone else is talking.
const listening={smile:'warm',warm:'warm',hurt:'worried',firm:'quiet',startled:'worried',shy:'shy',
  teasing:'warm',worried:'worried',tired:'worried',proud:'warm',angry:'hurt',relieved:'relieved',
  doubtful:'doubtful',hopeful:'hopeful'}
export const listenerMood=mood=>listening[mood]||'quiet'

// Full illustrations for a shared activity. Both show long hair and the
// sweater, and the walk is at night, so they only appear when that is true.
export function pictureFor(s,what){
  if(s.flags.changed===day(s))return
  if(what==='Music')return 'music'
  if(what==='Walk'&&s.minutes%1440>=1080)return 'walk'
}

export function frameFor(s,who,mood='neutral'){
  if(mood!=='smile'&&!moods.includes(mood))mood='neutral'
  if(who==='cat'){
    const index=moods.indexOf(mood==='smile'?'warm':mood)
    return {sheet:'cat-portraits',mood,col:index%5,row:Math.floor(index/5),cols:5,rows:3}
  }
  if(who==='You'||who==='kid'){
    if(mood==='smile')mood='warm'
    const {hair=0,skin}=s.look
    const tone=Math.max(0,skins.indexOf(skin))
    const prefix=who==='kid'?'little-':'player-'
    const i=customRows.indexOf(mood)
    if(i<0)return {sheet:prefix+mood,mood,col:hair,row:tone,rows:5}
    return {sheet:prefix+'acting-'+Math.floor(i/4),mood,col:hair,row:i%4,rows:4,tone}
  }
  const i=names.indexOf(who)
  if(i<0)return null
  const changed=who==='Sophia'&&s.flags.changed===day(s)
  // The last cell of the supplied sheet is Sophia's extra smile. On the
  // other sheets it is the same actress with the bob and leather jacket.
  const originalSmile=who==='Sophia'&&mood==='smile'&&!changed
  const pos=changed||originalSmile?7:i
  const sheet=originalSmile?'neighbors':mood==='neutral'?(changed?'smile':'neighbors'):mood
  return {sheet,mood,col:pos%4,row:Math.floor(pos/4),rows:2}
}

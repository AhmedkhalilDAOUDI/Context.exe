import {day,time,bad} from './engine.js'

// Private journal entries are available between activities. The most recent
// consequential choice takes priority over atmosphere and passing time.
export function reflection(s){
  const f=s.flags,d=day(s),last=s.history.at(-1)?.action??''
  if(s.cure==='lost')return ['hurt','I used to leave the window open a finger’s width for her. I still do.']
  if(s.cure?.startsWith('dark'))return ['hurt','I can still hear the shot. Before that, I can hear her asking me to stop.']
  if(s.cure==='kiss')return ['relieved','She called me by the stupid nickname I never wrote down. I had to sit down on the stairs.']
  if(s.cure==='chip')return ['doubtful','Her laugh sounds the same. Why am I counting the seconds between the joke and the laugh?']
  if(f.refused)return ['firm','She said no. I wrote it on a strip of masking tape and put it across the switch.']
  if(/^Missed a plan/.test(last))return ['hurt','She waited. The worst part is I knew what time it was.']
  if(/^Chip training failed/.test(last))return ['angry','The same three solder joints. I put the iron down before I put it through the bench.']
  if(/^Compiled memory layer/.test(last))return ['proud','I held the board up to the light. All those fine gold lines, and every one of them goes where it should.']
  if(/^Confession/.test(last))return s.confession==='together'
    ?['shy','I got all the way home before I realized I was still holding my hand out for hers.']
    :['worried','I keep thinking of all the other ways I could have said it. I hope she knows she can take her time.']
  if(s.progress===20)return ['hopeful','Twenty layers. There’s a little square of clean wood where the board used to be. Time to go upstairs.']
  if(f.joined)return ['relieved','She dragged a chair down to the basement and put her name on it. I can finally leave the door open.']
  if(time(s)>=1260||time(s)<420)return ['tired','I just read the same part number three times. The little zeroes keep closing their eyes.']
  if(bad(s)||d>=s.deadline-1)return ['worried','I spent the walk here rehearsing how to introduce myself. Just in case.']
  if(s.at==='clinic'&&f.clinic)return ['startled','I know that fault code. Somebody signed off on this with the warning still on the screen.']
  if(s.at==='roof')return ['hopeful','You can see the river from here. There’s a whole street of little houses on the other side.']
  if(s.at==='station'&&s.floor===2)return ['teasing','Jawad says nobody can beat my score. Good thing Sophia never signed her initials.']
  if(s.at==='books'||f.letter&&!f.confessed)return ['shy','I’ve tried writing “Dear Sophia” six different ways. The paper’s getting thin.']
  if(s.at==='sophia')return ['warm','The cat has started waiting for me on the stairs. I’ve decided to take it as a good sign.']
  if(s.at==='home'&&s.floor===2)return ['doubtful','I know how to teach a model the words she used. What happens when I ask it something she never said?']
  if(s.at==='home')return ['quiet','There’s still a dent in the windowsill from the summer we tried to fix the radio.']
  return ['neutral','I brought one bag for the whole month. It’s still sitting by the door.']
}

const catLines={
  neutral:'One ear turns your way. The other stays pointed at the record player.',
  warm:'The cat leans its forehead into your palm and starts up like a tiny motor.',
  hurt:'The cat waits by the empty stool. After a while you sit down beside it.',
  firm:'A velvet paw plants itself on your wrist. Apparently that’s enough petting for now.',
  quiet:'The bell goes still. You listen to the rain together.',
  startled:'A needle pops at the end of the record. Two ears shoot straight up.',
  shy:'One bright eye peeks out from behind a paw.',
  teasing:'The cat catches your drawstring. You get it back with one extra knot.',
  worried:'The cat noses Sophia’s slippers, then looks up at you.',
  tired:'A paw twitches in the middle of a dream. The little bell is still.',
  proud:'A receipt lands at your feet. The cat waits for applause.',
  angry:'You smell like solder. The cat objects until you put your work gloves away.',
  relieved:'The cat burrows into the sleeve of Sophia’s sweater and finally settles.',
  doubtful:'You offer an empty hand. The cat checks the other one.',
  hopeful:'A moth lands on the window. The cat measures the jump.'
}
export function catMoment(s){
  let mood
  if(time(s)>=1320||time(s)<480)mood='tired'
  else if(s.cure==='lost'||s.cure==='darkLeave')mood='hurt'
  else if(s.cure)mood='relieved'
  else if(bad(s))mood='worried'
  else if(s.history.at(-1)?.action.startsWith('Chip training failed'))mood='angry'
  else if(!s.inside)mood=['teasing','doubtful','proud','hopeful','quiet'][day(s)%5]
  else if(s.floor===1)mood=['shy','quiet','hopeful','warm','firm'][day(s)%5]
  else mood=['neutral','warm','startled','teasing','firm','proud','shy'][day(s)%7]
  return [mood,catLines[mood]]
}
